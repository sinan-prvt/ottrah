import { Color } from 'three';
import { brand, scents } from '../content.js';
import { upright, carouselPose, wrap, mod, damp, clamp } from '../math.js';

const N = scents.length, no = (i) => String(i + 1).padStart(2, '0');
const ring = (r) => `M500 ${500 - r}a${r} ${r} 0 1 1 -.01 0`;

export function initHome(onOpen) {
  const el = document.querySelector('#home'), $ = (s) => el.querySelector(s);
  // Lotus seal: two layers of sixteen pointed petals, plus counter-rotating rings of type.
  const pt = (a, r) => [500 + Math.sin(a) * r, 500 - Math.cos(a) * r].map((v) => v.toFixed(1)).join(' ');
  const lotus = (R, r, off = 0) => { const st = Math.PI / 8; let d = ''; for (let k = 0; k < 16; k++) { const a = (k + off) * st, m = (R + r) / 2 + (R - r) * 0.22; d += `${k ? '' : `M${pt(a, r)}`}Q${pt(a + st * 0.06, m)} ${pt(a + st / 2, R)}Q${pt(a + st * 0.94, m)} ${pt(a + st, r)}`; } return d + 'Z'; };
  const notes = scents.flatMap((s) => s.notes[1].slice(0, 1)).join(' · ').toUpperCase() + ' · ';
  const words = `${brand.manifesto.join(' · ')} · `;
  let ticks = ''; for (let k = 0; k < 180; k++) { const a = (k / 180) * Math.PI * 2; ticks += `M${pt(a, 296)}L${pt(a, k % 5 ? 289 : 280)}`; }
  $('.seal').innerHTML = `
    <svg viewBox="0 0 1000 1000"><path class="petals" d="${lotus(499, 415, 0.5)}"/><path class="star" d="${lotus(482, 408)}"/><path class="gold" d="${lotus(464, 392)}"/></svg>
    <svg viewBox="0 0 1000 1000"><path id="m1" fill="none" d="${ring(335)}"/><text class="mani" textLength="2080"><textPath href="#m1">${words}</textPath></text><path class="gold" d="${ring(312)}${ticks}"/></svg>
    <svg viewBox="0 0 1000 1000"><path id="m2" fill="none" d="${ring(247)}"/><text class="mnotes" textLength="1540"><textPath href="#m2">${notes}</textPath></text><path class="gold" d="${ring(230)}"/></svg>`;
  const spins = [...el.querySelectorAll('.seal svg')];
  $('.dashes').innerHTML = scents.map(() => '<i></i>').join(''); const dashes = [...$('.dashes').children];

  let u = 0, goal = 0, down = null, moved = 0, cur = -1, active = false, W = 1, H = 1, hover = -1, wheelLock = 0;
  const colors = scents.map((s) => ({ paper: new Color(s.paper), seal: new Color(s.seal) })), a = new Color(), b = new Color();
  const go = (d) => { goal = Math.round(goal) + d; };
  const open = () => active && onOpen(mod(Math.round(goal), N));

  el.addEventListener('wheel', (e) => {
    if (!active) return; e.preventDefault();
    const v = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    goal += clamp(v * (e.deltaMode ? 16 : 1), -120, 120) * 0.0045; wheelLock = performance.now();
  }, { passive: false });
  el.addEventListener('pointerdown', (e) => { if (active && !e.button && !e.target.closest('button')) { down = e.clientX; moved = 0; } });
  addEventListener('pointermove', (e) => {
    if (!active) return;
    if (down !== null) { const dx = e.clientX - down; down = e.clientX; moved += Math.abs(dx); goal -= dx / (upright(W, H) ? W * 0.6 : Math.max(W * 0.235, 250)); }
    hover = e.pointerType === 'mouse' && !e.target.closest?.('button,a') ? hit(e.clientX, e.clientY) : -1;
  });
  addEventListener('pointerup', (e) => {
    if (down === null) return; down = null; wheelLock = 0;
    if (moved < 6) { const i = hit(e.clientX, e.clientY); if (i >= 0) { goal = u + wrap(i - u, N); goal = Math.round(goal); onOpen(i); } }
  });
  addEventListener('pointercancel', () => { down = null; });
  addEventListener('keydown', (e) => { if (!active || document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  el.querySelectorAll('[data-step]').forEach((x) => x.addEventListener('click', () => go(+x.dataset.step)));
  $('.home-name').addEventListener('click', open); $('.open-scent').addEventListener('click', open);

  const pose = (i) => carouselPose(wrap(i - u, N), W, H);
  function hit(x, y) { let best = -1, bd = 1e9; for (let i = 0; i < N; i++) { const p = pose(i), dx = Math.abs(x - p.x), dy = Math.abs(y - p.y); if (dx < p.h * 0.36 && dy < p.h * 0.54 && dx < bd) { bd = dx; best = i; } } return best; }

  return {
    el, pose, get hover() { return active && down === null ? hover : -1; }, get index() { return mod(Math.round(u), N); },
    set(i) { goal = Math.round(u + wrap(i - u, N)); u = goal; },
    set active(v) { active = v; down = null; hover = -1; },
    update(dt, t, w, h) {
      W = w; H = h;
      if (down === null && performance.now() - wheelLock > 140) goal = damp(goal, Math.round(goal), 7, dt);
      u = damp(u, goal, 7, dt);
      const f = Math.floor(u), k = u - f, A = colors[mod(f, N)], B = colors[mod(f + 1, N)];
      el.style.setProperty('--paper', a.copy(A.paper).lerp(B.paper, k).getStyle()); el.style.setProperty('--seal', b.copy(A.seal).lerp(B.seal, k).getStyle());
      spins[0].style.transform = `rotate(${u * 15 + t * 0.6}deg)`; spins[1].style.transform = `rotate(${-u * 24 - t * 1.2}deg)`; spins[2].style.transform = `rotate(${u * 36 + t * 1.6}deg)`;
      const i = mod(Math.round(u), N);
      if (i !== cur) {
        cur = i; const s = scents[i]; dashes.forEach((d, j) => d.classList.toggle('on', j === i));
        $('.home-no').textContent = `N° ${no(i)} / ${N}`; $('.home-family').textContent = s.family.join(' — ');
        const nm = $('.home-name'); nm.textContent = s.name.join(' '); nm.getAnimations().forEach((x) => x.cancel());
        nm.animate([{ opacity: 0, transform: 'translateY(.25em) skewX(-6deg)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    },
  };
}
