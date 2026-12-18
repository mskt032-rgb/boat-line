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
  const s = summarizeDuels([{ combos: ['1-2-3'], app: ['1-3-2'], result: res }]);
  assert.equal(s.races, 1); assert.equal(s.hits, 1); assert.equal(s.win, 1);
});
