import { scents, sizes, brand } from '../content.js';

const KEY = 'ottrah-classic-bag';
export const price = (s, z) => Math.round((s.price * z.k) / 50) * 50;
export const money = (n) => brand.currency + n.toLocaleString('en-IN');
const MAX = 99, whole = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
/** Saved bags can be edited or damaged, so only plain whole numbers in range are let back in. */
export function readBag(text) {
  try {
    return JSON.parse(text || '[]').filter((l) => l && whole(l.i, 0, scents.length - 1) && whole(l.z, 0, sizes.length - 1) && whole(l.q, 1, MAX)).map(({ i, z, q }) => ({ i, z, q }));
  } catch { return []; }
}
let items = [];
try { items = readBag(localStorage.getItem(KEY)); } catch { /* storage blocked */ }

export function initBag() {
  const d = document.querySelector('#bag'), lines = d.querySelector('.lines'), sum = d.querySelector('.sum'), badge = document.querySelector('.bag i');
  const draw = () => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode */ }
    badge.textContent = items.reduce((a, l) => a + l.q, 0);
    lines.innerHTML = items.length ? items.map((l, k) => {
      const s = scents[l.i], z = sizes[l.z];
      return `<div class="line"><i style="background:${s.liquid}"></i><p><b>${s.name[0]} <em>${s.name[1]}</em></b><small>${z.ml} ml</small></p><div class="qty"><button data-k="${k}" data-d="-1" aria-label="One fewer ${s.name.join(' ')}">−</button><span>${l.q}</span><button data-k="${k}" data-d="1" aria-label="One more ${s.name.join(' ')}">+</button></div><span>${money(price(s, z) * l.q)}</span></div>`;
    }).join('') : '<p class="empty">Nothing here yet. Pick a bottle and it will follow you.</p>';
    const t = items.reduce((a, l) => a + price(scents[l.i], sizes[l.z]) * l.q, 0);
    sum.innerHTML = items.length ? `<p><span>Total</span><b>${money(t)}</b></p><button class="solid" type="button" disabled>Checkout is not connected</button><small>This is a concept site. No order can be placed.</small>` : '';
  };
  lines.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const { k, d: step } = b.dataset, l = items[k]; l.q = Math.min(l.q + Number(step), MAX); items = items.filter((x) => x.q > 0); draw(); (lines.querySelector(`[data-k="${k}"][data-d="${step}"]`) || d.querySelector('.close')).focus(); });
  draw();
  return { add(i, z) { const l = items.find((x) => x.i === i && x.z === z); if (l) l.q = Math.min(l.q + 1, MAX); else items.push({ i, z, q: 1 }); draw(); } };
}
