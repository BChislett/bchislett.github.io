// Fallback for browsers without scroll-driven animations: fade .reveal elements in as they enter the viewport.
const nativeSupport = CSS.supports('animation-timeline: view()');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!nativeSupport && !calm && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.12 },
  );
  for (const el of document.querySelectorAll('.reveal')) {
    if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in'); // already on screen: no flicker
    else io.observe(el);
  }
  document.documentElement.classList.add('reveal-fallback');
}
