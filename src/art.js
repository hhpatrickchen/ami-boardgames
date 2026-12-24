/* ===== 原創 Q 版角色與圖示（全部是程式畫的 SVG） ===== */
const LINE = '#2a2454';
const CAST = [
  { name: '小晴', hair: '#ff8597', dark: '#e2607b', eye: '#d4417a', cloth: '#fff', trim: '#2f7df0', bg: '#ffd9df' },
  { name: '阿颯', hair: '#3f63d6', dark: '#2c46a6', eye: '#1f8fd8', cloth: '#ffc933', trim: '#2a2454', bg: '#cfe0ff' },
  { name: '喵子', hair: '#4a3f63', dark: '#342b4a', eye: '#e39a00', cloth: '#ff6f61', trim: '#fff', bg: '#ffe9b8' },
  { name: '柚子媽', hair: '#a9653c', dark: '#854a28', eye: '#7a4a2a', cloth: '#ffb84d', trim: '#fff', bg: '#ffe3c7' },
  { name: '虎叔', hair: '#4b3a35', dark: '#352723', eye: '#5b4034', cloth: '#2f9fc4', trim: '#fff', bg: '#cdeefa' },
  { name: '雲爺爺', hair: '#f4f6fb', dark: '#cfd7e8', eye: '#4a4a6a', cloth: '#5b6fd0', trim: '#ffd23f', bg: '#dfe6ff' },
  { name: '月奶奶', hair: '#cdbfe6', dark: '#a998cc', eye: '#7b5fb0', cloth: '#d84f6b', trim: '#ffe1a8', bg: '#f3dcf0' },
  { name: '小湛', hair: '#35c3bd', dark: '#1f9a99', eye: '#0d8f8c', cloth: '#fff', trim: '#ff5a4e', bg: '#c9f5f1' },
];
function face(i, mood) {
  const c = CAST[i], S = `stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${S} ${x}/>`, N = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const L = (d, w = 2.4, col = LINE) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const mir = s => s + `<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`, skin = i === 4 ? '#f6c69c' : '#ffe0c8', shade = i === 4 ? '#e2a679' : '#f7bfa4';
  const old = i === 5 || i === 6; let back = '', front = '', extra = '', brow = c.dark;
  const cap = 'M19 68C13 26 40 9 60 9C80 9 107 26 101 68';
  const shine = `<path d="M33 33C42 24 52 22 60 22C70 22 79 25 87 33C78 31 70 30 60 30C50 30 42 31 33 33Z" fill="#fff" opacity=".45"/>`;
  if (i === 0) {
    back = mir(P('M27 38C2 30 -4 66 7 98C10 106 16 108 17 100C20 88 30 82 31 62Z', c.hair) + N('M8 74C8 88 12 98 16 100C19 88 28 82 30 66C22 78 14 80 8 74Z', c.dark));
    front = P(cap + 'C98 62 95 54 92 44C88 54 84 58 78 61C78 54 76 48 72 41C66 52 56 58 45 60C46 55 47 51 46 46C40 52 34 55 29 56C26 60 22 64 19 68Z', c.hair) + shine;
    extra = mir(`<circle cx="25" cy="38" r="6.5" fill="#ffd23f" ${S}/>`);
  } else if (i === 1) {
    back = P('M18 66L6 60L16 48L4 38L20 32L14 16L32 20L36 4L50 14L62 1L70 14L88 5L90 20L108 18L102 34L116 40L105 50L113 62L101 66Z', c.hair);
    front = N('M20 62C16 28 40 12 60 12C80 12 104 28 100 62C97 56 96 50 93 45L86 58L80 42L68 60L62 43L50 58L46 43L34 58L29 46C26 52 23 58 20 62Z', c.hair) + L('M20 62C23 58 26 52 29 46L34 58L46 43L50 58L62 43L68 60L80 42L86 58L93 45C96 50 97 56 100 62') + shine;
    extra = `<g transform="rotate(-8 60 80)"><rect x="52" y="77" width="16" height="6" rx="3" fill="#fff" ${S} stroke-width="1.6"/></g>`;
  } else if (i === 2) {
    back = P('M20 40C10 66 12 92 22 102C34 106 86 106 98 102C108 92 110 66 100 40Z', c.dark) + mir(P('M22 40C16 22 18 8 21 3C32 7 42 14 47 22Z', c.hair) + N('M27 30C24 22 24 15 25 12C31 15 36 19 39 23Z', '#ff9db0'));
    front = P(cap + 'C99 62 97 54 95 47L88 59L82 46L74 60L66 46L60 60L54 46L46 60L38 46L32 59L25 47C23 54 21 62 19 68Z', c.hair) + shine;
    extra = `<path d="M50 105h20" ${S} stroke="#ffd23f" stroke-width="4"/><circle cx="60" cy="109" r="4.5" fill="#ffd23f" ${S}/>`;
  } else if (i === 3) {
    back = P('M20 44C12 64 14 88 22 96L98 96C106 88 108 64 100 44Z', c.dark) + `<circle cx="99" cy="24" r="15" fill="${c.hair}" ${S}/>` + L('M92 20C97 16 104 18 106 24M95 30C100 32 105 30 107 26', 2, c.dark);
    front = P(cap + 'C99 60 96 50 90 42C80 44 66 40 56 30C52 44 38 52 27 54C24 58 21 63 19 68Z', c.hair) + shine;
    extra = mir(`<circle cx="42" cy="68" r="13.5" fill="#fff" fill-opacity=".25" stroke="#d84f6b" stroke-width="2.6"/>`) + L('M55 67Q60 64 65 67', 2.6, '#d84f6b');
  } else if (i === 4) {
    back = P('M18 60L14 38L24 28L28 14L44 14L58 5L74 13L92 15L96 28L106 38L102 60Z', c.hair);
    front = N('M20 56C20 30 40 14 60 14C80 14 100 30 100 56L94 44L82 38L70 42L58 36L46 42L34 38L26 44Z', c.hair) + P('M19 46C44 36 76 36 101 46L100 55C76 45 44 45 20 55Z', '#ff5a4e') + P('M100 48L114 42L110 52L116 60L101 55Z', '#ff5a4e');
    extra = `<g fill="${c.dark}" opacity=".55"><circle cx="47" cy="98" r="1.2"/><circle cx="52" cy="101" r="1.2"/><circle cx="60" cy="102.500" r="1.2"/><circle cx="68" cy="101" r="1.2"/><circle cx="73" cy="98" r="1.2"/></g>`;
  } else if (i === 5) {
    back = mir(P('M26 50C12 46 8 60 14 68C8 74 14 86 24 84Z', c.hair)); brow = '#fff';
    front = `<path d="M44 26Q60 18 76 26" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>` + P('M52 24C48 12 56 8 60 13C64 8 72 12 68 24C64 21 56 21 52 24Z', c.hair);
    extra = P('M34 82C36 78 48 86 60 80C72 86 84 78 86 82C90 100 74 116 60 118C46 116 30 100 34 82Z', c.hair) + L('M50 98C52 104 55 108 58 110M70 98C68 104 65 108 63 110', 2, c.dark);
  } else if (i === 6) {
    back = `<circle cx="60" cy="13" r="15" fill="${c.hair}" ${S}/>` + L('M50 12C54 6 66 6 70 12', 2, c.dark) + P('M20 44C14 62 16 80 24 86L96 86C104 80 106 62 100 44Z', c.dark) + L('M38 6L84 20', 3.4, '#ffd23f') + `<circle cx="86" cy="21" r="5.500" fill="#ff5a4e" ${S}/>`;
    front = P(cap + 'C98 58 88 40 60 32C32 40 22 58 19 68Z', c.hair) + `<path d="M36 34C44 27 52 25 60 25C68 25 76 27 84 34C74 30 68 29 60 29C52 29 46 30 36 34Z" fill="#fff" opacity=".6"/>` + L('M60 20V31', 2, c.dark);
    extra = mir(`<path d="M31 72H53A11 11 0 0 1 31 72Z" fill="#fff" fill-opacity=".35" stroke="#8a6b2f" stroke-width="2.2" stroke-linejoin="round"/>`) + L('M53 73Q60 70 67 73', 2.2, '#8a6b2f');
  } else {
    back = P('M20 44C10 60 14 88 26 94L94 94C106 88 110 60 100 44Z', c.dark);
    front = P(cap + 'C98 64 96 58 94 50C86 60 80 62 72 63C74 57 74 52 73 46C62 58 44 62 28 62C25 64 22 66 19 68Z', c.hair) + shine + P('M58 10C56 2 64 -2 70 1C67 3 65 6 66 10Z', c.hair);
    extra = L('M17 60C12 18 40 5 60 5C80 5 108 18 103 60', 6.5) + L('M17 60C12 18 40 5 60 5C80 5 108 18 103 60', 3, '#ffd23f') + mir(`<rect x="8" y="54" width="15" height="25" rx="7" fill="#ffd23f" ${S}/><rect x="11.500" y="60" width="5" height="13" rx="2.5" fill="#fff"/>`);
  }
  const ey = 68, eyeOpen = x => old || i === 4 ? `<ellipse cx="${x}" cy="${ey}" rx="4.600" ry="6.200" fill="${c.eye}"/><ellipse cx="${x - 1.5}" cy="${ey - 2.4}" rx="1.700" ry="2" fill="#fff"/>` + L(`M${x - 8} ${ey - 5}Q${x} ${ey - 11} ${x + 8} ${ey - 5}`, 3)
    : `<ellipse cx="${x}" cy="${ey}" rx="9" ry="11" fill="#fff"/><ellipse cx="${x}" cy="${ey + .5}" rx="7.400" ry="10" fill="${c.eye}"/><path d="M${x - 7.4} ${ey}A7.4 10 0 0 1 ${x + 7.4} ${ey}Q${x} ${ey + 4} ${x - 7.4} ${ey}Z" fill="${LINE}" opacity=".72"/><ellipse cx="${x}" cy="${ey + 6}" rx="4.400" ry="3" fill="#fff" opacity=".45"/><ellipse cx="${x - 2.6}" cy="${ey - 4.5}" rx="3" ry="3.700" fill="#fff"/><circle cx="${x + 3.2}" cy="${ey + 4}" r="1.600" fill="#fff"/>` + L(`M${x - 10} ${ey - 5}Q${x - 2} ${ey - 15} ${x + 10} ${ey - 6}`, 3.6);
  const eyes = mood === 'h' || (i === 5 && !mood) ? L('M34 71Q42 58 50 71M70 71Q78 58 86 71', 3.6)
    : mood === 's' ? L('M35 62L48 68L35 74M85 62L72 68L85 74', 3.4) : eyeOpen(42) + eyeOpen(78);
  const m = i === 5 ? (mood === 's' ? L('M54 91Q60 87 66 91', 2.6) : P('M53 88Q60 91 67 88Q66 96 60 96Q54 96 53 88Z', '#e8576a'))
    : mood === 'h' ? P('M50 85Q60 89 70 85Q69 98 60 98Q51 98 50 85Z', '#e8576a') : mood === 's' ? L('M50 93Q53 88 56.500 92Q60 96 63.500 92Q67 88 70 93', 2.6)
    : i === 1 ? P('M54 88Q63 91 69 86Q67 95 61 95Q55 94 54 88Z', '#fff') : i === 2 ? L('M52 88Q56 92.500 60 88Q64 92.500 68 88', 2.6) : L('M53 88Q60 95 67 88', 2.8);
  const bw = i === 5 ? 6.5 : i === 4 ? 4.5 : 2.6, by = mood === 's' ? L('M34 55L46 50M86 55L74 50', bw, i === 5 ? c.dark : brow) : L('M34 52Q41 47 49 51M86 52Q79 47 71 51', bw, i === 5 ? c.dark : brow);
  const body = P('M16 124C17 105 40 99 60 99C80 99 103 105 104 124Z', c.cloth) + (i === 0 || i === 7 ? P('M42 101L60 118L78 101L70 98H50Z', c.trim) : i === 5 || i === 6 ? P('M44 100L62 122L70 122L54 98ZM76 100L60 116L54 109L66 98Z', c.trim) : P('M46 100Q60 113 74 100L70 97H50Z', c.trim));
  return back + body + (i === 2 ? '' : mir(P('M26 66C18 60 15 72 20 79C23 83 27 82 29 78Z', skin))) + P('M25 58C22 86 42 105 60 105C78 105 98 86 95 58C95 32 80 22 60 22C40 22 25 32 25 58Z', skin)
    + N('M27 50C30 34 44 28 60 28C76 28 90 34 93 50C92 60 84 64 78 63C66 60 54 60 42 63C34 64 28 60 27 50Z', shade, 'opacity=".55"') + mir(`<ellipse cx="34" cy="82" rx="6.500" ry="3.600" fill="#ff7d7d" opacity=".5"/>`)
    + (i === 5 ? extra : '') + eyes + m + (i === 3 || i === 6 || i === 1 ? extra : '') + front + by + (i !== 5 && i !== 3 && i !== 6 && i !== 1 ? extra : '')
    + (mood === 's' ? P('M97 34C92 42 92 47 97 48C102 47 102 42 97 34Z', '#8fd8ff') : '');
}
const SPRITE = CAST.map((_, i) => ['', 'h', 's'].map(m => `<symbol id="av${i}${m}" viewBox="0 0 120 120" overflow="hidden">${face(i, m)}</symbol>`).join('')).join('');
const av = (i, m = '', cls = '') => `<svg class="av ${cls}" style="--avb:${CAST[i].bg}" viewBox="0 0 120 120" aria-hidden="true"><use href="#av${i}${m}"/></svg>`;
