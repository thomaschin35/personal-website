/* Theme toggle with the flood / drain wipe, ported from design/dive.html.
   The toggle buttons live in the persisted chrome, so this runs once. */
const root = document.documentElement;
const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('.theme')];

export const isDark = () => root.dataset.theme === 'dark';

function label() {
  const dark = isDark();
  buttons().forEach((b) => b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'));
}

function apply(dark: boolean) {
  root.dataset.theme = dark ? 'dark' : 'light';
  try {
    localStorage.setItem('theme', root.dataset.theme);
  } catch {}
  label();
  window.dispatchEvent(new CustomEvent('themechange', { detail: { dark } }));
}

let swapping = false;
document.addEventListener('astro:before-preparation', () => (swapping = true));
document.addEventListener('astro:page-load', () => {
  swapping = false;
  label();
});

function toggle() {
  if (swapping) return;
  const dark = !isDark();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) {
    apply(dark);
    return;
  }
  root.classList.remove('flood', 'drain');
  root.classList.add(dark ? 'flood' : 'drain');
  document
    .startViewTransition(() => apply(dark))
    .finished.finally(() => root.classList.remove('flood', 'drain'));
}

buttons().forEach((b) => b.addEventListener('click', toggle));
label();
