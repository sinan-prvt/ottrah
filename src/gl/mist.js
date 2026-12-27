import * as THREE from 'three';

/** Perfume mist. The CPU only writes a birth record; the GPU does all the movement. */
export function makeMist(N) {
  const g = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(N * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const pos = at('position', 3), vel = at('aVel', 3), life = at('aLife', 4), col = at('aCol', 3);
  life.array.fill(-99);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, premultipliedAlpha: true, toneMapped: false,
    uniforms: { t: { value: 0 }, px: { value: 1 } },
    vertexShader: `attribute vec3 aVel; attribute vec4 aLife; attribute vec3 aCol; uniform float t, px; varying float vA; varying vec3 vC; varying float vS;
      void main(){
        float age=t-aLife.x, k=age/aLife.y; vC=aCol; vS=aLife.w;
        if(k<0.||k>1.){ gl_Position=vec4(9.,9.,9.,1.); gl_PointSize=0.; return; }
        vec3 p=position+aVel*(1.-exp(-2.6*age))/2.6;
        float s=aLife.w*6.283;
        p.xy+=vec2(sin(p.y*1.3+age*1.1+s),cos(p.x*1.1-age*.9+s))*.34*age*k;
        p.y+=age*age*.05;
        vA=smoothstep(0.,.08,k)*pow(1.-k,1.6);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=min(aLife.z*(.35+1.9*sqrt(k))*px,300.);
      }`,
    fragmentShader: `varying float vA; varying vec3 vC; varying float vS;
      void main(){ vec2 c=gl_PointCoord-.5; float d=length(c)*2.; if(d>1.) discard;
        float a=exp(-d*d*3.6)*(1.-d*d)*vA*.17; gl_FragColor=vec4(vC*a,a); }`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 5; pts.visible = false;
  let head = 0, dirty = false, until = -1; const c = new THREE.Color();
  return {
    object: pts,
    get alive() { return m.uniforms.t.value < until; },
    /** x,y world; angle + spread in radians; speed world units/s */
    emit(n, x, y, { angle = 0, spread = 0.35, speed = 8, size = 60, life: L = 1.8, color = '#ffffff', z = 1 } = {}) {
      c.set(color).convertLinearToSRGB(); const now = m.uniforms.t.value;
      for (let i = 0; i < n; i++) {
        const a = angle + (Math.random() + Math.random() - 1) * spread, v = speed * (0.25 + Math.random()), l = L * (0.6 + Math.random() * 0.7);
        pos.setXYZ(head, x, y, z); vel.setXYZ(head, Math.cos(a) * v, Math.sin(a) * v, (Math.random() - 0.5) * v * 0.4);
        life.setXYZW(head, now - Math.random() * 0.03, l, size * (0.5 + Math.random()), Math.random()); col.setXYZ(head, c.r, c.g, c.b);
        head = (head + 1) % N; until = Math.max(until, now + l);
      }
      dirty = true;
    },
    update(t, px) { m.uniforms.t.value = t; m.uniforms.px.value = px; pts.visible = t < until; if (dirty) { pos.needsUpdate = vel.needsUpdate = life.needsUpdate = col.needsUpdate = true; dirty = false; } },
  };
}
