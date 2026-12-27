import * as THREE from 'three';

/** A small photo studio built from glowing panels, baked to a reflection map. */
export function studioEnv(renderer, { warm = '#ffeedd', dark = '#5f7274', power = 1 } = {}) {
  const s = new THREE.Scene(); s.background = new THREE.Color(dark).multiplyScalar(power);
  const panel = (w, h, x, y, z, c, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(5, 9, -9, 3, 4, '#ffffff', 7 * power); panel(2.2, 10, 9, 1, 3, warm, 6 * power); panel(9, 4, 0, 10, 1, '#ffffff', 5 * power);
  panel(1.2, 7, 4.5, 3, 9, '#ffffff', 3.5 * power); panel(12, 5, 0, -9, 2, warm, 0.9 * power); panel(6, 6, -3, 2, -10, warm, 2.2 * power);
  panel(3, 9, 8, 0, -4, '#0a1618', 1); panel(3, 9, -9, 0, -5, '#0a1618', 1);
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02); pm.dispose();
  return rt.texture;
}
