/* ===== 五子棋：棋盤、會做表情的棋子、落子動畫。跟象棋共用同一套棋盤和特效 ===== */
const GSIDE = ['黑棋', '白棋'], QB = g => g?.t === 'xq' || g?.t === 'gm', sideName = (g, c) => (g.t === 'gm' ? GSIDE : XSIDE)[c];
const gsBody = p => { inkSeed = 700 + p * 41; return `<ellipse cx="50" cy="56" rx="45" ry="43" fill="${LINE}"/><circle cx="50" cy="50" r="45" fill="${p === 1 ? '#2b3a44' : '#fdf4e0'}"/>${p === 1 ? tone('M16 40C22 18 42 8 62 12C44 18 28 28 22 48Z', 'dW', .55) : tone('M8 58C12 80 30 95 50 95C70 95 88 80 92 58C82 78 68 86 50 86C32 86 18 78 8 58Z', 'dR', .6)}${ink(inkOval(50, 50, 45, 45), 6)}`; };
$defs.push(() => [1, 2].map(p => `<symbol id="gs${p}" viewBox="0 0 100 100" overflow="visible">${gsBody(p)}</symbol>`).join(''));
/* 表情：n 平常、f 燃起來（連成活三或四）、c 害怕（對方快贏了）、h 開心、x 輸了。眼珠會轉向最後下的那一顆 */
function gsFace(p, m, dx = 0, dy = 0) {
  const k = p === 1 ? '#fffaf0' : LINE, E = [[33, 47], [67, 47]], L = (d, w = 7, c = k) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (m === 'x') return E.map(([x, y]) => L(`M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}`)).join('') + L('M36 76Q50 64 64 76', 6);
  if (m === 'h') return E.map(([x, y]) => L(`M${x - 11} ${y + 4}Q${x} ${y - 14} ${x + 11} ${y + 4}`)).join('') + `<path d="M32 62Q50 68 68 62Q66 86 50 86Q34 86 32 62Z" fill="${INK.red}" stroke="${LINE}" stroke-width="4"/>`;
  const R = m === 'c' ? 15 : 14, r = m === 'c' ? 4 : 7.5, eye = E.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="${R}" ry="${R + 2}" fill="#fff" stroke="${LINE}" stroke-width="4"/><circle cx="${r1(x + dx * 6)}" cy="${r1(y + dy * 7)}" r="${r}" fill="${m === 'f' ? INK.red : LINE}"/>`).join('');
  return eye + (m === 'f' ? L('M15 24L43 36M85 24L57 36', 9) + `<path d="M34 72Q50 64 66 72L62 86Q50 80 38 86Z" fill="#fff" stroke="${LINE}" stroke-width="4"/>` : m === 'c' ? L('M34 78Q39 70 44 78T54 78T66 77', 5) + `<path d="M88 14C80 26 80 34 88 35C96 34 96 26 88 14Z" fill="#cfe3ea" stroke="${LINE}" stroke-width="4"/>` : L(p === 1 ? 'M42 77Q50 81 58 77' : 'M41 75Q50 84 59 75', 6));
}
const gsv = (p, m, dx, dy) => `<svg class="qp" viewBox="0 0 100 100" aria-hidden="true"><use href="#gs${p}"/>${gsFace(p, m, dx, dy)}</svg>`;
// 每顆棋現在該做什麼表情
function gMood(g) {
  const W = GM.W, l = g.last?.k === 'mv' ? g.last.q : null, w = g.over ? [] : [GM.wins(g.b, 1), GM.wins(g.b, 2)], far = (a, b) => Math.max(Math.abs((a / W | 0) - (b / W | 0)), Math.abs(a % W - b % W));
  return (q, p) => { const dx = l == null || l === q ? 0 : l % W - q % W, dy = l == null || l === q ? 0 : (l / W | 0) - (q / W | 0), n = Math.hypot(dx, dy) || 1, m = g.over ? g.win < 0 ? 'n' : p - 1 === g.win ? 'h' : 'x' : Math.max(...GM.shapes(g.b, q, p)) > 2 ? 'f' : w[2 - p].some(t => far(t, q) < 4) ? 'c' : 'n'; return [m, dx / n, dy / n]; };
}
const gStones = g => { const M = gMood(g); return g.b.map((p, q) => { if (!p) return ''; const [c, r] = xqAt(q); return `<div class="xz gz" data-q="${q}" style="left:${r1(c * 1000 / GM.W) / 10}%;top:${r1(r * 1000 / GM.W) / 10}%">${gsv(p, ...M(q, p))}</div>`; }).join(''); };
POSTER.gm = () => `<svg viewBox="0 0 380 110" preserveAspectRatio="xMidYMid slice"><rect width="380" height="110" fill="#7a4560"/>${inkRays('#8f5a74', 30, 280, 56, 60, 330, .045)}${[[186, 92, 1, 'f'], [225, 74, 1, 'f'], [264, 56, 1, 'f'], [303, 38, 1, 'f'], [342, 20, 1, 'f'], [308, 88, 2, 'c'], [350, 70, 2, 'c'], [232, 26, 2, 'c']].map(([x, y, p, m]) => `<g transform="translate(${x - 21} ${y - 21}) scale(.42)"><use href="#gs${p}" width="100" height="100"/>${gsFace(p, m, p === 2 ? 0 : .7, p === 2 ? 0 : -.4)}</g>`).join('')}</svg>`;
function gmBoard() {
  inkSeed = 133; const W = GM.W, S0 = W * 30, L = (a, b, c, d) => ink(`M${15 + a * 30} ${15 + b * 30}L${15 + c * 30} ${15 + d * 30}`, 1.9, .8, .8, .5, LINE, 16), box = `M0 0H${S0}V${S0}H0Z`; let h = ''; for (let i = 0; i < W; i++) h += L(0, i, W - 1, i) + L(i, 0, i, W - 1);
  return `<svg class="xqg" viewBox="0 0 ${S0} ${S0}" aria-hidden="true"><path d="${box}" fill="#dfae62"/>${tone(box, 'dM', .55)}${h}${[[3, 3], [9, 3], [6, 6], [3, 9], [9, 9]].map(([x, y]) => `<circle cx="${15 + x * 30}" cy="${15 + y * 30}" r="4" fill="${LINE}"/>`).join('')}</svg>`;
}
const gDirect = () => $('#xqb').clientWidth / GM.W >= 40;   // 格子夠大（平板、電腦）點一下就下；手機先看準再下
function dotsGM(at) {
  const g = S.R.g, l = g.last; let h = l?.k === 'mv' && !XF.on ? at(l.q, 'lt') : ''; if (g.line && !XF.on) h += g.line.map(q => at(q, 'ea')).join('');
  if (S.big && !g.over && !XF.on && myTurn()) h += GM.wins(g.b, g.c + 1).map(q => at(q, 'go hint')).join('') + GM.wins(g.b, 2 - g.c).map(q => at(q, 'wn hint')).join('');   // 長輩模式：標出能贏的和非擋不可的點
  for (const q of S.sel) { const [x, y] = xqAt(q); h += `<b class="gx" style="top:${(y + .5) * 100 / GM.W}%"></b><b class="gy" style="left:${(x + .5) * 100 / GM.W}%"></b>` + at(q, 'gh1').replace('></i>', `>${gsv(g.c + 1, 'n')}</i>`); } return h;
}
function tapGM(e) {
  const g = S.R.g, r = $('#xqb').getBoundingClientRect(), f = v => Math.max(0, Math.min(GM.W - 1, Math.floor(v * GM.W))), q = f((e.clientY - r.top) / r.height) * GM.W + f((e.clientX - r.left) / r.width), one = gDirect(); if (XF.on) { xfStop(); if (one) return; } if (!myTurn() || g.ph !== 'play') return dotsXQ();
  if (g.b[q]) { S.sel.clear(); Snd.fx('bad'); toast('這裡已經有棋了'); } else if (one || S.sel.has(q)) return void play({ q }); else { S.sel.clear(); S.sel.add(q); Snd.fx('tap'); } dotsXQ(); acts();
}
function aGM(mine, stuck, btn, me1, who) {
  const g = S.R.g, l = g.last, ev = l?.k === 'mv' && mine ? { f: '對方衝四，快擋！', of: '對方活四…', dd: '對方雙四…', ft: '對方四三…', t: '對方活三，小心', tt: '對方雙三，小心' }[l.ev] : '';
  return `<p class="say">${!mine ? who : S.sel.size ? '再點一次，或按「下這裡」' : ev ? '輪到你' : `${me1}，點要下的地方`}${ev && !S.sel.size ? `<small>${ev}</small>` : ''}</p><div class="row">${mine ? (S.sel.size ? btn('gmgo', '下這裡', 'y') : btn('hint', ic('bulb') + '提示')) + (g.h.length > 1 ? btn('xqu', ic('undo') + '悔棋') : '') : stuck}${resBtn()}${btn('xqm', '更多')}</div>`;
}
const GA = { gmgo() { const q = [...S.sel][0]; if (q != null) play({ q }); } };

/* ---- 動畫 ---- */
const GMS = { '': 330, t: 800, f: 860, tt: 1650, ft: 1650, dd: 1650, of: 1650, five: 3300 }, gmMs = g => { const l = g.last; return l.k === 'mv' ? Math.max(GMS[l.ev], l.bk === 2 ? 760 : l.bk ? 520 : 0) + (l.bk === 2 && l.ev && l.ev !== 'five' ? 420 : 0) : l.k === 'undo' ? 860 : l.k === 'res' ? 1500 : 300; };
async function gmPlay(g, H) {
  const { an, wait, later, P, T, spr, under, word, dust, pow, shake, hop, veil, rays, el, u, BW, BH } = H, l = g.last;
  if (l.k === 'undo') {   // 時光倒流：棋子飛回天上
    Snd.xq('back'); veil('rgba(31,80,120,.4)', [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], 820); rays(BW / 2, BH / 2, 820); word('時光倒流！', BW / 2, BH / 2, 2, -5, 820); l.un.forEach(([q, p], i) => { const [x, y] = P(q), e = spr(gsv(p, 'c'), x, y, u); an(e, [T(), T(0, -u * 1.5, 2, 2, 0, -180), { ...T(0, -u * 7, .4, .4, 0, -720), opacity: 0 }], 520, { delay: i * 160, easing: 'ease-in' }); }); return wait(820);
  }
  const m = el(l.q), [x, y] = P(l.q), p = l.p, five = l.ev === 'five', big = ['of', 'dd', 'ft', 'tt'].includes(l.ev), side = x > BW / 2 ? -1 : 1, lines = l.L.map(L => L.map(q => [q, ...P(q)])); m.classList.add('mv');
  const sh = under('', x, y + u * .3, u, 'sdw', u * .6); an(sh, [{ transform: 'scale(3)', opacity: 0 }, { transform: 'scale(1)', opacity: .6 }], five ? 620 : 170);
  if (five) {   // 致勝的一手：全場變暗，慢慢掉下來
    veil(LINE, [{ opacity: 0 }, { opacity: .6, offset: .1 }, { opacity: .6, offset: .9 }, { opacity: 0 }], 2900, 'dk'); m.style.visibility = 'hidden'; const e = spr(gsv(p, 'f'), x, y, u, 'xtop'); Snd.xq('fly'); rays(x, y, 620); await an(e, [T((BW / 2 - x) * .7, (BH / 2 - y) * .7 - u * 2, 7, 7, 0, -30), T((BW / 2 - x) * .35, (BH / 2 - y) * .35 - u * 2, 5, 5, 0, 12), T(0, 0, 1.2, .9)], 640, { easing: 'ease-in' }); e.remove(); m.style.visibility = ''; Snd.xq('boom'); pow(x, y, 6, 'pow', 420); shake(.5, 420); hop(x, y, .8, [m]); dust(x, y, 10, 1.7); await wait(260);
    const L = lines[0]; for (const [i, [, a, b]] of L.entries()) { const s = spr(gsv(p, 'h'), a, b, u, 'xtop'); an(s, [T(0, 0, .6), T(0, -u * .5, 2.1), T(0, 0, 1.45)], 200); if (i < 5) word('一二三四五'[i], a, b - u * 1.5, 1.9, i % 2 ? 9 : -9, 520); Snd.tone(392 * 2 ** (i / 6), 0, .2, 'square', .06); Snd.xq('step'); await wait(150); }
    const [, ax, ay] = L[0], [, bx, by] = L.at(-1), r = Math.atan2(by - ay, bx - ax) * 57.296, c = spr('', (ax + bx) / 2, (ay + by) / 2, BW * 1.7, 'cutl', u * .34); Snd.xq('slash'); an(c, [{ transform: `rotate(${r}deg) scaleX(0)`, opacity: 1 }, { transform: `rotate(${r}deg) scaleX(1)`, opacity: 1, offset: .3 }, { transform: `rotate(${r}deg) scaleX(1) scaleY(3)`, opacity: 1, offset: .5 }, { transform: `rotate(${r}deg) scaleX(1) scaleY(0)`, opacity: 0 }], 460); await wait(160); Snd.xq('boom'); veil('#fffaf0', [{ opacity: .95 }, { opacity: 0 }], 320); shake(.6, 560); hop((ax + bx) / 2, (ay + by) / 2, 1.1); word('五子連線！', BW / 2, (ay + by) / 2 > BH / 2 ? BH * .24 : BH * .76, 2.6, -7, 1200); await wait(520); cutin(S.R.seats[l.s], '五子連線！', 'h'); return wait(560);
  }
  // 從天上砸下來
  const hi = big ? 5 : l.ev || l.bk ? 3.6 : 2.6; Snd.xq(big || l.bk === 2 ? 'wind' : ''); await an(m, [T(side * u * 1.2, -u * hi * 1.1, hi, hi, 0, side * 40), T(0, 0, 1.25, .85)], big ? 230 : 160, { easing: 'cubic-bezier(.5,0,1,.7)' }); Snd.xq(big ? 'thud' : l.bk === 2 ? 'hit' : 'step'); dust(x, y + u * .25, big ? 9 : 4, big ? 1.5 : .8); shake(big ? .3 : l.bk === 2 ? .22 : l.ev ? .12 : .05, big ? 320 : 150); an(m, [T(0, 0, 1.3, .72), T(0, 0, .9, 1.14), T()], 150);
  document.querySelectorAll('#xqp .xz').forEach(e => { if (e === m) return; const [a, b] = P(+e.dataset.q), d = Math.hypot(a - x, b - y) / u, z = big ? 8 : 2.6; if (d < z) an(e.firstElementChild, [{ transform: 'none' }, { transform: `translateY(${-u * (big ? .5 : .28) * (1 - d / z)}px) rotate(${(Math.random() - .5) * 40}deg)` }, { transform: 'none' }], 240, { delay: d * 22, fill: 'none' }); });
  if (l.bk) {   // 擋住了：把對方那排棋彈開
    const b0 = [...g.b]; b0[l.q] = 0; const D = GM.shapes(b0, l.q, 3 - p), d = D.indexOf(Math.max(...D)); pow(x, y, l.bk === 2 ? 3.4 : 2.2, 'hit', 320); word(l.bk === 2 ? '擋住！' : '擋！', x + side * u * 2, y - u * 1.7, l.bk === 2 ? 2.5 : 1.8, side * 8, l.bk === 2 ? 700 : 460); if (l.bk === 2) rays(x, y, 340); GM.stones(b0, l.q, 3 - p, d).forEach(q => { const e = el(q); if (!e || q === l.q) return; const [a, b] = P(q), n = Math.hypot(a - x, b - y) || 1, f = u * (l.bk === 2 ? .42 : .22); an(e, [T(), T((a - x) / n * f, (b - y) / n * f, .92, 1.06, 0, 18), T(-(a - x) / n * f * .3, -(b - y) / n * f * .3), T()], 330); }); await wait(l.bk === 2 ? 480 : l.ev ? 160 : 300);
  }
  if (!l.ev) return wait(l.bk ? 0 : 60); const col = l.ev === 't' ? '#f0b32e' : INK.red;
  const beam = ([, a, b], [, c, d], ms) => { const e = under('', (a + c) / 2, (b + d) / 2, Math.hypot(c - a, d - b) + u * 1.1, 'bem', u * 1.05), r = Math.atan2(d - b, c - a); e.style.background = col; an(e, [{ transform: `rotate(${r}rad) scaleX(0)`, opacity: 1 }, { transform: `rotate(${r}rad) scaleX(1)`, opacity: 1, offset: .3 }, { transform: `rotate(${r}rad) scaleX(1)`, opacity: 1, offset: .8 }, { transform: `rotate(${r}rad) scaleX(1)`, opacity: 0 }], ms); };
  const alarm = () => GM.wins(g.b, p).forEach(q => { const [a, b] = P(q), e = spr('<b class="gm1">!</b>', a, b, u); an(e, [{ transform: 'scale(0)' }, { transform: 'scale(1.7)', offset: .25 }, { transform: 'scale(1.2)', offset: .5 }, { transform: 'scale(1.5)', offset: .75 }, { transform: 'scale(1.2)', opacity: 0 }], 620); });
  if (!big) { for (const L of lines.slice(0, 1)) { beam(L[0], L.at(-1), 620); L.forEach(([q], i) => { const e = el(q); if (e) an(e, [T(), T(0, -u * .45, 1.5), T(0, 0, 1.12, .92), T()], 300, { delay: i * 60 }); later(i * 60, () => Snd.tone(440 * 2 ** (i / 6), 0, .1, 'square', .04)); }); } word(GM.NAME[l.ev], lines[0][0][1] / 2 + lines[0].at(-1)[1] / 2, y > BH / 2 ? y - u * 3 : y + u * 3, l.ev === 'f' ? 2.6 : 2.1, side * -7, 680); if (l.ev === 'f') { Snd.xq('zap'); shake(.14, 200); alarm(); } return wait(l.ev === 'f' ? 540 : 480); }
  // 大招：全場變暗，成形的棋一排一排亮起來
  veil(LINE, [{ opacity: 0 }, { opacity: .74, offset: .14 }, { opacity: .74, offset: .82 }, { opacity: 0 }], 1250, 'dk'); Snd.xq('gong'); for (const L of lines.slice(0, 2)) { const [, ax, ay] = L[0], [, bx, by] = L.at(-1), r = Math.atan2(by - ay, bx - ax), e = spr('', (ax + bx) / 2, (ay + by) / 2, Math.hypot(bx - ax, by - ay) + u * 1.3, 'bem', u * 1.2); e.style.background = col; an(e, [{ transform: `rotate(${r}rad) scaleX(0)`, opacity: 1 }, { transform: `rotate(${r}rad) scaleX(1)`, opacity: 1, offset: .2 }, { transform: `rotate(${r}rad) scaleX(1)`, opacity: 1, offset: .85 }, { transform: `rotate(${r}rad)`, opacity: 0 }], 1050); L.forEach(([, a, b], i) => { const s = spr(gsv(p, 'f'), a, b, u, 'xtop'); an(s, [T(0, 0, .5), T(0, -u * .4, 1.8), T(0, 0, 1.25), { ...T(0, 0, 1), opacity: 1 }], 900, { delay: i * 45 }); }); Snd.xq('zap'); shake(.2, 180); await wait(170); }
  alarm(); word(GM.NAME[l.ev], BW / 2, y > BH / 2 ? BH * .22 : BH * .78, 3.2, -8, 800); await wait(lines.length > 1 ? 330 : 500); cutin(S.R.seats[l.s], GM.NAME[l.ev], 'h'); await wait(420);
}
const gmSay = l => ({ five: ['g5'], of: ['gl'], dd: ['g4'], ft: ['r1', 'r0'], tt: ['g3'], f: ['g4'], t: ['g3'] })[l.ev] || (l.bk === 2 ? ['gk'] : null);
