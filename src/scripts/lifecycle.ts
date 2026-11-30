/**
 * Run page code on every Astro page load (first load and each client-side
 * navigation) and clean it up before the page is swapped out, so canvas loops,
 * observers and listeners never run twice.
 */
type Cleanup = () => void;

export function mount(when: () => boolean, setup: (signal: AbortSignal) => Cleanup | void) {
  let cleanup: Cleanup | void;
  let ctrl: AbortController | null = null;
  document.addEventListener('astro:page-load', () => {
    if (!when()) return;
    ctrl = new AbortController();
    cleanup = setup(ctrl.signal);
  });
  document.addEventListener('astro:before-swap', () => {
    if (!ctrl) return;
    ctrl.abort();
    ctrl = null;
    cleanup?.();
    cleanup = undefined;
  });
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
