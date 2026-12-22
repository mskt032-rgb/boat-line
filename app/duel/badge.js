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

// 決まり手: ボートを上から見たイラスト(12/22 ユーザー確認済み)。金色=勝った艇、白=ほかの艇、オレンジの丸=ターンマーク。
// 艇はすべて同じ向き、マークの外側を反時計回りに回る。軌道は「直線→U字→直線」
// ボート(上から見た形・右向き・長さ約30)。hull: 船体の色
function boat(x, y, rot, hull, s = 1, helmet = '#e53935') {
  const edge = hull === '#ffffff' || hull === '#eef2f6' ? '#5d6b7a' : '#3a2600';
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
  <path d="M16 0 C12 -3 8 -6.5 2 -7 H-12 Q-15 -7 -15 -4.5 V4.5 Q-15 7 -12 7 H2 C8 6.5 12 3 16 0z" fill="${hull}" stroke="${edge}" stroke-width="1.2"/>
  <path d="M10 0 C7 -2 4 -3.6 0 -3.8" fill="none" stroke="${edge}" stroke-width=".8" opacity=".5"/><path d="M10 0 C7 2 4 3.6 0 3.8" fill="none" stroke="${edge}" stroke-width=".8" opacity=".5"/>
  <rect x="-18.5" y="-2.6" width="4" height="5.2" rx="1" fill="#2a2a2a"/>
  <circle cx="-5" cy="0" r="3.6" fill="${helmet}" stroke="#fff" stroke-width="1"/></g>`;
}
const wake = (d, w = 5, op = 0.75) => `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="${w}" stroke-linecap="round" opacity="${op * 0.35}"/><path d="${d}" fill="none" stroke="#ffffff" stroke-width="${w * 0.45}" stroke-linecap="round" opacity="${op}"/>`;
const spray = (x, y, r = 1) => [[0, 0, 2.2], [4, -3, 1.6], [-3, -4, 1.4], [6, 2, 1.2], [1, 5, 1.5], [-5, 2, 1.1], [3, -7, 1]].map(([dx, dy, rr]) => `<circle cx="${x + dx * r}" cy="${y + dy * r}" r="${rr * r}" fill="#fff" opacity=".85"/>`).join('');
const buoy = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#ff7a1a" stroke="#fff" stroke-width="2"/><path d="M${x - 6} ${y} h12" stroke="#fff" stroke-width="2"/>`;
const GOLD = '#ffc928', W = '#ffffff';
// 全部同じ配置(このあと全体を180度回す): ターンマーク(34,40)。艇はマークを反時計回りに回る。
// 軌道は「直線 → マークを中心にした半円(だ円) → 直線」のきれいな形。航跡は必ずマークの外側を通る
const IN = 52, MID = 63, OUT = 70, MK = buoy(34, 40);
const turn = (top, bottom, endX) => { const ry = (bottom - top) / 2, rx = Math.min(ry, 15); return `M66 ${top} H34 A${rx} ${ry} 0 0 0 34 ${bottom} H${endX}`; };
const SCENE = {
  // 差し: 白い艇は大きくふくらみ(外)、金色の艇がマークのすぐ外側を小さく回って内から前へ
  sashi: wake(turn(18, OUT, 36), 4, 0.4) + boat(49, OUT, 0, W, 0.9) + MK
       + wake(turn(28, IN, 48), 6) + boat(61, IN, 0, GOLD, 0.95),
  // まくり: 白い艇がマークを小さく回る外を、金色の艇が大きく回って前へ
  makuri: wake(turn(28, IN, 37), 4, 0.4) + boat(50, IN, 0, W, 0.9) + MK
        + wake(turn(18, OUT, 48), 6) + boat(61, OUT, 0, GOLD, 0.95),
  // まくり差し: 内の白い艇と外の白い艇の間に、金色の艇が割って入る
  makurizashi: wake(turn(29, 51, 40), 3.5, 0.35) + boat(50, 51, 0, W, 0.7) + wake(turn(12, 80, 38), 3.5, 0.35) + boat(48, 80, 0, W, 0.7) + MK
             + wake(turn(21, 65, 49), 6) + boat(62, 65, 0, GOLD, 0.95),
  // 抜き: 直線で、金色の艇が白い艇を追い抜く
  nuki: wake('M14 ' + IN + ' H30', 5, 0.45) + boat(44, IN, 0, W, 0.9) + wake('M12 ' + (OUT - 2) + ' C24 ' + (OUT - 2) + ' 34 ' + OUT + ' 46 ' + OUT, 6) + boat(60, OUT, 0, GOLD, 0.95)
      + '<g stroke="#fff" stroke-linecap="round" opacity=".45"><path d="M22 36h16" stroke-width="1.6"/><path d="M26 86h14" stroke-width="1.6"/></g>',
  // 恵まれ: 前の白い艇がひっくり返り、金色の艇がそのまま上へ
  megumare: `<g transform="translate(46 ${IN}) scale(.9)"><path d="M16 0 C12 -3 8 -6.5 2 -7 H-12 Q-15 -7 -15 -4.5 V4.5 Q-15 7 -12 7 H2 C8 6.5 12 3 16 0z" fill="#8a96a3" stroke="#3a4250" stroke-width="1.2"/></g>` + spray(58, IN - 2, 1.2)
          + '<path d="M41 49l10 10M51 49l-10 10" stroke="#ff5a4f" stroke-width="3" stroke-linecap="round"/>' + wake('M14 ' + OUT + ' H44', 6) + boat(60, OUT, 0, GOLD, 0.95),
  // 決まり手制覇: 1〜6号艇がそろって走る
  all: C6.map((c, i) => { const j = 5 - i; return boat(38 + (j % 2) * 24, 36 + Math.floor(j / 2) * 18 + (j % 2) * 6, 0, i === 1 ? '#3a3a3a' : c, 0.6, i === 0 ? '#e53935' : '#fff'); }).join(''),
};

function scene(key) {
  const id = `ks${uid++}`;
  return `<defs><radialGradient id="${id}" cx=".45" cy=".5" r=".65"><stop offset="0" stop-color="#1f6fb8"/><stop offset=".6" stop-color="#0f3f7e"/><stop offset="1" stop-color="#0a2552"/></radialGradient></defs><rect width="100" height="110" fill="url(#${id})"/>
<g stroke="#ffffff" stroke-width=".8" fill="none" opacity=".12"><path d="M0 30q12-4 25 0t25 0 25 0 25 0"/><path d="M0 50q12-4 25 0t25 0 25 0 25 0"/><path d="M0 70q12-4 25 0t25 0 25 0 25 0"/><path d="M0 90q12-4 25 0t25 0 25 0 25 0"/></g>
<g transform="translate(50 55) rotate(180) scale(.86) translate(-50 -53)">${SCENE[key]}</g>`;
}

/** バッジの絵。got でない時は「?」 */
export function badgeSvg(b, size = 64) {
  const tier = b.got ? b.tier : 'lock';
  const [icon, num] = LOOK[b.id] || ['star'];
  const ink = INK[tier];
  if (tier !== 'lock' && icon.startsWith('k:')) return hexMedal(tier, scene(icon.slice(2)), size, true, true);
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
