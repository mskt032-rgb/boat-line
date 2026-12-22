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

// ---------- バッジ ----------
// tier: 色(銅 bronze / 銀 silver / 金 gold / 虹 rainbow)。mark: メダルに入れる短い字。
// goal に対して value(数え上げ) が届いたら獲得。獲得したレースを when に残す。
const B = (id, group, name, desc, tier, mark, goal, value) => ({ id, group, name, desc, tier, mark, goal, value });
export const BADGES = [
  B('n1', '対決', 'はじめの一戦', 'はじめて対決する', 'bronze', '初', 1, (s) => s.n),
  B('n10', '対決', '対決10戦', '対決を10回する', 'bronze', '10', 10, (s) => s.n),
  B('n50', '対決', '対決50戦', '対決を50回する', 'silver', '50', 50, (s) => s.n),
  B('n100', '対決', '対決100戦', '対決を100回する', 'gold', '百', 100, (s) => s.n),
  B('n300', '対決', '対決300戦', '対決を300回する', 'rainbow', '三百', 300, (s) => s.n),
  B('first-win', '対決', '初勝利', 'BOAT LINE にはじめて勝つ', 'bronze', '勝', 1, (s) => s.win),
  B('win10', '対決', '10勝', 'BOAT LINE に通算10勝', 'silver', '十勝', 10, (s) => s.win),
  B('win50', '対決', '50勝', 'BOAT LINE に通算50勝', 'gold', '五十', 50, (s) => s.win),
  B('win3', '対決', '3連勝', 'BOAT LINE に3回続けて勝つ', 'silver', '3連', 3, (s) => s.bestWin),
  B('win5', '対決', '5連勝', 'BOAT LINE に5回続けて勝つ', 'gold', '5連', 5, (s) => s.bestWin),
  B('over', '対決', '上をいく', '両方当たったレースで、ポイントで勝つ', 'silver', '上', 1, (s) => s.overWin),
  B('first-hit', '的中', 'はじめての的中', 'はじめて当てる', 'bronze', '的', 1, (s) => s.hits),
  B('hit10', '的中', '的中10回', '通算10回当てる', 'silver', '的10', 10, (s) => s.hits),
  B('hit50', '的中', '的中50回', '通算50回当てる', 'gold', '的50', 50, (s) => s.hits),
  B('hit3row', '的中', '3連続的中', '3回続けて当てる', 'gold', '連', 3, (s) => s.bestHitRow),
  B('tight4', '的中', '絞って的中', '4点以内で当てる', 'bronze', '絞', 1, (s) => s.tight4),
  B('pin1', '的中', '一点勝負', '1点だけで当てる', 'gold', '一点', 1, (s) => s.pin1),
  B('man1', '高配当', 'はじめての万舟', '1万円以上の配当を当てる', 'silver', '万', 1, (s) => s.man),
  B('man5', '高配当', '万舟ハンター', '万舟を通算5回当てる', 'gold', '万5', 5, (s) => s.man),
  B('man10x', '高配当', '10万舟', '10万円以上の配当を当てる', 'rainbow', '十万', 1, (s) => s.man10x),
  B('pt100', '高配当', '100pt', '1レースで100pt以上とる', 'silver', '百pt', 100, (s) => s.maxPt),
  B('pt500', '高配当', '500pt', '1レースで500pt以上とる', 'gold', '五百', 500, (s) => s.maxPt),
  B('ana', '高配当', '穴党', '人気50番目より下の組み合わせを当てる', 'gold', '穴', 1, (s) => s.ana),
  B('nige10', '読み', '逃げの読み手', '1号艇が1着のレースを10回当てる', 'silver', '逃', 10, (s) => s.nigeHits),
  B('inbreak', '読み', 'イン崩し', '1号艇以外が1着のレースを当てる', 'bronze', '崩', 1, (s) => s.outHits),
  B('inbreak10', '読み', 'イン崩し名人', '1号艇以外が1着のレースを10回当てる', 'gold', '崩10', 10, (s) => s.outHits),
  B('six', '読み', '大外一気', '6号艇が1着のレースを当てる', 'gold', '六', 1, (s) => s.sixHits),
  B('k-sashi', '決まり手', '差しを読む', '「差し」で決まったレースを当てる', 'silver', '差', 1, (s) => s.k['差し'] || 0),
  B('k-makuri', '決まり手', 'まくりを読む', '「まくり」で決まったレースを当てる', 'silver', '捲', 1, (s) => s.k['まくり'] || 0),
  B('k-makurizashi', '決まり手', 'まくり差しを読む', '「まくり差し」で決まったレースを当てる', 'silver', '捲差', 1, (s) => s.k['まくり差し'] || 0),
  B('k-nuki', '決まり手', '抜きを読む', '「抜き」で決まったレースを当てる', 'gold', '抜', 1, (s) => s.k['抜き'] || 0),
  B('k-megumare', '決まり手', '恵まれ', '「恵まれ」で決まったレースを当てる', 'gold', '恵', 1, (s) => s.k['恵まれ'] || 0),
  B('k-all', '決まり手', '決まり手制覇', '逃げ・差し・まくり・まくり差し・抜き・恵まれ の6つ全部で当てる', 'rainbow', '全', 6, (s) => Object.keys(s.k).length),
  B('v5', '場', '5場で対決', '5つの場で対決する', 'bronze', '5場', 5, (s) => s.venues.size),
  B('v12', '場', '12場で対決', '12の場で対決する', 'silver', '12場', 12, (s) => s.venues.size),
  B('v24', '場', '全国制覇', '全24場で対決する', 'rainbow', '全国', 24, (s) => s.venues.size),
  B('vhit12', '場', '12場で的中', '12の場で当てる', 'gold', '巡', 12, (s) => s.hitVenues.size),
  B('morning', '時間', '朝イチ', '締切10時前のレースで当てる', 'bronze', '朝', 1, (s) => s.morningHit),
  B('night', '時間', 'ナイター', '締切18時以降のレースで当てる', 'bronze', '夜', 1, (s) => s.nightHit),
  B('r12', '時間', 'メインで的中', '12Rで当てる', 'bronze', '12R', 1, (s) => s.r12Hit),
  B('day5', '時間', 'じっくり一日', '1日に5レース対決する', 'silver', '日', 5, (s) => s.maxPerDay),
  B('plus', '成績', '黒字', '10戦以上で、回収率100%を超える', 'gold', '黒', 1, (s) => (s.n >= 10 && s.ret > s.stake ? 1 : 0)),
];
export const TIER_NAME = { bronze: '銅', silver: '銀', gold: '金', rainbow: '虹' };

/**
 * 結果の出た対決(締切の早い順)から、成績・ランク・バッジを出す。
 * duels: [{ combos, app, result: {combo, payout}, ... }]
 */
export function summarizeDuels(duels) {
  let pt = 0, hits = 0, stake = 0, ret = 0, appHits = 0, appStake = 0, appRet = 0, appRaces = 0;
  let win = 0, lose = 0, draw = 0, streak = 0, bestStreak = 0, manHits = 0, hitRow = 0;
  const st = { n: 0, win: 0, bestWin: 0, overWin: 0, hits: 0, bestHitRow: 0, tight4: 0, pin1: 0, man: 0, man10x: 0, maxPt: 0, ana: 0,
    nigeHits: 0, outHits: 0, sixHits: 0, k: {}, venues: new Set(), hitVenues: new Set(), morningHit: 0, nightHit: 0, r12Hit: 0, maxPerDay: 0, stake: 0, ret: 0 };
  const perDay = new Map();
  const earned = new Map();
  duels.forEach((d) => {
    const j = judgeDuel(d.combos, d.app, d.result);
    const pay = d.result.payout || 0;
    const man = j.my.hit && pay >= 10000;
    const got = j.my.pt + (j.outcome === 'win' ? BONUS.win : 0) + (man ? BONUS.man : 0);
    pt += got;
    stake += d.combos.length * 100;
    if (j.my.hit) { hits++; ret += pay; hitRow++; } else hitRow = 0;
    if (man) manHits++;
    if (j.app) {
      appRaces++; appStake += d.app.length * 100;
      if (j.app.hit) { appHits++; appRet += pay; }
      if (j.outcome === 'win') { win++; streak++; } else { streak = 0; if (j.outcome === 'lose') lose++; else draw++; }
      bestStreak = Math.max(bestStreak, streak);
    }
    // バッジ用の数え上げ
    const [date, jcd, rno] = String(d.key || '--').split('-');
    const hh = Number(String(d.deadline || '').split(' ')[1]?.split(':')[0]);
    const head = d.result.combo?.[0];
    st.n++; st.win = win; st.bestWin = bestStreak; st.hits = hits; st.bestHitRow = Math.max(st.bestHitRow, hitRow);
    st.stake = stake; st.ret = ret; st.man = manHits; st.maxPt = Math.max(st.maxPt, got);
    if (j.outcome === 'win' && j.app?.hit) st.overWin++;
    if (jcd) st.venues.add(jcd);
    if (date) { perDay.set(date, (perDay.get(date) || 0) + 1); st.maxPerDay = Math.max(st.maxPerDay, perDay.get(date)); }
    if (j.my.hit) {
      if (d.combos.length <= 4) st.tight4++;
      if (d.combos.length === 1) st.pin1++;
      if (pay >= 100000) st.man10x++;
      if ((d.result.popularity || 0) > 50) st.ana++;
      if (head === '1') st.nigeHits++; else st.outHits++;
      if (head === '6') st.sixHits++;
      const km = d.result.kimarite;
      if (km && ['逃げ', '差し', 'まくり', 'まくり差し', '抜き', '恵まれ'].includes(km)) st.k[km] = (st.k[km] || 0) + 1;
      if (jcd) st.hitVenues.add(jcd);
      if (hh < 10) st.morningHit++;
      if (hh >= 18) st.nightHit++;
      if (rno === '12') st.r12Hit++;
    }
    for (const b of BADGES) if (!earned.has(b.id) && b.value(st) >= b.goal) earned.set(b.id, d.key);
  });
  const n = duels.length;
  let rank = RANKS[0];
  for (const r of RANKS) if (n >= r.races && pt >= r.pt) rank = r;
  const next = RANKS[RANKS.indexOf(rank) + 1] || null;
  const allBadges = BADGES.map((b) => ({ id: b.id, group: b.group, name: b.name, desc: b.desc, tier: b.tier, mark: b.mark, goal: b.goal,
    value: Math.min(b.goal, b.value(st)), got: earned.has(b.id), when: earned.get(b.id) || null }));
  return {
    races: n, pt, hits, hitRate: n ? hits / n : null, stake, ret, recovery: stake ? ret / stake : null, manHits,
    app: { races: appRaces, hits: appHits, hitRate: appRaces ? appHits / appRaces : null, recovery: appStake ? appRet / appStake : null },
    win, lose, draw, bestStreak, rank, next, badges: allBadges.filter((b) => b.got), allBadges,
  };
}
