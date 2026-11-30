/* Home: hobby tiles dithered in the portrait's current depth zone. */
import { mount } from './lifecycle';
import { ZONES, hex, prepLum, renderTones, expandTones, field, fitCanvas, type RGB } from './dither';

const LUM = { contrast: 1.15, vignette: 0.1, saturation: 0.04, lift: 0.04 };

mount(
  () => !!document.getElementById('hobbyStrip'),
  (signal) => {
    const root = document.documentElement;
    const cvs = [...document.querySelectorAll<HTMLCanvasElement>('#hobbyStrip canvas')];
    const lums = new Map<HTMLCanvasElement, Float32Array>();
    const imgs = new Map<HTMLCanvasElement, HTMLImageElement>();
    const pressed = () => [...document.querySelectorAll('#gauge .stop')].findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    let zone = pressed();
    if (zone < 0) zone = root.dataset.theme === 'dark' ? 3 : 1;

    const draw = (cv: HTMLCanvasElement) => {
      const ctx = cv.getContext('2d', { willReadFrequently: true })!;
      const tones = ZONES[zone].t.map(hex) as RGB[];
      if (!cv.dataset.src) { ctx.putImageData(field(cv, tones, { depth: true }), 0, 0); return; }
      const lum = lums.get(cv);
      if (lum) ctx.putImageData(renderTones(lum, cv.width, cv.height, expandTones(tones, 6), 0.9), 0, 0);
    };
    const sample = (cv: HTMLCanvasElement) => {
      const im = imgs.get(cv);
      if (im?.complete && im.naturalWidth) {
        const ctx = cv.getContext('2d', { willReadFrequently: true })!;
        lums.set(cv, prepLum(ctx, im, { ...LUM, anchor: Number(cv.dataset.anchor ?? 0.4) }));
      }
      draw(cv);
    };

    for (const cv of cvs) {
      fitCanvas(cv, 4 / 5);
      if (cv.dataset.src) {
        const im = new Image();
        imgs.set(cv, im);
        im.onload = () => { if (!signal.aborted) sample(cv); };
        im.src = cv.dataset.src;
      }
      draw(cv);
    }

    window.addEventListener('zonechange', (e) => {
      zone = (e as CustomEvent<{ zone: number }>).detail.zone;
      cvs.forEach(draw);
    }, { signal });

    let rt = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(rt);
      rt = window.setTimeout(() => cvs.forEach((cv) => { if (fitCanvas(cv, 4 / 5)) sample(cv); }), 120);
    });
    ro.observe(document.getElementById('hobbyStrip')!);
    return () => { ro.disconnect(); clearTimeout(rt); };
  },
);
