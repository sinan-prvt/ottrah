import { brand, scents, sizes, stills, stillTags, maker } from '../content.js';
import { clamp, smooth, span, upright, stationPose, damp, mod } from '../math.js';
import { shadowBranch } from '../gl/textures.js';
import { makeRing } from './ring.js';
import { price, money } from './bag.js';

const N = scents.length, TAU = Math.PI * 2, no = (i) => String(i + 1).padStart(2, '0');
const pic = (s) => `stills/${s.id}.webp`;
const letters = (w) => [...w].map((c) => `<span aria-hidden="true">${c}</span>`).join('');
const flip = (t) => t.split(' ').map((w) => `<span class="w"><i>${w}</i></span>`).join(' ');
const print = (s, k, cls = '') => `<figure class="print ${cls}"><img src="${pic(s)}" alt="" width="720" height="900"><figcaption><small>N° ${no(k)}</small><em>${s.name}</em></figcaption></figure>`;
const arcText = (id, t) => `<svg class="arc-text" viewBox="0 0 1600 260" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path id="${id}" fill="none" d="M-300 330Q800 -170 1900 330"/><text><textPath href="#${id}">${`${t} ✦ `.repeat(6)}</textPath></text></svg>`;
let shadows;

const credit = maker.name && /^https:\/\/([a-z]+\.)?linkedin\.com\//.test(maker.url) ? `<a class="made" href="${encodeURI(maker.url)}" target="_blank" rel="noopener noreferrer">Made by ${maker.name}</a>` : '';

function markup(s, i) {
  const all = s.notes.flat(), S = (k) => stills[mod(i + k, stills.length)];
  return `
<section class="hero" data-s="hero">
  <div class="wall"><div class="leafs"></div></div>
  <h1 aria-label="${s.name.join(' ')}"><span class="l1">${letters(s.name[0])}<sup>N°${no(i)}</sup></span><em class="l2">${letters(s.name[1])}</em></h1>
  <div class="hero-copy"><p class="cap rule">${s.family.join(' — ')}</p><p class="lede">${s.line}</p><p class="soft">${s.text}</p></div>
  <p class="hero-foot cap"><span>N° ${no(i)} <i>/ ${N}</i></span><span>Extrait — 28%</span></p>
</section>
<section class="story" data-s="story"><div class="pin">
  <div class="marq" aria-hidden="true"><p>${`${s.name.join(' ')} — `.repeat(6)}</p><p>${`${all.slice(0, 6).join(' · ')} · `.repeat(3)}</p></div>
  ${print(S(1), mod(i + 1, 12), 'pa')}${print(S(4), mod(i + 4, 12), 'pb')}
  ${s.story.map((t, k) => `<p class="say s${k}">${flip(t)}</p>`).join('')}
</div></section>
<section class="others" data-s="others"><div class="pin">
  <h2>Other <em>shadows</em></h2><a class="cap whole" href="#/">View the whole collection →</a>
  <div class="ring">${scents.map((_, k) => { const j = (i + k) % N, o = scents[j]; return k
    ? `<a class="card" href="#/${o.slug}"><div class="face" style="--wall:${o.wall}"><small>N° ${no(j)}</small><b style="background:${o.liquid}"></b><u></u></div><p><span>${o.name.join(' ')}</span><small>from ${money(price(o, sizes[0]))}</small></p></a>`
    : `<div class="card yours"><div class="face" style="--wall:${o.wall}"><small>N° ${no(j)}</small><b style="background:${o.liquid}"></b><u></u><q>Yours</q></div><p><em>${o.name.join(' ')}</em><small>wearing now</small></p></div>`; }).join('')}</div>
  ${arcText('a1', 'Ten extraits ✦ Drawn from shade, smoke &amp; skin ✦ Maison de parfum')}
</div></section>
<section class="tunnel" data-s="tunnel"><div class="pin">
  <canvas class="hoops" aria-hidden="true"></canvas><h2 class="sr">Into the scent: ${all.join(', ')}</h2>
  <div class="deep" aria-hidden="true">${[...all, ...s.family, s.name[0], s.name[1]].map((w, k) => `<b class="${k % 3 === 1 ? 'red' : k % 3 === 2 ? 'faint' : ''}">${w}</b>`).join('')}${[2, 5, 8, 10].map((k) => print(S(k), mod(i + k, 12))).join('')}</div>
  <p class="cap tl">Into the scent — keep scrolling</p><p class="count"><b>000</b><small>/ 100</small></p>
</div></section>
<section class="compo" data-s="compo"><div class="pin">
  <div class="compo-head"><p class="cap">The composition</p><h2>Three breaths,<br><em>one shadow.</em></h2></div>
  <svg class="orbit" viewBox="0 0 1000 1000" aria-hidden="true"><circle class="dots" cx="500" cy="500" r="488"/><circle cx="500" cy="500" r="400"/><g><path id="o1" fill="none" d="M500 65a435 435 0 1 1 -.01 0"/><text textLength="2700"><textPath href="#o1">${all.join('  ·  ').toUpperCase()}  ·  </textPath></text></g></svg>
  ${['Top', 'Heart', 'Base'].map((n, k) => `<div class="notes n${k}"><p class="cap"><b>${['I', 'II', 'III'][k]}</b> ${n} notes</p><ul>${s.notes[k].map((x) => `<li>${x}</li>`).join('')}</ul><small>${['The first fifteen minutes', 'From the first hour', 'What stays on the skin'][k]}</small></div>`).join('')}
  <div class="bar3" aria-hidden="true"><span>Top</span><span>Heart</span><span>Base</span><i></i></div>
</div></section>
<section class="buy" data-s="buy"><div class="buy-copy">
  <p class="cap">Take it home</p><h2>${s.name[0]} <em>${s.name[1]}</em></h2><p class="soft">${s.text} Extrait strength, so two sprays will see you to the evening.</p>
  <fieldset><legend class="cap">Size</legend>${sizes.map((z, k) => `<label><input type="radio" name="size" value="${k}" ${k === 1 ? 'checked' : ''}><span>${z.ml} ml</span></label>`).join('')}</fieldset>
  <button class="solid add" type="button"><span>Add to bag</span><b>${money(price(s, sizes[1]))}</b></button><p class="added" role="status"></p>
</div></section>
<section class="worn" data-s="worn">
  <div class="worn-head"><h2>Seen <em>in shade</em></h2><div class="tags" role="group" aria-label="Filter pictures">${stillTags.map((t, k) => `<button class="pill ${k ? '' : 'on'}" type="button" aria-pressed="${!k}">${t}</button>`).join('')}</div></div>
  <div class="ring photos">${Array.from({ length: 12 }, () => '<figure class="card"><img alt="" width="720" height="900" draggable="false"><figcaption><small></small><em></em></figcaption></figure>').join('')}</div>
  ${arcText('a2', 'Campaign N°1 ✦ Shot in still air ✦ No filter but the leaves ✦ Ten bottles, one light')}
</section>
<section class="gallery" data-s="gallery"><h2>The light<br><em>moves on.</em></h2>${[[0, 3, 6], [9, 7], [1, 11, 4]].map((c, k) => `<div class="col c${k}">${c.map((x) => `<img src="${pic(S(x))}" alt="${S(x).name}, a still life of a perfume bottle" loading="lazy" width="720" height="900">`).join('')}</div>`).join('')}</section>
<section class="contact" data-s="contact"><p class="cap">Write to the house</p><h2>Leave a <em>trace.</em></h2>
  <button class="orb" type="button" aria-label="Spray the mist"><span>Spray</span></button>
  <button class="mail" type="button"><span>${brand.email}</span><small class="cap" role="status">Tap to copy</small></button></section>
<footer data-s="footer"><div class="foot-row"><p>A concept perfume house. Nothing here is for sale.</p><button class="cap up" type="button">Back to top ↑</button></div><p class="giant" aria-hidden="true">${letters(brand.name)}</p>${credit && `<p class="made-low">${credit}</p>`}</footer>`;
}

export function mountProduct(root, i, { stage, bag, copyText }) {
  const s = scents[i]; root.innerHTML = markup(s, i);
  for (const k of ['paper', 'seal', 'wall', 'liquid']) root.style.setProperty(`--${k}`, s[k]);
  const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)];
  shadows ??= [shadowBranch(11, 9), shadowBranch(47, 16)]; $('.leafs').append(...shadows);
  stage.still.userData.dress(s);

  const sec = Object.fromEntries($$('[data-s]').map((e) => [e.dataset.s, { el: e, top: 0, h: 1 }]));
  let W = 1, H = 1, phone = false, ringC = { t: 0, h: 1, card: 1 };
  const measure = () => {
    W = root.clientWidth; H = stage.H; phone = upright(W, H);
    for (const k in sec) { sec[k].top = sec[k].el.offsetTop; sec[k].h = sec[k].el.offsetHeight; }
    const r = $('.others .ring'), f = $('.others .face'); ringC = { t: r.offsetTop, h: r.offsetHeight, card: f.offsetHeight, full: f.parentElement.offsetHeight };
    stage.still.userData.plinth.scale.y = phone ? 0.6 : 1;
    const c = $('.hoops'); c.width = W; c.height = H;
  };
  const P = (k, y) => clamp((y - sec[k].top) / Math.max(sec[k].h - H, 1));   // progress while pinned
  const V = (k, y) => clamp((y + H - sec[k].top) / (sec[k].h + H));           // progress while on screen
  const ring = makeRing($('.others .ring'), N), photos = makeRing($('.photos'), 12);

  /* ---- where the travelling bottle is in each section ---- */
  const heroH = () => (phone ? Math.min(H * 0.38, W * 0.85) : Math.min(H * 0.54, W * 0.3)), heroBase = () => H * (phone ? 0.8 : 0.81);
  const mid = () => (phone ? { x: W / 2, y: H * 0.34, h: H * 0.44 } : { x: W / 2, y: H * 0.5, h: H * 0.66 });
  const ringPose = (k, y) => {
    const sl = ring.slot(k), pinY = Math.max(0, sec.others.top - y) - Math.max(0, y - (sec.others.top + sec.others.h - H));
    const cy = pinY + ringC.t + ringC.h / 2, h = ringC.card * 0.68;
    return { x: W / 2 + sl.sx, y: cy + ((ringC.card - ringC.full) / 2 + ringC.card * 0.0) * sl.k, h: h * sl.k, rx: 0.05, ry: -sl.a * 1.15 - 0.12, rz: 0 };
  };
  let mx = 0, my = 0; const look = (e) => { mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2; }; addEventListener('pointermove', look);
  let lx = 0, ly = 0;
  const stations = () => [
    { top: 0, pose: (y) => ({ x: W / 2, y: heroBase() - heroH() / 2 - clamp(y, 0, Math.max(0, sec.story.top - H * 0.9)), h: heroH(), rx: 0.07, ry: -0.2 + lx * 0.12, rz: 0 }) },
    { top: sec.story.top, lead: 0.9, pose: (y) => { const p = P('story', y); return { ...mid(), rx: 0.05 + Math.sin(p * TAU) * 0.12 + ly * 0.04, ry: -0.2 + p * TAU + lx * 0.12, rz: Math.sin(p * Math.PI * 3) * 0.06 }; } },
    { top: sec.others.top, pose: (y) => { const q = ringPose(0, y); q.ry += TAU; return q; } },
    { top: sec.tunnel.top, pose: (y) => { const p = P('tunnel', y), m = mid(), e = Math.sin(p * Math.PI); return { x: m.x + Math.sin(p * TAU * 1.5) * W * 0.03, y: H * 0.5 + Math.cos(p * TAU) * H * 0.02, h: m.h * (0.86 + e * 0.12), rx: 0.05 + e * 0.5, ry: TAU + smooth(p) * TAU, rz: Math.sin(p * TAU) * 0.22 }; } },
    { top: sec.compo.top, pose: (y) => { const p = P('compo', y); return { x: W / 2, y: H * (phone ? 0.38 : 0.5), h: phone ? Math.min(H * 0.26, W * 0.6) : H * 0.62, rx: 0.05 + ly * 0.04, ry: TAU * 2 - 0.45 + p * 0.9 + lx * 0.12, rz: 0 }; } },
    { top: sec.buy.top, pose: (y) => ({ x: W * (phone ? 0.5 : 0.28), y: H * (phone ? 0.315 : 0.52) - Math.max(0, y - sec.buy.top) * 0.5, h: H * (phone ? 0.37 : 0.7), rx: 0.05, ry: TAU * 2 + 0.32 + lx * 0.12, rz: 0 }) },
    { top: sec.worn.top, pose: () => ({ x: W * 0.3, y: -H * 0.55, h: H * 0.6, rx: -0.3, ry: TAU * 2 + 1.2, rz: 0.2 }) },
  ];

  /* ---- controls ---- */
  let size = 1;
  $('fieldset').addEventListener('change', (e) => { size = +e.target.value; $('.add b').textContent = money(price(s, sizes[size])); });
  let sprayUntil = 0;
  $('.add').addEventListener('click', () => { bag.add(i, size); $('.added').textContent = `${sizes[size].ml} ml added to your bag.`; sprayUntil = performance.now() + 420; });
  const fillPhotos = (tag) => {
    const list = stills.filter((x) => tag === 'All' || x.tag === tag);
    photos.cards.forEach((c, k) => { const x = list[k % list.length], im = c.querySelector('img'); im.src = pic(x); im.alt = `${x.name}, a still life of a perfume bottle`; c.querySelector('small').textContent = x.tag; c.querySelector('em').textContent = x.name; });
  };
  fillPhotos('All');
  $$('.tags button').forEach((b) => b.addEventListener('click', () => { $$('.tags button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); fillPhotos(b.textContent); }));
  const orb = $('.orb'), contact = $('.contact');
  const puff = (x, y, n, o) => stage.mist.emit(n, stage.wx(x), stage.wy(y), { color: s.wall, ...o });
  orb.addEventListener('click', () => { const r = orb.getBoundingClientRect(); puff(r.left + r.width / 2, r.top + r.height / 2, 420, { spread: 3.14, speed: 9, size: 95, life: 2.4 }); });
  let last = null;
  contact.addEventListener('pointermove', (e) => {
    if (last) { const dx = e.clientX - last[0], dy = e.clientY - last[1], v = Math.hypot(dx, dy); if (v > 2) puff(e.clientX, e.clientY, Math.min(8, 1 + (v / 9) | 0), { angle: Math.atan2(-dy, dx), spread: 0.8, speed: 1 + v * 0.04, size: 60, life: 1.7 }); }
    last = [e.clientX, e.clientY];
    const r = orb.getBoundingClientRect(), ox = e.clientX - r.left - r.width / 2, oy = e.clientY - r.top - r.height / 2, near = clamp(1 - Math.hypot(ox, oy) / 320);
    orb.style.translate = `${ox * near * 0.45}px ${oy * near * 0.45}px`;
  });
  contact.addEventListener('pointerleave', () => { last = null; orb.style.translate = ''; });
  $('.mail').addEventListener('click', async () => { const ok = await copyText(brand.email); $('.mail small').textContent = ok ? 'Copied' : 'Select the address to copy it'; });

  /* ---- scroll-driven pieces ---- */
  const burst = $$('.hero h1 span:not(.l1)').map((e, k) => ({ e, x: Math.sin(k * 12.9) * 0.6, y: -0.35 - Math.abs(Math.cos(k * 7.3)) * 0.8, r: Math.sin(k * 4.1) * 70, z: 100 + Math.abs(Math.sin(k * 3.3)) * 380 }));
  const says = $$('.say').map((e) => ({ e, w: [...e.querySelectorAll('i')] })), marq = $$('.marq p');
  const deep = [...$('.deep').children].map((e, k) => { const a = k * 2.399, r = e.tagName === 'FIGURE' ? 0.27 : 0.24 + (k % 3) * 0.05; return { e, x: Math.cos(a) * r, y: Math.sin(a) * r * 0.92, z: k * 330 - (e.tagName === 'FIGURE' ? 4200 - (k % 4) * 260 : 0) }; });
  const arcs = $$('.arc-text textPath'), orbit = $('.orbit g'), notes = $$('.notes'), cols = $$('.col'), hoops = $('.hoops').getContext('2d'), giant = $$('.giant span');
  const seen = (k, y) => y + H > sec[k].top && y < sec[k].top + sec[k].h;
  let skew = 0, slide = 0;

  const api = {
    index: i, measure,
    heroStill: (y) => ({ x: W / 2, y: heroBase() - y, h: heroH() * (phone ? 0.92 : 1) }),
    pose: (k, y) => { const slot = mod(k - i, N); if (!slot) return stationPose(stations(), y, H); const p = ringPose(slot, y); if (!seen('others', y)) p.y = H * 2.2; return p; },
    update(y, v, dt, t, bottle) {
      lx = damp(lx, mx, 4, dt); ly = damp(ly, my, 4, dt); skew = damp(skew, clamp(v * 0.35, -16, 16), 8, dt);
      if (seen('hero', y)) {
        const p = clamp(y / (H * 0.85)), e = p * p;
        for (const b of burst) b.e.style.transform = p ? `perspective(900px) translate3d(${b.x * e * W * 0.4}px,${b.y * e * H * 0.5}px,${b.z * e}px) rotate(${b.r * e}deg)` : '';
        shadows[0].style.transform = `translate(${Math.sin(t * 0.5) * 9 - lx * 10}px,${Math.cos(t * 0.43) * 6}px) rotate(${Math.sin(t * 0.37) * 0.9}deg)`;
        shadows[1].style.transform = `translate(${Math.sin(t * 0.4 + 2) * 13 + lx * 14}px,${Math.cos(t * 0.31) * 9}px) scaleX(-1) rotate(${Math.sin(t * 0.29) * 1.2}deg)`;
      }
      if (seen('story', y)) {
        const p = P('story', y); slide += dt * (30 + Math.abs(v) * 14);
        marq.forEach((m, k) => { const w = m.scrollWidth / (k ? 3 : 6) || 1, o = mod(slide + y * 0.35, w); m.style.transform = `translate3d(${k ? o - w : -o}px,0,0) skewX(${(k ? skew : -skew).toFixed(2)}deg)`; });
        says.forEach(({ e, w }, k) => { const a = 0.06 + k * 0.31, b = a + 0.25; e.style.visibility = p > a - 0.04 && p < b + 0.09 ? 'visible' : 'hidden';
          w.forEach((x, j) => { const d = j * 0.006, q = smooth(span(p, a - 0.03 + d, a + 0.035 + d)), o = k === 2 ? 0 : smooth(span(p, b + d * 0.6, b + 0.055 + d * 0.6)); x.style.transform = `rotateX(${(1 - q) * -95 + o * 95}deg) translateY(${(1 - q) * 60 - o * 60}%)`; x.style.opacity = q * (1 - o); }); });
        $('.pa').style.transform = `translateY(${22 + (0.27 - V('story', y)) * 430}vh) rotate(${-7 + p * 6}deg)`; $('.pb').style.transform = `translateY(${34 + (0.5 - V('story', y)) * 430}vh) rotate(${6 - p * 9}deg)`;
      }
      if (seen('others', y)) { ring.update(dt, smooth(span(P('others', y), 0.18, 0.88)) * 3); arcs[0].setAttribute('startOffset', `${-10 - V('others', y) * 60 - ring.offset * 1.5}%`); }
      if (seen('tunnel', y)) {
        const p = P('tunnel', y);
        for (const d of deep) { const z = d.z - 4700 + p * 5900, near = span(z, 520, 760), far = span(z, -3600, -2300), vis = far > 0 && near < 1; d.e.style.visibility = vis ? '' : 'hidden'; if (vis) { d.e.style.transform = `translate(-50%,-50%) translate3d(${d.x * W * (phone ? 1.25 : 1)}px,${d.y * H}px,${z}px) rotate(${d.x * -22}deg)`; d.e.style.opacity = far * (1 - near); } }
        $('.count b').textContent = String(Math.round(p * 100)).padStart(3, '0');
        hoops.clearRect(0, 0, W, H); hoops.strokeStyle = s.seal;
        for (let k = 0; k < 14; k++) { const q = mod(k / 14 + p * 2.4, 1), r = Math.pow(q, 2.4) * Math.max(W, H) * 0.85 + 20; hoops.globalAlpha = 0.24 * Math.sin(q * Math.PI); hoops.lineWidth = 0.6 + q * 1.8; hoops.beginPath(); hoops.arc(W / 2, H / 2, r, 0, TAU); hoops.stroke(); }
      }
      if (seen('compo', y)) {
        const p = P('compo', y); orbit.style.transform = `rotate(${y * 0.05 + t * 1.5}deg)`; $('.bar3 i').style.transform = `scaleX(${p})`;
        notes.forEach((n, k) => n.classList.toggle('on', p > 0.06 + k * 0.29));
      }
      if (performance.now() < sprayUntil) { const h = bottle.scale.x, n = bottle.userData.nozzle; stage.mist.emit(Math.ceil(dt * 500), bottle.position.x + 0.2, bottle.position.y + h * n, { angle: 0.25, spread: 0.3, speed: 11, size: 60, color: s.wall }); }
      if (seen('worn', y)) { photos.update(dt, V('worn', y) * 2.4); arcs[1].setAttribute('startOffset', `${-10 - V('worn', y) * 50 - photos.offset * 1.5}%`); }
      if (seen('gallery', y)) { const q = V('gallery', y) - 0.5; cols.forEach((c, k) => { c.style.transform = `translateY(${q * [-60, 130, -190][k] * (phone ? 0.3 : 1)}px)`; }); }
      document.body.classList.toggle('dark', y + 50 > sec.contact.top);
      if (seen('footer', y)) { const q = span(y, sec.footer.top - H, sec.footer.top + sec.footer.h - H); giant.forEach((g, k) => { g.style.transform = `translateY(${(1 - smooth(span(q, k * 0.07, 0.6 + k * 0.08))) * 105}%)`; }); }
    },
    destroy() { document.body.classList.remove('dark'); ring.destroy(); photos.destroy(); removeEventListener('pointermove', look); root.innerHTML = ''; },
  };
  $('.up').addEventListener('click', () => api.onTop?.());
  measure(); return api;
}
