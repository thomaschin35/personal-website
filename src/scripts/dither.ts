/* Ordered (Bayer 4×4) dithering, ported from design/dive.html. */
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export type RGB = [number, number, number];
export const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const threshold = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;

export interface LumOptions {
  /** vertical crop anchor: 0 = top, 1 = bottom */
  anchor: number;
  /** contrast boost around the midtone */
  contrast: number;
  /** strength of the dark vignette towards the edges */
  vignette: number;
  /** how much saturated colour is pushed darker */
  saturation: number;
  /** overall brightness lift before the vignette */
  lift: number;
}

/** Draw the image cover-fit into the canvas and return per-pixel luminance (0–1). */
export function prepLum(ctx: CanvasRenderingContext2D, img: HTMLImageElement, o: LumOptions) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
  ctx.drawImage(img, (W - dw) / 2, (H - dh) * o.anchor, dw, dh);
  const px = ctx.getImageData(0, 0, W, H).data;
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
    let l = (0.299 * r + 0.587 * g + 0.114 * b) / 255 - ((Math.max(r, g, b) - Math.min(r, g, b)) / 255) * o.saturation;
    const x = i % W, y = (i / W) | 0, dx = (x - W * 0.5) / W, dy = (y - H * 0.45) / H;
    l += o.lift - o.vignette * (dx * dx + dy * dy);
    l = Math.pow(clamp(l), 0.9);
    lum[i] = clamp((l - 0.5) * o.contrast + 0.52);
  }
  return lum;
}

/** Dither luminance into the given tones (dark → light). */
export function renderTones(lum: Float32Array, W: number, H: number, tones: RGB[], amplitude = 1) {
  const out = new ImageData(W, H), d = out.data, n = tones.length - 1;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const c = tones[Math.min(n, Math.max(0, Math.round(lum[i] * n + threshold(x, y) * amplitude)))];
      d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255;
    }
  return out;
}

/** A small dithered field in the given tones (placeholders, scuba band). */
export function field(cv: HTMLCanvasElement, tones: RGB[], opts: { depth?: boolean } = {}) {
  const c = cv.getContext('2d')!, W = cv.width, H = cv.height, img = c.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const l = opts.depth
        ? Math.max(0, 1 - (y / H) * 1.15 + Math.sin(x * 0.28 + y * 0.9) * 0.07 * (1 - y / H))
        : 0.5 - (y / H) * 0.42 - (x / W) * 0.18 + Math.sin(x * 0.21 + y * 0.17) * 0.07;
      const n = tones.length - 1, k = Math.min(n, Math.max(0, Math.round(l * n + threshold(x, y))));
      const i = (y * W + x) * 4, c3 = tones[k];
      img.data[i] = c3[0]; img.data[i + 1] = c3[1]; img.data[i + 2] = c3[2]; img.data[i + 3] = 255;
    }
  return img;
}

/** Spread `tones` to `count` evenly spaced steps (linear RGB mix between neighbours). */
export function expandTones(tones: RGB[], count: number): RGB[] {
  if (count <= tones.length) return tones;
  const out: RGB[] = [];
  for (let k = 0; k < count; k++) {
    const t = (k / (count - 1)) * (tones.length - 1), i = Math.min(tones.length - 2, Math.floor(t)), f = t - i;
    out.push(tones[i].map((v, j) => Math.round(v + (tones[i + 1][j] - v) * f)) as RGB);
  }
  return out;
}

/** Depth zones: the portrait's palettes, and the page accent while on Home. */
export const ZONES = [
  { name: 'Surface', m: '0 m', note: 'sunlight and sand', accent: '#2F7F78', t: ['#1E3A3A', '#3E8E86', '#E9C98F', '#FBF6EA'] },
  { name: 'Reef', m: '10 m', note: 'the colour starts to fade', accent: '#1C6F76', t: ['#0B3138', '#1C6F76', '#5DB8B5', '#E4F3EE'] },
  { name: 'Twilight', m: '200 m', note: 'the light runs out', accent: '#3D6CB2', t: ['#081127', '#1A3169', '#3D6CB2', '#B3CDEE'] },
  { name: 'Midnight', m: '1000 m', note: 'only bioluminescence', accent: '#5FD3CF', t: ['#03070D', '#0B1B2E', '#1F4A6E', '#7FE3E0'] },
] as const;

/** Size a canvas so each dither dot covers a whole number of device pixels
    (about one CSS pixel). A backing store that doesn't divide evenly into the
    screen, drawn with `image-rendering: pixelated`, aliases into a checkerboard.
    Returns true when the size changed. */
export function fitCanvas(cv: HTMLCanvasElement, aspect: number) {
  const dpr = window.devicePixelRatio || 1, k = Math.max(1, Math.round(dpr));
  const w = Math.max(1, Math.round((cv.clientWidth * dpr) / k)), h = Math.max(1, Math.round(w / aspect));
  if (w === cv.width && h === cv.height) return false;
  cv.width = w; cv.height = h;
  return true;
}
