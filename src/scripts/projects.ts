/* Projects: list + preview panel, ported from pick()/paintPh() in design/dive.html. */
import { mount, reducedMotion } from './lifecycle';
import './figma';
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
    const caseLink = document.getElementById('pjCase') as HTMLAnchorElement;
    const reduce = reducedMotion();
    const pj = panel.parentElement!;
    const narrow = matchMedia('(max-width:980px)');
    let cur = '', swapT = 0, hoverT = 0;

    /* Phones and tablets: the preview opens right under its row, so a tap never
       sends the reader away from the list. The tapped row stays where it was. */
    function place(before?: number) {
      const row = rows.find((r) => r.dataset.k === cur);
      if (narrow.matches && row) {
        if (row.nextElementSibling === panel) return;
        before ??= row.getBoundingClientRect().top;
        row.after(panel);
        window.scrollBy({ top: row.getBoundingClientRect().top - before, behavior: 'instant' });
      } else if (panel.parentElement !== pj) pj.append(panel);
    }

    /* only the showing clip plays, and never under reduced motion (its poster stands in) */
    function playVideo() {
      stage.querySelectorAll('video').forEach((v) => {
        if (!reduce && !v.closest<HTMLElement>('.pj-item')!.hidden) v.play().catch(() => {});
        else v.pause();
      });
    }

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
      rows.forEach((r) => { r.classList.toggle('on', r === row); if (r === row) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
      const fill = () => {
        items.forEach((it) => (it.hidden = it.dataset.k !== k));
        playVideo();
        name.textContent = row.dataset.name!;
        stack.textContent = row.dataset.stack!;
        link.hidden = !row.dataset.link;
        if (row.dataset.link) { link.href = row.dataset.link; linkTxt.textContent = row.dataset.label!; }
        caseLink.hidden = !row.dataset.case;
        if (row.dataset.case) caseLink.href = row.dataset.case;
      };
      clearTimeout(swapT);
      if (narrow.matches) {
        const before = row.getBoundingClientRect().top; // measured before the old preview changes height
        fill(); place(before);
        if (instant || reduce) return;
        stage.classList.add('out'); stage.getBoundingClientRect(); stage.classList.remove('out');
        return;
      }
      if (instant || reduce) { fill(); stage.classList.remove('out'); return; }
      stage.classList.add('out');
      swapT = window.setTimeout(() => { fill(); stage.getBoundingClientRect(); stage.classList.remove('out'); }, 120);
    }

    rows.forEach((r) => {
      const k = r.dataset.k!;
      /* Hover waits a beat, so passing over rows on the way to the panel's link
         doesn't change the project. Focus and click switch at once. */
      r.addEventListener('mouseenter', () => { clearTimeout(hoverT); hoverT = window.setTimeout(() => pick(k), 150); }, { signal });
      r.addEventListener('mouseleave', () => clearTimeout(hoverT), { signal });
      r.addEventListener('focus', () => pick(k), { signal });
      r.addEventListener('click', (e) => {
        e.preventDefault();
        clearTimeout(hoverT);
        pick(k);
        history.replaceState(history.state, '', `#${k}`);
      }, { signal });
    });
    window.addEventListener('themechange', paintPh, { signal });
    narrow.addEventListener('change', () => place(), { signal });
    window.addEventListener('resize', () => place(), { signal });

    paintPh();
    playVideo();
    const fromHash = location.hash.slice(1);
    cur = (rows.find((r) => r.classList.contains('on')) ?? rows[0]).dataset.k!;
    if (fromHash) pick(fromHash, true);
    place();
    return () => { clearTimeout(swapT); clearTimeout(hoverT); stage.querySelectorAll('video').forEach((v) => v.pause()); };
  },
);
