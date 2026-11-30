// Generates public/og.png (1200×630 link preview) and public/apple-touch-icon.png.
// Re-run after changing the headshot:  node scripts/og.mjs
import sharp from 'sharp';

const W = 1200, H = 630, PW = 560; // portrait panel width
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const REEF = ['#0B3138', '#1C6F76', '#5DB8B5', '#E4F3EE'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const SCALE = 1; // one dither cell per output pixel, like the Home portrait
const TONES = 12, AMP = 0.7;

const TONES12 = Array.from({ length: 12 }, (_, k) => {
  const x = (k / 11) * 3, i = Math.min(2, Math.floor(x)), f = x - i;
  return REEF[i].map((v, j) => Math.round(v + (REEF[i + 1][j] - v) * f));
});
const cw = PW / SCALE, ch = H / SCALE;
const { data } = await sharp('src/assets/headshot.jpg').resize(cw, ch, { fit: 'cover', position: 'attention' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const small = Buffer.alloc(cw * ch * 3);
for (let i = 0; i < cw * ch; i++) {
  const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
  let l = (0.299 * r + 0.587 * g + 0.114 * b) / 255 - ((Math.max(r, g, b) - Math.min(r, g, b)) / 255) * 0.04;
  const x = i % cw, y = (i / cw) | 0, dx = (x - cw * 0.5) / cw, dy = (y - ch * 0.45) / ch;
  l = Math.pow(Math.min(1, Math.max(0, l + 0.051 - 0.15 * (dx * dx + dy * dy))), 0.9);
  l = Math.min(1, Math.max(0, (l - 0.5) * 1.0 + 0.52));
  const t = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * AMP;
  const c = TONES12[Math.min(TONES - 1, Math.max(0, Math.round(l * (TONES - 1) + t)))];
  small.set(c, i * 3);
}
const portrait = await sharp(small, { raw: { width: cw, height: ch, channels: 3 } }).resize(PW, H, { kernel: 'nearest' }).png().toBuffer();

const text = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="#F4F1EA"/>
  <text x="${PW + 72}" y="282" font-family="Georgia, serif" font-size="68" fill="#1E2326">Thomas Chin</text>
  <text x="${PW + 74}" y="340" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#4B4F52">an explorer, food connoisseur,</text>
  <text x="${PW + 74}" y="374" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#4B4F52">and hobbyist who loves to code</text>
  <text x="${PW + 74}" y="540" font-family="Menlo, monospace" font-size="20" fill="#1C6F76">thomaszchin.com</text>
</svg>`);
await sharp(text).composite([{ input: portrait, left: 0, top: 0 }]).png({ compressionLevel: 9 }).toFile('public/og.png');

await sharp('public/favicon.svg', { density: 600 }).resize(132, 110, { fit: 'contain', background: '#F4F1EA' }).extend({ top: 35, bottom: 35, left: 24, right: 24, background: '#F4F1EA' }).flatten({ background: '#F4F1EA' }).png().toFile('public/apple-touch-icon.png');
console.log('wrote public/og.png and public/apple-touch-icon.png');
