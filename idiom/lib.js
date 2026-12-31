'use strict';
/* 橙魚島戲院：畫圖的小工具。所有圖都是程式畫的 SVG，舞台大小固定 400×500 */
const $ = i => document.getElementById(i), N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), rnd = s => { const x = Math.sin(s * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); }, wait = t => new Promise(r => setTimeout(r, t)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), shuf = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const E = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`, C = (x, y, r, f, o = '') => E(x, y, r, r, f, o);
const P = (d, f = 'none', o = '') => `<path d="${d}" fill="${f}" ${o}/>`, L = (d, s, w = 3, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const R = (x, y, w, h, r, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const T = (x, y, t, s, f, o = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" ${o}>${t}</text>`;
/* 大字音效：有外框、可以轉 */
const BIG = (x, y, t, s, f, st = '#fff', r = 0, cl = 'pop', w = .16) => `<g transform="translate(${x} ${y}) rotate(${r})"><g class="${cl}"><text font-size="${s}" fill="${f}" stroke="${st}" stroke-width="${s * w}" paint-order="stroke" stroke-linejoin="round" class="big">${t}</text></g></g>`;
/* 放一個角色：x,y 是腳的位置，s 大小（負的＝轉向），cl 動作，r 旋轉，d 動作延遲 */
const G = (x, y, s, inn, cl = '', r = 0, d = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s} ${Math.abs(s)})"><g class="${cl}" ${d ? `style="animation-delay:${d}s"` : ''}>${inn}</g></g>`;
const SVG = (inn, o = '') => `<svg viewBox="0 0 400 500" ${o}>${inn}</svg>`;
/* 漸層集中放一份，全部的圖共用 */
const DEFS = [], stops = a => a.map((c, i) => { const [col, off, op] = Array.isArray(c) ? c : [c, i / (a.length - 1), 1]; return `<stop offset="${off}" stop-color="${col}" stop-opacity="${op ?? 1}"/>`; }).join('');
const lg = (id, a, h = 0) => { DEFS.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h === 1 ? 0 : 1}">${stops(a)}</linearGradient>`); return `url(#${id})`; };
const rg = (id, a, x = .5, y = .5, r = .5) => { DEFS.push(`<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops(a)}</radialGradient>`); return `url(#${id})`; };
DEFS.push(`<filter id="b3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter><filter id="b7" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
<pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4" cy="4" r="2.100" fill="#141018"/></pattern><pattern id="dotv" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4.500" cy="4.500" r="2.600" fill="#6b3df0"/></pattern>
<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0H7" stroke="#141018" stroke-width="2"/></pattern>
<pattern id="shell" width="15" height="13" patternUnits="userSpaceOnUse"><path d="M2 2q5 4 0 9M9.500 -1q5 4 0 9" fill="none" stroke="#a8743c" stroke-width="1.800" opacity=".55" stroke-linecap="round"/></pattern>
<pattern id="ging" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M0 0H25V50H0Z" fill="#fff" opacity=".28"/><path d="M0 0V25H50V0Z" fill="#fff" opacity=".28"/></pattern>
<pattern id="pdot" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="5" fill="#fff" opacity=".55"/><circle cx="33" cy="33" r="5" fill="#fff" opacity=".55"/></pattern>`);
const mountDefs = () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = `<svg width="0" height="0" aria-hidden="true"><defs>${DEFS.join('')}</defs></svg>`; document.body.prepend(d); };

/* ===== 橙魚店長：一顆長了魚鰭的柳丁，尾巴是柳丁切片，記憶只有七秒 ===== */
const FO = rg('fo', ['#ffc04a', '#ff9a1f', '#e8700a'], .38, .3, .75), FOS = '#8a3d06';
function fish({ m = 'ok', hat = 1, cl = 'finn' } = {}) {
  const eye = { ok: C(-20, -8, 13, '#fff') + C(-17, -6, 7, '#2a1408') + C(-19, -9, 2.6, '#fff') + C(18, -8, 13, '#fff') + C(21, -6, 7, '#2a1408') + C(19, -9, 2.6, '#fff'), wow: C(-20, -10, 17, '#fff') + C(-20, -10, 5, '#2a1408') + C(20, -10, 17, '#fff') + C(20, -10, 5, '#2a1408'), happy: L('M-32 -6Q-20 -22 -8 -6M8 -6Q20 -22 32 -6', '#2a1408', 5), blank: C(-20, -8, 14, '#fff') + C(-20, -8, 3.500, '#2a1408') + C(20, -8, 14, '#fff') + C(20, -8, 3.500, '#2a1408'), sad: C(-20, -6, 13, '#fff') + C(-18, -2, 7, '#2a1408') + C(18, -6, 13, '#fff') + C(20, -2, 7, '#2a1408') + L('M-34 -16L-12 -24M34 -16L12 -24', FOS, 4) }[m];
  const mo = { ok: L('M-8 17Q2 26 12 17', FOS, 4), wow: E(1, 24, 9, 12, '#7a1f10') + E(1, 30, 6, 5, '#ff8a7a'), happy: P('M-15 14Q1 20 17 14Q14 36 1 36T-15 14Z', '#7a1f10') + E(1, 30, 8, 4.500, '#ff8a7a'), blank: C(1, 20, 4.500, '#7a1f10'), sad: L('M-9 24Q1 14 11 24', FOS, 4) }[m];
  const tail = `<g class="${cl}"><g transform="translate(58 4)">${C(24, 0, 31, '#f28a12') + C(24, 0, 26, '#fff3d6') + N(8, i => `<path d="M24 -2.500L20 -20Q24 -24.500 28 -20Z" fill="#ffa52e" transform="rotate(${i * 45} 24 0)"/>`)}</g></g>`;
  return `<g>${tail}${P('M-20 -44Q0 -78 34 -58Q22 -50 24 -38Z', '#f28a12') + C(0, 0, 54, FO) + N(16, i => C(Math.cos(i * 2.4) * (12 + i * 2.300), Math.sin(i * 2.4) * (12 + i * 2.300), 1.500, '#d9690a', 'opacity=".5"')) + E(-22, -30, 14, 8, '#fff', 'opacity=".45" transform="rotate(-32 -22 -30)"') + P('M-26 48Q-14 74 8 68Q2 56 6 46Z', '#f28a12') + E(-36, 12, 8, 5, '#ff6b4a', 'opacity=".55"') + E(37, 12, 8, 5, '#ff6b4a', 'opacity=".55"') + eye + mo}${hat ? P('M-27 -48Q-28 -78 0 -80T27 -48Q0 -40 -27 -48Z', '#0f5a5e') + P('M-31 -48Q0 -34 31 -48L29 -56Q0 -44 -29 -56Z', '#ffd35c') + C(0, -64, 7, '#ffd35c') + T(0, -60, '院', 9, '#0f5a5e') : P('M0 -52Q6 -74 30 -72Q24 -52 0 -52Z', '#4f9a2e')}</g>`;
}
