(() => {
  const preview = document.querySelector('.image-preview');
  const image = preview.querySelector('img');
  const controls = preview.querySelector('.photo-controls');
  const counter = controls.querySelector('[role="status"]');
  const photos = [...document.querySelectorAll('#memories [data-preview]')];
  let index = -1;
  let start;

  function show(trigger) {
    const thumbnail = trigger.querySelector('img');
    image.alt = thumbnail.alt;
    image.src = trigger.dataset.preview || thumbnail.currentSrc || thumbnail.src;
    index = photos.indexOf(trigger);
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

  preview.addEventListener('close', () => image.removeAttribute('src'));
})();

const memoriesToggle = document.querySelector('.memories-toggle');
const memoriesPhotos = document.getElementById('memories-photos');
memoriesToggle.hidden = false;
memoriesToggle.addEventListener('click', () => {
  memoriesPhotos.hidden = !memoriesPhotos.hidden;
  memoriesToggle.setAttribute('aria-expanded', String(!memoriesPhotos.hidden));
  memoriesToggle.title = memoriesPhotos.hidden ? 'Show photos' : 'Hide photos';
  memoriesToggle.setAttribute('aria-label', memoriesToggle.title);
});
