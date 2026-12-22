// 予想対決(あなた vs BOAT LINE)。データは BOAT LINE と同じものを読むだけ。あなたの予想はこの端末の中だけに保存する。
import { VENUE_NAME, VENUE_SITE } from '../js/venues.js';
import { jstDate, deadlineMs, jstParts, addDays } from '../js/time.js';
import { expand, MAX_POINTS } from './notation.js';
import { judgeDuel, summarizeDuels, RANKS, BONUS, TIER_NAME } from './score.js';
import { badgeSvg, rankSvg } from './badge.js';

const app = document.getElementById('app');
const DATA = '../data';
const KEY = 'boatline.duel.v1';
const SEEN = 'boatline.duel.seen.v1'; // お知らせ済みのバッジとランク
const cache = new Map();

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (p, d = 1) => (p == null ? '—' : `${(p * 100).toFixed(d)}%`);
const hm = (ms) => { const p = jstParts(ms); return `${p.hh}:${String(p.mm).padStart(2, '0')}`; };
const md = (d) => `${+d.slice(4, 6)}/${+d.slice(6, 8)}`;
const bn = (n, small) => `<span class="bn bn${n}${small ? ' small' : ''}">${n}</span>`;
const combo = (c, small = true) => `<span class="combo">${c.split('-').map((n) => bn(n, small)).join('<span class="dash">-</span>')}</span>`;
const comboList = (cs, hit) => `<div class="combos">${cs.map((c) => `<span class="${c === hit ? 'hit' : ''}">${combo(c)}</span>`).join('')}</div>`;
const OUT = { win: ['WIN', 'win'], lose: ['LOSE', 'lose'], draw: ['DRAW', ''], solo: ['—', ''] };

// ---------- 保存(この端末だけ) ----------
function loadAll() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } }
function saveAll(x) { try { localStorage.setItem(KEY, JSON.stringify(x)); return true; } catch { return false; } }
function loadSeen() { try { return JSON.parse(localStorage.getItem(SEEN) || 'null'); } catch { return null; } }
function saveSeen(x) { try { localStorage.setItem(SEEN, JSON.stringify(x)); } catch { /* 保存できなくても表示は続ける */ } }
const keyOf = (date, jcd, rno) => `${date}-${jcd}-${rno}`;

async function getJson(path, fresh = false) {
  const hit = cache.get(path);
  if (hit && !fresh && Date.now() - hit.t < 60000) return hit.v;
  try {
    const res = await fetch(`${DATA}/${path}?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    const v = await res.json(); cache.set(path, { t: Date.now(), v }); return v;
  } catch { return hit ? hit.v : null; }
}
const resultOf = (race) => (race?.result?.status === 'ok' && race.result.data?.trifecta?.combo ? race.result.data.trifecta : null);

function setTab(name) { document.querySelectorAll('.tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === name)); }

// 結果の出た対決(締切の早い順)と、そこから出す成績
function finished() {
  return Object.entries(loadAll()).filter(([, v]) => v.final?.result).sort((a, b) => a[1].deadline.localeCompare(b[1].deadline))
    .map(([k, v]) => ({ key: k, deadline: v.deadline, combos: v.combos, app: v.final.app, result: v.final.result }));
}

// ---------- 部品 ----------
function medal(b, big) {
  const prog = !b.got && b.goal > 1 ? `<div class="pg"><i style="width:${Math.round((b.value / b.goal) * 100)}%"></i></div><div class="c">${b.value}/${b.goal}</div>` : '';
  return `<button class="medal${b.got ? '' : ' lock'}" data-badge="${b.id}" type="button">${badgeSvg(b, big ? 96 : 64)}<div class="n">${esc(b.name)}</div>${big ? '' : prog}</button>`;
}
function hero(s) {
  const ri = RANKS.indexOf(s.rank);
  const bar = (v, goal) => `<div class="bar"><i style="width:${goal ? Math.min(100, Math.round((v / goal) * 100)) : 100}%"></i></div>`;
  const nx = s.next ? `<div class="nx">
      <div style="font-weight:800;margin-bottom:4px">次の ${esc(s.next.name)} まで</div>
      <div class="lab"><span>対決</span><span>${Math.min(s.races, s.next.races)} / ${s.next.races}戦</span></div>${bar(s.races, s.next.races)}
      ${s.next.pt ? `<div class="lab"><span>ポイント</span><span>${Math.min(s.pt, s.next.pt)} / ${s.next.pt}pt</span></div>${bar(s.pt, s.next.pt)}` : ''}</div>` : '<div class="nx">最高ランクです。</div>';
  return `<div class="hero"><div class="row1"><div class="emb">${rankSvg(s.rank.name, ri, 72)}</div>
    <div><div class="who">あなたのランク</div><div class="rk">${esc(s.rank.name)}</div></div></div>
    <div class="nums"><div><b>${s.pt.toLocaleString()}</b><span>ポイント</span></div><div><b>${s.races}</b><span>対決</span></div><div><b>${s.win}-${s.lose}-${s.draw}</b><span>勝-負-分</span></div></div>${nx}</div>`;
}
function stateOf(v) {
  if (v.final?.canceled) return '<span class="hitmark n"></span><span class="pill">中止</span>';
  if (!v.final?.result) {
    const [d, t] = v.deadline.split(' ');
    return Date.now() < deadlineMs(d, t) ? '<span class="hitmark"></span><span class="pill open">締切前</span>' : '<span class="hitmark"></span><span class="pill wait">結果待ち</span>';
  }
  const j = judgeDuel(v.combos, v.final.app, v.final.result);
  return `<span class="hitmark ${j.my.hit ? 'y' : 'n'}">${j.my.hit ? '◯' : '×'}</span><span class="pill ${OUT[j.outcome][1]}">${OUT[j.outcome][0]}</span>`;
}

// 紙吹雪(動きを減らす設定の人には出さない)
function confetti() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti';
  const colors = ['#e0a92e', '#ffd76a', '#e53935', '#1e5fd6', '#22a046', '#ffffff', '#c86bff'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('i');
    p.style.left = `${Math.random() * 100}%`; p.style.background = colors[i % colors.length];
    p.style.animationDuration = `${1.6 + Math.random() * 1.6}s`; p.style.animationDelay = `${Math.random() * 0.5}s`;
    p.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(p);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 4000);
}

function sheet(html) {
  const el = document.createElement('div'); el.className = 'sheet';
  el.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}<button class="btn duel wide" type="button" data-close>OK</button></div>`;
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) el.remove(); });
  document.body.appendChild(el);
}

// 新しく取ったバッジ・ランクアップをお知らせする(はじめて開いた時は、今までの分をまとめて1回だけ)
function announce(s) {
  const seen = loadSeen();
  const got = s.badges.map((b) => b.id);
  const ri = RANKS.indexOf(s.rank);
  if (!seen) { saveSeen({ badges: got, rank: ri }); if (!got.length) return; }
  const before = new Set(seen?.badges || []);
  const fresh = s.badges.filter((b) => !before.has(b.id));
  const rankUp = seen && ri > (seen.rank ?? 0);
  if (!fresh.length && !rankUp) return;
  saveSeen({ badges: got, rank: ri });
  sheet(`${rankUp ? `<div class="ttl">ランクアップ!</div><div style="margin:12px auto"><div class="emb" style="margin:0 auto;width:auto;height:auto">${rankSvg(s.rank.name, ri, 110)}</div></div><p><b>${esc(s.rank.name)}</b> になりました</p>` : ''}
    ${fresh.length ? `<div class="ttl">${seen ? 'バッジ獲得!' : 'これまでのバッジ'}</div>${fresh.length === 1 ? `<div class="list">${medal(fresh[0], true)}<div class="desc">${esc(fresh[0].desc)}</div></div>` : `<div class="medals" style="margin:14px 0">${fresh.map((b) => medal(b)).join('')}</div><p class="desc">${fresh.length}個。「戦績」でメダルを押すと取り方が見られます。</p>`}` : ''}`);
  confetti();
}

// ---------- 対決できるレース ----------
async function viewHome() {
  setTab('home');
  const today = jstDate();
  const day = await getJson(`${today}/day.json`, true);
  const now = Date.now();
  const held = (day?.venues || []).filter((v) => v.held);
  const docs = await Promise.all(held.map((v) => getJson(`${today}/${v.jcd}.json`)));
  const list = [];
  docs.forEach((d, i) => { if (!d) return; for (const r of Object.values(d.races || {})) { const dl = deadlineMs(today, r.deadline); if (dl && dl > now) list.push({ jcd: held[i].jcd, rno: r.rno, dl }); } });
  list.sort((a, b) => a.dl - b.dl);
  await settle();
  const mine = loadAll();
  const s = summarizeDuels(finished());
  const rows = list.slice(0, 40).map((x) => {
    const k = keyOf(today, x.jcd, x.rno); const left = Math.round((x.dl - now) / 60000);
    return `<li><a href="#/r/${today}/${x.jcd}/${x.rno}"><span class="t">${hm(x.dl)}</span><span class="v">${esc(VENUE_NAME[x.jcd])} ${x.rno}R</span>${mine[k] ? '<span class="pill open">予想済み</span>' : ''}<span class="left">あと${left}分</span></a></li>`;
  }).join('');
  const recent = Object.entries(mine).sort((a, b) => b[1].deadline.localeCompare(a[1].deadline)).slice(0, 8);
  app.innerHTML = `${hero(s)}
    ${recent.length ? `<div class="card"><h2>あなたの対決</h2><ul class="duels">${recent.map(([k, v]) => { const [d, j, r] = k.split('-'); return `<li><a href="#/r/${d}/${j}/${r}"><span class="d">${md(d)}</span><span class="v">${esc(VENUE_NAME[j])} ${r}R <span class="na">${v.combos.length}点</span></span>${stateOf(v)}</a></li>`; }).join('')}</ul><p class="small muted">結果は締切の10分後ごろから順に入ります。</p></div>`
    : '<div class="card"><h2>はじめての対決</h2><p class="small">下のレースから好きなものを選んで、締切までに予想を入れてください。結果が出たら BOAT LINE の予想(モードA)と勝負します。毎日やらなくても大丈夫です。</p></div>'}
    <div class="card"><h2>締切が近いレース</h2>${rows ? `<ul class="soon">${rows}</ul>` : '<p class="small muted">いま予想できるレースはありません。</p>'}</div>`;
  announce(s);
}

// ---------- レース(予想を入れる/結果を見る) ----------
async function viewRace(date, jcd, rno) {
  setTab('home');
  const doc = await getJson(`${date}/${jcd}.json`, true);
  const race = doc?.races?.[rno];
  if (!race) { app.innerHTML = '<p class="pad muted">このレースのデータがまだありません。</p>'; return; }
  const dl = deadlineMs(date, race.deadline);
  const now = Date.now();
  const open = dl && now < dl;
  const k = keyOf(date, jcd, rno);
  const mine = loadAll()[k];
  const entries = race.racelist?.data?.entries || [];
  const ex = Object.fromEntries((race.before?.status === 'ok' ? race.before.data.boats || [] : []).map((b) => [b.boat, b]));
  const st = Object.fromEntries((race.before?.status === 'ok' ? race.before.data.start || [] : []).map((s) => [s.boat, s]));
  const stTxt = (s) => (s ? `${s.course}/${s.st != null ? (s.flying ? 'F' : '') + Math.abs(s.st).toFixed(2).replace(/^0/, '') : '—'}` : '—');
  const table = entries.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>艇</th><th class="l">選手</th><th>級</th><th>勝率</th><th>モーター</th><th>平均ST</th><th>F</th><th>展示</th><th>進入/ST</th></tr></thead><tbody>${entries.map((e) => `<tr><td>${bn(e.boat, true)}</td><td class="l">${esc(e.name)}</td><td>${esc(e.cls)}</td><td>${e.natWin ?? '—'}</td><td>${e.motor2 ?? '—'}%</td><td>${e.avgST ?? '—'}</td><td>${e.F ? `F${e.F}` : ''}</td><td>${ex[e.boat]?.exTime ?? '—'}</td><td>${stTxt(st[e.boat])}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small muted">出走表がまだありません。</p>';
  const result = resultOf(race);
  let body = ''; let party = false;
  if (open) {
    const keys = ['1', '2', '3', '4', '5', '6'].map((n) => `<button type="button" class="bn bn${n}" data-k="${n}">${n}</button>`).join('')
      + [['-', '-'], ['=', '='], ['全', '全'], ['/', ' / '], ['空白', ' '], ['⌫', 'BS']].map(([l, v]) => `<button type="button" class="op${v === 'BS' ? ' del' : ''}" data-k="${esc(v)}">${l}</button>`).join('');
    body = `<div class="card"><h2>あなたの予想</h2>
      <textarea id="inp" class="inp" rows="2" placeholder="例: 1-3=245 / 3-1-245" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(mine?.input || '')}</textarea>
      <div class="keys">${keys}</div>
      <div id="prev" class="small"></div>
      <button id="save" class="btn duel wide">締切 ${esc(race.deadline)} までに保存</button>
      <details class="small muted"><summary>書き方</summary><p><b>1-3=245</b>: 1着は1、2着と3着は「3と245」を入れ替えOK(6点)<br><b>2-13-1345</b>: 各着に入る艇を並べる<br><b>13-13=245</b>、<b>1-24-全</b>(全=1〜6)<br>いくつかは「/」か空白で区切って並べられます。最大${MAX_POINTS}点。締切までは何度でも直せます。BOAT LINE の予想は締切後に見られます。</p></details></div>`;
  } else if (mine) {
    const appBets = race.auto?.bets?.A5 || null;
    if (result) {
      const j = judgeDuel(mine.combos, appBets, result);
      const man = j.my.hit && result.payout >= 10000;
      const tot = j.my.pt + (j.outcome === 'win' ? BONUS.win : 0) + (man ? BONUS.man : 0);
      const big = { win: '勝利!', lose: '敗北', draw: '引き分け', solo: '結果' }[j.outcome];
      const sub = { win: 'BOAT LINE に勝ちました', lose: 'BOAT LINE の勝ち', draw: j.my.hit ? '両方的中・同点' : '両方はずれ', solo: 'このレースは BOAT LINE の予想の記録がありません' }[j.outcome];
      party = j.outcome === 'win' || j.my.hit;
      body = `<div class="banner ${j.outcome}"><div class="big">${big}</div><div class="sub">${sub}</div></div>
        <div class="card"><div class="row between" style="margin-bottom:10px"><b>結果</b><span>${combo(result.combo, false)} <b>${result.payout ? `${result.payout.toLocaleString()}円` : ''}</b>${result.popularity ? ` <span class="na">${result.popularity}番人気</span>` : ''}</span></div>
        <div class="vs"><div class="side${j.outcome === 'win' ? ' won' : ''}"><div class="who">あなた</div><div class="mk ${j.my.hit ? 'y' : 'n'}">${j.my.hit ? '◯' : '×'}</div><div class="pt">${mine.combos.length}点 / ${j.my.pt}pt</div></div>
          <div class="mid">VS</div>
          <div class="side${j.outcome === 'lose' ? ' won' : ''}"><div class="who">BOAT LINE</div><div class="mk ${j.app?.hit ? 'y' : 'n'}">${j.app ? (j.app.hit ? '◯' : '×') : '—'}</div><div class="pt">${appBets ? `${appBets.length}点 / ${j.app.pt}pt` : '記録なし'}</div></div></div>
        <div class="gain">${j.my.pt ? `<span>的中 +${j.my.pt}</span>` : ''}${j.outcome === 'win' ? `<span>勝利 +${BONUS.win}</span>` : ''}${man ? `<span>万舟 +${BONUS.man}</span>` : ''}<span class="tot">獲得 ${tot}pt</span></div>
        <p class="small muted" style="margin-bottom:0">ポイント = 払戻 ÷ 買った点数 ÷ 10。</p></div>`;
    } else body = '<div class="banner solo"><div class="big" style="font-size:20px">結果待ち</div><div class="sub">締切の10分後ごろから順に取り込みます</div></div>';
    body += `<div class="card"><h2>あなたの予想(${mine.combos.length}点)</h2><p class="small muted">${esc(mine.input)}</p>${comboList(mine.combos, result?.combo)}</div>
      <div class="card"><h2>BOAT LINE の予想(モードA)</h2>${appBets ? comboList(appBets, result?.combo) : '<p class="small muted">記録がありません。</p>'}</div>`;
  } else {
    body = `<div class="card"><p class="small muted">締切を過ぎたので、このレースは対決できません。</p>${result ? `<p>結果 ${combo(result.combo, false)} ${result.payout ? `${result.payout.toLocaleString()}円` : ''}</p>` : ''}</div>`;
  }
  app.innerHTML = `<a class="back" href="#/">‹ もどる</a><h1>${esc(VENUE_NAME[jcd])} ${rno}R <span class="small muted">締切 ${esc(race.deadline || '—')}</span></h1>
    ${body}<div class="card"><h2>出走表</h2>${table}<p class="small muted"><a href="../#/r/${date}/${jcd}/${rno}">BOAT LINE でこのレースを見る</a>(アプリの予想も出ます)</p>${VENUE_SITE[jcd] ? `<a class="btn sub wide" href="${VENUE_SITE[jcd]}" target="_blank" rel="noopener">${esc(VENUE_NAME[jcd])}の公式サイトを開く(一周タイムなど)</a>` : ''}</div>`;
  const inp = document.getElementById('inp');
  if (inp) {
    const show = () => {
      const r = expand(inp.value);
      document.getElementById('prev').innerHTML = `${r.errors.map((e) => `<div class="note warn">${esc(e)}</div>`).join('')}${r.combos.length ? `<p style="margin:6px 0 2px"><b>${r.combos.length}点</b></p><div class="combos">${r.combos.map((c) => `<span>${combo(c)}</span>`).join('')}</div>` : ''}`;
      document.getElementById('save').disabled = !r.combos.length || r.errors.length > 0;
      return r;
    };
    inp.addEventListener('input', show); show();
    document.querySelector('.keys').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      const v = b.dataset.k;
      inp.value = v === 'BS' ? inp.value.slice(0, -1) : inp.value + v;
      show();
    });
    document.getElementById('save').addEventListener('click', () => {
      const r = show();
      if (Date.now() >= dl) { alert('締切を過ぎたので保存できません。'); return viewRace(date, jcd, rno); }
      if (!r.combos.length || r.errors.length) return;
      const all = loadAll(); all[k] = { input: inp.value.trim(), combos: r.combos, savedAt: new Date().toISOString(), deadline: `${date} ${race.deadline}` };
      if (!saveAll(all)) { alert('保存できませんでした(この端末の保存領域が使えません)。'); return; }
      viewRace(date, jcd, rno);
    });
  }
  await settle();
  // はじめて結果を見た時だけお祝い
  if (party && mine) { const all = loadAll(); if (all[k] && !all[k].cheered) { all[k].cheered = true; saveAll(all); confetti(); } }
  announce(summarizeDuels(finished()));
}

// 締切後で結果の出た対決に、結果と BOAT LINE の買い目を書き込む(以後は読み直さない)
async function settle() {
  const all = loadAll(); let changed = false;
  // 12/22 より前に結果を書き込んだ対決は、決まり手と人気を持っていないので、残っているデータから一度だけ足す
  for (const [k, v] of Object.entries(all)) {
    if (!v.final?.result || 'kimarite' in v.final.result) continue;
    const [date, jcd, rno] = k.split('-');
    if (date < addDays(jstDate(), -40)) { v.final.result.kimarite = null; changed = true; continue; }
    const doc = await getJson(`${date}/${jcd}.json`);
    const d = doc?.races?.[rno]?.result?.data;
    if (!doc) continue;
    v.final.result.kimarite = d?.kimarite ?? null;
    if (v.final.result.popularity == null) v.final.result.popularity = d?.trifecta?.popularity ?? null;
    changed = true;
  }
  const pending = Object.entries(all).filter(([, v]) => !v.final);
  for (const [k, v] of pending) {
    const [date, jcd, rno] = k.split('-');
    const dl = deadlineMs(date, v.deadline.split(' ')[1]);
    if (!dl || Date.now() < dl) continue;
    if (date < addDays(jstDate(), -40)) continue;
    const doc = await getJson(`${date}/${jcd}.json`);
    const race = doc?.races?.[rno]; const res = resultOf(race);
    if (race?.result?.canceled) { v.final = { canceled: true }; changed = true; continue; }
    if (!res) continue;
    v.final = { result: { combo: res.combo, payout: res.payout || 0, popularity: res.popularity ?? null, kimarite: race.result.data?.kimarite ?? null }, app: race.auto?.bets?.A5 || null };
    changed = true;
  }
  if (changed) saveAll(all);
}

// ---------- 戦績 ----------
async function viewMe() {
  setTab('me');
  await settle();
  const done = finished();
  const s = summarizeDuels(done);
  const recent = done.slice(-20).reverse().map((d) => { const j = judgeDuel(d.combos, d.app, d.result); const [dt, jcd, rno] = d.key.split('-'); return `<li><a href="#/r/${dt}/${jcd}/${rno}"><span class="d">${md(dt)}</span><span class="v">${esc(VENUE_NAME[jcd])} ${rno}R<br><span class="na" style="white-space:nowrap">${combo(d.result.combo)} ${d.result.payout.toLocaleString()}円</span></span><span class="hitmark ${j.my.hit ? 'y' : 'n'}">${j.my.hit ? '◯' : '×'}</span><span class="pill ${OUT[j.outcome][1]}">${OUT[j.outcome][0]}</span></a></li>`; }).join('');
  const groups = [...new Set(s.allBadges.map((b) => b.group))];
  app.innerHTML = `${hero(s)}
    <div class="card"><h2>あなた vs BOAT LINE</h2><div class="tbl-wrap"><table class="t"><thead><tr><th class="l"></th><th>的中率</th><th>回収率</th></tr></thead><tbody>
      <tr><td class="l"><b>あなた</b></td><td>${pct(s.hitRate)}<br><span class="na">${s.hits}/${s.races}</span></td><td>${pct(s.recovery, 0)}</td></tr>
      <tr><td class="l">BOAT LINE</td><td>${pct(s.app.hitRate)}<br><span class="na">${s.app.hits}/${s.app.races}</span></td><td>${pct(s.app.recovery, 0)}</td></tr></tbody></table></div>
      <p class="small muted">どちらも1点100円で計算。万舟的中 ${s.manHits}回、BOAT LINE への最多連勝 ${s.bestStreak}。</p></div>
    <div class="card"><div class="row between"><h2 style="margin:0">バッジ</h2><span class="small muted">${s.badges.length} / ${s.allBadges.length}</span></div>
      ${groups.map((g) => `<div class="bgroup">${esc(g)}</div><div class="medals">${s.allBadges.filter((b) => b.group === g).map((b) => medal(b)).join('')}</div>`).join('')}
      <p class="small muted">メダルを押すと、取り方が見られます。</p></div>
    ${recent ? `<div class="card"><h2>最近の対決</h2><ul class="duels">${recent}</ul></div>` : ''}
    <div class="card"><h2>ランクのしくみ</h2><p class="small">${RANKS.map((r) => `${esc(r.name)}(${r.races}戦${r.pt ? `・${r.pt}pt` : ''})`).join(' → ')}</p>
      <p class="small muted">対決した数とポイントの両方で上がります。やらない日があってもポイントは減りません。勝つと+${BONUS.win}、万舟的中で+${BONUS.man}。</p></div>
    <div class="card"><h2>保存について</h2><p class="small">あなたの予想は、この端末(このブラウザ)の中だけに保存しています。インターネットには送っていません。Safari の「履歴とWebサイトデータを消去」をすると消えます。Safari とホーム画面のアプリでは保存場所が別です。</p></div>`;
  app.querySelectorAll('[data-badge]').forEach((el) => el.addEventListener('click', () => {
    const b = s.allBadges.find((x) => x.id === el.dataset.badge);
    const when = b.when ? (() => { const [d, j, r] = b.when.split('-'); return `${md(d)} ${VENUE_NAME[j] || ''}${r}R で獲得`; })() : (b.goal > 1 ? `いま ${b.value} / ${b.goal}` : 'まだ取っていません');
    sheet(`<div class="ttl">${esc(b.name)}</div><div style="margin:12px 0">${badgeSvg({ ...b, got: true }, 110)}</div>
      <p>${esc(b.desc)}</p><p class="desc">${TIER_NAME[b.tier]}メダル ・ ${esc(when)}</p>`);
  }));
  announce(s);
}

function route() {
  const h = location.hash.replace(/^#\/?/, '').split('/');
  window.scrollTo(0, 0);
  if (h[0] === 'r' && h[3]) return viewRace(h[1], h[2], h[3]);
  if (h[0] === 'me') return viewMe();
  return viewHome();
}
window.addEventListener('hashchange', route);
const tick = () => { const p = jstParts(); document.getElementById('clock').textContent = `${p.m}/${p.d} ${p.hh}:${String(p.mm).padStart(2, '0')}`; };
setInterval(tick, 15000); tick();
route();
// ホーム画面のアプリは開いたままになりやすいので、戻ってきたら表示を作り直す(結果を取り込み直す)
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') route(); });
