/* Ephemeral decorative rain only. No location, sensors, requests or storage. */
(() => {
  const canvas = document.querySelector('[data-notebook-rain]');
  if (!canvas || !window.MoirionRain) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  const { LivingWorld, paintLivingWorld } = window.MoirionRain;
  const world = new LivingWorld('rain');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const contrast = matchMedia('(forced-colors: active)');
  const root = document.documentElement;
  let frame = 0, previous = null, lastPaint = -Infinity;
  let printing = false, suspended = false, layoutPending = true;
  let obstacles = [];
  const focused = () => document.activeElement?.matches?.('textarea, input, [contenteditable="true"]') ?? false;
  const runnable = () => !document.hidden && !printing && !suspended
    && !reduced.matches && !contrast.matches && !focused() && root.dataset.ambientMotion !== 'off';

  function measure() {
    // A stable large viewport avoids following Safari's collapsing address bar.
    // It changes with real viewport/orientation changes, not document scroll.
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width), height = Math.max(1, rect.height);
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1_200_000 / (width * height)));
    canvas.width = Math.max(1, Math.floor(width * ratio));
    canvas.height = Math.max(1, Math.floor(height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    world.resize(width, height);
    obstacles = [...document.querySelectorAll('[data-rain-obstacle]')].filter(node => !node.closest('[hidden]')).map(node => {
      const r = node.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, radius: parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0 };
    }).filter(r => r.width >= 20 && r.height >= 20 && r.y < height && r.y + r.height > 0).slice(0, 24);
    layoutPending = false;
  }

  function paint() {
    if (layoutPending) measure();
    paintLivingWorld(ctx, world);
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
      if (layoutPending) measure();
      world.step(previous === null ? 1 / 30 : Math.min(.05, (now - previous) / 1000), { x: 0, y: 0 }, obstacles);
      paintLivingWorld(ctx, world);
      previous = now; lastPaint = now;
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (!runnable()) { stop(); paint(); return; }
    canvas.dataset.motion = 'running';
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function layout() {
    layoutPending = true;
    if (!runnable()) paint();
  }

  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(layout) : null;
  observer?.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('focusin', sync);
  document.addEventListener('focusout', () => queueMicrotask(sync));
  document.addEventListener('moirion-motion-change', sync);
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
  paint(); sync();
})();
