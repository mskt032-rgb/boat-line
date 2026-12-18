// 全24場(場コード jcd → 名前)。公式サイトの場コードと同じ番号。
export const VENUES = [
  ['01', '桐生'], ['02', '戸田'], ['03', '江戸川'], ['04', '平和島'], ['05', '多摩川'], ['06', '浜名湖'],
  ['07', '蒲郡'], ['08', '常滑'], ['09', '津'], ['10', '三国'], ['11', 'びわこ'], ['12', '住之江'],
  ['13', '尼崎'], ['14', '鳴門'], ['15', '丸亀'], ['16', '児島'], ['17', '宮島'], ['18', '徳山'],
  ['19', '下関'], ['20', '若松'], ['21', '芦屋'], ['22', '福岡'], ['23', '唐津'], ['24', '大村'],
].map(([jcd, name]) => ({ jcd, name }));
export const VENUE_NAME = Object.fromEntries(VENUES.map((v) => [v.jcd, v.name]));
// 各場の公式サイト(BOAT RACE公式サイトの場紹介ページに載っているアドレス。12/18 確認)。
// 一周タイム・まわり足など、各場だけが出している情報を自分で見に行くための入口。アプリには取り込まない。
export const VENUE_SITE = {
  '01': 'https://www.kiryu-kyotei.com/', '02': 'https://www.boatrace-toda.jp/', '03': 'https://www.boatrace-edogawa.com/',
  '04': 'https://www.heiwajima.gr.jp/', '05': 'https://www.boatrace-tamagawa.com/', '06': 'https://www.boatrace-hamanako.jp/',
  '07': 'https://www.gamagori-kyotei.com/', '08': 'https://www.boatrace-tokoname.jp/', '09': 'http://www.boatrace-tsu.com/',
  '10': 'https://www.boatrace-mikuni.jp/', '11': 'https://www.boatrace-biwako.jp/', '12': 'https://www.boatrace-suminoe.jp/',
  '13': 'https://www.boatrace-amagasaki.jp/', '14': 'https://www.n14.jp/', '15': 'https://www.marugameboat.jp/',
  '16': 'https://www.kojimaboat.jp/', '17': 'https://www.boatrace-miyajima.com/', '18': 'https://www.boatrace-tokuyama.jp/',
  '19': 'https://www.boatrace-shimonoseki.jp/', '20': 'https://www.wmb.jp/', '21': 'https://www.boatrace-ashiya.com/',
  '22': 'http://www.boatrace-fukuoka.com/', '23': 'https://www.boatrace-karatsu.jp/', '24': 'https://omurakyotei.jp/',
};
