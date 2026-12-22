// バッジとランクの絵(SVG)。12/22 ユーザーが選んだ「六角形の6辺が6色」:
// 外の金属のふち=銅・銀・金・虹、内側のふちの6辺=艇番の6色(白・黒・赤・青・黄・緑)、中は夜の水面と波、真ん中に絵柄。

const C6 = ['#ffffff', '#222222', '#e53935', '#1e5fd6', '#f5c518', '#22a046'];
const RIM = { bronze: ['#f6c79c', '#8a4b1c', '#e7a774'], silver: ['#ffffff', '#8794a3', '#e9edf2'], gold: ['#fff0a8', '#b37a00', '#ffd95e'],
  iron: ['#d9dfe6', '#5d6b7a', '#b6c0cb'], blue: ['#cfe6ff', '#2f6fc4', '#8cc4ff'] };
const INK = { bronze: '#f6c79c', silver: '#eef2f6', gold: '#ffd95e', rainbow: '#ffffff', lock: '#9aa5b1', iron: '#ffffff', blue: '#cfe6ff' };

// 絵柄(中心 0,0・だいたい ±10 の大きさ、線で描く)
const ICON = {
  swords: '<path d="M-8 -9 4 3M8 -9 -4 3"/><path d="M1.5 5.5 6.5 0.5M-1.5 5.5 -6.5 0.5"/><path d="M4 3l4.5 4.5M-4 3l-4.5 4.5"/><circle cx="9" cy="8" r="1.3" fill="currentColor"/><circle cx="-9" cy="8" r="1.3" fill="currentColor"/>',
  trophy: '<path d="M-5 -9h10v5a5 5 0 0 1-10 0z"/><path d="M-5 -7h-3v1a3 3 0 0 0 3 3M5 -7h3v1a3 3 0 0 1-3 3M0 1v3M-4 9h8M-3 4h6"/>',
  flag: '<path d="M-6 10V-9"/><path d="M-6 -9h13v9H-6"/><rect x="-6" y="-9" width="4.3" height="4.5" fill="currentColor"/><rect x="2.7" y="-9" width="4.3" height="4.5" fill="currentColor"/><rect x="-1.7" y="-4.5" width="4.4" height="4.5" fill="currentColor"/>',
  flame: '<path d="M0 -10c.5 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5.5 1 1.2 1.6 2 3 2.3C0 -5 0 -7.5 0 -10z"/>',
  target: '<circle r="9"/><circle r="5"/><circle r="1.5" fill="currentColor"/>',
  pin: '<circle r="8"/><path d="M0 -11v6M0 5v6M-11 0h6M5 0h6"/><circle r="1.8" fill="currentColor"/>',
  funnel: '<path d="M-9 -8h18l-7 8v8l-4 2V0z"/>',
  yen: '<circle r="9.5"/><path d="M-4.5 -6 0 0l4.5-6M0 0v7M-4 1h8M-4 4h8"/>',
  diamond: '<path d="M-6 -8h12l3 5-9 11-9-11z"/><path d="M-9 -3h18M-2.5 -8 0 8l2.5-16"/>',
  star: '<path d="M0 -10l2.9 6.3 6.6.7-5 4.5 1.4 6.6L0 4.6l-5.9 3.5 1.4-6.6-5-4.5 6.6-.7z"/>',
  lens: '<circle cx="-2" cy="-2" r="6.5"/><path d="M3 3l6 6"/>',
  arrow: '<path d="M-10 0h17M2 -6l6 6-6 6"/><path d="M-10 -5h6M-10 5h6"/>',
  buoy: '<path d="M0 -10 -5.5 7h11z"/><path d="M-3.7 1.5h7.4M-1.9 -4h3.8"/>',
  boat: '<path d="M-11 3h16l4.5-4.5v2.2L6 7H-8z"/><path d="M-6 3v-3.5h6.5L4 3"/>',
  prop: '<circle r="2.2" fill="currentColor"/><ellipse cy="-5.6" rx="2.6" ry="4.2"/><ellipse cy="-5.6" rx="2.6" ry="4.2" transform="rotate(120)"/><ellipse cy="-5.6" rx="2.6" ry="4.2" transform="rotate(240)"/>',
  map: '<path d="M0 10s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cy="-1" r="2.5"/>',
  compass: '<circle r="9.5"/><path d="M0 -6.5 2.5 0 0 6.5-2.5 0z" fill="currentColor"/>',
  sun: '<circle r="4.5"/><path d="M0 -10v2.5M0 7.5V10M-10 0h2.5M7.5 0H10M-7 -7l1.8 1.8M5.2 5.2 7 7M-7 7l1.8-1.8M5.2 -5.2 7 -7"/>',
  moon: '<path d="M8 2.5A8 8 0 1 1 -2.5 -8a6.5 6.5 0 0 0 10.5 10.5z"/>',
  crown: '<path d="M-9 -4l4.5 4L0 -7l4.5 7L9 -4 7 7H-7z"/>',
  calendar: '<rect x="-8.5" y="-7" width="17" height="16" rx="2"/><path d="M-8.5 -2h17M-4 -10v5M4 -10v5"/><circle cx="0" cy="3.5" r="1.6" fill="currentColor"/>',
  chart: '<path d="M-9 9V-9M-9 9h18"/><path d="M-6 4l4-4 3 3 6-7"/><path d="M3 -4h4v4"/>',
  up: '<path d="M0 -10v20M-7 -3l7-7 7 7"/><path d="M-7 4l7-7 7 7" opacity=".6"/>',
};
// バッジごとの絵柄と、小さく添える数字
const LOOK = {
  n1: ['swords'], n10: ['swords', '10'], n50: ['swords', '50'], n100: ['prop', '100'], n300: ['prop', '300'],
  'first-win': ['flag'], win10: ['trophy', '10'], win50: ['trophy', '50'], win3: ['flame', '3'], win5: ['flame', '5'], over: ['up'],
  'first-hit': ['target'], hit10: ['target', '10'], hit50: ['target', '50'], hit3row: ['flame', '3'], tight4: ['funnel'], pin1: ['pin'],
  man1: ['yen'], man5: ['yen', '5'], man10x: ['diamond'], pt100: ['star', '100'], pt500: ['star', '500'], ana: ['lens'],
  nige10: ['arrow', '10'], inbreak: ['buoy'], inbreak10: ['buoy', '10'], six: ['boat', '6'],
  v5: ['map', '5'], v12: ['map', '12'], v24: ['map', '24'], vhit12: ['compass'],
  'k-sashi': ['k:sashi'], 'k-makuri': ['k:makuri'], 'k-makurizashi': ['k:makurizashi'], 'k-nuki': ['k:nuki'], 'k-megumare': ['k:megumare'], 'k-all': ['k:all'],
  morning: ['sun'], night: ['moon'], r12: ['crown', '12R'], day5: ['calendar', '5'], plus: ['chart'],
};

let uid = 0;
const hexPts = (r) => [...Array(6)].map((_, i) => { const a = ((-90 + 60 * i) * Math.PI) / 180; return [50 + r * Math.cos(a), 55 + r * Math.sin(a)]; });
const poly = (pts) => pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');

/** 六角形のメダル。tier: bronze/silver/gold/rainbow/lock。inner: 真ん中に描くSVG(0,0 中心) */
function hexMedal(tier, inner, size, noWaves = false, clipInner = false) {
  const id = `bm${uid++}`; const lock = tier === 'lock';
  const rim = tier === 'rainbow'
    ? '<stop offset="0" stop-color="#ff6b6b"/><stop offset=".25" stop-color="#ffd76a"/><stop offset=".5" stop-color="#6bffb0"/><stop offset=".75" stop-color="#6bc8ff"/><stop offset="1" stop-color="#c86bff"/>'
    : (lock ? ['#d5dbe2', '#c3cbd4', '#d5dbe2'] : RIM[tier]).map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join('');
  const water = lock ? '<stop offset="0" stop-color="#eef1f5"/><stop offset="1" stop-color="#e6eaef"/>'
    : '<stop offset="0" stop-color="#1d2a6b"/><stop offset=".55" stop-color="#13184a"/><stop offset=".56" stop-color="#0b3a6e"/><stop offset="1" stop-color="#0a2a55"/>';
  const m = hexPts(40.5);
  const sides = m.map((a, i) => { const b = m[(i + 1) % 6]; return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${lock ? '#cfd6de' : C6[i]}" stroke-width="4" stroke-linecap="round"/>`; }).join('');
  const waves = lock || noWaves ? '' : '<path d="M14 68 q9 -6 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#7fc4ff" stroke-width="1.6" opacity=".55"/><path d="M14 75 q9 -6 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#7fc4ff" stroke-width="1.2" opacity=".35"/>';
  return `<svg class="hexm" width="${size}" height="${Math.round(size * 1.1)}" viewBox="0 0 100 110" aria-hidden="true"><defs><linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="1">${rim}</linearGradient><linearGradient id="w${id}" x1="0" y1="0" x2="0" y2="1">${water}</linearGradient><clipPath id="c${id}"><polygon points="${poly(hexPts(37))}"/></clipPath></defs>
<polygon points="${poly(hexPts(46))}" fill="url(#r${id})"/><polygon points="${poly(hexPts(42.5))}" fill="${lock ? '#e6eaef' : '#0f1440'}"/>${sides}
<g clip-path="url(#c${id})"><rect width="100" height="110" fill="url(#w${id})"/>${waves}${clipInner ? inner : ''}</g>${clipInner ? '' : inner}</svg>`;
}

// 決まり手の図(上から見た1マーク。赤白の丸=ターンマーク、金色の線=勝った艇、白い線=ほかの艇)
const MARK = '<circle cx="40" cy="55" r="4.2" fill="#e53935" stroke="#fff" stroke-width="1.6"/>';
const run = (d, ink, w = 3.4) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w + 4}" stroke-linecap="round" opacity=".25"/><path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const other = (d, c = '#ffffff', op = 0.55) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" opacity="${op}"/>`;
const head = (x, y, ink, ang = 0) => `<path d="M0 -4.5 7 0 0 4.5z" fill="${ink}" transform="translate(${x} ${y}) rotate(${ang})"/>`;
const DIAGRAM = {
  // 差し: 1号艇が外にふくらむ間に、内側を小さく回って先に出る
  sashi: (ink) => other('M88 38 H52 C22 38 20 84 56 84 H80') + run('M88 48 H50 C34 48 32 70 52 70 H80', ink) + head(82, 70, ink) + MARK,
  // まくり: 外から全部の艇の上をかぶせて、ターンで前に出る
  makuri: (ink) => other('M88 48 H52 C36 48 36 70 54 70 H74') + run('M88 30 H58 C26 30 18 62 38 76 C46 81 62 80 84 76', ink) + head(86, 75.6, ink, -10) + MARK,
  // まくり差し: 外から入って、先に回った艇の内側に差し込む
  makurizashi: (ink) => other('M88 44 H52 C30 44 26 82 56 82 H76') + run('M88 30 H66 C54 30 50 40 46 48 C42 58 46 66 58 68 H82', ink) + head(84, 68, ink) + MARK,
  // 抜き: 向こう正面で、前の艇を追い抜く
  nuki: (ink) => other('M14 50 H74') + run('M14 66 C34 66 44 50 64 46 H84', ink) + head(86, 46, ink) + '<path d="M22 34h10M18 40h8" stroke="#9fd2ff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>',
  // 恵まれ: 前の艇のアクシデントで、そのまま上位に
  megumare: (ink) => other('M88 40 H58 C50 40 48 42 46 44', '#ffffff', 0.5) + '<path d="M40 38l8 8M48 38l-8 8" stroke="#ff8a80" stroke-width="3" stroke-linecap="round"/>' + run('M88 58 H62 C44 58 42 72 58 74 H80', ink) + head(82, 74, ink) + '<path d="M70 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="' + ink + '"/>',
  // 決まり手制覇: 6艇の色の線がターンマークを回る
  all: (ink) => ['#ffffff', '#3a3a3a', '#e53935', '#1e5fd6', '#f5c518', '#22a046'].map((c, i) => { const y = 30 + i * 6.5; const y2 = 78 - i * 3; return `<path d="M88 ${y} H${54 - i} C${30 - i * 2} ${y} ${28 - i * 2} ${y2} ${56} ${y2} H86" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" opacity=".95"/>`; }).join('') + MARK,
};

/** バッジの絵。got でない時は「?」 */
export function badgeSvg(b, size = 64) {
  const tier = b.got ? b.tier : 'lock';
  const [icon, num] = LOOK[b.id] || ['star'];
  const ink = INK[tier];
  // 決まり手の図: 勝った艇の線はどの段階でも金色(ほかの艇の白と見分けるため)。六角形の中に収める
  if (tier !== 'lock' && icon.startsWith('k:')) return hexMedal(tier, `<g transform="translate(50 55) scale(.8) translate(-46 -55)">${DIAGRAM[icon.slice(2)]('#ffd95e')}</g>`, size, true, true);
  const inner = tier === 'lock'
    ? '<text x="50" y="62" text-anchor="middle" font-size="26" font-weight="800" fill="#9aa5b1" font-family="-apple-system,sans-serif">?</text>'
    : `<g transform="translate(50 ${num ? 40 : 46}) scale(${num ? 1.2 : 1.45})" fill="none" stroke="${ink}" stroke-width="${num ? 2 : 1.8}" stroke-linecap="round" stroke-linejoin="round" style="color:${ink}">${ICON[icon] || ICON.star}</g>`
      + (num ? `<text x="50" y="${num.length > 2 ? 78 : 79}" text-anchor="middle" font-size="${num.length > 4 ? 10 : num.length > 2 ? 12 : 15}" font-weight="900" fill="${ink}" font-family="-apple-system,sans-serif" stroke="#0a2a55" stroke-width="3" paint-order="stroke">${num}</text>` : '');
  return hexMedal(tier, inner, size);
}

// ランクの紋章(同じ六角形。ふちの色はランクごと)
const RANK_TIER = ['iron', 'bronze', 'silver', 'blue', 'gold', 'rainbow'];
export function rankSvg(name, idx, size = 72) {
  const tier = RANK_TIER[idx] || 'bronze';
  const label = name.replace('級', '');
  const ink = INK[tier];
  const inner = `<text x="50" y="${label.length > 2 ? 62 : 64}" text-anchor="middle" font-size="${label.length > 2 ? 19 : 26}" font-weight="900" fill="${ink}" font-family="-apple-system,sans-serif" stroke="#0a1a40" stroke-width="3" paint-order="stroke">${label}</text>`;
  return hexMedal(tier, inner, size);
}
