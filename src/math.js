export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const span = (v, a, b) => clamp((v - a) / (b - a));
export const mod = (v, n) => ((v % n) + n) % n;
/** Shortest signed distance on a ring of n slots, in [-n/2, n/2). */
export const wrap = (d, n) => mod(d + n / 2, n) - n / 2;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

/** Upright phones and tablets stack the page: bottle above, words below. Matches the media query in style.css. */
export const upright = (W, H) => W <= 1100 && W <= H;

const KEYS = ['x', 'y', 'h', 'rx', 'ry', 'rz'];
/** A pose is where a bottle is on screen: centre x/y and height in px, plus rotation. */
export const mixPose = (a, b, t) => { const o = {}; for (const k of KEYS) o[k] = lerp(a[k], b[k], t); return o; };

/** Home carousel: a diagonal running bottom-left to top-right with a slight bow. */
export function carouselPose(d, W, H) {
  const phone = upright(W, H);
  const gap = phone ? W * 0.6 : Math.max(W * 0.235, 250);
  const near = Math.exp(-d * d * 1.6);
  const h = (phone ? Math.min(H * 0.275, W * 0.62) : H * 0.36) * (1 + near * 0.34);
  return {
    x: W / 2 + d * gap,
    y: H * (phone ? 0.455 : 0.43) - d * H * 0.135 + (1 - near) * H * 0.035,
    h, rx: 0.03 + near * 0.03, ry: -0.28 * near - d * 0.22, rz: -clamp(d, -3, 3) * 0.05 * (1 - near),
  };
}

/** Concave ring of cards: the middle card is furthest away. Offsets in px; p = CSS perspective. */
export function ringSlot(d, W, phone = false) {
  const R = phone ? W * 2 : W * 0.9, p = phone ? W * 2.6 : W * 1.1, step = phone ? 0.3 : 0.172;
  const a = clamp(d * step, -1.35, 1.35);
  const x = R * Math.sin(a), z = R * (1 - Math.cos(a)), k = p / Math.max(p - z, p * 0.12);
  return { x, z, a, k, p, sx: x * k };
}

/** Sections blend into each other while the next one scrolls up over the last screen height. */
export function stationPose(stations, y, vh) {
  let pose = stations[0].pose(y);
  for (let i = 1; i < stations.length; i++) {
    const s = stations[i], lead = (s.lead ?? 1) * vh;
    const t = smooth(span(y, s.top - lead, s.top));
    if (t <= 0) break;
    pose = t >= 1 ? s.pose(y) : mixPose(pose, s.pose(y), t);
  }
  return pose;
}
