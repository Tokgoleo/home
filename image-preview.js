(() => {
  const preview = document.querySelector('.image-preview');
  const image = preview.querySelector('.preview-frame img');
  const caption = preview.querySelector('#preview-caption');
  const captionText = caption.querySelector('#caption-text');
  const controls = preview.querySelector('.photo-controls');
  const counter = controls.querySelector('[role="status"]');
  const photos = [...document.querySelectorAll('#memories [data-preview]')];
  let index = -1;
  let start;

  const frame = image.parentElement;
  const loadingDelay = 150;
  const visibleImages = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      visibleImages.unobserve(target);
      if (target.complete) continue;
      const container = target.parentElement;
      const timer = setTimeout(() => {
        if (!target.complete) container.classList.add('is-loading');
      }, loadingDelay);
      const finish = () => {
        clearTimeout(timer);
        container.classList.remove('is-loading');
      };
      target.addEventListener('load', finish, { once: true });
      target.addEventListener('error', finish, { once: true });
    }
  });
  document.querySelectorAll('[data-preview] img').forEach(img => visibleImages.observe(img));

  let loadingTimer;
  function finishPreviewLoad() {
    clearTimeout(loadingTimer);
    frame.classList.remove('is-loading', 'show-thumbnail');
    frame.style.removeProperty('--thumbnail');
  }

  image.addEventListener('load', finishPreviewLoad);
  image.addEventListener('error', finishPreviewLoad);

  function show(trigger) {
    const thumbnail = trigger.querySelector('img');
    finishPreviewLoad();
    image.alt = thumbnail.alt;
    // Captions are optional and independent of the accessible image description.
    captionText.textContent = (trigger.dataset.caption ?? thumbnail.dataset.caption ?? '').trim();
    caption.hidden = !captionText.textContent;
    caption.scrollTop = 0;
    if (caption.hidden) image.removeAttribute('aria-describedby');
    else image.setAttribute('aria-describedby', captionText.id);

    image.src = trigger.dataset.preview || thumbnail.currentSrc || thumbnail.src;
    index = photos.indexOf(trigger);
    // Keep an available thumbnail visible until its full-size replacement arrives.
    if (!image.complete && thumbnail.complete && thumbnail.naturalWidth) {
      frame.style.setProperty('--thumbnail', 'url("' + thumbnail.currentSrc + '")');
      frame.classList.add('show-thumbnail');
    } else if (!image.complete) {
      loadingTimer = setTimeout(() => {
        if (!image.complete && preview.open) frame.classList.add('is-loading');
      }, loadingDelay);
    }
    frame.style.setProperty('--placeholder', trigger.style.getPropertyValue('--placeholder'));
    const width = thumbnail.getAttribute('width');
    const height = thumbnail.getAttribute('height');
    const ratio = width && height ? width + ' / ' + height : getComputedStyle(trigger).aspectRatio;
    frame.style.setProperty('--ratio', ratio);
    frame.style.setProperty('--max-width', width ? width + 'px' : '96vw');
    controls.hidden = index < 0;
    counter.textContent = controls.hidden ? '' : `${index + 1} / ${photos.length}`;
  }

  function step(delta) {
    show(photos[(index + delta + photos.length) % photos.length]);
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-preview]');
    if (!trigger) return;
    show(trigger);
    preview.showModal();
  });

  preview.addEventListener('click', event => {
    event.stopPropagation();
    const button = event.target.closest('[data-step]');
    if (button) step(Number(button.dataset.step));
    else if (event.target === preview || event.target.closest('.preview-close')) preview.close();
  });

  preview.addEventListener('keydown', event => {
    if (controls.hidden || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });

  image.addEventListener('touchstart', event => {
    start = !controls.hidden && event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  image.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
  });
  image.addEventListener('touchcancel', () => { start = null; });

  preview.addEventListener('close', () => {
    image.removeAttribute('src');
    finishPreviewLoad();
  });
})();

const memoriesToggle = document.querySelector('.memories-toggle');
const memoriesPhotos = document.getElementById('memories-photos');
memoriesToggle.hidden = false;
memoriesToggle.addEventListener('click', () => {
  memoriesPhotos.inert = !memoriesPhotos.inert;
  memoriesToggle.setAttribute('aria-expanded', String(!memoriesPhotos.inert));
  memoriesToggle.title = memoriesPhotos.inert ? 'Show photos' : 'Hide photos';
  memoriesToggle.setAttribute('aria-label', memoriesToggle.title);
});
