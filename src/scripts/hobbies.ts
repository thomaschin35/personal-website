/* Hobbies: the scuba band descends, light to dark, the first time it scrolls in.
   Ported from descend() in design/dive.html. */
import { mount, reducedMotion } from './lifecycle';
import { hex, field, type RGB } from './dither';

const OCEAN = ['#03070D', '#0B3138', '#1C6F76', '#5DB8B5'].map(hex) as RGB[];

mount(
  () => !!document.querySelector('#hbBody .band canvas'),
  () => {
    const band = document.querySelector<HTMLCanvasElement>('#hbBody .band canvas')!;
    const c = band.getContext('2d')!, H = band.height;
    const img = field(band, OCEAN, { depth: true });
    let raf = 0;
    const descend = () => {
      if (reducedMotion()) { c.putImageData(img, 0, 0); return; }
      const t0 = performance.now(), dur = 900;
      const step = (now: number) => {
        const f = Math.min(1, (now - t0) / dur), rows = Math.ceil((1 - Math.pow(1 - f, 3)) * H);
        c.putImageData(img, 0, 0, 0, 0, band.width, rows);
        if (f < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { descend(); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(band);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  },
);
