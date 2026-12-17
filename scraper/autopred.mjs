// 全レース自動記録: 取得のたびに、締切前のレースの予想を計算して記録する。
// 締切を過ぎたら記録は書き換えない(後出しをしない)。最後に記録されたものが「締切直前の予想」になる。
import { predictRace, selectBets, ALL_COMBOS } from '../app/js/predict.js';
import { deadlineMs } from '../app/js/time.js';

const MODES = ['A', 'B', 'C'];

export function recordAutoPredictions(vdoc, date, nowMs, getRacer = () => null) {
  let changed = false;
  for (const race of Object.values(vdoc.races || {})) {
    const dl = deadlineMs(date, race.deadline);
    if (dl == null || nowMs >= dl) continue;
    if (race.racelist?.status !== 'ok') continue;
    const racers = {};
    for (const e of race.racelist.data.entries || []) { const r = e.regNo ? getRacer(e.regNo) : null; if (r?.status === 'ok') racers[e.boat] = r; }
    const stamp = JSON.stringify([race.racelist?.fetchedAt, race.before?.fetchedAt, race.odds?.fetchedAt, Object.keys(racers).length]);
    if (race.auto?.stamp === stamp) continue;
    const pred = predictRace(race, { racers, jcd: vdoc.jcd });
    if (!pred.ok) continue;
    const odds = race.odds?.status === 'ok' ? race.odds.data.odds : null;
    const bets = {};
    // A_on / A_off は旧A(確率の高い順・比較用)。A5 は新A(逃げ最大8点+展開最大7点、12/17〜)
    for (const [k, ex] of [['on', true], ['off', false]]) bets[`A_${k}`] = selectBets(pred, odds, { mode: 'A', excludeBoat1First: ex, oldA: true }).bets.map((b) => b.combo);
    bets.A5 = selectBets(pred, odds, { mode: 'A', excludeBoat1First: false }).bets.map((b) => b.combo);
    // B(100倍未満)・C(万舟 100倍以上)は「1号艇1着なし/あり」で分けない。古い記録の B_on 等とは別の名前で残す
    for (const m of ['B', 'C']) { const r = selectBets(pred, odds, { mode: m, includeBoat1First: true, oldC: true }); bets[`${m}2`] = r.available ? r.bets.map((b) => b.combo) : null; }
    // B3: 中穴(1号艇以外が1着・100倍未満)。B2(1号艇1着も含む旧ルール)は比較用に残す
    { const r = selectBets(pred, odds, { mode: 'B' }); bets.B3 = r.available ? r.bets.map((b) => b.combo) : null; }
    // C3: 万舟(同じ艇が1着の組は2点まで)。C2(偏りあり)は比較用に残す
    { const r = selectBets(pred, odds, { mode: 'C' }); bets.C3 = r.available ? r.bets.map((b) => b.combo) : null; }
    race.auto = {
      savedAt: new Date(nowMs).toISOString(), stamp, modelVersion: pred.modelVersion,
      reflect: { exhibition: pred.reflect.exhibition, course: pred.reflect.course, odds: pred.reflect.odds, konsetsu: pred.reflect.konsetsu, courseStats: pred.reflect.courseStats },
      probs: ALL_COMBOS.map((c) => Math.round(pred.probs[c] * 1e6) / 1e6),
      winProb: pred.winProb, bets,
      // 締切後の画面表示用に、そのときの予想の中身をそのまま残す
      view: {
        scenarios: pred.scenarios, topScenarios: pred.topScenarios, courseOf: pred.courseOf, courseSource: pred.courseSource,
        reflect: pred.reflect, notes: pred.notes,
        evals: pred.evals.map((e) => ({ boat: e.boat, present: e.present, name: e.name, cls: e.cls, score: e.score, byGroup: e.byGroup })),
      },
    };
    changed = true;
  }
  return changed;
}

/** 1日分の自動記録と結果をまとめた軽いファイル(成績画面用) */
export function buildAutolog(date, venueDocs) {
  const rows = [];
  for (const [jcd, v] of Object.entries(venueDocs || {})) {
    for (const r of Object.values(v.races || {})) {
      if (!r.auto) continue;
      const res = r.result?.status === 'ok' ? r.result : null;
      const tri = res?.data?.trifecta;
      const idx = tri ? ALL_COMBOS.indexOf(tri.combo) : -1;
      rows.push({
        jcd, rno: r.rno, deadline: r.deadline, savedAt: r.auto.savedAt, reflect: r.auto.reflect, bets: r.auto.bets,
        result: res ? { canceled: !!res.canceled, combo: tri?.combo ?? null, payout: tri?.payout ?? null, refunds: res.data?.refunds || [] } : null,
        pActual: idx >= 0 ? r.auto.probs[idx] : null,
        rankActual: idx >= 0 ? [...r.auto.probs].sort((a, b) => b - a).indexOf(r.auto.probs[idx]) + 1 : null,
      });
    }
  }
  rows.sort((a, b) => a.jcd.localeCompare(b.jcd) || a.rno - b.rno);
  return { date, updatedAt: new Date().toISOString(), rows };
}
