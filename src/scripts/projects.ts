/* Projects: list + preview panel, ported from pick()/paintPh() in design/dive.html. */
import { mount, reducedMotion } from './lifecycle';
import { ZONES, hex, field, type RGB } from './dither';

mount(
  () => !!document.getElementById('pjList'),
  (signal) => {
    const root = document.documentElement;
    const list = document.getElementById('pjList')!;
    const stage = document.getElementById('pjStage')!;
    const panel = document.getElementById('pjPanel')!;
    const rows = [...list.querySelectorAll<HTMLAnchorElement>('.pj-row')];
    const items = [...stage.querySelectorAll<HTMLElement>('.pj-item')];
    const name = document.getElementById('pjName')!, stack = document.getElementById('pjStack')!;
    const link = document.getElementById('pjLink') as HTMLAnchorElement, linkTxt = document.getElementById('pjLinkTxt')!;
    const reduce = reducedMotion();
    let cur = '', swapT = 0;

    function paintPh() {
      const Z = ZONES[root.dataset.theme === 'dark' ? 3 : 1];
      const tones = Z.t.slice(0, 3).map(hex) as RGB[];
      stage.style.setProperty('--ph-ink', Z.t[3]);
      stage.querySelectorAll<HTMLCanvasElement>('.ph canvas').forEach((c) => c.getContext('2d')!.putImageData(field(c, tones), 0, 0));
    }

    function pick(k: string, instant = false) {
      if (k === cur) return;
      const row = rows.find((r) => r.dataset.k === k);
      if (!row) return;
      cur = k;
      rows.forEach((r) => r.classList.toggle('on', r === row));
      const fill = () => {
        items.forEach((it) => (it.hidden = it.dataset.k !== k));
        name.textContent = row.dataset.name!;
        stack.textContent = row.dataset.stack!;
        link.hidden = !row.dataset.link;
        if (row.dataset.link) { link.href = row.dataset.link; linkTxt.textContent = row.dataset.label!; }
      };
      clearTimeout(swapT);
      if (instant || reduce) { fill(); stage.classList.remove('out'); return; }
      stage.classList.add('out');
      swapT = window.setTimeout(() => { fill(); stage.getBoundingClientRect(); stage.classList.remove('out'); }, 120);
    }

    rows.forEach((r) => {
      const k = r.dataset.k!;
      r.addEventListener('mouseenter', () => pick(k), { signal });
      r.addEventListener('focus', () => pick(k), { signal });
      r.addEventListener('click', (e) => {
        e.preventDefault();
        pick(k);
        history.replaceState(history.state, '', `#${k}`);
        if (matchMedia('(max-width:980px)').matches) panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }, { signal });
    });
    window.addEventListener('themechange', paintPh, { signal });

    paintPh();
    const fromHash = location.hash.slice(1);
    cur = rows[0].dataset.k!;
    if (fromHash) pick(fromHash, true);
    return () => clearTimeout(swapT);
  },
);
