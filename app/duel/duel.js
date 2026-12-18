// 予想対決(あなた vs BOAT LINE)。データは BOAT LINE と同じものを読むだけ。あなたの予想はこの端末の中だけに保存する。
import { VENUE_NAME, VENUE_SITE } from '../js/venues.js';
import { jstDate, deadlineMs, jstParts, addDays } from '../js/time.js';
import { expand, MAX_POINTS } from './notation.js';
import { judgeDuel, summarizeDuels, RANKS, BONUS } from './score.js';

const app = document.getElementById('app');
const DATA = '../data';
const KEY = 'boatline.duel.v1';
const cache = new Map();

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (p, d = 1) => (p == null ? '—' : `${(p * 100).toFixed(d)}%`);
const hm = (ms) => { const p = jstParts(ms); return `${p.hh}:${String(p.mm).padStart(2, '0')}`; };
const md = (d) => `${+d.slice(4, 6)}/${+d.slice(6, 8)}`;
const comboList = (cs, hit) => `<div style="display:flex;flex-wrap:wrap;gap:8px 14px;margin:6px 0">${cs.map((c) => `<span style="padding:3px 4px;border-radius:6px${c === hit ? ';background:var(--good-bg);outline:2px solid var(--good)' : ''}">${combo(c)}</span>`).join('')}</div>`;
const bn = (n, small) => `<span class="bn bn${n}${small ? ' small' : ''}">${n}</span>`;
const combo = (c, small = true) => `<span class="combo">${c.split('-').map((n) => bn(n, small)).join('<span class="dash">-</span>')}</span>`;

// ---------- 保存(この端末だけ) ----------
function loadAll() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } }
function saveAll(x) { try { localStorage.setItem(KEY, JSON.stringify(x)); return true; } catch { return false; } }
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
  const rows = list.slice(0, 40).map((x) => {
    const k = keyOf(today, x.jcd, x.rno); const left = Math.round((x.dl - now) / 60000);
    return `<li><a href="#/r/${today}/${x.jcd}/${x.rno}"><span class="t">${hm(x.dl)}</span><span class="v">${esc(VENUE_NAME[x.jcd])} ${x.rno}R</span>${mine[k] ? '<span class="chip ok">予想済み</span>' : ''}<span class="left">あと${left}分</span></a></li>`;
  }).join('');
  const recent = Object.entries(mine).sort((a, b) => b[1].deadline.localeCompare(a[1].deadline)).slice(0, 10);
  const stateOf = (v) => {
    if (v.final?.canceled) return '<span class="chip">中止</span>';
    if (!v.final?.result) { const [d, t] = v.deadline.split(' '); return Date.now() < deadlineMs(d, t) ? '<span class="chip ok">締切前</span>' : '<span class="chip wait">結果待ち</span>'; }
    const j = judgeDuel(v.combos, v.final.app, v.final.result);
    return `${j.my.hit ? '<b class="pos">◯</b>' : '×'} <span class="chip ${j.outcome === 'win' ? 'ok' : j.outcome === 'lose' ? 'err' : ''}">${{ win: '勝ち', lose: '負け', draw: '引分', solo: '記録なし' }[j.outcome]}</span>`;
  };
  app.innerHTML = `<h1>予想対決</h1>
    <div class="card"><p class="small">好きなレースを選んで、締切までに予想を入れてください。結果が出たら BOAT LINE の予想(モードA)と勝負します。毎日やらなくても大丈夫です。</p></div>
    ${recent.length ? `<div class="card"><h2>あなたの対決</h2><ul class="soon">${recent.map(([k, v]) => { const [d, j, r] = k.split('-'); return `<li><a href="#/r/${d}/${j}/${r}"><span class="t">${md(d)}</span><span class="v" style="width:auto">${esc(VENUE_NAME[j])} ${r}R <span class="na">${v.combos.length}点</span></span><span class="left">${stateOf(v)}</span></a></li>`; }).join('')}</ul><p class="small muted">結果は締切の10分後ごろから順に入ります。全部の成績は「戦績」で見られます。</p></div>` : ''}
    <div class="card"><h2>締切が近いレース</h2>${rows ? `<ul class="soon">${rows}</ul>` : '<p class="small muted">いま予想できるレースはありません。</p>'}</div>`;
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
  const table = entries.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>艇</th><th class="l">選手</th><th>級</th><th>勝率</th><th>モーター</th><th>平均ST</th><th>F</th><th>展示</th><th>進入/ST</th></tr></thead><tbody>${entries.map((e) => `<tr><td>${bn(e.boat, true)}</td><td class="l">${esc(e.name)}</td><td>${esc(e.cls)}</td><td>${e.natWin ?? '—'}</td><td>${e.motor2 ?? '—'}%</td><td>${e.avgST ?? '—'}</td><td>${e.F ? `F${e.F}` : ''}</td><td>${ex[e.boat]?.exTime ?? '—'}</td><td>${st[e.boat] ? `${st[e.boat].course}/${st[e.boat].st != null ? (st[e.boat].flying ? 'F' : '') + Math.abs(st[e.boat].st).toFixed(2).replace(/^0/, '') : '—'}` : '—'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small muted">出走表がまだありません。</p>';
  const result = resultOf(race);
  let body = '';
  if (open) {
    body = `<div class="card"><h2>あなたの予想</h2>
      <p class="small muted">書き方の例: <b>1-3=245</b>(1着1、2着と3着は3と245の入れ替えOK)、<b>2-13-1345</b>、<b>13-13=245</b>、<b>1-24-全</b>。いくつかは「/」か空白で区切って並べられます。最大${MAX_POINTS}点。</p>
      <textarea id="inp" rows="3" style="width:100%;font:inherit;font-size:18px;padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink)" placeholder="例: 1-3=245 / 3-1-245">${esc(mine?.input || '')}</textarea>
      <div id="prev" class="small"></div>
      <button id="save" class="btn wide">締切 ${esc(race.deadline)} までに保存</button>
      <p class="small muted">締切までは何度でも直せます。締切を過ぎると変えられません。BOAT LINE の予想は、締切後に見られます。</p></div>`;
  } else if (mine) {
    const appBets = race.auto?.bets?.A5 || null;
    if (result) {
      const j = judgeDuel(mine.combos, appBets, result);
      const lab = { win: '<span class="pos">あなたの勝ち</span>', lose: '<span class="neg">BOAT LINEの勝ち</span>', draw: '引き分け', solo: '(BOAT LINEの予想の記録なし)' }[j.outcome];
      const man = j.my.hit && result.payout >= 10000;
      body = `<div class="card"><h2>結果 ${combo(result.combo, false)} ${result.payout ? `${result.payout.toLocaleString()}円` : ''}</h2>
        <p style="font-size:20px;font-weight:800">${lab}</p>
        <div class="stat"><div><b>${j.my.hit ? '◯' : '×'}</b><span>あなた(${mine.combos.length}点)</span></div><div><b>${j.my.pt + (j.outcome === 'win' ? BONUS.win : 0) + (man ? BONUS.man : 0)}</b><span>獲得ポイント</span></div><div><b>${j.app ? (j.app.hit ? '◯' : '×') : '—'}</b><span>BOAT LINE(${appBets?.length ?? 0}点)</span></div></div>
        <p class="small muted">ポイント = 払戻 ÷ 買った点数 ÷ 10。BOAT LINE に勝つと+${BONUS.win}、万舟的中で+${BONUS.man}。</p></div>`;
    } else body = '<div class="card"><p class="small">締切を過ぎました。結果が出るまでお待ちください(締切の10分後ごろから順に取り込みます)。</p></div>';
    body += `<div class="card"><h2>あなたの予想(${mine.combos.length}点)</h2><p class="small">${esc(mine.input)}</p>${comboList(mine.combos, result?.combo)}</div>
      <div class="card"><h2>BOAT LINE の予想(モードA)</h2>${appBets ? `${comboList(appBets, result?.combo)}` : '<p class="small muted">記録がありません。</p>'}</div>`;
  } else {
    body = `<div class="card"><p class="small muted">締切を過ぎたので、このレースは対決できません。</p>${result ? `<p>結果 ${combo(result.combo, false)} ${result.payout ? `${result.payout.toLocaleString()}円` : ''}</p>` : ''}</div>`;
  }
  app.innerHTML = `<a class="back" href="#/">‹ もどる</a><h1>${esc(VENUE_NAME[jcd])} ${rno}R <span class="small muted">締切 ${esc(race.deadline || '—')}</span></h1>
    ${body}<div class="card"><h2>出走表</h2>${table}<p class="small muted"><a href="../#/r/${date}/${jcd}/${rno}">BOAT LINE でこのレースを見る</a>(アプリの予想も出ます)</p>${VENUE_SITE[jcd] ? `<a class="btn sub wide" href="${VENUE_SITE[jcd]}" target="_blank" rel="noopener">${esc(VENUE_NAME[jcd])}の公式サイトを開く(一周タイムなど)</a>` : ''}</div>`;
  const inp = document.getElementById('inp');
  if (inp) {
    const show = () => {
      const r = expand(inp.value);
      document.getElementById('prev').innerHTML = `${r.errors.map((e) => `<div class="note warn">${esc(e)}</div>`).join('')}${r.combos.length ? `<p><b>${r.combos.length}点</b>: </p><div style="display:flex;flex-wrap:wrap;gap:6px 14px">${r.combos.map((c) => combo(c)).join('')}</div>` : ''}`;
      document.getElementById('save').disabled = !r.combos.length || r.errors.length > 0;
      return r;
    };
    inp.addEventListener('input', show); show();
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
}

// 締切後で結果の出た対決に、結果と BOAT LINE の買い目を書き込む(以後は読み直さない)
async function settle() {
  const all = loadAll(); let changed = false;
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
    v.final = { result: { combo: res.combo, payout: res.payout || 0 }, app: race.auto?.bets?.A5 || null };
    changed = true;
  }
  if (changed) saveAll(all);
}

// ---------- 戦績 ----------
async function viewMe() {
  setTab('me');
  await settle();
  const all = loadAll();
  const done = Object.entries(all).filter(([, v]) => v.final?.result).sort((a, b) => a[1].deadline.localeCompare(b[1].deadline))
    .map(([k, v]) => ({ key: k, combos: v.combos, app: v.final.app, result: v.final.result }));
  const s = summarizeDuels(done);
  const nx = s.next ? `<p class="small">次の「${s.next.name}」まで: 対決 あと${Math.max(0, s.next.races - s.races)}戦・ポイント あと${Math.max(0, s.next.pt - s.pt)}pt</p>` : '<p class="small">最高ランクです。</p>';
  const recent = done.slice(-20).reverse().map((d) => { const j = judgeDuel(d.combos, d.app, d.result); const [dt, jcd, rno] = d.key.split('-'); return `<tr><td class="l"><a href="#/r/${dt}/${jcd}/${rno}">${md(dt)} ${esc(VENUE_NAME[jcd])}${rno}R</a></td><td>${combo(d.result.combo)}<br><span class="na">${d.result.payout.toLocaleString()}円</span></td><td>${j.my.hit ? '<b class="pos">◯</b>' : '×'}<br><span class="na">${d.combos.length}点</span></td><td>${j.app ? (j.app.hit ? '<b class="pos">◯</b>' : '×') : '—'}</td><td>${{ win: '勝', lose: '負', draw: '分', solo: '—' }[j.outcome]}</td></tr>`; }).join('');
  app.innerHTML = `<h1>戦績</h1>
    <div class="card"><h2>ランク: ${s.rank.name}</h2><div class="stat"><div><b>${s.races}</b><span>対決</span></div><div><b>${s.pt}</b><span>ポイント</span></div><div><b>${s.win}-${s.lose}-${s.draw}</b><span>勝-負-分</span></div></div>${nx}
      <p class="small muted">ランク: ${RANKS.map((r) => `${r.name}(${r.races}戦・${r.pt}pt)`).join(' → ')}。やらない日があってもポイントは減りません。</p></div>
    <div class="card"><h2>あなた vs BOAT LINE</h2><div class="tbl-wrap"><table class="t"><thead><tr><th class="l"></th><th>的中率</th><th>回収率</th></tr></thead><tbody>
      <tr><td class="l">あなた</td><td>${pct(s.hitRate)}<br><span class="na">${s.hits}/${s.races}</span></td><td>${pct(s.recovery, 0)}</td></tr>
      <tr><td class="l">BOAT LINE</td><td>${pct(s.app.hitRate)}<br><span class="na">${s.app.hits}/${s.app.races}</span></td><td>${pct(s.app.recovery, 0)}</td></tr></tbody></table></div>
      <p class="small muted">どちらも1点100円で計算。万舟的中 ${s.manHits}回、BOAT LINE への最多連勝 ${s.bestStreak}。</p></div>
    <div class="card"><h2>バッジ(${s.badges.length})</h2>${s.badges.length ? `<div class="chips" style="justify-content:flex-start">${s.badges.map((b) => `<span class="chip ok">${esc(b.name)}</span>`).join('')}</div>` : '<p class="small muted">まだありません。</p>'}</div>
    ${recent ? `<div class="card"><h2>最近の対決</h2><div class="tbl-wrap"><table class="t"><thead><tr><th class="l">レース</th><th>結果</th><th>あなた</th><th>アプリ</th><th>勝敗</th></tr></thead><tbody>${recent}</tbody></table></div></div>` : ''}
    <div class="card"><h2>保存について</h2><p class="small">あなたの予想は、この端末(このブラウザ)の中だけに保存しています。インターネットには送っていません。Safari の「履歴とWebサイトデータを消去」をすると消えます。</p></div>`;
}

function route() {
  const h = location.hash.replace(/^#\/?/, '').split('/');
  window.scrollTo(0, 0);
  if (h[0] === 'r' && h[3]) return viewRace(h[1], h[2], h[3]);
  if (h[0] === 'me') return viewMe();
  return viewHome();
}
window.addEventListener('hashchange', route);
setInterval(() => { const p = jstParts(); document.getElementById('clock').textContent = `${p.m}/${p.d} ${p.hh}:${String(p.mm).padStart(2, '0')}`; }, 15000);
document.getElementById('clock').textContent = (() => { const p = jstParts(); return `${p.m}/${p.d} ${p.hh}:${String(p.mm).padStart(2, '0')}`; })();
route();
// ホーム画面のアプリは開いたままになりやすいので、戻ってきたら表示を作り直す(結果を取り込み直す)
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') route(); });
