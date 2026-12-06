import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../assets/preview-seasons.js', import.meta.url), 'utf8');
function library() {
  const context = { window: {} };
  for (const name of ['document', 'navigator', 'fetch', 'XMLHttpRequest', 'localStorage', 'sessionStorage', 'indexedDB']) Object.defineProperty(context, name, { get() { throw new Error('Privacy access: ' + name); } });
  vm.runInNewContext(source, context);
  return context.window.MoirionSeasons;
}
function seeded() { let seed = 29; return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296); }
function paintContext() {
  const gradients = [], target = {};
  const commands = new Set(['save', 'restore', 'fillRect', 'beginPath', 'moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'closePath', 'fill', 'stroke', 'translate', 'rotate', 'scale', 'ellipse', 'arc']);
  const numeric = args => args.forEach(n => assert.ok(Number.isFinite(n)));
  const ctx = new Proxy(target, {
    get(_, name) {
      if (Object.hasOwn(target, name)) return target[name];
      if (name === 'createLinearGradient' || name === 'createRadialGradient') return (...args) => {
        numeric(args); const stops = []; gradients.push(stops);
        return { addColorStop(position, color) { assert.ok(position >= 0 && position <= 1); assert.match(color, /^#[0-9a-f]{6}([0-9a-f]{2})?$/i); stops.push([position, color]); } };
      };
      if (commands.has(name)) return (...args) => numeric(args);
      throw new Error('Unexpected canvas operation: ' + String(name));
    },
    set(_, name, value) {
      assert.ok(['fillStyle', 'strokeStyle', 'globalAlpha', 'lineWidth'].includes(name));
      if (name === 'globalAlpha') assert.ok(Number.isFinite(value) && value >= 0 && value <= 1);
      if (name === 'lineWidth') assert.ok(Number.isFinite(value) && value > 0);
      target[name] = value; return true;
    },
  });
  return { ctx, gradients };
}

test('all four seasons are deterministic, finite and bounded without browser data APIs', () => {
  const api = library();
  for (const scene of api.scenes) {
    const a = new api.World(scene, seeded()), b = new api.World(scene, seeded());
    a.resize(390, 844); b.resize(390, 844);
    for (let i = 0; i < 1200; i++) { a.step(1 / 30); b.step(1 / 30); }
    assert.equal(JSON.stringify(a), JSON.stringify(b));
    assert.ok(a.particles.length >= 14 && a.particles.length <= 62);
    for (const p of a.particles) {
      for (const value of Object.values(p)) assert.ok(Number.isFinite(value));
      assert.ok(p.x >= -32 && p.x <= a.width + 32);
      assert.ok(p.y >= -24 && p.y <= a.height + 24);
    }
  }
});

test('scene stepping clamps delayed time and rejects invalid dimensions without changing state', () => {
  const api = library();
  for (const scene of api.scenes) {
    const world = new api.World(scene, seeded()); world.resize(390, 844);
    const before = JSON.stringify(world);
    world.resize(NaN, 300); world.resize(0, 300); world.step(NaN); world.step(-1);
    assert.equal(JSON.stringify(world), before);
    world.step(10000); assert.equal(world.time, .05);
    const count = world.particles.length; world.resize(844, 390);
    assert.equal(world.particles.length, count);
    assert.equal(world.width, 844); assert.equal(world.height, 390);
  }
  assert.throws(() => new api.World('rain'), /Unknown/);
  assert.throws(() => new api.World('__proto__'), /Unknown/);
});

test('season painters are finite, never sample data, and do not mutate simulation state', () => {
  const api = library(), starts = [];
  for (const scene of api.scenes) {
    const world = new api.World(scene, seeded()); world.resize(390, 844); world.step(.04);
    const before = JSON.stringify(world), { ctx, gradients } = paintContext();
    api.paint(ctx, world); api.paint(ctx, world);
    assert.equal(JSON.stringify(world), before);
    assert.ok(gradients.length >= 6); starts.push(gradients[0][0][1]);
  }
  assert.equal(new Set(starts).size, 4);
});

test('snow accumulates within a bound, scatters upward and clears without unbounded bursts', () => {
  const api = library(), world = new api.World('winter', seeded()); world.resize(390, 844);
  const initial = world.snowArea;
  for (let i = 0; i < 900; i++) world.step(1 / 30);
  assert.ok(world.snowArea > initial && world.snowArea <= world.width * world.maxSnow);
  const before = world.snowArea, removed = world.shake(1);
  assert.equal(removed, before); assert.equal(world.snowArea, 0);
  assert.ok(world.burst.length >= 14 && world.burst.length <= 48);
  assert.ok(world.burst.every(p => p.vy < 0));
  const count = world.burst.length;
  for (let i = 0; i < 100; i++) assert.equal(world.shake(Infinity), 0);
  assert.equal(world.burst.length, count);
  const { ctx } = paintContext(); api.paint(ctx, world);
  for (let i = 0; i < 60; i++) world.step(1 / 30);
  assert.equal(world.burst.length, 0);
  const other = new api.World('autumn', seeded()); other.resize(390, 844); assert.equal(other.shake(), 0);
});

test('resizing retains settled snow area when the height cap is not reached', () => {
  const api = library(), world = new api.World('winter', seeded()); world.resize(390, 844);
  const area = world.snowArea; world.resize(844, 390);
  assert.ok(Math.abs(world.snowArea - area) < 1e-8);
});

test('autumn leaves land, retain their colours and accumulate within a shallow bounded floor', () => {
  const api = library(), world = new api.World('autumn', seeded()); world.resize(390, 844);
  const p = world.particles[0];
  p.x = 195; p.y = 843;
  const identity = { kind: p.kind, tone: p.tone, size: p.size };
  world.step(1 / 30);
  assert.equal(world.leafPile.length, 1, 'a leaf that reaches the floor must remain in the scene');
  for (const [key, value] of Object.entries(identity)) assert.equal(world.leafPile[0][key], value);
  assert.ok(world.leafPile[0].y >= 0 && world.leafPile[0].y <= world.maxLeafDepth);
  assert.ok(p.y < 0, 'the next falling leaf starts above the scene');
  const settledCount = world.leafBase.length;
  for (let i = 0; i < 600; i++) {
    world.particles[i % world.particles.length].y = world.height - 1;
    world.step(1 / 30);
  }
  assert.equal(world.leafBase.length, settledCount, 'the base layer is retained under new leaves');
  assert.equal(world.leafPile.length, 100);
  assert.ok(world.leafBase.length + world.leafPile.length <= 160);
  assert.ok(new Set([...world.leafBase, ...world.leafPile].map(p => p.tone)).size >= 5);
  assert.ok(world.leafProfile.every(n => n >= 0 && n <= world.maxLeafDepth));
  world.resize(844, 390); world.resize(280, 240);
  for (const leaf of [...world.leafBase, ...world.leafPile]) {
    for (const value of Object.values(leaf)) assert.ok(Number.isFinite(value));
    assert.ok(leaf.x >= 0 && leaf.x <= world.width);
    assert.ok(leaf.y >= 0 && leaf.y <= world.maxLeafDepth);
  }
  const before = JSON.stringify(world), {ctx} = paintContext();
  api.paint(ctx, world); assert.equal(JSON.stringify(world), before);
});

test('summer paints clear blue daylight and a warm sun, without changing the model', () => {
  const api = library(), world = new api.World('summer', seeded()); world.resize(390, 844);
  const {ctx, gradients} = paintContext(), before = JSON.stringify(world);
  api.paint(ctx, world);
  const sky = gradients[0].map(([, hex]) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));
  assert.ok(sky[0][2] > sky[0][0] + 60 && sky[0][1] > sky[0][0], 'zenith must be blue rather than the old green pool');
  assert.ok(gradients.some(stops => stops.some(([, hex]) => hex === '#fffdf3')), 'sun has a bright warm core');
  assert.equal(JSON.stringify(world), before);
});

function ui(locale) {
  const root = { dataset: {}, lang: 'en' }, events = [], listeners = new Map();
  function button(dataset) { return { dataset, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(name, fn) { this[name] = fn; } }; }
  const scenes = ['rain', 'spring', 'summer', 'autumn', 'winter'].map(scene => button({ scene }));
  const tabs = ['archive', 'write', 'talk'].map(tab => button({ tab }));
  const panels = tabs.map(t => ({ dataset: { panel: t.dataset.tab }, hidden: t.dataset.tab !== 'write' }));
  const forms = [{ addEventListener() {}, get value() { throw new Error('Draft read'); } }];
  const snowButton = button({}), status = { textContent: '' };
  const document = {
    documentElement: root, querySelector: selector => {
      if (selector === '[data-snow-shake]') return snowButton;
      if (selector === '[data-snow-status]') return status;
      assert.equal(selector, 'nav'); return { setAttribute() {} };
    },
    querySelectorAll: selector => ({ '[data-text]': [], '[data-placeholder]': [], '[data-tab]': tabs, '[data-panel]': panels, form: forms, '[data-scene]': scenes })[selector],
    addEventListener: (name, fn) => listeners.set('document:' + name, fn),
    dispatchEvent: event => { events.push(event.type); listeners.get('document:' + event.type)?.(event); },
  };
  const browser = { document, location: { search: '?lang=' + locale }, URLSearchParams,
    Event: class { constructor(type) { this.type = type; } }, CustomEvent: class { constructor(type) { this.type = type; } },
    MoirionSeasons: { scenes: ['spring', 'summer', 'autumn', 'winter'] },
    addEventListener: (name, fn) => listeners.set(name, fn), dispatchEvent: event => events.push(event.type),
  };
  for (const name of ['navigator', 'fetch', 'XMLHttpRequest', 'localStorage', 'sessionStorage', 'indexedDB']) Object.defineProperty(browser, name, { get() { throw new Error('Privacy access: ' + name); } });
  browser.window = browser; browser.parent = {};
  vm.runInNewContext(readFileSync(new URL('../assets/app-preview.js', import.meta.url), 'utf8'), browser);
  return { root, scenes, tabs, panels, events, snowButton, status, message: value => listeners.get('message')(value), parent: browser.parent };
}

test('season controls in all locales use explicit choices and survive page switches without collection', () => {
  for (const language of ['en', 'ko', 'fr']) {
    const f = ui(language); assert.equal(f.root.lang, language); assert.equal(f.root.dataset.previewScene, 'rain');
    for (const b of f.scenes) {
      b.click(); assert.equal(f.root.dataset.previewScene, b.dataset.scene);
      assert.equal(f.scenes.filter(x => x.attrs['aria-pressed'] === 'true').length, 1);
    }
    f.tabs[2].click(); assert.equal(f.panels[2].hidden, false); assert.equal(f.root.dataset.previewScene, 'winter');
    assert.equal(f.snowButton.hidden, false); f.snowButton.click(); assert.ok(f.events.includes('moirion-preview-shake'));
    assert.ok(f.events.includes('moirion-preview-scene'));
  }
});

test('preview accepts only boolean motion state from its exact parent window', () => {
  const f = ui('ko'); assert.equal(f.root.dataset.ambientMotion, 'off');
  for (const event of [{ source: {}, data: { type: 'moirion-preview-motion', enabled: true } }, { source: f.parent, data: { type: 'wrong', enabled: true } }, { source: f.parent, data: { type: 'moirion-preview-motion', enabled: 'true' } }]) {
    f.message(event); assert.equal(f.root.dataset.ambientMotion, 'off');
  }
  f.message({ source: f.parent, data: { type: 'moirion-preview-motion', enabled: true } });
  assert.equal(f.root.dataset.ambientMotion, 'on');
});

test('season controls and renderer remain confined to the disposable preview', () => {
  const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(index, /preview-seasons\.js|data-scene="/);
  const preview = readFileSync(new URL('../app-preview.html', import.meta.url), 'utf8');
  assert.equal((preview.match(/data-scene="/g) || []).length, 5);
  assert.match(preview, /preview-seasons\.js/);
  assert.match(readFileSync(new URL('./build-pages.mjs', import.meta.url), 'utf8'), /"preview-seasons\.js"/);
});
