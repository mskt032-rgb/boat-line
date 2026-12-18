// 予想対決の採点・ランク・バッジ(通信なし。テストしやすい純粋な関数)
// 方針(12/17 ユーザー): 好きな時に好きなレースだけ。やらない日があっても損をしない(放置での減点なし)。
// ランクは「対決したレース数」と「ポイント」で上がる。

/** ポイント: 当たったら 払戻(100円あたり) ÷ 買った点数 ÷ 10。少ない点数で当てるほど多い */
export function pointsFor(combos, result) {
  if (!result || !combos?.length || !combos.includes(result.combo)) return 0;
  return Math.max(1, Math.round((result.payout || 0) / combos.length / 10));
}

/** 1レースの対決結果。mine / app は買い目の配列、result は { combo, payout } */
export function judgeDuel(mine, app, result) {
  const my = { hit: !!result && mine.includes(result.combo), pt: pointsFor(mine, result) };
  if (!app?.length) return { my, app: null, outcome: 'solo' };
  const ap = { hit: !!result && app.includes(result.combo), pt: pointsFor(app, result) };
  let outcome = 'draw';
  if (my.hit && !ap.hit) outcome = 'win';
  else if (!my.hit && ap.hit) outcome = 'lose';
  else if (my.hit && ap.hit) outcome = my.pt > ap.pt ? 'win' : my.pt < ap.pt ? 'lose' : 'draw';
  return { my, app: ap, outcome };
}

export const BONUS = { win: 10, man: 20 };

export const RANKS = [
  { name: '見習い', races: 0, pt: 0 },
  { name: 'B2級', races: 10, pt: 0 },
  { name: 'B1級', races: 30, pt: 300 },
  { name: 'A2級', races: 60, pt: 900 },
  { name: 'A1級', races: 100, pt: 1800 },
  { name: 'SG級', races: 150, pt: 3000 },
];

/**
 * 結果の出た対決(締切の早い順)から、成績・ランク・バッジを出す。
 * duels: [{ combos, app, result: {combo, payout}, ... }]
 */
export function summarizeDuels(duels) {
  let pt = 0, hits = 0, stake = 0, ret = 0, appHits = 0, appStake = 0, appRet = 0, appRaces = 0;
  let win = 0, lose = 0, draw = 0, streak = 0, bestStreak = 0, manHits = 0;
  const badges = new Map();
  const give = (id, name, when) => { if (!badges.has(id)) badges.set(id, { id, name, when }); };
  duels.forEach((d, i) => {
    const j = judgeDuel(d.combos, d.app, d.result);
    const man = j.my.hit && (d.result.payout || 0) >= 10000;
    pt += j.my.pt + (j.outcome === 'win' ? BONUS.win : 0) + (man ? BONUS.man : 0);
    stake += d.combos.length * 100;
    if (j.my.hit) { hits++; ret += d.result.payout || 0; }
    if (man) manHits++;
    if (j.app) {
      appRaces++; appStake += d.app.length * 100;
      if (j.app.hit) { appHits++; appRet += d.result.payout || 0; }
      if (j.outcome === 'win') { win++; streak++; } else { streak = 0; if (j.outcome === 'lose') lose++; else draw++; }
      bestStreak = Math.max(bestStreak, streak);
    }
    const when = d.key;
    if (j.my.hit) give('first-hit', 'はじめての的中', when);
    if (man) give('first-man', 'はじめての万舟', when);
    if (j.my.hit && (d.result.payout || 0) >= 100000) give('10man', '10万舟', when);
    if (j.my.hit && d.combos.length <= 4) give('tight', '4点以内で的中', when);
    if (j.outcome === 'win') give('first-win', 'アプリにはじめて勝利', when);
    if (streak >= 3) give('win3', 'アプリに3連勝', when);
    if (streak >= 5) give('win5', 'アプリに5連勝', when);
    if (i + 1 >= 10) give('n10', '対決10戦', when);
    if (i + 1 >= 50) give('n50', '対決50戦', when);
    if (i + 1 >= 100) give('n100', '対決100戦', when);
  });
  const n = duels.length;
  let rank = RANKS[0];
  for (const r of RANKS) if (n >= r.races && pt >= r.pt) rank = r;
  const next = RANKS[RANKS.indexOf(rank) + 1] || null;
  return {
    races: n, pt, hits, hitRate: n ? hits / n : null, stake, ret, recovery: stake ? ret / stake : null, manHits,
    app: { races: appRaces, hits: appHits, hitRate: appRaces ? appHits / appRaces : null, recovery: appStake ? appRet / appStake : null },
    win, lose, draw, bestStreak, rank, next, badges: [...badges.values()],
  };
}
