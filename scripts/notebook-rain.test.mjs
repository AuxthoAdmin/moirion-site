import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const source = readFileSync(new URL('../assets/notebook-rain.js', import.meta.url), 'utf8');
const engine = readFileSync(new URL('../assets/notebook-rain-engine.js', import.meta.url), 'utf8');

function fixture({ reduced = false, width = 390, height = 844, ratio = 3, contextAvailable = true, surfaces = [], seasons = false } = {}) {
  const listeners = new Map(), pending = new Map(), steps = [], sizes = [];
  const root = { dataset: { ambientMotion: 'on' } };
  const document = { hidden: false, documentElement: root };
  document.querySelectorAll = selector => { assert.equal(selector, '[data-rain-obstacle]'); return surfaces; };
  const canvas = { dataset: {}, getBoundingClientRect: () => ({ width, height }), getContext: () => contextAvailable ? { setTransform() {} } : null };
  document.querySelector = selector => { assert.equal(selector, '[data-notebook-rain]'); return canvas; };
  let serial = 0, paints = 0, shakes = 0;
  const media = new Map();
  const emit = (target, name, event) => (listeners.get(target + ':' + name) ?? []).forEach(fn => fn(event));
  const listen = target => (name, fn) => {
    const key = target + ':' + name;
    listeners.set(key, [...(listeners.get(key) ?? []), fn]);
  };
  document.addEventListener = listen('document');
  document.dispatchEvent = event => emit('document', event.type, event);
  const forbidden = label => () => { throw new Error('Forbidden privacy API: ' + label); };
  const browser = {
    document, devicePixelRatio: ratio, queueMicrotask, CustomEvent: class { constructor(type) { this.type = type; } },
    addEventListener: listen('window'),
    requestAnimationFrame: fn => { pending.set(++serial, fn); return serial; },
    cancelAnimationFrame: id => pending.delete(id),
    matchMedia: query => {
      if (!media.has(query)) media.set(query, { matches: query.includes('reduced-motion') && reduced, addEventListener: listen(query) });
      return media.get(query);
    },
    ResizeObserver: class { observe() {} },
    getComputedStyle: () => ({ borderTopLeftRadius: '22px' }),
    MoirionRain: {
      LivingWorld: class {
        constructor(scene) { assert.equal(scene, 'rain'); }
        resize(w, h) { sizes.push([w, h]); }
        step(...args) { steps.push(args); }
      },
      paintLivingWorld: () => { paints++; },
    },
    fetch: forbidden('fetch'), XMLHttpRequest: forbidden('XMLHttpRequest'),
    WebSocket: forbidden('WebSocket'), EventSource: forbidden('EventSource'),
    navigator: new Proxy({}, { get: (_, name) => { throw new Error('Unexpected navigator access: ' + String(name)); } }),
  };
  if (seasons) browser.MoirionSeasons = {
    scenes: ['spring', 'summer', 'autumn', 'winter'],
    World: class { resize(w, h) { sizes.push([w, h]); } step(...args) { steps.push(args); } shake() { shakes++; return 1; } },
    paint: () => { paints++; },
  };
  for (const name of ['localStorage', 'sessionStorage', 'indexedDB']) Object.defineProperty(browser, name, { get: forbidden(name) });
  browser.window = browser;
  vm.runInNewContext(source, browser, { timeout: 1000 });
  return {
    canvas, document, root, pending, steps, sizes, get paints() { return paints; }, get shakes() { return shakes; },
    event: emit,
    preference(query, value) { media.get(query).matches = value; emit(query, 'change'); },
    frames(count, hz = 120, from = 0) {
      for (let n = 0; n < count; n++) {
        const jobs = [...pending.values()]; pending.clear();
        for (const fn of jobs) fn(from + n * 1000 / hz);
      }
    },
  };
}

test('local-only initialization and 120 Hz input keep one bounded <=30 fps loop', () => {
  const f = fixture();
  assert.equal(f.pending.size, 1);
  for (let i = 0; i < 5; i++) f.event('document', 'moirion-motion-change');
  assert.equal(f.pending.size, 1);
  f.frames(120);
  assert.ok(f.steps.length >= 20 && f.steps.length <= 31);
  for (const [seconds, gravity, obstacles] of f.steps) {
    assert.ok(seconds > 0 && seconds <= .05);
    assert.equal(gravity.x, 0); assert.equal(gravity.y, 0);
    assert.equal(obstacles.length, 0);
  }
});

test('hidden tabs stop and resume without simulating the hidden interval', () => {
  const f = fixture(); f.frames(2);
  f.document.hidden = true; f.event('document', 'visibilitychange');
  assert.equal(f.pending.size, 0); assert.equal(f.canvas.dataset.motion, 'still');
  const count = f.steps.length; f.frames(100); assert.equal(f.steps.length, count);
  f.document.hidden = false; f.event('document', 'visibilitychange'); f.frames(1, 30, 900000);
  assert.equal(f.steps.at(-1)[0], 1 / 30);
});

test('motion toggle works on compact and desktop layouts, including delayed notification', () => {
  for (const width of [390, 1440]) {
    const f = fixture({ width });
    f.root.dataset.ambientMotion = 'off';
    f.frames(1); assert.equal(f.pending.size, 0);
    f.root.dataset.ambientMotion = 'on'; f.event('document', 'moirion-motion-change');
    assert.equal(f.pending.size, 1);
  }
});

test('reduced motion, forced colors and print stop background motion', () => {
  const f = fixture({ reduced: true });
  assert.equal(f.pending.size, 0);
  f.preference('(prefers-reduced-motion: reduce)', false); assert.equal(f.pending.size, 1);
  f.preference('(forced-colors: active)', true); assert.equal(f.pending.size, 0);
  f.preference('(forced-colors: active)', false);
  f.event('window', 'beforeprint'); assert.equal(f.pending.size, 0);
  f.event('window', 'afterprint'); assert.equal(f.pending.size, 1);
});

test('back-forward cache lifecycle cancels and resumes a single loop', () => {
  const f = fixture(); f.event('window', 'pagehide'); assert.equal(f.pending.size, 0);
  f.event('window', 'pageshow'); f.event('window', 'pageshow'); assert.equal(f.pending.size, 1);
});

test('retina and ultrawide surfaces stay within 1.2 million backing pixels', () => {
  for (const [width, height] of [[390, 844], [844, 390], [1440, 900], [5120, 2880]]) {
    const f = fixture({ width, height });
    assert.ok(f.canvas.width * f.canvas.height <= 1200000);
    assert.deepEqual(f.sizes.at(-1), [width, height]);
  }
});

test('unsupported canvas leaves the complete document alone', () => {
  const f = fixture({ contextAvailable: false });
  assert.equal(f.pending.size, 0); assert.equal(f.steps.length, 0);
});

test('early input focus keeps rain alive without reading or retaining the field value', async () => {
  const f = fixture();
  f.document.activeElement = { matches: () => true, get value() { throw new Error('Input value must never be read'); } };
  f.event('document', 'focusin'); assert.equal(f.pending.size, 1);
  f.frames(60); assert.ok(f.steps.length > 0);
  f.document.activeElement = null; f.event('document', 'focusout');
  await Promise.resolve(); assert.equal(f.pending.size, 1);
});

test('unchanged layout notifications do not reset the canvas or resize the rain world', () => {
  const f = fixture();
  assert.equal(f.sizes.length, 1);
  f.event('window', 'resize'); f.frames(1);
  assert.equal(f.sizes.length, 1);
});

test('five scene choices replace state without adding animation loops or reading input', () => {
  const f = fixture({ seasons: true });
  f.document.activeElement = { get value() { throw new Error('Field read'); } };
  for (const scene of ['spring', 'summer', 'autumn', 'winter', 'rain']) {
    f.root.dataset.previewScene = scene; f.event('document', 'moirion-preview-scene');
    assert.equal(f.canvas.dataset.scene, scene); assert.equal(f.pending.size, 1);
    f.frames(5, 30); assert.equal(f.pending.size, 1);
  }
  for (const value of ['__proto__', 'constructor', 'not-a-scene']) {
    f.root.dataset.previewScene = value; f.event('document', 'moirion-preview-scene');
    assert.equal(f.canvas.dataset.scene, 'rain'); assert.equal(f.pending.size, 1);
  }
});

test('scene changes respect reduced motion and the owner motion toggle', () => {
  const f = fixture({ seasons: true, reduced: true });
  f.root.dataset.previewScene = 'winter'; f.event('document', 'moirion-preview-scene');
  assert.equal(f.pending.size, 0); assert.equal(f.canvas.dataset.scene, 'winter');
  f.preference('(prefers-reduced-motion: reduce)', false); assert.equal(f.pending.size, 1);
  f.root.dataset.ambientMotion = 'off'; f.event('document', 'moirion-motion-change');
  f.root.dataset.previewScene = 'summer'; f.event('document', 'moirion-preview-scene');
  assert.equal(f.pending.size, 0); assert.equal(f.canvas.dataset.scene, 'summer');
});

test('winter can be cleared by a button or blank-background gesture, never input or vertical scroll', () => {
  const f = fixture({ seasons: true });
  f.root.dataset.previewScene = 'winter'; f.event('document', 'moirion-preview-scene');
  f.event('document', 'moirion-preview-shake'); assert.equal(f.shakes, 1);
  const background = { matches: () => true, closest: () => null };
  const input = { matches: () => false, closest: () => ({}), get value() { throw new Error('Input read'); } };
  const event = (target, x, y, at) => ({ target, pointerId: 1, clientX: x, clientY: y, timeStamp: at });
  function move(target, vertical = false) {
    f.event('document', 'pointerdown', event(target, 100, 100, 0));
    for (const [i, x] of [150, 90, 160].entries()) f.event('document', 'pointermove', event(target, x, vertical ? 180 : 100, 100 + i * 100));
    f.event('document', 'pointerup');
  }
  move(input); assert.equal(f.shakes, 1);
  move(background, true); assert.equal(f.shakes, 1);
  move(background); assert.equal(f.shakes, 2);
  f.root.dataset.previewScene = 'rain'; f.event('document', 'moirion-preview-scene');
  f.event('document', 'moirion-preview-shake'); move(background); assert.equal(f.shakes, 2);
});

test('only explicit visible input surfaces shelter rain, never hidden tabs or navigation', () => {
  const visible = { closest: () => null, getBoundingClientRect: () => ({ x: 20, y: 600, width: 350, height: 100 }) };
  const hidden = { closest: () => ({}), getBoundingClientRect: () => { throw new Error('Hidden tab measured'); } };
  const f = fixture({ surfaces: [visible, hidden] }); f.frames(1);
  const obstacles = f.steps[0][2];
  assert.equal(obstacles.length, 1); assert.equal(obstacles[0].y, 600); assert.equal(obstacles[0].radius, 22);
});

test('imported pure engine is source-bound and runs without browser data APIs', () => {
  const receipt = JSON.parse(readFileSync(new URL('./rain-engine-source.json', import.meta.url), 'utf8'));
  assert.equal(createHash('sha256').update(engine).digest('hex'), receipt.artifactSHA256);
  const context = vm.createContext({ Math }); vm.runInContext(engine, context);
  const world = new context.MoirionRain.LivingWorld('rain', () => .47);
  world.resize(390, 844);
  for (let i = 0; i < 240; i++) world.step(1 / 30, { x: 0, y: 0 }, []);
  assert.ok(world.rain.particles.length > 0 && world.rain.particles.length <= 448);
  for (const p of world.rain.particles) assert.ok([p.x, p.y, p.vx, p.vy].every(Number.isFinite));
});

test('delivery denies location and background requests; three locales explain local rain', () => {
  const headers = readFileSync(new URL('../_headers', import.meta.url), 'utf8');
  assert.match(headers, /geolocation=\(\)/); assert.match(headers, /connect-src 'none'/);
  const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(index, /data-notebook-rain|notebook-rain-engine\.js/);
  assert.match(index, /data-app-preview/);
  const preview = readFileSync(new URL('../app-preview.html', import.meta.url), 'utf8');
  assert.match(preview, /data-notebook-rain aria-hidden="true"/);
  const notebook = readFileSync(new URL('../assets/app-preview.js', import.meta.url), 'utf8');
  assert.match(preview, /No location access or weather tracking/);
  assert.match(notebook, /위치 요청도, 날씨 추적도 없어요/);
  assert.match(notebook, /Sans accès à votre position ni suivi météo/);
});

function hostFixture() {
  const handlers = new Map(), frames = [], messages = [], observers = {};
  const root = { lang: 'en', dataset: { ambientMotion: 'on' } };
  const disclosure = { open: false, addEventListener: (name, fn) => handlers.set('disclosure:' + name, fn) };
  const holder = { children: [], concealed: false, closest(selector) { return selector === '.screen-gallery' ? disclosure : selector.startsWith('[inert]') && this.concealed ? {} : null; }, replaceChildren() { this.children = []; }, append(frame) { this.children.push(frame); } };
  const document = {
    hidden: false, documentElement: root,
    querySelector: selector => { assert.equal(selector, '[data-app-preview]'); return holder; },
    addEventListener: (name, fn) => handlers.set('document:' + name, fn),
    createElement: tag => {
      assert.equal(tag, 'iframe');
      const frame = { dataset: {}, attributes: {}, setAttribute(name, value) { this.attributes[name] = value; }, addEventListener(name, fn) { this[name] = fn; }, contentWindow: { postMessage: (value, target) => messages.push({ value, target }) } };
      frames.push(frame); return frame;
    },
  };
  const context = {
    document,
    MutationObserver: class { constructor(fn) { observers.locale = fn; } observe() {} },
    IntersectionObserver: class { constructor(fn) { observers.intersection = fn; } observe() {} },
  };
  vm.runInNewContext(readFileSync(new URL('../assets/app-preview-host.js', import.meta.url), 'utf8'), context);
  return { root, disclosure, holder, frames, messages, document, observers, event: (scope, name) => handlers.get(scope + ':' + name)() };
}

test('preview loads only on final disclosure opening and is destroyed on close', () => {
  const f = hostFixture(); assert.equal(f.frames.length, 0);
  f.disclosure.open = true; f.event('disclosure', 'toggle');
  assert.equal(f.frames.length, 1); assert.equal(f.holder.children.length, 1);
  assert.equal(f.frames[0].attributes.sandbox, 'allow-scripts');
  assert.match(f.frames[0].src, /app-preview\.html\?lang=en/);
  f.frames[0].load(); assert.equal(f.messages.at(-1).value.enabled, true);
  f.disclosure.open = false; f.event('disclosure', 'toggle'); assert.equal(f.holder.children.length, 0);
  f.disclosure.open = true; f.event('disclosure', 'toggle'); assert.equal(f.frames.length, 2);
  assert.notEqual(f.frames[0], f.frames[1]);
});

test('preview receives only a boolean motion message and stops off-screen, hidden or disabled', () => {
  const f = hostFixture(); f.disclosure.open = true; f.event('disclosure', 'toggle'); f.frames[0].load();
  f.observers.intersection([{ isIntersecting: false }]); assert.equal(f.messages.at(-1).value.enabled, false);
  f.observers.intersection([{ isIntersecting: true }]); assert.equal(f.messages.at(-1).value.enabled, true);
  f.document.hidden = true; f.event('document', 'visibilitychange'); assert.equal(f.messages.at(-1).value.enabled, false);
  f.document.hidden = false; f.root.dataset.ambientMotion = 'off'; f.event('document', 'moirion-motion-change');
  assert.equal(f.messages.at(-1).value.enabled, false);
  for (const { value } of f.messages) {
    assert.deepEqual(Object.keys(value).sort(), ['enabled', 'type']);
    assert.equal(typeof value.enabled, 'boolean'); assert.equal(value.type, 'moirion-preview-motion');
  }
});

test('language changes recreate the temporary preview with an allowlisted locale', () => {
  const f = hostFixture(); f.disclosure.open = true; f.event('disclosure', 'toggle');
  for (const [language, expected] of [['ko', 'ko'], ['fr', 'fr'], ['../../unexpected', 'en']]) {
    f.root.lang = language; f.observers.locale();
    assert.match(f.holder.children[0].src, new RegExp('lang=' + expected + '&'));
  }
});

test('a concealed final sheet cannot keep rain running behind earlier notebook pages', () => {
  const f = hostFixture(); f.disclosure.open = true; f.event('disclosure', 'toggle'); f.frames[0].load();
  assert.equal(f.messages.at(-1).value.enabled, true);
  f.holder.concealed = true; f.event('document', 'moirion-motion-change');
  assert.equal(f.messages.at(-1).value.enabled, false);
  f.holder.concealed = false; f.event('document', 'moirion-motion-change');
  assert.equal(f.messages.at(-1).value.enabled, true);
});

test('Cloudflare extensionless preview keeps the same connection and framing policy', () => {
  const headers = '\n' + readFileSync(new URL('../_headers', import.meta.url), 'utf8');
  for (const route of ['/app-preview.html', '/app-preview']) {
    const block = headers.split('\n' + route + '\n')[1]?.split(/\n(?=\S)/)[0];
    assert.ok(block, 'Missing canonical policy route: ' + route);
    assert.match(block, /connect-src 'none'/);
    assert.match(block, /frame-ancestors 'self'/);
    assert.match(block, /Cache-Control: no-store/);
  }
});
