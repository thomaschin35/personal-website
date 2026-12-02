/**
 * Run page code on every Astro page load (first load and each client-side
 * navigation) and clean it up before the page is swapped out, so canvas loops,
 * observers and listeners never run twice.
 *
 * A page's script module may first load *during* a client-side navigation,
 * after that navigation's astro:page-load has fired, so setup also runs right
 * away when the page is already present.
 */
type Cleanup = () => void;

export function mount(when: () => boolean, setup: (signal: AbortSignal) => Cleanup | void) {
  let cleanup: Cleanup | void;
  let ctrl: AbortController | null = null;
  const start = () => {
    if (ctrl || !when()) return;
    ctrl = new AbortController();
    cleanup = setup(ctrl.signal);
  };
  document.addEventListener('astro:page-load', start);
  document.addEventListener('astro:before-swap', () => {
    if (!ctrl) return;
    ctrl.abort();
    ctrl = null;
    cleanup?.();
    cleanup = undefined;
  });
  if (document.readyState !== 'loading') start();
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
