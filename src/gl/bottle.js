import * as THREE from 'three';
import { solid, rounded, orbital } from './shape.js';
import * as tex from './textures.js';

const SHAPES = {
  pebble: { n: 3, h: 0.98, dims: rounded(0.6, 0.4, 0.98, 0.36, 0.44), label: [0.46, 0.35, 0.4], neck: 0.13, cap: 1.05 },
  slab: { n: 9, h: 0.94, dims: rounded(0.54, 0.29, 0.94, 0.07, 0.08), label: [0.66, 0.5, 0.42], neck: 0.13, cap: 1 },
  tower: { n: 10, h: 1.12, dims: rounded(0.35, 0.33, 1.12, 0.05, 0.05), label: [0.5, 0.38, 0.45], neck: 0.11, cap: 0.86 },
  drum: { n: 2, h: 0.86, dims: rounded(0.46, 0.46, 0.86, 0.06, 0.15), label: [0.6, 0.45, 0.37], neck: 0.13, cap: 1 },
  moon: { n: 2.3, h: 1.06, dims: orbital(0.58, 0.3, 1.06, 1.045), label: [0.52, 0.39, 0.48], neck: 0.12, cap: 0.92 },
};
const CAPS = {
  orb: { h: 0.56, n: 2, dims: orbital(0.28, 0.28, 0.56, 1.02) },
  cube: { h: 0.36, n: 9, dims: rounded(0.27, 0.22, 0.36, 0.035, 0.035) },
  column: { h: 0.4, n: 2, dims: rounded(0.2, 0.2, 0.4, 0.03, 0.035) },
  disc: { h: 0.24, n: 2, dims: rounded(0.33, 0.33, 0.24, 0.1, 0.12) },
  dome: { h: 0.44, n: 2, dims: (y) => { const w = y < 0.06 ? 0.27 : 0.27 * Math.sqrt(Math.max(1 - Math.pow((y - 0.06) / 0.385, 2.2), 0.001)); return [w, w]; } },
};

/* The canvas floats over the page, so empty space seen through glass must stay see-through.
   three clears its refraction buffer to white at half alpha; undo that to get real coverage. */
function seeThrough(shader) {
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <transmission_pars_fragment>', THREE.ShaderChunk.transmission_pars_fragment.replace(
      'return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );',
      `vec4 s = textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
       float cover = clamp( s.a * 2.0 - 1.0, 0.0, 1.0 );
       return vec4( max( s.rgb - ( 1.0 - cover ) * 0.5, 0.0 ), cover );`))
    .replace('#include <dithering_fragment>', `
      float ndv = clamp( dot( normalize( vViewPosition ), normal ), 0.0, 1.0 );
      float rim = pow( 1.0 - ndv, 2.2 );
      float haze = ( 1.0 - gl_FragColor.a ) * ( 0.10 + rim * 0.5 );
      gl_FragColor.rgb += mix( vec3( 0.93, 0.9, 0.86 ), vec3( 0.5, 0.42, 0.37 ), rim ) * haze;
      gl_FragColor.a = clamp( max( gl_FragColor.a + haze, max( gl_FragColor.r, max( gl_FragColor.g, gl_FragColor.b ) ) ), 0.0, 1.0 );`);
}

let shared;
function mats() {
  return (shared ??= {
    glass: Object.assign(new THREE.MeshPhysicalMaterial({ color: '#fffdfa', roughness: 0.02, transmission: 1, thickness: 0.32, ior: 1.42, specularIntensity: 1, envMapIntensity: 1.15 }), { onBeforeCompile: seeThrough }),
    gold: new THREE.MeshStandardMaterial({ color: '#dc9468', metalness: 1, roughness: 0.2 }),
    tube: new THREE.MeshStandardMaterial({ color: '#efe9e0', roughness: 0.4 }),
    wood: new THREE.MeshPhysicalMaterial({ map: tex.wood(), roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
    marble: new THREE.MeshPhysicalMaterial({ map: tex.marble(), roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.12 }),
    stone: new THREE.MeshStandardMaterial({ map: tex.stone(), bumpMap: tex.stoneBump(), bumpScale: 1.5, roughness: 0.85 }),
    lacquer: new THREE.MeshPhysicalMaterial({ color: '#0b4a52', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }),
    brass: new THREE.MeshStandardMaterial({ color: '#c87a4c', metalness: 1, roughness: 0.3 }),
  });
}

function liquidMat(color) {
  const c = new THREE.Color(color), deep = c.clone().multiplyScalar(0.7);
  const m = new THREE.MeshPhysicalMaterial({ color: deep, roughness: 0.28, emissive: c, emissiveIntensity: 0.2, specularIntensity: 0.4 });
  // Light travelling through: brighter where the liquid is thin, deeper in the middle and at the bottom.
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLy = position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLy;')
      .replace('#include <emissivemap_fragment>', `float thin = pow( 1.0 - abs( dot( normalize( vViewPosition ), normal ) ), 1.4 );
        totalEmissiveRadiance *= 0.55 + thin * 1.5 + smoothstep( 0.1, 0.9, vLy ) * 0.7;
        diffuseColor.rgb *= mix( 0.62, 1.0, max( thin, smoothstep( 0.05, 0.8, vLy ) * 0.7 ) );`);
  };
  return m;
}

const geo = {};
function parts(shape, cap) {
  const S = SHAPES[shape], C = CAPS[cap], T = 0.045, base = 0.085, fill = S.h * (shape === 'moon' ? 0.74 : 0.76);
  const inner = (y) => { const [w, d] = S.dims(((y - base) / (S.h - base - 0.05)) * S.h); return [Math.max(w - T, 0.01), Math.max(d - T, 0.01)]; };
  const body = (geo[`b${shape}`] ??= solid(S.dims, 0, S.h, S.n, { segs: 104, rows: 52 }));
  const liquid = (geo[`l${shape}`] ??= solid(inner, base, fill, S.n, { segs: 80, rows: 34, flatTop: true }));
  const label = (geo[`p${shape}`] ??= (() => {
    const [lw, lh, cy] = S.label, g = new THREE.PlaneGeometry(lw, lh, 26, 14), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i) + cy, [w, d] = S.dims(y);
      p.setXYZ(i, x, y, d * Math.pow(Math.max(1 - Math.pow(Math.min(Math.abs(x) / w, 1), S.n), 0), 1 / S.n) + 0.006);
    }
    g.computeVertexNormals(); return g;
  })());
  const top = (geo[`c${cap}`] ??= solid(C.dims, 0, C.h, C.n, { segs: 72, rows: 32, uv: [1.1, 1.1] }));
  return { S, C, fill, body, liquid, label, top };
}
const cyl = (r, h, k) => (geo[k] ??= solid(rounded(r, r, h, 0.012, 0.012), 0, h, 2, { segs: 48, rows: 10 }));

/** A bottle, normalised so its full height is 1 and its centre is the origin. */
export function makeBottle(scent, i) {
  const M = mats(), { S, C, fill, body, liquid, label, top } = parts(scent.shape, scent.cap);
  const g = new THREE.Group(), add = (geom, mat, y = 0, cast = false) => { const m = new THREE.Mesh(geom, mat); m.position.y = y; m.castShadow = cast; g.add(m); return m; };
  add(liquid, liquidMat(scent.liquid), 0, true);
  add(cyl(0.016, 1, 'tube'), M.tube, fill - 0.02).scale.y = S.h - fill + 0.06;
  add(body, M.glass);
  const neck = add(cyl(1, 0.1, 'neck'), M.glass, S.h - 0.02); neck.scale.set(S.neck * 0.8, 1, S.neck * 0.8);
  const col = add(cyl(1, 0.075, 'col'), M.gold, S.h + 0.055, true); col.scale.set(S.neck * 1.12, 1, S.neck * 1.12);
  const spray = add(cyl(1, 0.12, 'spray'), M.brass, S.h + 0.12); spray.scale.set(0.055, 1, 0.055);
  const capY = S.h + 0.12;
  const cap = add(top, M[scent.capMat], capY, true); cap.scale.setScalar(S.cap);
  const lab = add(label, new THREE.MeshStandardMaterial({ map: tex.label(scent, i), roughness: 0.62, transparent: true }));
  lab.renderOrder = 2;
  const H = capY + C.h * S.cap, inner = new THREE.Group();
  inner.add(g); g.position.y = -H / 2; inner.scale.setScalar(1 / H);
  const root = new THREE.Group(); root.add(inner);
  root.userData = { cap, capY, nozzle: 0.5 - (C.h * S.cap) / H, aspect: (S.dims(S.h * 0.45)[0] * 2) / H };
  return root;
}
