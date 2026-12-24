/* ===== 昭和漫畫風的畫具：毛筆線、網點、三色油墨 ===== */
const LINE = '#1d1816', INK = { k: LINE, paper: '#f7ecd6', red: '#d6402b', blue: '#1f5078', must: '#e3a32a', skin: '#f8dcb8', tan: '#edbd8b', brown: '#7b3a22', green: '#3f7a63', plum: '#6e3350', grey: '#a9b3b8', white: '#fffaf0' };
let inkSeed = 7; const inkR = () => { inkSeed = inkSeed * 16807 % 2147483647; return inkSeed / 2147483647; }, r1 = v => Math.round(v * 10) / 10;
// 把路徑拆成一串點。支援 M L H V C S Q T Z 和小寫的相對座標；有圓弧（A）就回傳 null
function inkPts(d, st = 3.4) {
  if (/[aA]/.test(d)) return null;
  const t = d.match(/[a-zA-Z]|-?\d*\.?\d+/g), subs = []; let i = 0, c = '', x = 0, y = 0, cur = null, px = 0, py = 0, was = ''; const n = () => +t[i++];
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) c = t[i++];
    const U = c.toUpperCase(), rel = c !== U, X = () => n() + (rel ? x : 0), Y = () => n() + (rel ? y : 0);
    if (U === 'M') { const a = X(), b = Y(); x = a; y = b; cur = [[x, y]]; subs.push(cur); c = rel ? 'l' : 'L'; was = 'M'; continue; }
    if (cur.z) { cur = [[x, y]]; subs.push(cur); }
    if (U === 'Z') { cur.z = true; const [a, b] = cur[0], k = Math.ceil(Math.hypot(a - x, b - y) / st) || 1; for (let j = 1; j <= k; j++) cur.push([x + (a - x) * j / k, y + (b - y) * j / k]); x = a; y = b; was = 'Z'; continue; }
    const p = [[x, y]], pt = () => { const a = X(), b = Y(); p.push([a, b]); };
    if (U === 'H') p.push([X(), y]); else if (U === 'V') p.push([x, Y()]); else if (U === 'L') pt(); else if (U === 'Q') { pt(); pt(); } else if (U === 'C') { pt(); pt(); pt(); }
    else if (U === 'T') { p.push(/[QT]/.test(was) ? [2 * x - px, 2 * y - py] : [x, y]); pt(); } else { p.push(/[CS]/.test(was) ? [2 * x - px, 2 * y - py] : [x, y]); pt(); pt(); }
    const m = p.length - 1; let L = 0; for (let q = 0; q < m; q++) L += Math.hypot(p[q + 1][0] - p[q][0], p[q + 1][1] - p[q][1]);
    const k = Math.max(2, Math.ceil(L / st)), W = m === 1 ? (u, v) => [v, u] : m === 2 ? (u, v) => [v * v, 2 * u * v, u * u] : (u, v) => [v ** 3, 3 * v * v * u, 3 * v * u * u, u ** 3];
    for (let j = 1; j <= k; j++) { const w = W(j / k, 1 - j / k); cur.push([w.reduce((s, a, q) => s + a * p[q][0], 0), w.reduce((s, a, q) => s + a * p[q][1], 0)]); }
    [px, py] = p[m - 1]; [x, y] = p[m]; was = U;
  }
  return subs.filter(s => s.length > 1);
}
// 毛筆線：起筆 a、收筆 b 會變尖，pk 是最粗的位置，不是等寬描邊
function ink(d, w = 3, a = .2, b = .2, pk = .5, col = LINE, st) {
  return inkPts(d, st).map(s => {
    const N = s.length - 1, L = [], R = [], ph = inkR() * 6; let nx = 0;
    for (let i = 0; i <= N; i++) {
      const p = s[Math.max(0, i - 1)], q = s[Math.min(N, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = i / N, e = t < pk ? a + (1 - a) * Math.sin(t / pk * 1.5708) : b + (1 - b) * Math.sin((1 - t) / (1 - pk) * 1.5708);
      nx = nx * .7 + (inkR() - .5) * .3; const h = w / 2 * (s.z ? .74 + .26 * Math.sin(t * 6.28 + ph) : e) * (1 + nx * .45), u = -(q[1] - p[1]) / l, v = (q[0] - p[0]) / l;
      L.push([s[i][0] + u * h, s[i][1] + v * h]); R.push([s[i][0] - u * h, s[i][1] - v * h]);
    }
    return `<path d="M${L.concat(R.reverse()).map(q => r1(q[0]) + ' ' + r1(q[1])).join('L')}Z" fill="${col}"/>`;
  }).join('');
}
const fl = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, tone = (d, k = 'dR', o = 1) => `<path d="${d}" fill="url(#${k})"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const offReg = s => `<g transform="translate(1.4 1)">${s}</g>`;   // 套色沒對準
const inkDot = (id, c, r, s) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${c}"/></pattern>`;
const INKDEF = inkDot('dR', INK.red, .95, 3.1) + inkDot('dB', INK.blue, .95, 3.1) + inkDot('dK', LINE, .8, 2.9) + inkDot('dM', INK.must, 1.15, 3.2) + inkDot('dW', '#fff', 1, 3.6);
// 集中線
const inkRays = (c, n = 26, x = 62, y = 62, r0 = 52, R = 112, w = .035) => Array.from({ length: n }, (_, i) => { const a = i * 6.2832 / n + .05 * Math.sin(i * 7), r = r0 * (1 + .17 * Math.sin(i * 3.3)), P = (q, b) => r1(x + q * Math.cos(b)) + ' ' + r1(y + q * Math.sin(b)); return `<path d="M${P(r, a)}L${P(R, a - w)} ${P(R, a + w)}Z" fill="${c}"/>`; }).join('');
/* 表情零件。L、R 是兩眼中心，刻意不鏡射 */
const eDot = (x, y, a, b, r = 0) => `<g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${LINE}"/><ellipse cx="${x - a * .32}" cy="${y - b * .45}" rx="${a * .36}" ry="${b * .32}" fill="#fff"/></g>`;
const eHappy = ([a, b], [c, d], w = 8, t = 3.8) => ink(`M${a - w} ${b + 3}C${a - w * .5} ${b - 7} ${a + w * .5} ${b - 7} ${a + w} ${b + 2}`, t, .35, .3) + ink(`M${c - w} ${d + 2}C${c - w * .5} ${d - 7} ${c + w * .5} ${d - 7} ${c + w * .95} ${d + 3}`, t, .3, .35);
const eShock = ([a, b], [c, d], p = 8, q = 9.5, dot = 1.5) => [[a, b, p], [c, d, p * .92]].map(([x, y, w], i) => fl(`M${x - w} ${y}C${x - w} ${y - q * 1.3} ${x + w} ${y - q * 1.3} ${x + w} ${y}C${x + w} ${y + q * 1.2} ${x - w} ${y + q * 1.2} ${x - w} ${y}Z`, '#fff') + ink(`M${x - w} ${y}C${x - w} ${y - q * 1.3} ${x + w} ${y - q * 1.3} ${x + w} ${y}C${x + w} ${y + q * 1.2} ${x - w} ${y + q * 1.2} ${x - w} ${y}Z`, 2.8) + (dot ? `<circle cx="${x + (i ? -.8 : .8)}" cy="${y + .5}" r="${dot}" fill="${LINE}"/>` : '')).join('');
// 受打擊：額頭的直線陰影和冷汗
const gloom = (x, y, n = 6, s = 4.6) => Array.from({ length: n }, (_, i) => ink(`M${x + i * s} ${y + (i * 7) % 4}L${x + i * s + .4} ${y + 15 + (i * 11) % 8}`, 1.9, .7, .1, .3, INK.blue)).join('');
const sweat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${fl('M0 -9C-5 0 -5 5 0 6C5 5 5 0 0 -9Z', '#cfe3ea')}${ink('M0 -9C-5 0 -5 5 0 6C5 5 5 0 0 -9Z', 1.8)}</g>`;
const mLaugh = (x, y, w, h, tooth = 1) => fl(`M${x - w} ${y}C${x - w * .4} ${y + 3} ${x + w * .4} ${y + 3} ${x + w} ${y - 1}C${x + w} ${y + h * .8} ${x + w * .4} ${y + h} ${x} ${y + h}C${x - w * .5} ${y + h} ${x - w} ${y + h * .7} ${x - w} ${y}Z`, INK.red) + (tooth ? fl(`M${x - w} ${y}C${x - w * .4} ${y + 3} ${x + w * .4} ${y + 3} ${x + w} ${y - 1}L${x + w * .9} ${y + h * .3}C${x + w * .3} ${y + h * .42} ${x - w * .3} ${y + h * .42} ${x - w * .92} ${y + h * .33}Z`, '#fff') : '') + ink(`M${x - w - 1} ${y - .5}C${x - w * .4} ${y + 3} ${x + w * .4} ${y + 3} ${x + w + 1.5} ${y - 2}`, 2.8) + ink(`M${x - w} ${y + 1}C${x - w} ${y + h * .7} ${x - w * .5} ${y + h} ${x} ${y + h}C${x + w * .4} ${y + h} ${x + w} ${y + h * .8} ${x + w} ${y}`, 2.3);
const mWave = (x, y, w = 12) => ink(`M${x - w} ${y + 2}C${x - w * .7} ${y - 5} ${x - w * .4} ${y - 4} ${x - w * .2} ${y}C${x} ${y + 4} ${x + w * .3} ${y + 4} ${x + w * .5} ${y - 1}C${x + w * .7} ${y - 4} ${x + w * .9} ${y - 2} ${x + w} ${y + 3}`, 2.9, .3, .3);
const mGape = (x, y, w, h) => fl(`M${x - w} ${y}C${x - w} ${y - h} ${x + w} ${y - h} ${x + w} ${y}C${x + w * 1.1} ${y + h * 1.2} ${x - w * 1.1} ${y + h * 1.2} ${x - w} ${y}Z`, '#5a1a16') + fl(`M${x - w * .6} ${y + h * .75}C${x - w * .4} ${y + h * .1} ${x + w * .4} ${y + h * .1} ${x + w * .6} ${y + h * .75}Z`, INK.red) + ink(`M${x - w} ${y}C${x - w} ${y - h} ${x + w} ${y - h} ${x + w} ${y}C${x + w * 1.1} ${y + h * 1.2} ${x - w * 1.1} ${y + h * 1.2} ${x - w} ${y}Z`, 2.6);

/* 背景用：把等寬描邊的圖形，換成手畫的毛筆線。太粗的線和虛線不動 */
const inkBox = (x, y, w, h) => { const j = () => (inkR() - .5) * 2.6, o = Math.min(3, w * .06, h * .06) + .4; return [[x - o, y + j(), x + w + o, y + j()], [x + w + j(), y - o, x + w + j(), y + h + o], [x + w + o, y + h + j(), x - o, y + h + j()], [x + j(), y + h + o, x + j(), y - o]].map(q => `M${r1(q[0])} ${r1(q[1])}L${r1(q[2])} ${r1(q[3])}`).join(''); };
const inkOval = (x, y, a, b) => `M${x - a} ${y}C${x - a} ${y - b * .55} ${x - a * .55} ${y - b} ${x} ${y - b}C${x + a * .55} ${y - b} ${x + a} ${y - b * .55} ${x + a} ${y}C${x + a} ${y + b * .55} ${x + a * .55} ${y + b} ${x} ${y + b}C${x - a * .55} ${y + b} ${x - a} ${y + b * .55} ${x - a} ${y}Z`;
const inkRound = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
function inkify(svg, seed = 3, st = 9) {
  inkSeed = seed * 7919 + 17;
  return svg.replace(/<(path|rect|circle|ellipse)\b([^>]*)\/>/g, (all, tag, at) => {
    const A = {}; at.replace(/([\w-]+)="([^"]*)"/g, (_, k, v) => A[k] = v); const w = +A['stroke-width'];
    if (A.stroke !== LINE || !(w <= 6.5) || A['stroke-dasharray']) return all;
    const N = k => +A[k] || 0; let d, open = false;
    if (tag === 'path') { d = A.d; open = !/z\s*$/i.test(d); } else if (tag === 'rect') { const r = Math.min(N('rx'), N('width') / 2, N('height') / 2); if (N('width') < 1 || N('height') < 1) return ''; d = r > 11 ? inkRound(N('x'), N('y'), N('width'), N('height'), r) : inkBox(N('x'), N('y'), N('width'), N('height')); } else d = inkOval(N('cx'), N('cy'), N('rx') || N('r'), N('ry') || N('r'));
    if (/[aA]/.test(d)) return all;
    const body = A.fill === 'none' ? '' : `<${tag} ${Object.entries(A).filter(([k]) => !/^stroke|^transform$|^opacity$/.test(k)).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
    const line = ink(d, w * 1.22, open || tag === 'rect' ? .55 : .3, open || tag === 'rect' ? .45 : .3, .5, LINE, Math.max(3, Math.min(st, (N('r') || N('rx') || 99) * .35)));
    return A.transform || A.opacity ? `<g${A.transform ? ` transform="${A.transform}"` : ''}${A.opacity ? ` opacity="${A.opacity}"` : ''}>${body}${line}</g>` : body + line;
  });
}
// 天空：不用漸層，用越來越大的網點過渡
const inkSky = (id, a, b, X = -100, W = 600, H = 640, end = 448) => { const n = 7, h = end / n, t = h / Math.round(h / 16); return `<defs>${range(n).map(i => `<pattern id="h${id}${i}" width="${t}" height="${t}" patternUnits="userSpaceOnUse"><g fill="${b}"><circle cx="${t / 2}" cy="${t / 2}" r="${r1(t * (.07 + i * .052))}"/>${[[0, 0], [t, 0], [0, t], [t, t]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r1(t * (.07 + i * .052))}"/>`).join('')}</g></pattern>`).join('')}</defs><rect x="${X}" y="0" width="${W}" height="${H}" fill="${a}"/>${range(n).map(i => `<rect x="${X}" y="${r1(i * h)}" width="${W}" height="${r1(h)}" fill="url(#h${id}${i})"/>`).join('')}<rect x="${X}" y="${end}" width="${W}" height="${H - end}" fill="${b}"/>`; };
