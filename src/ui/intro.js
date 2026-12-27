import gsap from 'gsap';
import { brand } from '../content.js';
import { clamp, damp } from '../math.js';

/** The bottle follows the cursor. Hold to spray; when the ring is full the mist blooms into the site. */
export function initIntro(onDone) {
  const el = document.querySelector('#intro'), msg = el.querySelector('.intro-msg'), fill = el.querySelector('.fill'), skip = el.querySelector('.intro-skip'), bloom = el.querySelector('.bloom');
  el.querySelector('.intro-word').textContent = brand.name;
  let ready = false, hold = false, p = 0, done = false, x = innerWidth / 2, y = innerHeight * 0.46, tx = x, ty = y, vx = 0;
  const track = (e) => { tx = e.clientX; ty = e.clientY; };
  const press = (e) => { if (ready && !e.target.closest?.('button')) { hold = true; if (e.clientX) track(e); } }, lift = () => { hold = false; };
  const key = (e) => { if (ready && (e.key === ' ' || e.key === 'Enter') && !e.target.closest?.('button')) { e.preventDefault(); hold = e.type === 'keydown'; } };
  addEventListener('pointermove', track); el.addEventListener('pointerdown', press); addEventListener('pointerup', lift); addEventListener('pointercancel', lift); addEventListener('keydown', key); addEventListener('keyup', key);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  const finish = (fast) => {
    if (done) return; done = true; hold = false; fill.style.strokeDashoffset = 0;
    [['pointermove', track], ['pointerup', lift], ['pointercancel', lift], ['keydown', key], ['keyup', key]].forEach(([n, f]) => removeEventListener(n, f));
    bloom.style.left = `${x}px`; bloom.style.top = `${y}px`; el.classList.add('gone');
    const s = (Math.hypot(innerWidth, innerHeight) * 2.7) / 100;
    gsap.timeline().to(bloom, { scale: s, duration: fast ? 0.01 : 1.1, ease: 'power2.in' }).add(onDone).to(el, { autoAlpha: 0, duration: fast ? 0.25 : 0.7 }).add(() => el.remove());
  };
  skip.addEventListener('click', () => finish(false));
  return {
    get done() { return done; },
    progress(v) { msg.querySelector('b').textContent = Math.round(v * 100); fill.style.strokeDashoffset = 1 - v; },
    ready(auto) { ready = true; if (auto) return finish(true); fill.style.strokeDashoffset = 1; msg.textContent = 'Press & hold to release'; skip.hidden = false; el.classList.add('ready'); },
    capOff: () => (ready && !done ? 1 : 0),
    pose(W, H) { return { x, y, h: H * 0.42, rx: clamp((ty - y) * 0.0012, -0.3, 0.3) + 0.05, ry: -0.35 + clamp(vx * 0.0009, -0.6, 0.6), rz: clamp(-vx * 0.0005, -0.35, 0.35) }; },
    update(dt, stage, bottle) {
      const px = x; x = damp(x, clamp(tx, stage.W * 0.16, stage.W * 0.84), 5, dt); y = damp(y, clamp(ty, stage.H * 0.26, stage.H * 0.66), 5, dt); vx = damp(vx, (x - px) / Math.max(dt, 0.001), 8, dt);
      if (done || !ready) return;
      p = clamp(p + (hold ? dt / 1.7 : -dt * 0.35)); fill.style.strokeDashoffset = 1 - p;
      if (hold) { const h = bottle.scale.x, a = bottle.rotation.z, n = bottle.userData.nozzle + 0.03; stage.mist.emit(Math.ceil(dt * 700), bottle.position.x - Math.sin(a) * h * n, bottle.position.y + Math.cos(a) * h * n, { angle: 2.5 + a, spread: 0.34, speed: 11, size: 75, life: 2, color: '#d9f3ee' }); }
      if (p >= 1) { stage.mist.emit(500, bottle.position.x, bottle.position.y + 1.5, { angle: 1.57, spread: 3.1, speed: 12, size: 130, life: 2.2, color: '#e6f2ef' }); finish(false); }
    },
  };
}
