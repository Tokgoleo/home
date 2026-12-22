const nameToggle = document.querySelector('.name-toggle');
if (nameToggle) {
  nameToggle.addEventListener('click', () => {
    const showChinese = nameToggle.getAttribute('aria-pressed') !== 'true';
    nameToggle.setAttribute('aria-pressed', String(showChinese));
    nameToggle.setAttribute('aria-label', showChinese ? '刘 涵冰 — Show English name' : 'Hanbing Liu — Show Chinese name');
    nameToggle.querySelector('.name-english').setAttribute('aria-hidden', String(showChinese));
    nameToggle.querySelector('.name-chinese').setAttribute('aria-hidden', String(!showChinese));
  });
}

// Animate the new layout only when the viewport changes orientation.
const orientationQuery = matchMedia('(orientation: portrait)');
orientationQuery.addEventListener('change', ({ matches: portrait }) => {
  if (Math.min(innerWidth, innerHeight) > 600 ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const enter = (selector, transform) => {
    document.querySelectorAll(selector).forEach(element => {
      element.animate([
        { opacity: 0.35, transform },
        { opacity: 1, transform: 'none' }
      ], { duration: 320, easing: 'ease-out' });
    });
  };
  enter('.portrait', portrait ? 'translateX(24px)' : 'translateX(-24px)');
  enter('.publication-image', portrait ? 'translateX(-24px)' : 'translateX(24px)');
  enter('.bio, .name, .publication-copy', 'translateY(10px)');
});
