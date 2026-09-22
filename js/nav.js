// Close the mobile menu after choosing an in-page link.
const menu = document.getElementById('site-nav');
menu?.addEventListener('click', (e) => {
  if (e.target.closest('a[href*="#"]') && menu.togglePopover && menu.matches(':popover-open')) menu.hidePopover();
});

// Mark the link whose target section is currently in view (nav on home, contents list on case studies).
const links = [...document.querySelectorAll('[data-spy] a[href^="#"]')];
if (links.length && 'IntersectionObserver' in window) {
  const byId = new Map(links.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const ids = [...byId.keys()];
  const inView = new Set();
  const io = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) inView[isIntersecting ? 'add' : 'delete'](target.id);
      const last = ids.findLast((id) => inView.has(id));
      links.forEach((a) => a.removeAttribute('aria-current'));
      if (last) byId.get(last).setAttribute('aria-current', 'true');
    },
    { rootMargin: '-20% 0px -40% 0px' },
  );
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  }
}
