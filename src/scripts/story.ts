/* Story: the scroll-driven dotted globe, ported from design/story.html.
   Behaviour is unchanged; the editor props became constants and the content
   now comes from src/content/story.json via #story-data. */
import { mount, reducedMotion } from './lifecycle';

interface Stop { c: string; t: string; lat: number; lon: number; moves: number; countries: number; km: number }
type V3 = [number, number, number];

const DOT_SIZE = 2;
const AUTO_ROTATE = true;
const D2R = Math.PI / 180;
let landCache: Promise<number[][]> | null = null;
const loadLand = () =>
  (landCache ??= fetch('/land-dots.json')
    .then((r) => r.json())
    .then((a: [number, number][]) => a.map(([la, lo]) => { const f = la * D2R; return [f, lo * D2R, Math.sin(f), Math.cos(f), Math.sin(f)]; }))
    .catch(() => { landCache = null; return []; }));

mount(
  () => !!document.getElementById('globe'),
  (signal) => {
    const root = document.documentElement;
    const reduce = reducedMotion();
    const $ = (id: string) => document.getElementById(id)!;
    const CH: Stop[] = JSON.parse($('story-data').textContent!);
    const on = <K extends keyof WindowEventMap>(t: EventTarget, type: K | string, fn: (e: any) => void, opts: AddEventListenerOptions = {}) =>
      t.addEventListener(type, fn, { ...opts, signal });

    /* ---------- colours ---------- */
    let col = { land: '', landA: 0.55, line: '', accent: '', bg: '', dark: false };
    function readColors() {
      const dark = root.dataset.theme === 'dark', cs = getComputedStyle(root);
      col = { land: dark ? '#A9B8BA' : cs.getPropertyValue('--ink').trim(), landA: dark ? 0.9 : 0.55, line: cs.getPropertyValue('--line').trim(), accent: cs.getPropertyValue('--accent').trim(), bg: cs.getPropertyValue('--bg').trim(), dark };
    }

    /* ---------- globe ---------- */
    const cv = $('globe') as HTMLCanvasElement, ctx = cv.getContext('2d')!, gw = $('gw'), pulse = $('pulse'), stage = $('stage');
    let land: number[][] = [], GS = 600, DPR = 1;
    const cam = { lat: CH[0].lat, lon: CH[0].lon, z: 1 };
    let target = { lat: CH[0].lat, lon: CH[0].lon, z: 1 };
    let active = -1, drawn = 0, arcT = 1, arcIdx = -1, showAll = false, lapped = false;
    const vec = (lat: number, lon: number): V3 => { const a = lat * D2R, b = lon * D2R; return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)]; };
    const ll = (v: V3) => [Math.asin(Math.max(-1, Math.min(1, v[2]))) / D2R, Math.atan2(v[1], v[0]) / D2R];
    function slerp(a: V3, b: V3, t: number): V3 {
      const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), w = Math.acos(d);
      if (w < 1e-6) return [...a] as V3;
      const s = Math.sin(w), k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s;
      return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
    }
    const ARCS = CH.slice(1).map((c, i) => {
      const a = vec(CH[i].lat, CH[i].lon), b = vec(c.lat, c.lon), pts: number[][] = [];
      for (let k = 0; k <= 64; k++) { const t = k / 64, [la, lo] = ll(slerp(a, b, t)); pts.push([la * D2R, lo * D2R, 1 + 0.12 * Math.sin(Math.PI * t)]); }
      const mid = ll(slerp(a, b, 0.5)), w = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
      return { pts, mid: { lat: mid[0], lon: mid[1], z: 1 - (0.22 * w) / Math.PI } };
    });

    function size() {
      const s = gw.offsetWidth; GS = s; DPR = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(s * DPR); cv.height = Math.round(s * DPR);
    }
    let hits: { i: number; X: number; Y: number }[] = [];
    function draw() {
      if (!GS) return;
      const W = GS, c = W / 2, R = (W / 2) * 0.86 * cam.z;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, W);
      const f0 = cam.lat * D2R, l0 = cam.lon * D2R, sf0 = Math.sin(f0), cf0 = Math.cos(f0);
      const pr = (f: number, l: number) => { const cf = Math.cos(f), dl = l - l0, cd = Math.cos(dl); return [cf * Math.sin(dl), cf0 * Math.sin(f) - sf0 * cf * cd, sf0 * Math.sin(f) + cf0 * cf * cd]; };
      /* rim + graticule */
      ctx.lineWidth = 1; ctx.strokeStyle = col.line; ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = col.dark ? 0.9 : 0.8; ctx.beginPath();
      const seg = (f: number, l: number, first: boolean) => { const p = pr(f, l); if (p[2] <= 0) return true; const x = c + R * p[0], y = c - R * p[1]; if (first) ctx.moveTo(x, y); else ctx.lineTo(x, y); return false; };
      for (let la = -60; la <= 60; la += 30) { let brk = true; for (let lo = -180; lo <= 180; lo += 3) brk = seg(la * D2R, lo * D2R, brk); }
      for (let lo = -180; lo < 180; lo += 30) { let brk = true; for (let la = -90; la <= 90; la += 3) brk = seg(la * D2R, lo * D2R, brk); }
      ctx.stroke();
      /* land dots: square, pixel-snapped, fading toward the rim */
      ctx.fillStyle = col.land; const s = Math.max(1, DOT_SIZE * Math.min(1, Math.max(0.55, R / 280))), h = s / 2;
      for (let i = 0; i < land.length; i++) {
        const d = land[i], dl = d[1] - l0, cd = Math.cos(dl), cc = sf0 * d[2] + cf0 * d[3] * cd; if (cc <= 0) continue;
        ctx.globalAlpha = col.landA * (0.25 + 0.75 * cc);
        ctx.fillRect(Math.round(c + R * d[3] * Math.sin(dl) - h), Math.round(c - R * (cf0 * d[4] - sf0 * d[3] * cd) - h), s, s);
      }
      /* arcs */
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const nArcs = showAll ? ARCS.length : drawn;
      const arcPath = (A: (typeof ARCS)[number], upto: number) => {
        let open = false, last: number[] | null = null; const n = Math.round(upto * 64); ctx.beginPath();
        for (let k = 0; k <= n; k++) {
          const [f, l, lift] = A.pts[k], p = pr(f, l), x = p[0] * lift, y = p[1] * lift, vis = p[2] > 0 || Math.hypot(x, y) > 1;
          const X = c + R * x, Y = c - R * y;
          if (vis) { if (!open) { ctx.moveTo(X, Y); open = true; } else ctx.lineTo(X, Y); last = [X, Y]; } else open = false;
        }
        ctx.stroke(); return last;
      };
      ctx.strokeStyle = col.accent; ctx.lineWidth = 2;
      for (let i = 0; i < nArcs; i++) {
        const cur = i === arcIdx && !showAll; ctx.globalAlpha = cur ? 1 : 0.45; const tip = arcPath(ARCS[i], cur ? arcT : 1);
        if (cur && arcT < 1 && tip) {
          ctx.globalAlpha = 1; ctx.fillStyle = col.accent; ctx.beginPath(); ctx.arc(tip[0], tip[1], 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = 1.5; ctx.strokeStyle = col.bg; ctx.stroke(); ctx.strokeStyle = col.accent; ctx.lineWidth = 2;
        }
      }
      /* cities visited so far */
      const upto = showAll ? CH.length - 1 : Math.max(0, active); hits = [];
      ctx.globalAlpha = 1; ctx.fillStyle = col.accent;
      for (let i = 0; i <= upto; i++) {
        const C = CH[i]; if (i === upto && arcIdx === i - 1 && arcT < 1 && !showAll) continue;
        const p = pr(C.lat * D2R, C.lon * D2R); if (p[2] <= 0) continue; const X = c + R * p[0], Y = c - R * p[1];
        ctx.beginPath(); ctx.arc(X, Y, 3.2, 0, Math.PI * 2); ctx.fill(); hits.push({ i, X, Y });
      }
      /* the current city's ring is a CSS animation, so the canvas can sit still */
      const cur = showAll ? CH.length - 1 : Math.max(0, active), cp = cur >= 0 ? pr(CH[cur].lat * D2R, CH[cur].lon * D2R) : null;
      const ringOn = !!cp && cp[2] > 0.05 && !(arcIdx === cur - 1 && arcT < 1);
      pulse.classList.toggle('show', ringOn);
      if (ringOn && cp) { pulse.style.left = c + R * cp[0] + 'px'; pulse.style.top = c - R * cp[1] + 'px'; }
    }

    /* ---------- animation loop: runs only while something moves ---------- */
    type Tween = { from: typeof cam; dl: number; to: typeof cam; t0: number; dur: number; then?: () => void };
    let raf = 0, tw: Tween | null = null, arcAnim: { t0: number; dur: number } | null = null;
    let drag: { x: number; y: number; moved: number; t: number } | null = null, inertia: { vx: number; vy: number } | null = null;
    let lastT = 0, visible = true, idle = true, returnT = 0;
    const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const wrap = (d: number) => (((d % 360) + 540) % 360) - 180;
    function tweenTo(to: typeof cam, dur: number, then?: () => void, lap = false) {
      const from = { ...cam }, dl = wrap(to.lon - from.lon) + (lap ? 360 : 0);
      if (reduce || dur <= 0) { Object.assign(cam, { lat: to.lat, lon: from.lon + dl, z: to.z }); tw = null; then?.(); kick(); return; }
      tw = { from, dl, to, t0: performance.now(), dur, then }; kick();
    }
    function kick() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); }
    function loop(now: number) {
      raf = 0; const dt = Math.min(64, now - (lastT || now)); lastT = now; let more = false;
      if (tw) {
        const f = Math.min(1, (now - tw.t0) / tw.dur), e = easeIO(f);
        cam.lat = tw.from.lat + (tw.to.lat - tw.from.lat) * e; cam.lon = tw.from.lon + tw.dl * e; cam.z = tw.from.z + (tw.to.z - tw.from.z) * e;
        if (f >= 1) { const th = tw.then; tw = null; th?.(); }
        more = more || !!tw;
      }
      if (arcAnim) { const f = Math.min(1, (now - arcAnim.t0) / arcAnim.dur); arcT = 1 - Math.pow(1 - f, 2); if (f >= 1) { arcT = 1; arcAnim = null; } else more = true; }
      if (inertia && !drag) {
        cam.lon -= inertia.vx * dt; cam.lat = Math.max(-80, Math.min(80, cam.lat + inertia.vy * dt)); inertia.vx *= 0.92; inertia.vy *= 0.92;
        if (Math.abs(inertia.vx) + Math.abs(inertia.vy) < 0.002) { inertia = null; returnT = now + 500; } else more = true;
      }
      if (returnT && now >= returnT && !drag) { returnT = 0; tweenTo(target, 900); more = true; } else if (returnT) more = true;
      if (idle && AUTO_ROTATE && !reduce && !drag && !tw && active < 0) { cam.lon += (3 * dt) / 1000; more = true; }
      if (counter) more = tickCounters(now) || more;
      draw(); if (more) kick();
    }
    const vis = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) kick(); });
    vis.observe(stage);
    on(document, 'visibilitychange', () => { lastT = 0; kick(); });

    /* ---------- drag to spin, hover a city, click to jump ---------- */
    const local = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) * GS) / r.width, ((e.clientY - r.top) * GS) / r.height]; };
    const tip = $('gtip');
    function hitAt(x: number, y: number) { let best: (typeof hits)[number] | null = null, bd = 12; hits.forEach((h) => { const d = Math.hypot(h.X - x, h.Y - y); if (d < bd) { bd = d; best = h; } }); return best as (typeof hits)[number] | null; }
    on(cv, 'pointerdown', (e: PointerEvent) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, moved: 0, t: performance.now() }; inertia = null; returnT = 0; tw = null; cv.setPointerCapture(e.pointerId); });
    on(cv, 'pointermove', (e: PointerEvent) => {
      if (drag) {
        const r = cv.getBoundingClientRect(), R = (r.width / 2) * 0.86 * cam.z, dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now(), dt = Math.max(8, now - drag.t);
        drag.moved += Math.abs(dx) + Math.abs(dy); if (drag.moved > 4) cv.classList.add('dragging');
        const vx = dx / R / D2R, vy = dy / R / D2R; cam.lon -= vx; cam.lat = Math.max(-80, Math.min(80, cam.lat + vy));
        inertia = { vx: vx / dt, vy: vy / dt }; drag.x = e.clientX; drag.y = e.clientY; drag.t = now; tip.classList.remove('show'); draw(); return;
      }
      const [x, y] = local(e), h = hitAt(x, y); cv.classList.toggle('hot', !!h);
      if (h) { const C = CH[h.i]; tip.textContent = C.c + ' · ' + C.t; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; tip.classList.add('show'); } else tip.classList.remove('show');
    });
    on(cv, 'pointerleave', () => { tip.classList.remove('show'); cv.classList.remove('hot'); });
    const endDrag = (e: PointerEvent) => {
      if (!drag) return; const moved = drag.moved; drag = null; cv.classList.remove('dragging');
      if (moved < 5) {
        inertia = null; const [x, y] = local(e), h = hitAt(x, y);
        if (h) { const C = CH[h.i]; let to = h.i; for (let i = 0; i <= Math.max(active, 0); i++) if (CH[i].c === C.c) to = i; goTo(to); }
        returnT = performance.now() + 400; kick(); return;
      }
      if (reduce) inertia = null; if (!inertia) returnT = performance.now() + 600; kick();
    };
    on(cv, 'pointerup', endDrag); on(cv, 'pointercancel', endDrag);
    function goTo(i: number) { document.getElementById('ch-' + (i + 1))?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }

    /* ---------- counters ---------- */
    const sM = $('sMoves'), sC = $('sCountries'), sK = $('sKm'); let shown = [0, 0, 0];
    let counter: { from: number[]; to: number[]; t0: number; dur: number } | null = null;
    const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
    function setCounters(i: number) {
      const to = i < 0 ? [0, 0, 0] : [CH[i].moves, CH[i].countries, CH[i].km];
      if (reduce) { shown = to; sM.textContent = String(to[0]); sC.textContent = String(to[1]); sK.textContent = fmt(to[2]); return; }
      counter = { from: shown.slice(), to, t0: performance.now(), dur: 700 }; kick();
    }
    function tickCounters(now: number) {
      const c = counter!, f = Math.min(1, (now - c.t0) / c.dur), e = 1 - Math.pow(1 - f, 3), v = c.from.map((a, k) => a + (c.to[k] - a) * e);
      sM.textContent = String(Math.round(v[0])); sC.textContent = String(Math.round(v[1])); sK.textContent = fmt(Math.round(v[2] / 100) * 100); shown = v;
      if (f >= 1) { shown = c.to.slice(); counter = null; return false; }
      return true;
    }

    /* ---------- chapters: the one nearest the middle of the screen is active ---------- */
    const arts = [...document.querySelectorAll<HTMLElement>('.journey .ch')], chips = [...document.querySelectorAll<HTMLButtonElement>('.journey .chip')];
    chips.forEach((b) => on(b, 'click', () => goTo(+b.dataset.go!)));
    const label = (i: number) => (i < 0 ? `Globe centred on ${CH[0].t}` : i === 0 ? `Globe showing ${CH[0].t}, where the route starts` : `Globe showing the move from ${CH[i - 1].t} to ${CH[i].t}`);
    function setActive(i: number) {
      if (i === active) return; const prev = active; active = i; showAll = false;
      arts.forEach((a, k) => a.classList.toggle('on', k === i));
      chips.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (i >= 0 && innerWidth < 900) { const b = chips[i], ce = b.parentElement!; ce.scrollTo({ left: b.offsetLeft - ce.clientWidth / 2 + b.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' }); }
      cv.setAttribute('aria-label', label(i)); setCounters(i); inertia = null; returnT = 0;
      if (i < 0) { drawn = 0; arcIdx = -1; arcT = 1; target = { lat: CH[0].lat, lon: cam.lon, z: 1 }; tweenTo({ lat: CH[0].lat, lon: cam.lon, z: 1 }, 600); return; }
      const C = CH[i]; target = { lat: C.lat, lon: C.lon, z: 1 };
      if (i === prev + 1 && i > 0 && !reduce) { // the next move: fly the arc, then settle on the city
        drawn = i; arcIdx = i - 1; arcT = 0; arcAnim = { t0: performance.now(), dur: 900 };
        tweenTo(ARCS[i - 1].mid, 900, () => { if (active === i) tweenTo(target, 700); });
      } else { drawn = i; arcIdx = i - 1; arcT = 1; arcAnim = null; tweenTo(target, reduce ? 0 : 1100); }
    }
    function setFinale() {
      active = CH.length; showAll = true; arcIdx = -1; arcT = 1; drawn = ARCS.length; arts.forEach((a) => a.classList.remove('on'));
      chips.forEach((b) => b.removeAttribute('aria-current')); setCounters(CH.length - 1);
      cv.setAttribute('aria-label', `Globe showing the whole route, from ${CH[0].t} to ${CH[CH.length - 1].t}`);
      const L = CH[CH.length - 1]; target = { lat: L.lat - 4, lon: L.lon + 12, z: 0.86 };
      if (reduce) tweenTo(target, 0); else { tweenTo(target, lapped ? 1200 : 4200, undefined, !lapped); lapped = true; }
    }
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return; const el = e.target as HTMLElement;
        if (el.id === 'introPad') setActive(-1); else if (el.id === 'finale') setFinale(); else setActive(+el.dataset.i!);
      });
    }, { rootMargin: '-50% 0px -50% 0px' });
    [$('introPad'), ...arts, $('finale')].forEach((el) => io.observe(el));

    /* ---------- scroll: the globe moves aside over the first screen ---------- */
    const hero = $('hero'), stats = $('stats'), chipsEl = $('chips'), band = $('band'), cue = $('cue'), leftCol = document.querySelector<HTMLElement>('.journey .left')!;
    const journey = stage.parentElement!, finLine = document.querySelector<HTMLElement>('.journey .fin-line')!;
    let geo = { tx: 0, ty: 0, sc: 1, cx: 0, cy: 0, fr: 0 }, bandB = 0;
    function layout() {
      size();
      const W = innerWidth, H = Math.min(innerHeight, 1000), narrow = W < 900, gtop = gw.offsetTop, c0 = gtop + GS / 2;
      if (narrow) {
        const fs = Math.min(GS, H * 0.26, W * 0.7), sc = fs / GS, bandH = Math.round(fs + 122);
        geo = { tx: 0, ty: 18 + 56 + fs / 2 - c0, sc, cx: W / 2, cy: 18 + 56 + fs / 2, fr: fs / 2 };
        journey.style.setProperty('--band', bandH + 'px'); bandB = bandH + 54;
      } else {
        bandB = 0;
        const lr = leftCol.getBoundingClientRect().right, room = W - lr - 48, fs = Math.min(GS * 0.74, room, H * 0.66), sc = fs / GS;
        const cx = Math.max(W / 2 + 0.24 * W, lr + 24 + fs / 2 + 10), cx2 = Math.min(cx, W - 24 - fs / 2);
        geo = { tx: cx2 - W / 2, ty: H / 2 - 30 - c0, sc, cx: cx2, cy: H / 2 - 30, fr: fs / 2 };
      }
      stats.style.left = geo.cx + 'px'; stats.style.top = geo.cy + geo.fr * 0.98 + 14 + 'px';
      chipsEl.style.left = geo.cx + 'px'; chipsEl.style.top = geo.cy + geo.fr * 0.98 + 48 + 'px';
      stage.style.setProperty('--cw', Math.min(560, W - (narrow ? 0 : leftCol.getBoundingClientRect().right) - 48) + 'px');
      draw(); onScroll();
    }
    function onScroll() {
      const H = Math.min(innerHeight, 1000), p = reduce ? 1 : Math.max(0, Math.min(1, scrollY / H));
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      gw.style.transform = `translate(${geo.tx * e}px,${geo.ty * e}px) scale(${1 + (geo.sc - 1) * e})`;
      hero.style.opacity = String(Math.max(0, 1 - p * 2)); hero.style.visibility = p >= 0.5 ? 'hidden' : 'visible';
      cue.style.opacity = scrollY > 40 ? '0' : '1';
      const late = String(Math.max(0, Math.min(1, (p - 0.6) / 0.4))); stats.style.opacity = late; chipsEl.style.opacity = late; band.style.opacity = late;
      const k = bandB ? Math.max(0, Math.min(1, (bandB + 24 - finLine.getBoundingClientRect().top) / 160)) : 0;
      stage.style.opacity = k ? String(1 - k) : ''; stage.style.visibility = k >= 1 ? 'hidden' : '';
      idle = p < 0.05; if (idle) kick();
    }
    on(window, 'scroll', onScroll, { passive: true });
    on(window, 'resize', layout);
    on(window, 'themechange', () => { readColors(); draw(); });

    /* ---------- land dots ---------- */
    /* if the map dots fail, the rim, arcs and cities still draw; try again a couple of times and when back online */
    const getLand = (tries = 0): void => void loadLand().then((a) => {
      if (signal.aborted) return;
      if (a.length) { land = a; draw(); } else if (tries < 2) setTimeout(() => getLand(tries + 1), 3000);
    });
    getLand();
    on(window, 'online', () => { if (!land.length) getLand(2); });

    readColors();
    layout();
    document.fonts?.ready.then(() => { if (!signal.aborted) layout(); });

    return () => { cancelAnimationFrame(raf); vis.disconnect(); io.disconnect(); tip.classList.remove('show'); };
  },
);
