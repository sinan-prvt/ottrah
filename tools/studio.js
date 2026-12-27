// Renders the campaign pictures from the site's own bottles. Open /studio.html?save in dev to rewrite public/stills.
import '@fontsource-variable/fraunces/opsz.css'; import '@fontsource-variable/fraunces/opsz-italic.css'; import '@fontsource-variable/manrope/index.css';
import * as THREE from 'three';
import { scents } from '../src/content.js';
import { makeBottle } from '../src/gl/bottle.js';
import { makeStillLife } from '../src/gl/props.js';
import { studioEnv } from '../src/gl/studioLight.js';
import { fbm, shadowBranch, marble, stone } from '../src/gl/textures.js';

const W = 720, HH = 900, V = (...a) => new THREE.Vector3(...a);
await Promise.all(['600 20px "Fraunces Variable"', 'italic 400 20px "Fraunces Variable"', '600 20px "Manrope Variable"'].map((f) => document.fonts.load(f)));
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W * 1.5, HH * 1.5, false); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
const envDay = studioEnv(r), envNight = studioEnv(r, { dark: '#08101a', power: 0.55 });
const bottles = scents.map((s, i) => makeBottle(s, i));
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide, ...o });

function cloth(color, amp = 0.22, y = 0) { // folded silk that runs from the table up the wall
  const g = new THREE.PlaneGeometry(6, 6, 240, 240), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i), n = fbm(u * 0.8 + v * 0.35 + 20, v * 0.5 + 20, 64, 3);
    const fold = Math.sin((u + n * 1.7) * 6.5 + v) * 0.5 + Math.sin((u * 1.7 - v * 0.6 + n * 2) * 5) * 0.3, calm = 1 - Math.exp(-(u * u * 1.6 + (v + 1.6) ** 2 * 1.4)) * 0.93;
    const back = Math.max(0, v), z = -(v + 1.8) + back * 0.75;
    p.setXYZ(i, u, y + fold * amp * calm + back * back * 0.55, z + fold * amp * calm * Math.min(back, 1));
  }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, sheen: 1, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.4), sheenRoughness: 0.4, side: THREE.DoubleSide })); m.receiveShadow = m.castShadow = true; return m;
}
function wall(color, leaves = 0, z = -1.6) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d'), gr = g.createRadialGradient(620, 330, 50, 520, 500, 800);
  const a = new THREE.Color(color); gr.addColorStop(0, `#${a.clone().lerp(new THREE.Color('#fff'), 0.1).getHexString()}`); gr.addColorStop(1, `#${a.clone().multiplyScalar(0.62).getHexString()}`); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  if (leaves) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = leaves; g.drawImage(shadowBranch(31, 10), -40, -20, 1000, 800); g.globalAlpha = leaves * 0.6; g.translate(1024, 0); g.scale(-1, 1); g.drawImage(shadowBranch(77, 18), -60, 120, 1100, 900); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: t })); m.position.set(0, 1, z); return m;
}
function table(mat, y = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(7, 0.5, 4), mat); m.position.set(0, y - 0.25, 0.2); m.receiveShadow = true; return m; }
function water(color) {
  const g = new THREE.PlaneGeometry(7, 5, 260, 200), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i), d = Math.hypot(x, z + 0.2); p.setXYZ(i, x, Math.sin(d * 26) * 0.012 * Math.exp(-d * 0.9) + (fbm(x * 3 + 20, z * 3 + 20, 64, 3) - 0.5) * 0.03, -z); }
  g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color, roughness: 0.06, metalness: 0.35, clearcoat: 1, side: THREE.DoubleSide }));
}
function smoke(color, n = 34, seed = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c), G = new THREE.Group(); let s = seed * 999; const q = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) { const k = i / n, m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, opacity: 0.035 * (1 - k * 0.7), depthWrite: false })); m.position.set(0.15 + Math.sin(k * 7 + seed) * 0.3 * k + (q() - 0.5) * 0.2, 0.2 + k * 1.7, -0.5); m.scale.setScalar(0.25 + k * 0.9); G.add(m); }
  return G;
}
const props = (i) => { const s = makeStillLife(); s.userData.dress(scents[i]); return s; };
const stand = (i, x, z, ry, k = 1) => { const b = bottles[i]; b.position.set(x, k / 2, z); b.scale.setScalar(k); b.rotation.set(0, ry, 0); return b; };
const lie = (i, x, z, a, ry = 0) => { const b = bottles[i]; b.position.set(x, 0.17, z); b.scale.setScalar(1); b.rotation.set(-1.35, ry, a); return b; };

// cam: [position, target, fov], key: [colour, strength, position]
const shots = {
  'clay-hour': () => ({ o: [props(0), stand(0, 0, 0, -0.3), wall('#7fb8ad', 0.55)], cam: [[0.2, 0.75, 3.6], [0.05, 0.42, 0], 27], key: ['#ffe1b5', 3, [-3, 4, 3]] }),
  'red-cloth': () => ({ o: [cloth('#0f5f78'), stand(3, 0, 0.3, 0.35)], cam: [[-0.5, 1, 3], [0, 0.5, 0], 30], key: ['#ffd9c0', 3.4, [3, 4, 2]], env: 0.55 }),
  courtyard: () => ({ o: [props(2), stand(2, 0, 0, 0.35), wall('#a5cc7e', 0.6)], cam: [[-0.7, 0.5, 2.9], [0.05, 0.5, 0], 30], key: ['#fff4cf', 3.2, [-3, 5, 2]] }),
  'last-ember': () => ({ o: [table(std('#2a0f26', { roughness: 0.4 })), wall('#a02468'), smoke('#f5b0c8', 40, 3), stand(3, -0.05, 0, -0.45)], cam: [[0.3, 0.4, 2.9], [0, 0.62, 0], 31], key: ['#ff8a4a', 4, [3, 1.6, 1.5]], env: 0.5, night: 1 }),
  'deep-water': () => ({ o: [water('#123f66'), wall('#7ba6d0', 0.35), stand(4, 0, 0, 0.4)], cam: [[0, 1.2, 3.1], [0, 0.35, 0], 29], key: ['#e7fff2', 2.6, [-3, 4, 1]], env: 0.9 }),
  'milk-skin': () => ({ o: [cloth('#d3bfe2', 0.16), lie(5, 0, 0.25, 0.5)], cam: [[0, 3, 1.5], [0, 0.05, 0.2], 27], key: ['#fff3e0', 2.6, [-3, 3, 0]], env: 0.7 }),
  'tin-roof': () => ({ o: [table(std('#0d4a4e', { map: null, roughness: 0.3 })), wall('#f08a3c', 0.25), smoke('#fff1dc', 44, 5), stand(6, 0, 0.1, 0.35)], cam: [[-0.4, 0.55, 2.8], [0, 0.58, 0], 31], key: ['#ffcf94', 3.2, [-3, 2.5, 2]], env: 0.7 }),
  'long-road': () => ({ o: [table(new THREE.MeshStandardMaterial({ map: stone(), roughness: 0.9 })), wall('#1b7d90', 0, -1.7), stand(7, 0.05, 0, 0.5)], cam: [[0.5, 0.2, 2.8], [0, 0.55, 0], 30], key: ['#ffb469', 4.2, [-4, 1.3, 1]], env: 0.6 }),
  'open-window': () => ({ o: [cloth('#dfe3f7', 0.14), wall('#aab4ea', 0.5, -2.4), stand(8, 0, 0.3, -0.35)], cam: [[0.4, 0.9, 3.1], [0, 0.5, 0], 29], key: ['#fffbe6', 3, [4, 4, 1]], env: 0.75 }),
  'one-lamp': () => ({ o: [table(std('#0c0716', { roughness: 0.22 })), wall('#5a2fa8'), smoke('#b79ae0', 26, 8), stand(9, 0, 0, 0.35)], cam: [[0, 0.35, 3], [0, 0.6, 0], 30], key: ['#ffc27a', 5, [1.6, 3.4, 0.9]], env: 0.55, night: 1 }),
  'gold-thread': () => ({ o: [cloth('#2f2f7a', 0.24), stand(1, 0, 0.3, -0.35)], cam: [[0.5, 1.2, 2.9], [0, 0.46, 0], 30], key: ['#ffe2ae', 3, [-3, 3.5, 2]], env: 0.6 }),
  'two-roses': () => ({ o: [table(new THREE.MeshPhysicalMaterial({ map: marble(), roughness: 0.18, clearcoat: 0.7 })), wall('#f0a8bd', 0.4), stand(3, -0.34, -0.1, 0.35, 0.96), stand(5, 0.36, 0.12, -0.3, 0.86)], cam: [[0, 0.75, 3.4], [0, 0.42, 0], 28], key: ['#ffeadb', 3, [-3, 4, 3]] }),
};

const save = location.search.includes('save'); let bytes = 0;
for (const [name, make] of Object.entries(shots)) {
  const d = make(), s = new THREE.Scene(); s.add(...d.o); s.environment = d.night ? envNight : envDay; s.environmentIntensity = d.env ?? 0.75; s.background = new THREE.Color('#0a1a20');
  const k = new THREE.DirectionalLight(d.key[0], d.key[1]); k.position.set(...d.key[2]); k.castShadow = true; k.shadow.mapSize.setScalar(2048); k.shadow.radius = 7; k.shadow.bias = -0.0005; k.shadow.normalBias = 0.02; Object.assign(k.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5 }); s.add(k);
  const c = new THREE.PerspectiveCamera(d.cam[2], W / HH, 0.1, 50); c.position.copy(V(...d.cam[0])); c.lookAt(V(...d.cam[1]));
  r.render(s, c);
  const o = document.createElement('canvas'); o.width = W; o.height = HH; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(r.domElement, 0, 0, W, HH);
  const v = g.createRadialGradient(W / 2, HH / 2, HH * 0.35, W / 2, HH / 2, HH * 0.75); v.addColorStop(0, 'rgba(4,20,30,0)'); v.addColorStop(1, 'rgba(4,20,30,.34)'); g.fillStyle = v; g.fillRect(0, 0, W, HH);
  const b = await new Promise((f) => o.toBlob(f, 'image/webp', 0.84)); bytes += b.size;
  const im = new Image(); im.src = URL.createObjectURL(b); document.querySelector('#out').append(im);
  if (save) await fetch(`/__still?name=${name}`, { method: 'POST', body: b });
  s.remove(...d.o);
}
document.querySelector('#log').textContent = `Done: ${Object.keys(shots).length} pictures, ${(bytes / 1024) | 0} KB${save ? ', saved' : ''}`;
