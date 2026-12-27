import * as THREE from 'three';

/** Points of a superellipse |x|^n + |z|^n = 1, evenly spaced, starting at +z (the front). */
const rings = {};
function contour(n, segs, w, d) {
  const key = `${n}|${segs}|${(w / d).toFixed(2)}`; if (rings[key]) return rings[key];
  const N = 2400, pts = [], len = [0], sp = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2; pts.push([sp(Math.sin(a)), sp(Math.cos(a))]);
    if (i) len.push(len[i - 1] + Math.hypot((pts[i][0] - pts[i - 1][0]) * w, (pts[i][1] - pts[i - 1][1]) * d));
  }
  const out = []; let j = 0;
  for (let s = 0; s < segs; s++) { const t = (s / segs) * len[N]; while (len[j] < t) j++; out.push(pts[j]); }
  return (rings[key] = out);
}

/** Skin a solid from dims(y) => [half width, half depth]. flatTop gives a crisp cut (liquid surface). */
export function solid(dims, y0, y1, n, { segs = 80, rows = 40, flatTop = false, uv = [1, 1] } = {}) {
  const mid = dims((y0 + y1) / 2), ring = contour(n, segs, mid[0], mid[1]);
  const pos = [], uvs = [], idx = [];
  for (let r = 0; r <= rows; r++) {
    const y = y0 + (y1 - y0) * (0.5 - 0.5 * Math.cos((Math.PI * r) / rows)), [w, d] = dims(y);
    for (const [x, z] of ring) { pos.push(x * w, y, z * d); uvs.push((x * w + z * d * 0.7) * uv[0] + 0.5, y * uv[1]); }
  }
  for (let r = 0; r < rows; r++) for (let s = 0; s < segs; s++) {
    const a = r * segs + s, b = r * segs + ((s + 1) % segs), c = a + segs, d = b + segs;
    idx.push(a, b, d, a, d, c);
  }
  const lid = (row, up, split) => {
    let start = row * segs;
    if (split) { start = pos.length / 3; for (let s = 0; s < segs; s++) { const k = row * segs + s; pos.push(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]); uvs.push(uvs[k * 2], uvs[k * 2 + 1]); } }
    const c = pos.length / 3; pos.push(0, pos[start * 3 + 1], 0); uvs.push(0.5, pos[start * 3 + 1] * uv[1]);
    for (let s = 0; s < segs; s++) { const a = start + s, b = start + ((s + 1) % segs); up ? idx.push(c, a, b) : idx.push(c, b, a); }
  };
  lid(0, false, false); lid(rows, true, flatTop);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Box/cylinder profile with rounded bottom and shoulder. */
export const rounded = (w, d, h, rb, rs) => (y) => {
  let f = 0, r = 0;
  if (y < rb) { r = rb; const t = 1 - Math.max(y, 0) / rb; f = 1 - Math.sqrt(1 - t * t); }
  else if (y > h - rs) { r = rs; const t = Math.min((y - h + rs) / rs, 1); f = 1 - Math.sqrt(1 - t * t); }
  return [w - f * Math.min(r, w * 0.82), d - f * Math.min(r, d * 0.72)];
};
export const orbital = (w, d, h, flat = 1.05) => (y) => {
  const q = (y - h / 2) / ((h / 2) * flat), s = Math.sqrt(Math.max(1 - q * q, 0));
  return [w * s, d * Math.pow(s, 0.8)];
};
