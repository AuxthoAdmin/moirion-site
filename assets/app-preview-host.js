/* Load only after the final sheet's app disclosure is opened. No visitor data. */
(() => {
  const holder = document.querySelector('[data-app-preview]');
  const disclosure = holder?.closest('.screen-gallery');
  if (!holder || !disclosure) return;
  let frame = null, visible = true;
  const language = () => ['en', 'ko', 'fr'].includes(document.documentElement.lang) ? document.documentElement.lang : 'en';
  const titles = { en: 'Explore the Moirion screen preview', ko: 'Moirion 화면 미리보기', fr: 'Explorer l’aperçu de Moirion' };

  function syncMotion() {
    frame?.contentWindow?.postMessage({
      type: 'moirion-preview-motion',
      enabled: disclosure.open && visible && !holder.closest('[inert], [aria-hidden="true"]') && !document.hidden && document.documentElement.dataset.ambientMotion !== 'off',
    }, '*'); // Exact sandboxed child Window; boolean only, never input contents.
  }

  function syncFrame() {
    if (!disclosure.open) {
      holder.replaceChildren(); // Destroy ephemeral text, canvas and its loop.
      frame = null;
      return;
    }
    const locale = language();
    if (frame?.dataset.language === locale) { syncMotion(); return; }
    holder.replaceChildren();
    frame = document.createElement('iframe');
    frame.title = titles[locale];
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.setAttribute('allow', "geolocation 'none'; camera 'none'; microphone 'none'; accelerometer 'none'; gyroscope 'none'; magnetometer 'none'");
    frame.dataset.language = locale;
    frame.src = `./app-preview.html?lang=${locale}&v=20261108-sky-leaves-1`;
    frame.addEventListener('load', syncMotion);
    holder.append(frame);
  }

  disclosure.addEventListener('toggle', syncFrame);
  document.addEventListener('visibilitychange', syncMotion);
  document.addEventListener('moirion-motion-change', syncMotion);
  new MutationObserver(syncFrame).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  const page = holder.closest('.credits-page');
  if (page) new MutationObserver(syncMotion).observe(page, { attributes: true, attributeFilter: ['inert', 'aria-hidden'] });
  if (typeof IntersectionObserver === 'function') new IntersectionObserver(entries => {
    visible = entries[0]?.isIntersecting ?? false;
    syncMotion();
  }).observe(holder);
  syncFrame();
})();
