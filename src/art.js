/* ===== 原創角色與圖示（全部是程式畫的 SVG）。每個人分開畫：臉型、髮型、眼睛、嘴巴都不共用，左右也不鏡射 ===== */
const CAST = [
  { name: '小晴', cloth: '#fffaf0', trim: INK.blue, bg: INK.red }, { name: '阿颯', cloth: INK.blue, trim: '#fffaf0', bg: INK.must }, { name: '喵子', cloth: INK.red, trim: INK.must, bg: '#8fb7bd' }, { name: '柚子媽', cloth: '#fffaf0', trim: INK.must, bg: INK.green },
  { name: '虎叔', cloth: INK.blue, trim: INK.red, bg: '#ef8a4c' }, { name: '雲爺爺', cloth: INK.must, trim: '#fffaf0', bg: INK.blue }, { name: '月奶奶', cloth: INK.plum, trim: '#fffaf0', bg: '#efc7b4' }, { name: '小湛', cloth: '#fffaf0', trim: INK.red, bg: '#f3cf5c' },
];
const SPRITE = INKDEF + ISDEF + ANIBG.map((_, i) => `<symbol id="bg${i}" viewBox="0 0 120 120"><rect width="120" height="120" fill="${ANIBG[i]}"/></symbol>`).join('') + CAST.map((_, i) => ['', 'h', 's'].map(m => `<symbol id="av${i}${m}" viewBox="0 0 120 120" overflow="hidden">${ANI[i](m)}</symbol>`).join('')).join('');
const av = (i, m = '', cls = '') => `<svg class="av ${cls}" style="--avb:${ANIBG[i]}" viewBox="0 0 120 120" aria-hidden="true"><use class="abg" href="#bg${i}"/><use href="#av${i}${m}"/></svg>`;
const $defs = [];   // 其他檔案要加的共用圖形，畫面載入時一起放進去
