document.querySelectorAll('.publications').forEach(carousel => {
  const itemLabel = carousel.dataset.itemLabel || 'publication';
  const cards = [...carousel.querySelectorAll('.publication-card')];
  const descriptions = cards.map(card => setupDescription(card.querySelector('.paper-description')));
  const counter = carousel.querySelector('.publication-counter');
  const controls = carousel.querySelector('.publication-controls');
  const dots = cards.map((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Show ${itemLabel} ${index + 1}: ${card.querySelector('.papertitle').textContent.trim()}`);
    button.addEventListener('click', () => show(index));
    controls.append(button);
    return button;
  });
  let current = 0;

  function show(index) {
    const next = (index + cards.length) % cards.length;
    // A hidden slide still contributes to the height of the shared grid.
    if (next !== current) descriptions[current]?.collapse();
    current = next;
    cards.forEach((card, i) => {
      const offset = (i - current + cards.length) % cards.length;
      card.classList.toggle('is-active', offset === 0);
      card.classList.toggle('is-next', offset === 1);
      card.classList.toggle('is-prev', offset === cards.length - 1);
      card.inert = offset !== 0;
      card.setAttribute('aria-hidden', String(offset !== 0));
      card.setAttribute('aria-label', `${i + 1} of ${cards.length}`);
      card.setAttribute('aria-roledescription', 'slide');
    });
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
    counter.textContent = `${current + 1} / ${cards.length}`;
  }

  function followHash(hash = location.hash) {
    const index = cards.findIndex(card =>
      [...card.querySelectorAll('[id]')].some(el => `#${el.id}` === hash));
    if (index >= 0) show(index);
  }

  carousel.classList.add('is-enhanced');
  carousel.querySelector('.publication-controls').hidden = false;
  carousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    // Keep focus outside a slide before that slide becomes inert.
    if (event.target.closest('.publication-card')) carousel.focus({ preventScroll: true });
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });

  let touchStart = null;
  carousel.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  carousel.addEventListener('touchend', event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      show(current + (dx < 0 ? 1 : -1));
    }
    touchStart = null;
  }, { passive: true });
  carousel.addEventListener('touchcancel', () => { touchStart = null; });
  window.addEventListener('hashchange', () => followHash());
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) followHash(link.getAttribute('href'));
  });
  show(0);
  followHash();
});

function setupDescription(paragraph) {
  if (!paragraph) return;
  const card = paragraph.closest('.publication-card');
  const stage = card.parentElement;
  const parts = [...card.querySelectorAll('[data-preview], .paper-metadata, .paper-details')];
  const [summary, abstract] = paragraph.children;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'abstract-toggle';
  toggle.setAttribute('aria-controls', abstract.id);
  paragraph.append('\u00a0', toggle);

  function render(expanded) {
    card.classList.toggle('is-expanded', expanded);
    summary.hidden = expanded;
    abstract.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', expanded ? 'Collapse' : 'Expand');
  }

  const timing = { duration: 360, easing: 'ease-in-out' };
  let animations = [];
  function stopAnimations() {
    animations.forEach(animation => animation.cancel());
    animations = [];
  }

  toggle.addEventListener('click', () => {
    const from = stage.getBoundingClientRect();
    const before = parts.map(part => part.getBoundingClientRect());
    stopAnimations();
    const expanding = abstract.hidden;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    render(expanding);
    if (!expanding && paragraph.getBoundingClientRect().top < 0) {
      paragraph.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'instant' : 'smooth' });
    }
    if (reducedMotion) return;

    // Move each block from its previous position without stretching text or images.
    const after = parts.map(part => part.getBoundingClientRect());
    const to = stage.getBoundingClientRect();
    // Keep the final row sizes while the card border follows the stage height.
    const rows = getComputedStyle(card).gridTemplateRows;
    animations = parts.map((part, i) => {
      const dy = (before[i].top - from.top) - (after[i].top - to.top);
      const start = { transform: 'translateY(' + dy + 'px)' };
      if (part.classList.contains('paper-details')) {
        start.opacity = 0.35;
        const inset = Math.max(0, before[i].left - after[i].left);
        start.clipPath = 'inset(0 0 0 ' + inset + 'px)';
      }
      return part.animate([start, { transform: 'none', opacity: 1, clipPath: 'inset(0)' }], timing);
    });
    const layout = { gridTemplateRows: rows, alignContent: 'start', overflow: 'clip' };
    animations.push(card.animate([layout, layout], timing));
    animations.push(stage.animate([
      { height: from.height + 'px', overflow: 'clip' },
      { height: to.height + 'px', overflow: 'clip' }
    ], timing));
  });

  render(false);
  return {
    collapse() {
      stopAnimations();
      render(false);
    }
  };
}
