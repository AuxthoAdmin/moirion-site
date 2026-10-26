/* Drag the brand's web address, never its image asset. */
(() => {
  document.querySelectorAll('[data-brand-link]').forEach((link) => {
    link.addEventListener('dragstart', (event) => {
      if (!event.dataTransfer) return;
      const url = link.dataset.brandLink;
      event.dataTransfer.clearData();
      event.dataTransfer.setData('text/uri-list', url);
      event.dataTransfer.setData('text/plain', url);
      event.dataTransfer.effectAllowed = 'link';
    });
  });
})();
