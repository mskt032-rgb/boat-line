// 一回きりの取得: 指定した日・場の出走表(1〜12R)と、まだ持っていない選手のコース別成績を取る。
// 結果は保存せず、ログに出す(会話でまとめて予想するため)。使い方: node scraper/peek.mjs 20261215 24 [保存済みデータの場所]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { parseRacelist, parseRacerCourse } from './parse.mjs';
import { BASE, defaultFetchText } from './run.mjs';

const args = process.argv.slice(2);
// 選手ページの表の中身をそのまま見る: node scraper/peek.mjs racer 4030
if (args[0] === 'racer') {
  const cheerio = await import('cheerio');
  const { status, text } = await defaultFetchText(`${BASE}/owpc/pc/data/racersearch/course?toban=${args[1]}`);
  console.log('応答コード', status);
  const $ = cheerio.load(text);
  $('table').each((i, t) => {
    console.log(`--- 表${i}`, $(t).find('thead').text().replace(/\s+/g, ' ').trim());
    $(t).find('tbody tr').slice(0, 3).each((_, tr) => console.log('  行:', JSON.stringify($(tr).children('th,td').map((_, c) => $(c).text().replace(/\s+/g, ' ').trim()).get()), '| html:', $(tr).html().replace(/\s+/g, ' ').slice(0, 600)));
  });
  console.log('集計期間らしき文字:', (text.match(/[^<>]{0,40}(集計|期間|直近)[^<>]{0,60}/g) || []).slice(0, 6).join(' / '));
  process.exit(0);
}
const [date, jcd, store = 'store'] = args;
if (!/^\d{8}$/.test(date || '') || !/^\d{2}$/.test(jcd || '')) { console.error('使い方: node scraper/peek.mjs YYYYMMDD JJ'); process.exit(2); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0;
async function get(p) {
  if (n++) await sleep(5000);
  const { status, text } = await defaultFetchText(BASE + p);
  if ([403, 429, 503].includes(status)) throw Object.assign(new Error(`応答コード${status}のため中止`), { stop: true });
  if (status !== 200) throw new Error(`応答コード${status}`);
  return text;
}
const out = { date, jcd, fetchedAt: new Date().toISOString(), races: {}, racers: {}, notes: [] };
try {
  for (let rno = 1; rno <= 12; rno++) {
    try {
      const html = await get(`/owpc/pc/race/racelist?rno=${rno}&jcd=${jcd}&hd=${date}`);
      out.races[rno] = { rno, racelist: { status: 'ok', fetchedAt: new Date().toISOString(), data: parseRacelist(html) } };
      out.races[rno].deadline = out.races[rno].racelist.data.deadlines?.[rno] ?? null;
    } catch (e) { if (e.stop) throw e; out.notes.push(`${rno}R: ${e.message}`); }
  }
  const tobans = [...new Set(Object.values(out.races).flatMap((r) => (r.racelist.data.entries || []).map((e) => e.regNo)).filter(Boolean))];
  for (const t of tobans) {
    if (fs.existsSync(path.join(store, 'data', 'racers', `${t}.json`))) continue;
    try { const r = parseRacerCourse(await get(`/owpc/pc/data/racersearch/course?toban=${t}`)); out.racers[t] = { toban: t, schema: 2, status: Object.keys(r.courses).length ? 'ok' : 'empty', courses: r.courses }; }
    catch (e) { if (e.stop) throw e; out.notes.push(`選手${t}: ${e.message}`); }
  }
} catch (e) { out.notes.push(e.message); }
console.log(`取得 ${n}件 / 出走表 ${Object.keys(out.races).length}レース / 新しい選手 ${Object.keys(out.racers).length}人`);
out.notes.forEach((x) => console.log('メモ:', x));
console.log('PEEK-BEGIN');
console.log(zlib.gzipSync(JSON.stringify(out)).toString('base64').match(/.{1,4000}/g).join('\n'));
console.log('PEEK-END');
