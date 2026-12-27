import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import '@fontsource-variable/manrope/index.css';
import '@fontsource/anton/400.css';
import './style.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import { brand, scents } from './content.js';
import { clamp, mixPose, wrap } from './math.js';
import { createStage } from './gl/stage.js';
import { initHome } from './ui/home.js';
import { initIntro } from './ui/intro.js';
import { mountProduct } from './ui/product.js';
import { initBag } from './ui/bag.js';

const $ = (s) => document.querySelector(s), N = scents.length, body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
history.scrollRestoration = 'manual';

/* ---- chrome ---- */
$('.logo').innerHTML = `<b>${brand.name}</b><em>${brand.sub}</em>`;
$('#menu ol').innerHTML = scents.map((s, i) => `<li><a href="#/${s.slug}"><small>${String(i + 1).padStart(2, '0')}</small><b>${s.name[0]}</b> <em>${s.name[1]}</em><span>${s.family.join(' — ')}</span></a></li>`).join('');
$('.menu-foot').textContent = `${brand.name} ${brand.sub}`;
const bag = initBag();
document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => $(`#${b.dataset.open}`).showModal()));
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.close, a')) d.close(); }));
async function copyText(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }

/* ---- views ---- */
const lenis = new Lenis({ autoRaf: false, lerp: calm ? 1 : 0.1, smoothWheel: !calm }); lenis.stop();
let view = 'intro', product = null, stage, pose = [], from = [], tr = { t: 1 }, stagger = scents.map(() => 0), lastSlug;
const intro = initIntro(() => { try { sessionStorage.setItem('ottrah-classic-in', '1'); } catch { /* fine */ } route(true); });
const home = initHome((i) => { location.hash = `#/${scents[i].slug}`; });
$('.back').addEventListener('click', () => { location.hash = '#/'; });

const slugIndex = () => scents.findIndex((s) => `#/${s.slug}` === location.hash);
function live(i) {
  const { W, H } = stage;
  if (view === 'intro') { const p = intro.pose(W, H); return i === home.index ? p : { ...home.pose(i), y: H * 1.8 }; }
  return view === 'home' ? home.pose(i) : product.pose(i, lenis.scroll);
}
function route(first) {
  if (view === 'intro' && !first) return;
  const i = slugIndex(), next = i < 0 ? 'home' : 'product'; if (!first && lastSlug === i) return; lastSlug = i;
  from = pose.map((p) => ({ ...p }));
  const lead = i < 0 ? (product?.index ?? home.index) : i;
  stagger = scents.map((_, k) => (k === lead ? 0 : 0.08 + Math.abs(wrap(k - lead, N)) * 0.035));
  product?.destroy(); product = null; lenis.scrollTo(0, { immediate: true, force: true });
  if (next === 'home') { home.set(lead); $('#product').hidden = true; lenis.stop(); document.title = `${brand.name} ${brand.sub} — ten extraits of shade, smoke and skin`; }
  else {
    home.set(i); $('#product').hidden = false; product = mountProduct($('#product'), i, { stage, bag, copyText });
    product.onTop = () => lenis.scrollTo(0, { duration: 2 }); lenis.resize(); lenis.start(); document.title = `${scents[i].name.join(' ')} — ${brand.name} ${brand.sub}`;
  }
  view = next; home.active = next === 'home'; home.el.inert = next !== 'home'; body.dataset.view = next;
  gsap.killTweensOf(tr); tr.t = 0; gsap.to(tr, { t: 1, duration: calm ? 0.4 : 1.7, ease: 'none' });
}
addEventListener('hashchange', () => route(false));

/* ---- cursor ---- */
const cur = $('#cursor'); let cx = 0, cy = 0;
addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; cx = e.clientX; cy = e.clientY; cur.classList.add('on'); cur.classList.toggle('view', home.hover >= 0 || !!e.target.closest?.('.others .card:not(.yours)')); });
document.documentElement.addEventListener('pointerleave', () => cur.classList.remove('on'));

/* ---- one clock: scroll, page and 3D all step here ---- */
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
let cap = 0;
function tick(time, ms) {
  const dt = Math.min(ms / 1000, 0.1); lenis.raf(time * 1000);
  const { W, H } = stage, y = lenis.scroll, hero = view === 'product' ? product.index : home.index;
  stage.hero = hero;
  if (view !== 'product' || tr.t < 1) home.update(dt, time, W, H);
  if (view === 'intro') intro.update(dt, stage, stage.bottles[hero]);
  if (product) product.update(y, lenis.velocity, dt, time, stage.bottles[hero]);
  for (let i = 0; i < N; i++) {
    const target = live(i); let p = target;
    if (tr.t < 1 && from[i]) { const k = ease(clamp((tr.t * 1.3 - stagger[i]) / (1.3 - 0.27))); p = mixPose(from[i], target, k); if (i === hero) { p.ry += Math.sin(k * Math.PI) * 0.7; } }
    p.z = i === hero ? 0.6 : 0; pose[i] = p; stage.place(i, p);
  }
  const want = intro.capOff(); cap += (want - cap) * Math.min(1, dt * 6);
  const b = stage.bottles[hero].userData; for (const x of stage.bottles) { x.userData.cap.position.y = x.userData.capY; x.userData.cap.visible = true; }
  if (cap > 0.004) { b.cap.position.y = b.capY + cap * 1.6; b.cap.visible = cap < 0.93; }
  if (product && y < H * 1.7) { const s = product.heroStill(y); stage.placeStill(s.x, s.y + (1 - ease(clamp(tr.t * 1.15 - 0.15))) * H, s.h); } else stage.still.visible = false;
  stage.render(time, ms / 1000);
  cur.style.transform = `translate(${cx}px,${cy}px)`;
}

let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { stage?.resize(); product?.measure(); lenis.resize(); }, 80); });

(async () => {
  try {
    await Promise.all(['600 20px "Fraunces Variable"', 'italic 400 20px "Fraunces Variable"', '600 20px "Manrope Variable"', '20px Anton'].map((f) => document.fonts.load(f)));
    stage = await createStage($('#stage'), (v) => intro.progress(v));
  } catch (e) {
    console.error(e); body.classList.add('no-gl'); $('.intro-msg').textContent = 'This site needs WebGL. Please try another browser or turn on hardware acceleration.'; return;
  }
  body.classList.remove('is-loading');
  gsap.ticker.lagSmoothing(0); gsap.ticker.add(tick);
  let seen = false; try { seen = sessionStorage.getItem('ottrah-classic-in') === '1'; } catch { /* fine */ }
  intro.ready(seen || calm);
  new ResizeObserver(() => { product?.measure(); lenis.resize(); }).observe($('#product'));
  if (import.meta.env.DEV) window.__site = { stage, lenis, home, get product() { return product; } };
})();
