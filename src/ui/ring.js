import { upright, ringSlot, wrap, mod } from '../math.js';

/** Edge-to-edge arc of cards you can drag, with momentum. Cards are DOM; bottles read the same numbers. */
export function makeRing(host, n) {
  const cards = [...host.children]; let off = 0, vel = 0, down = null, moved = 0, W = 0, tall = false, goal = null;
  const start = (e) => { if (e.button) return; down = e.clientX; moved = 0; vel = 0; goal = null; host.classList.add('drag'); };
  const move = (e) => {
    if (down === null) return; const dx = e.clientX - down; down = e.clientX; moved += Math.abs(dx);
    const s = -dx / (W * (tall ? 0.58 : 0.155)); off += s; vel = vel * 0.6 + s * 0.4;
  };
  const end = () => { if (down !== null) { down = null; host.classList.remove('drag'); } };
  const click = (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } };
  host.addEventListener('pointerdown', start); host.addEventListener('click', click, true); host.addEventListener('dragstart', (e) => e.preventDefault());
  addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  host.addEventListener('focusin', (e) => { const i = cards.indexOf(e.target.closest('.card')); if (i >= 0 && e.target.matches(':focus-visible')) goal = off + wrap(i - total(), n); });
  let shift = 0; const total = () => off + shift;
  return {
    cards, slot: (i) => ringSlot(wrap(i - total(), n), W, tall),
    get offset() { return mod(total(), n); },
    update(dt, scrollShift = 0) {
      shift = scrollShift; W = host.clientWidth; tall = upright(W, innerHeight);
      if (goal !== null) { off += (goal - off) * Math.min(1, dt * 7); if (Math.abs(goal - off) < 0.002) goal = null; }
      else if (down === null) { off += vel * dt * 60; vel *= Math.exp(-dt * 3.4); } else vel *= Math.exp(-dt * 8);
      host.style.perspective = `${ringSlot(0, W, tall).p}px`;
      cards.forEach((c, i) => {
        const s = this.slot(i), vis = Math.abs(s.sx) < W * 0.85;
        c.style.visibility = vis ? '' : 'hidden';
        if (vis) c.style.transform = `translate(-50%,-50%) translate3d(${s.x.toFixed(1)}px,0,${s.z.toFixed(1)}px) rotateY(${(-s.a).toFixed(4)}rad)`;
      });
    },
    destroy() { removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); },
  };
}
