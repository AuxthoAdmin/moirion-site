/* Ephemeral decorative scenes only. No location, sensors, requests or storage. */
(() => {
  const canvas = document.querySelector('[data-notebook-rain]');
  if (!canvas || !window.MoirionRain) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  const { LivingWorld, paintLivingWorld } = window.MoirionRain;
  let world = new LivingWorld('rain'), scene = 'rain';
  let width = 0, height = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const contrast = matchMedia('(forced-colors: active)');
  const root = document.documentElement;
  let frame = 0, previous = null, lastPaint = -Infinity;
  let printing = false, suspended = false, layoutPending = true;
  let obstacles = [];
  const runnable = () => !document.hidden && !printing && !suspended
    && !reduced.matches && !contrast.matches && root.dataset.ambientMotion !== 'off';

  function measure() {
    // A stable large viewport avoids following Safari's collapsing address bar.
    // It changes with real viewport/orientation changes, not document scroll.
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return false;
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1_200_000 / (rect.width * rect.height)));
    const pixelsWide = Math.max(1, Math.floor(rect.width * ratio)), pixelsHigh = Math.max(1, Math.floor(rect.height * ratio));
    if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
    if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (width !== rect.width || height !== rect.height) {
      width = rect.width; height = rect.height; world.resize(width, height);
    }
    obstacles = [...document.querySelectorAll('[data-rain-obstacle]')].filter(node => !node.closest('[hidden]')).map(node => {
      const r = node.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, radius: parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0 };
    }).filter(r => r.width >= 20 && r.height >= 20 && r.y < height && r.y + r.height > 0).slice(0, 24);
    layoutPending = false;
    return true;
  }

  function paint() {
    if (layoutPending && !measure()) return;
    if (scene === 'rain') paintLivingWorld(ctx, world);
    else window.MoirionSeasons.paint(ctx, world);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0; previous = null; lastPaint = -Infinity;
    canvas.dataset.motion = 'still';
  }

  function tick(now) {
    frame = 0;
    if (!runnable()) { stop(); return; }
    // One bounded loop, at most 30 painted frames/s, including 120 Hz screens.
    if (now - lastPaint >= 1000 / 30) {
      if (layoutPending && !measure()) { stop(); return; }
      world.step(previous === null ? 1 / 30 : Math.min(.05, (now - previous) / 1000), { x: 0, y: 0 }, obstacles);
      paint();
      previous = now; lastPaint = now;
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (!runnable()) { stop(); if (layoutPending) paint(); return; }
    canvas.dataset.motion = 'running';
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function layout() {
    layoutPending = true;
    if (!runnable()) paint();
    else if (!frame) sync();
  }

  function changeScene() {
    const requested = root.dataset.previewScene;
    const next = window.MoirionSeasons?.scenes.includes(requested) ? requested : 'rain';
    if (next === scene) return;
    stop(); gesture = null; scene = next;
    world = scene === 'rain' ? new LivingWorld('rain') : new window.MoirionSeasons.World(scene);
    width = 0; height = 0; layoutPending = true;
    canvas.dataset.scene = scene;
    paint(); sync();
    if (runnable()) canvas.animate?.([{ opacity: .5 }, { opacity: 1 }], { duration: 650, easing: 'ease-out' });
  }

  function shakeSnow(strength = 1) {
    if (scene !== 'winter' || !world.shake?.(strength)) return;
    if (!runnable()) world.burst = [];
    paint();
    document.dispatchEvent(new CustomEvent('moirion-preview-snow-cleared'));
    if (runnable()) canvas.animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], { duration: 280, easing: 'ease-out' });
  }

  // Optional direct manipulation, only on blank winter background. Pointer
  // deltas live for this gesture only; no sensor, input value or history read.
  let gesture = null;
  document.addEventListener('pointerdown', event => {
    gesture = null;
    if (scene !== 'winter' || !event.target?.matches?.('.preview-shell, .preview-panel, .preview-intro, .preview-conversation')) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, sign: 0, changes: 0, travel: 0, at: event.timeStamp };
  }, { passive: true });
  document.addEventListener('pointermove', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    if (event.target?.closest?.('input, textarea, button, form, nav, article')) { gesture = null; return; }
    if (event.timeStamp - gesture.at > 1500 || Math.abs(event.clientY - gesture.y) > 48) { gesture = null; return; }
    const delta = event.clientX - gesture.x;
    if (Math.abs(delta) < 3) return;
    const sign = Math.sign(delta); gesture.travel += Math.abs(delta); gesture.x = event.clientX;
    if (gesture.sign && sign !== gesture.sign) gesture.changes++;
    gesture.sign = sign;
    if (gesture.changes >= 2 && gesture.travel > 80) { const strength = Math.min(1.8, gesture.travel / 100); gesture = null; shakeSnow(strength); }
  }, { passive: true });
  for (const name of ['pointerup', 'pointercancel']) document.addEventListener(name, () => { gesture = null; }, { passive: true });

  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(layout) : null;
  observer?.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('moirion-motion-change', sync);
  document.addEventListener('moirion-preview-scene', changeScene);
  document.addEventListener('moirion-preview-shake', () => shakeSnow());
  window.addEventListener('resize', layout, { passive: true });
  document.addEventListener('scroll', layout, { capture: true, passive: true });
  window.addEventListener('beforeprint', () => { printing = true; sync(); });
  window.addEventListener('afterprint', () => { printing = false; sync(); });
  window.addEventListener('pagehide', () => { suspended = true; stop(); });
  window.addEventListener('pageshow', () => { suspended = false; layoutPending = true; sync(); });
  for (const media of [reduced, contrast]) {
    if (media.addEventListener) media.addEventListener('change', sync);
    else media.addListener(sync);
  }
  canvas.dataset.scene = scene;
  paint(); sync();
})();
