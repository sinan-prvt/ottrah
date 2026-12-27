import * as THREE from 'three';
import { brand } from '../content.js';

/* ---------- tiling value noise ---------- */
const P = new Float32Array(65536);
{ let s = 7; for (let i = 0; i < 65536; i++) { s = (s * 16807) % 2147483647; P[i] = s / 2147483647; } }
function vn(x, y, per) {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const m = (a) => ((a % per) + per) % per;
  const at = (a, b) => P[(m(a) + m(b) * 241 + per * 17) & 65535];
  const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, per, oct = 4) {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vn(x, y, per); n += a; x *= 2; y *= 2; per *= 2; a *= 0.5; }
  return s / n;
}
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function paint(size, fn, srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), im = g.createImageData(size, size), d = im.data;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const p = fn(x / size, y / size), i = (y * size + x) * 4;
    d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const cache = {};
const once = (k, f) => (cache[k] ??= f());

export const wood = (S = 512) => once('wood', () => {
  const a = hex('#8a5632'), b = hex('#3d1f10'), c = hex('#a9713f');
  return paint(S, (u, v) => {
    const w = fbm(u * 3, v * 3, 3, 3), ring = Math.sin((v * 9 + w * 2.4) * Math.PI * 2) * 0.5 + 0.5;
    const grain = fbm(u * 4, v * 90, 4 * 90, 2);
    return mix(mix(a, c, ring), b, Math.pow(grain, 2.2) * 0.95);
  });
});
export const marble = (S = 512) => once('marble', () => {
  const a = hex('#f4efe8'), b = hex('#8d8078'), g = hex('#c9a872');
  return paint(S, (u, v) => {
    const w = fbm(u * 4, v * 4, 4, 5);
    const vein = Math.pow(1 - Math.abs(Math.sin((u + v + w * 1.6) * Math.PI * 2)), 9);
    const fine = Math.pow(1 - Math.abs(Math.sin((u - v * 2 + w * 2.6) * Math.PI * 2)), 16);
    return mix(mix(mix(a, b, w * 0.18), b, vein * 0.7), g, fine * 0.5);
  });
});
const stoneH = (u, v) => {
  const band = fbm(u * 3, v * 16, 3 * 16, 4), fine = fbm(u * 24, v * 40, 24 * 40, 3);
  const pit = fbm(u * 14, v * 34, 14 * 34, 2);
  return [band, fine, pit > 0.7 ? (pit - 0.7) * 3.3 : 0];
};
export const stone = (S = 512) => once('stone', () => {
  const a = hex('#e9d6b8'), b = hex('#c39f74'), p = hex('#7f5c3b');
  return paint(S, (u, v) => { const [n, f, q] = stoneH(u, v); return mix(mix(a, b, n * 0.75 + f * 0.2), p, Math.min(q, 1)); });
});
export const stoneBump = (S = 512) => once('stoneB', () =>
  paint(S, (u, v) => { const [n, f, q] = stoneH(u, v); const h = 200 - n * 30 - f * 45 - Math.min(q, 1) * 150; return [h, h, h]; }, false));

/* ---------- printed label ---------- */
const STOCK = { cream: ['#f4f8f5', '#0f2b2e', '#a9582f'], dark: ['#0b3034', '#e3f1ed', '#e8a66a'] };
export function label(s, i) {
  const [paper, ink, gold] = s.stock === 'tint' ? [`#${new THREE.Color(s.liquid).lerp(new THREE.Color('#fbefe2'), 0.68).getHexString()}`, '#0f2b2e', '#7a3d1c'] : STOCK[s.stock];
  const c = document.createElement('canvas'); c.width = 640; c.height = 480;
  const g = c.getContext('2d');
  g.fillStyle = paper; g.fillRect(0, 0, 640, 480);
  for (let k = 0; k < 9000; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.05)' : 'rgba(60,30,10,.045)'; g.fillRect(Math.random() * 640, Math.random() * 480, 2, 1.5); }
  g.strokeStyle = gold; g.lineWidth = 5; g.strokeRect(20, 20, 600, 440); g.lineWidth = 1.6; g.strokeRect(32, 32, 576, 416);
  g.textAlign = 'center'; g.fillStyle = ink;
  g.letterSpacing = '14px'; g.font = '600 36px "Fraunces Variable"'; g.fillText(brand.name, 327, 92);
  g.letterSpacing = '4px'; g.font = '600 13px "Manrope Variable"'; g.fillStyle = gold;
  g.fillText('MAISON DE PARFUM', 322, 122);
  g.letterSpacing = '0px'; g.fillStyle = ink;
  const fit = (t, st, y) => { let z = 104; do { g.font = `${st} ${z}px "Fraunces Variable"`; z -= 4; } while (g.measureText(t).width > 510); g.fillText(t, 320, y); };
  fit(s.name[0], '400', 232); fit(s.name[1], 'italic 400', 326);
  g.fillStyle = gold; g.fillRect(272, 356, 38, 2); g.fillRect(330, 356, 38, 2); g.beginPath(); g.arc(320, 357, 4, 0, 7); g.fill();
  g.letterSpacing = '4px'; g.font = '600 15px "Manrope Variable"'; g.fillStyle = ink;
  g.fillText(`N° ${String(i + 1).padStart(2, '0')} — EXTRAIT DE PARFUM`, 322, 396);
  g.font = '500 13px "Manrope Variable"'; g.fillText('50 ML · 1.7 FL OZ', 322, 422);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- leaf veins ---------- */
export const leafMap = () => once('leaf', () => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const base = paint(256, (u, v) => { const n = fbm(u * 6, v * 6, 6, 4), q = 150 + n * 105; return [q, q, q]; }).image;
  g.drawImage(base, 0, 0, 512, 512);
  g.strokeStyle = 'rgba(255,240,215,.75)'; g.lineWidth = 7; g.beginPath(); g.moveTo(256, 512); g.lineTo(256, 0); g.stroke();
  for (let i = 0; i < 11; i++) {
    const y = 490 - i * 44; g.lineWidth = 3;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, y); g.quadraticCurveTo(256 + s * 120, y - 26, 256 + s * 256, y - 110); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
});

/* ---------- blurred leaf shadows for the sunlit wall (2D) ---------- */
export function shadowBranch(seed, blur) {
  let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const c = document.createElement('canvas'); c.width = 900; c.height = 700; const g = c.getContext('2d');
  g.filter = `blur(${blur}px)`; g.fillStyle = g.strokeStyle = '#1d4a50'; g.lineCap = 'round';
  const leaf = (x, y, a, l) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.3, -l * 0.36, l * 0.75, -l * 0.26, l, 0); g.bezierCurveTo(l * 0.75, l * 0.26, l * 0.3, l * 0.36, 0, 0); g.fill(); g.restore(); };
  for (let b = 0; b < 5; b++) {
    let x = -30, y = 40 + b * 85 + r() * 40, a = -0.25 + r() * 0.65;
    for (let i = 0; i < 15; i++) {
      const nx = x + Math.cos(a) * 46, ny = y + Math.sin(a) * 46;
      g.lineWidth = 7 - i * 0.4; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      leaf(nx, ny, a + 0.5 + r() * 0.7, 55 + r() * 60); leaf(nx, ny, a - 0.5 - r() * 0.7, 55 + r() * 60);
      x = nx; y = ny; a += (r() - 0.42) * 0.3;
    }
  }
  return c;
}
