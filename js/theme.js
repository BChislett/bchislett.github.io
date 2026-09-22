// Three-state colour theme: system (no attribute) → light → dark. Persisted in localStorage.
const KEY = 'theme';
const ORDER = ['system', 'light', 'dark'];
const LABEL = { system: 'Auto', light: 'Light', dark: 'Dark' };
const root = document.documentElement;

const read = () => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
};
const write = (v) => {
  try {
    if (v === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, v);
  } catch {}
};
const apply = (v) => (v === 'system' ? root.removeAttribute('data-theme') : (root.dataset.theme = v));
const paint = (btn, v) => {
  btn.querySelector('.theme-toggle__label').textContent = LABEL[v];
  btn.setAttribute('aria-label', `Color theme: ${LABEL[v].toLowerCase()}. Activate to switch.`);
  btn.dataset.state = v;
};

for (const btn of document.querySelectorAll('.theme-toggle')) {
  let state = read();
  apply(state);
  paint(btn, state);
  btn.hidden = false; // hidden in markup so it never shows without JS
  btn.addEventListener('click', () => {
    state = ORDER[(ORDER.indexOf(state) + 1) % ORDER.length];
    write(state);
    apply(state);
    paint(btn, state);
  });
}
