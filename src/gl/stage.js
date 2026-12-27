import * as THREE from 'three';
import { scents } from '../content.js';
import { makeBottle } from './bottle.js';
import { makeStillLife } from './props.js';
import { makeMist } from './mist.js';
import { studioEnv } from './studioLight.js';

const FOV = 24, U = 100; // 100 px of page = 1 world unit on the z=0 plane

/** One fixed canvas for the whole site. Everything is placed in page pixels. */
export async function createStage(canvas, onProgress) {
  const T = [performance.now()], lap = (k) => { T.push(`${k} ${Math.round(performance.now() - T[0])}`); };
  const phone = matchMedia('(max-width: 767px), (pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.transmissionResolutionScale = phone ? 0.5 : 0.75;
  let dpr = Math.min(devicePixelRatio, phone ? 1.5 : 1.75);

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 1, 200);
  scene.environment = studioEnv(renderer); scene.environmentIntensity = 0.85;
  const key = new THREE.DirectionalLight('#fff0d8', 2.1); key.position.set(-7, 9, 9); key.castShadow = true;
  key.shadow.mapSize.setScalar(phone ? 1024 : 2048); key.shadow.radius = 5; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  scene.add(key, key.target);

  lap('env'); const mist = makeMist(phone ? 1400 : 3200); scene.add(mist.object);
  const bottles = [], breathe = () => new Promise((r) => setTimeout(r));
  for (let i = 0; i < scents.length; i++) { const b = makeBottle(scents[i], i); b.visible = false; scene.add(b); bottles.push(b); onProgress((i + 1) / 14); await breathe(); }
  const still = makeStillLife(); still.visible = false; scene.add(still); onProgress(12 / 14); await breathe();

  lap('models'); let W = 1, H = 1;
  const resize = () => {
    W = innerWidth; H = canvas.clientHeight || innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.position.z = H / U / 2 / Math.tan((FOV * Math.PI) / 360); cam.updateProjectionMatrix();
  };
  resize();
  const wx = (x) => (x - W / 2) / U, wy = (y) => (H / 2 - y) / U;

  // Compile every shader and upload every texture before the curtain lifts.
  bottles.forEach((b) => (b.visible = true)); still.visible = true;
  // The refraction pass needs its own shader variants (linear, no tone mapping): compile both sets off the main thread.
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), tone = renderer.toneMapping;
  renderer.setRenderTarget(rt); renderer.toneMapping = THREE.NoToneMapping; const inner = renderer.compileAsync(scene, cam);
  renderer.setRenderTarget(null); renderer.toneMapping = tone; await Promise.all([inner, renderer.compileAsync(scene, cam)]); rt.dispose(); lap('compile'); onProgress(13 / 14);
  for (const b of bottles) { b.traverse((o) => { if (o.material?.map) renderer.initTexture(o.material.map); }); await breathe(); }
  lap('upload'); renderer.render(scene, cam); renderer.clear(); lap('first frame');
  bottles.forEach((b) => (b.visible = false)); still.visible = false; onProgress(1);

  let blank = false, acc = 0, n = 0, hero = 0, shade = [], last = [], sig = [], idle = 0;
  return {
    timing: T, bottles, still, mist, wx, wy, resize, renderer, get W() { return W; }, get H() { return H; },
    set hero(i) { hero = i; },
    place(i, p) {
      const b = bottles[i], h = p.h, on = h > 2 && p.y > -h && p.y < H + h && p.x > -h && p.x < W + h;
      b.visible = on; if (!on) return;
      b.position.set(wx(p.x), wy(p.y), p.z || 0); b.scale.setScalar(h / U); b.rotation.set(p.rx, p.ry, p.rz);
    },
    /** Stand the still life so its top touches (x, y) at bottle height h. */
    placeStill(x, y, h) {
      const on = y < H * 1.6 && y > -h; still.visible = on; if (!on) return;
      still.position.set(wx(x), wy(y), 0); still.scale.setScalar(h / U); still.rotation.x = 0.13; 
      key.target.position.set(wx(x), wy(y) + 1, 0); key.position.set(wx(x) - 7, wy(y) + 10, 9); // light and plinth move together, so shadows only change when the bottle moves against the stone
      const b = bottles[hero], g = [b.position.x - still.position.x, b.position.y - still.position.y, b.rotation.x * 4, b.rotation.y * 4, b.scale.x, still.scale.x, hero];
      if (g.some((v, k) => Math.abs(v - (shade[k] ?? 1e9)) > 0.004)) { shade = g; renderer.shadowMap.needsUpdate = true; }
    },
    render(t, dt) {
      mist.update(t, dpr);
      const any = mist.object.visible || still.visible || bottles.some((b) => b.visible);
      // Nothing moved since the last frame: keep the picture and let the GPU rest.
      sig = []; for (const b of [...bottles, still]) sig.push(b.visible ? 1 : 0, b.position.x, b.position.y, b.scale.x, b.rotation.x, b.rotation.y, b.rotation.z); sig.push(W, H, dpr, bottles[hero].userData.cap.position.y);
      const same = !mist.object.visible && sig.every((v, k) => Math.abs(v - last[k]) < 0.0003); idle = same ? idle + 1 : 0; if (idle > 1) return; last = sig;
      if (any) { renderer.render(scene, cam); blank = false; } else if (!blank) { renderer.clear(); blank = true; }
      // Step resolution down only when frames are really slow, never when a tab is throttled.
      if (any && dt < 0.2) { acc += dt; if (++n === 90) { if (acc / n > 0.042 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); resize(); } acc = n = 0; } }
    },
  };
}
