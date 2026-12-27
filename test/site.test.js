import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { wrap, carouselPose, ringSlot, stationPose } from '../src/math.js';
import { readBag } from '../src/ui/bag.js';
import { scents, stills, stillTags } from '../src/content.js';

test('wrap takes the short way round', () => {
  assert.equal(wrap(9, 10), -1); assert.equal(wrap(-9, 10), 1); assert.equal(wrap(0, 10), 0);
});
test('carousel climbs from bottom-left to top-right, and wraps off screen', () => {
  for (const [W, H] of [[1440, 900], [390, 844], [360, 640], [820, 1180], [844, 390], [2560, 1080]]) {
    assert.ok(carouselPose(-1, W, H).y > carouselPose(0, W, H).y);
    assert.ok(carouselPose(1, W, H).y < carouselPose(0, W, H).y);
    assert.ok(carouselPose(5, W, H).x - carouselPose(5, W, H).h / 2 > W, `${W} wraps out of sight`);
  }
});
test('ring is symmetric, grows to the sides and wraps off screen', () => {
  for (const W of [390, 1440]) {
    const l = ringSlot(-2, W, W < 768), r = ringSlot(2, W, W < 768);
    assert.ok(Math.abs(l.sx + r.sx) < 1e-6); assert.ok(r.k > ringSlot(0, W, W < 768).k);
    assert.ok(ringSlot(5, W, W < 768).sx > W / 2);
  }
});
test('the bottle never jumps between sections', () => {
  const p = (x) => () => ({ x, y: 0, h: 1, rx: 0, ry: 0, rz: 0 });
  const st = [{ top: 0, pose: p(0) }, { top: 1000, pose: p(100) }, { top: 3000, pose: p(-50) }];
  let last = stationPose(st, 0, 800).x;
  for (let y = 0; y < 4000; y += 4) { const x = stationPose(st, y, 800).x; assert.ok(Math.abs(x - last) < 2); last = x; }
  assert.equal(last, -50);
});
test('content is complete', () => {
  assert.equal(scents.length, 10);
  assert.equal(new Set(scents.map((s) => s.slug)).size, 10);
  for (const s of scents) {
    assert.equal(s.story.length, 3); assert.equal(s.notes.length, 3);
    s.notes.forEach((n) => assert.equal(n.length, 3));
    for (const k of ['liquid', 'leaf', 'bloom', 'paper', 'seal', 'wall']) assert.match(s[k], /^#[0-9a-f]{6}$/);
  }
  for (const s of stills) { assert.ok(stillTags.includes(s.tag)); assert.ok(existsSync(`public/stills/${s.id}.webp`), s.id); }
});

test('a damaged or edited bag can never break the page', () => {
  const ok = { i: 0, z: 1, q: 2 };
  for (const bad of ['', '{', 'null', '{}', '5', '[null]', '[{"i":"length","z":0,"q":1}]', '[{"i":0,"z":0,"q":"<img src=x>"}]', '[{"i":-1,"z":0,"q":1}]', '[{"i":0,"z":0,"q":100}]', '[{"i":0,"z":0,"q":1.5}]', '[{"i":"__proto__","z":0,"q":1}]']) assert.deepEqual(readBag(bad), []);
  assert.deepEqual(readBag(JSON.stringify([{ ...ok, extra: 'x' }, null])), [ok]);
});
