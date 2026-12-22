(() => {
  const preview = document.querySelector('.image-preview');
  const image = preview.querySelector('img');

  // Gallery thumbnails can supply a full-size URL in data-preview.
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-preview]');
    if (!trigger) return;
    const thumbnail = trigger.querySelector('img');
    image.alt = thumbnail.alt;
    image.src = trigger.dataset.preview || thumbnail.currentSrc || thumbnail.src;
    preview.showModal();
  });

  preview.addEventListener('click', event => {
    if (event.target === image) return;
    event.stopPropagation();
    preview.close();
  });

  preview.addEventListener('close', () => image.removeAttribute('src'));
})();
