/* Home: the dithered portrait and its depth gauge, ported from design/dive.html. */
import { mount, reducedMotion } from './lifecycle';
import { ZONES, hex, prepLum, renderTones, expandTones, type RGB, type LumOptions } from './dither';

/* Tuning: the less-grainy pass changes these values. */
export const PORTRAIT = {
  tones: 4,
  lum: { anchor: 0.3, contrast: 1.3, vignette: 0.5, saturation: 0.14 } satisfies LumOptions,
};

mount(
  () => !!document.getElementById('cv'),
  (signal) => {
    const root = document.documentElement;
    const cv = document.getElementById('cv') as HTMLCanvasElement;
    const ctx = cv.getContext('2d', { willReadFrequently: true })!;
    const W = cv.width, H = cv.height;
    const frame = document.getElementById('frame')!;
    const gauge = document.getElementById('gauge')!;
    const marker = document.getElementById('marker')!;
    const cap = document.getElementById('cap')!;
    const depthTxt = document.getElementById('depthTxt')!;
    const stops = [...gauge.querySelectorAll<HTMLButtonElement>('.stop')];
    const reduce = reducedMotion();
    let lum: Float32Array | null = null, zone = -1, anim = 0;

    function setZone(z: number) {
      if (z === zone) return;
      const down = z > zone, first = zone < 0;
      zone = z;
      const Z = ZONES[z];
      root.style.setProperty('--accent', Z.accent);
      frame.style.backgroundColor = Z.t[0];
      stops.forEach((b, i) => b.setAttribute('aria-pressed', String(i === z)));
      const stop = stops[z];
      marker.style.transform = `translateY(${stop.offsetTop + stop.offsetHeight / 2 - 4.5}px)`;
      cap.textContent = `${Z.name}: ${Z.note}.`;
      depthTxt.textContent = Z.m;
      window.dispatchEvent(new CustomEvent('zonechange', { detail: { zone: z } }));
      if (!lum) return;
      const out = renderTones(lum, W, H, expandTones(Z.t.map(hex) as RGB[], PORTRAIT.tones));
      cancelAnimationFrame(anim);
      if (reduce || first) { ctx.putImageData(out, 0, 0); return; }
      const t0 = performance.now(), dur = 460; // sweep follows the direction of travel
      const step = (now: number) => {
        const f = Math.min(1, (now - t0) / dur), rows = Math.ceil((1 - Math.pow(1 - f, 3)) * H);
        if (down) ctx.putImageData(out, 0, 0, 0, 0, W, rows);
        else ctx.putImageData(out, 0, 0, 0, H - rows, W, rows);
        if (f < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    }

    const themeZone = () => (root.dataset.theme === 'dark' ? 3 : 1);
    stops.forEach((b, i) => b.addEventListener('click', () => setZone(i), { signal }));
    window.addEventListener('themechange', () => setZone(themeZone()), { signal });

    setZone(themeZone());
    const im = new Image();
    im.onload = () => {
      if (signal.aborted) return;
      lum = prepLum(ctx, im, PORTRAIT.lum);
      const z = zone; zone = -1; setZone(z);
    };
    im.src = cv.dataset.src!;

    return () => {
      cancelAnimationFrame(anim);
      root.style.removeProperty('--accent');
    };
  },
);
