import * as THREE from 'three';
import * as tex from './textures.js';
import { fbm } from './textures.js';

function bladeGeo(profile, nx, ny, bend, curl, wave = 0) {
  const g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) * 2, v = p.getY(i) + 0.5, w = profile(v);
    p.setXYZ(i, s * w, v * (1 - bend * 0.18 * v), Math.abs(s) ** 1.6 * w * curl + v * v * bend + Math.sin(v * 14 + s * 2) * wave * Math.abs(s));
  }
  g.computeVertexNormals(); return g;
}
const leafP = (v) => 0.3 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.95) * (1 - v * 0.25) + 0.004;
const petalP = (v) => 0.25 * Math.pow(Math.sin(Math.PI * Math.pow(v * 0.96, 1.25)), 0.75) + 0.02;

/** Plinth, leaves, flower, cloves and a dried plum. Origin = where the bottle stands; 1 unit = bottle height. */
export function makeStillLife() {
  const root = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ map: tex.stone(), bumpMap: tex.stoneBump(), bumpScale: 3, roughness: 0.92 });
  const slab = new THREE.BoxGeometry(1.86, 0.95, 1.36, 90, 30, 40), p = slab.attributes.position, q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i);
    const top = q.y > 0.474, a = Math.abs(q.x) / 0.93, b = Math.abs(q.z) / 0.68;
    const r = fbm(q.x * 1.7 + 9 + q.z, q.y * 2.6 + 9 + q.z * 1.3, 64, 4) - 0.5;
    const edge = Math.max(0, Math.max(a, b) - 0.88) * 0.55;
    q.x += Math.sign(q.x) * a ** 6 * r * 0.36; q.z += Math.sign(q.z) * b ** 6 * r * 0.4;
    q.y += top ? r * 0.035 - edge * (0.5 + r) : r * 0.05;
    p.setXYZ(i, q.x, q.y - 0.475, q.z);
  }
  slab.computeVertexNormals();
  const plinth = new THREE.Mesh(slab, stone); plinth.receiveShadow = true; root.add(plinth);

  const leafMat = new THREE.MeshStandardMaterial({ map: tex.leafMap(), side: THREE.DoubleSide, roughness: 0.68 });
  const L = [bladeGeo(leafP, 12, 26, 0.35, 0.22, 0.016), bladeGeo(leafP, 12, 26, -0.25, 0.3, 0.022), bladeGeo(leafP, 12, 26, 0.6, 0.12, 0.012)];
  const leaves = [ // geometry, position, rotation, size
    [0, [-0.3, 0.02, -0.18], [-0.1, 0.25, 1.02], 0.72], [1, [0.32, 0.02, -0.2], [-0.05, -0.2, -0.95], 0.76], [2, [0.44, 0, -0.32], [0, -0.35, -0.5], 0.8],
    [1, [-0.42, 0.03, 0.12], [-1.32, 0.1, 1.35], 0.66], [2, [0.5, 0.03, 0.2], [-1.36, 0, -1.25], 0.62], [0, [-0.56, 0.04, 0.34], [-1.3, -0.1, 1.9], 0.46], [1, [0.74, 0.05, 0.02], [-1.1, 0.1, -1.0], 0.44],
  ].map(([k, pos, rot, s], i) => {
    const m = new THREE.Mesh(L[k], leafMat); m.position.set(...pos); m.rotation.set(...rot); m.scale.setScalar(s); m.castShadow = true; m.receiveShadow = true;
    m.userData = { rot, i }; root.add(m); return m;
  });

  const petalMat = new THREE.MeshPhysicalMaterial({ color: '#fff', side: THREE.DoubleSide, roughness: 0.6, sheen: 0.5, emissive: '#fff', emissiveIntensity: 0.1 });
  const petal = bladeGeo(petalP, 8, 14, 0.22, 0.45);
  const flower = new THREE.Group();
  for (const [n, tilt, s, off] of [[7, 1.28, 1, 0], [6, 0.9, 0.82, 0.4], [4, 0.45, 0.58, 0.9]]) for (let i = 0; i < n; i++) {
    const h = new THREE.Group(), m = new THREE.Mesh(petal, petalMat); h.rotation.y = off + (i / n) * Math.PI * 2 + Math.sin(i * 7) * 0.1;
    m.rotation.x = tilt + Math.sin(i * 5) * 0.08; m.scale.setScalar(s); m.castShadow = true; h.add(m); flower.add(h);
  }
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), new THREE.MeshStandardMaterial({ color: '#d9a531', roughness: 0.8 })); heart.position.y = 0.1; flower.add(heart);
  flower.position.set(0.42, 0.05, 0.42); flower.rotation.set(0.6, 0, -0.18); flower.scale.setScalar(0.2); root.add(flower);

  const cloveMat = new THREE.MeshStandardMaterial({ color: '#4a2214', roughness: 0.8 });
  const stem = new THREE.CylinderGeometry(0.011, 0.007, 0.12, 8), bud = new THREE.IcosahedronGeometry(0.02, 1);
  [[-0.3, 0.52, 0.5], [-0.17, 0.6, 1.3], [0.12, 0.56, -0.5], [0.72, 0.5, 0.9], [0.8, 0.32, -0.9], [-0.74, 0.46, 0.2]].forEach(([x, z, a]) => {
    const g = new THREE.Group(), s = new THREE.Mesh(stem, cloveMat), b = new THREE.Mesh(bud, cloveMat); b.position.y = 0.065; s.castShadow = b.castShadow = true;
    g.add(s, b); g.rotation.set(0, a, Math.PI / 2 - 0.08); g.position.set(x, 0.022, z); root.add(g);
  });
  const pg = new THREE.IcosahedronGeometry(0.1, 24), pp = pg.attributes.position;
  for (let i = 0; i < pp.count; i++) { q.fromBufferAttribute(pp, i); const u = Math.atan2(q.z, q.x) * 3 + 20, n = fbm(u, q.y * 26 + 20, 64, 3); q.multiplyScalar(0.84 + Math.abs(n - 0.5) * 0.9); pp.setXYZ(i, q.x, q.y * 0.86, q.z); }
  pg.computeVertexNormals();
  const plum = new THREE.Mesh(pg, new THREE.MeshPhysicalMaterial({ color: '#4d1620', roughness: 0.5, clearcoat: 0.3 })); plum.position.set(-0.5, 0.085, 0.36); plum.castShadow = true; root.add(plum);

  root.userData = {
    flower, plinth,
    dress(s) { leafMat.color.set(s.leaf).multiplyScalar(1.5); petalMat.color.set(s.bloom); petalMat.emissive.set(s.bloom); },
  };
  return root;
}
