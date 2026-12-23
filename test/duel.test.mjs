import test from 'node:test';
import assert from 'node:assert/strict';
import { expand, expandOne } from '../app/duel/notation.js';
import { pointsFor, judgeDuel, summarizeDuels } from '../app/duel/score.js';

test('書き方: 1-3=245 は6点', () => {
  const r = expand('1-3=245');
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.combos, ['1-2-3', '1-3-2', '1-3-4', '1-3-5', '1-4-3', '1-5-3']);
});
test('書き方: 全・全角・区切り・重複', () => {
  assert.equal(expand('1-24-全').combos.length, 8);
  assert.deepEqual(expand('１－２－３／1-2-3').combos, ['1-2-3']);
  assert.equal(expand('13-13=245').combos.length, 12);
});
test('書き方: 誤りと上限', () => {
  assert.ok(expandOne('1-2').error);
  assert.ok(expandOne('1-1-1').error);
  assert.ok(expand('1-全-全').errors.length > 0); // 20点 > 15点
});
test('ポイントと勝敗', () => {
  const res = { combo: '1-2-3', payout: 2000 };
  assert.equal(pointsFor(['1-2-3', '1-3-2'], res), 100);
  assert.equal(pointsFor(['1-3-2'], res), 0);
  assert.equal(judgeDuel(['1-2-3'], ['1-3-2'], res).outcome, 'win');
  assert.equal(judgeDuel(['1-3-2'], ['1-2-3'], res).outcome, 'lose');
  assert.equal(judgeDuel(['1-2-3'], null, res).outcome, 'solo');
  assert.equal(judgeDuel(['1-2-3'], ['1-2-3', '1-3-2', '2-1-3'], res).outcome, 'draw'); // 両方当たりは点数に関係なく引き分け
  assert.equal(judgeDuel(['1-2-3', '1-3-2', '2-1-3'], ['1-2-3'], res).outcome, 'draw');
  const s = summarizeDuels([{ combos: ['1-2-3'], app: ['1-3-2'], result: res }]);
  assert.equal(s.races, 1); assert.equal(s.hits, 1); assert.equal(s.win, 1);
});

test('バッジ: 取った時と進み具合', async () => {
  const { BADGES } = await import('../app/duel/score.js');
  const ids = BADGES.map((b) => b.id); assert.equal(new Set(ids).size, ids.length);
  const d = (k, dl, combos, app, combo, payout, popularity) => ({ key: k, deadline: dl, combos, app, result: { combo, payout, popularity } });
  const s = summarizeDuels([
    d('20261219-02-1', '20261219 09:30', ['6-1-2'], ['1-2-3'], '6-1-2', 120000, 90),
    d('20261219-03-12', '20261219 20:40', ['1-2-3', '1-3-2'], ['1-2-3'], '1-2-3', 800, 1),
  ]);
  const got = new Set(s.badges.map((b) => b.id));
  for (const id of ['n1', 'first-hit', 'first-win', 'pin1', 'man1', 'man10x', 'ana', 'six', 'inbreak', 'morning', 'night', 'r12', 'tight4']) assert.ok(got.has(id), id);
  assert.ok(!got.has('over')); // 2戦目は両方的中だがアプリの方が点数が少ないので負け
  const n10 = s.allBadges.find((b) => b.id === 'n10'); assert.equal(n10.value, 2); assert.equal(n10.got, false);
  assert.equal(s.badges.find((b) => b.id === 'six').when, '20261219-02-1');
});

test('バッジ: 決まり手', () => {
  const d = (k, combo, kimarite) => ({ key: k, deadline: '20261222 12:00', combos: [combo], app: ['1-2-3'], result: { combo, payout: 1000, kimarite } });
  const s = summarizeDuels([d('20261222-01-1', '2-1-3', '差し'), d('20261222-01-2', '3-1-2', 'まくり'), d('20261222-01-3', '4-1-2', '抜き')]);
  const got = new Set(s.badges.map((b) => b.id));
  assert.ok(got.has('k-sashi') && got.has('k-makuri') && got.has('k-nuki'));
  assert.ok(!got.has('k-makurizashi'));
  assert.equal(s.allBadges.find((b) => b.id === 'k-all').value, 3);
});
