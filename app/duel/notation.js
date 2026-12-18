// 予想の書き方(例: 1-3=245、2-13-1345、13-13=245、1-24-全)を3連単の組に広げる。
// - 「-」で 1着・2着・3着 の艇を区切る。艇は数字を並べて書く(24 = 2号艇か4号艇)。「全」は1〜6号艇すべて。
// - 「=」は、その両側(1着と2着、または2着と3着)が入れ替わってもいい、という意味。
// - いくつかの書き方を「/」「／」「、」「,」、空白、改行で区切って並べられる。
export const MAX_POINTS = 15;

const ALL = [1, 2, 3, 4, 5, 6];

function boats(tok) {
  if (/^(全|ぜん|\*)$/.test(tok)) return ALL;
  if (!/^[1-6]+$/.test(tok)) return null;
  return [...new Set(tok.split('').map(Number))].sort((a, b) => a - b);
}

/** 1つの書き方を広げる。返り値: { combos: ['1-2-3', ...] } または { error: '説明' } */
export function expandOne(text) {
  const t = text.replace(/[－ー−–—]/g, '-').replace(/[＝]/g, '=').replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0)).trim();
  if (!t) return { combos: [] };
  const parts = t.split(/([-=])/);
  if (parts.length !== 5) return { error: `「${text}」は 1着-2着-3着 の3つに分けて書いてください(例: 1-3=245)` };
  const [g1, s1, g2, s2, g3] = parts;
  const G = [boats(g1), boats(g2), boats(g3)];
  if (G.some((g) => !g || !g.length)) return { error: `「${text}」の艇番は1〜6の数字か「全」で書いてください` };
  const out = new Set();
  const add = (A, B, C) => { for (const a of A) for (const b of B) for (const c of C) if (a !== b && b !== c && a !== c) out.add(`${a}-${b}-${c}`); };
  add(G[0], G[1], G[2]);
  if (s1 === '=') add(G[1], G[0], G[2]);
  if (s2 === '=') add(G[0], G[2], G[1]);
  if (s1 === '=' && s2 === '=') { add(G[1], G[2], G[0]); add(G[2], G[0], G[1]); add(G[2], G[1], G[0]); }
  if (!out.size) return { error: `「${text}」では組み合わせができません(同じ艇が重なっています)` };
  return { combos: [...out] };
}

/** 書き方をまとめて広げる。重複は1つにする。 */
export function expand(text) {
  const pieces = String(text || '').split(/[\/／、,，\s]+/).filter(Boolean);
  const combos = new Set();
  const errors = [];
  for (const p of pieces) {
    const r = expandOne(p);
    if (r.error) errors.push(r.error); else r.combos.forEach((c) => combos.add(c));
  }
  const list = [...combos].sort();
  if (list.length > MAX_POINTS) errors.push(`${list.length}点になっています。対決は${MAX_POINTS}点までです。`);
  return { combos: list, errors };
}
