/* ===== 麻將：牌面、牌桌、操作 ===== */
const MJG = '#386751', MJB = '#407fa3', MJR = '#c33c25';
const MJSPRITE = (() => {
  const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .66}" fill="none" stroke="#fffaf0" stroke-width="${r * .2}"/><circle cx="${x}" cy="${y}" r="${r * .24}" fill="#fffaf0"/>`;
  const bam = (x, y, h, c, rz = 0) => `<g transform="translate(${x} ${y}) rotate(${rz})"><path d="M-4 ${-h / 2 + 2.500}q0-2.500 4-2.500t4 2.500q0 2.500-1.300 3.500V-3q1.800 1 1.800 3t-1.800 3v${h / 2 - 9}q1.300 1 1.300 3.500 0 2.500-4 2.500t-4-2.500q0-2.500 1.300-3.500V3Q-4.500 2-4.500 0t1.800-3v${-(h / 2 - 9)}Q-4 ${-h / 2 + 5}-4 ${-h / 2 + 2.500}Z" fill="${c}"/><path d="M-1 ${-h / 2 + 7}V-5M-1 5V${h / 2 - 7}" stroke="#fffaf0" stroke-width="1.300" stroke-linecap="round" opacity=".75"/></g>`;
  const txt = (t, y, z, c, x = 30) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="900" fill="${c}">${t}</text>`;
  const petal = (n, r, l, w, c, x = 30, y = 26) => range(n).map(i => `<ellipse cx="${x}" cy="${y - r}" rx="${w}" ry="${l}" fill="${c}" transform="rotate(${i * 360 / n} ${x} ${y})"/>`).join('');
  const D = [
    dot(30, 40, 25, MJG) + petal(8, 12, 6, 3.4, '#fffaf0', 30, 40) + `<circle cx="30" cy="40" r="7.500" fill="${MJR}"/>`,
    dot(30, 21, 14, MJG) + dot(30, 59, 14, MJB), dot(14, 16, 10.5, MJB) + dot(30, 40, 10.5, MJR) + dot(46, 64, 10.5, MJG),
    dot(16, 21, 11.5, MJB) + dot(44, 21, 11.5, MJG) + dot(16, 59, 11.5, MJG) + dot(44, 59, 11.5, MJB), dot(14, 17, 10, MJB) + dot(46, 17, 10, MJG) + dot(30, 40, 10, MJR) + dot(14, 63, 10, MJG) + dot(46, 63, 10, MJB),
    [16, 44].map(x => dot(x, 15, 10, MJG) + dot(x, 41, 10, MJR) + dot(x, 65, 10, MJR)).join(''), dot(12, 12, 8.5, MJG) + dot(30, 20, 8.5, MJG) + dot(48, 28, 8.5, MJG) + [17, 43].map(x => dot(x, 47, 9, MJR) + dot(x, 68, 9, MJR)).join(''),
    [17, 43].map(x => [12, 31, 50, 69].map(y => dot(x, y, 8.8, MJB)).join('')).join(''), [12, 30, 48].map(x => dot(x, 14, 8.2, MJG) + dot(x, 40, 8.2, MJR) + dot(x, 66, 8.2, MJB)).join('')];
  const bird = `<path d="M34 50Q52 52 55 74Q40 76 30 62Z" fill="${MJB}"/><path d="M30 52Q42 62 40 77Q27 74 23 60Z" fill="${MJG}"/><path d="M24 54Q28 66 21 76Q12 70 14 56Z" fill="${MJR}"/><path d="M12 36Q12 16 30 16Q47 17 47 34Q47 58 28 58Q12 57 12 36Z" fill="${MJG}"/><path d="M30 34Q46 32 49 46Q38 54 27 47Z" fill="#7db698"/><path d="M27 16Q22 5 30 3Q30 9 34 8Q33 12 36 14Z" fill="${MJR}"/><path d="M13 29 3 33 13 37Z" fill="#e0a01d"/><circle cx="22" cy="28" r="5" fill="#fffaf0"/><circle cx="21" cy="28" r="2.600" fill="#26211f"/>`;
  const S3 = (y, h, c = MJG, m = c) => bam(12, y, h, c) + bam(30, y, h, m) + bam(48, y, h, c);
  const B = [bird, bam(30, 21, 34, MJG) + bam(30, 59, 34, MJB), bam(30, 21, 34, MJB) + bam(16, 59, 34, MJG) + bam(44, 59, 34, MJG), bam(16, 21, 34, MJG) + bam(44, 21, 34, MJB) + bam(16, 59, 34, MJB) + bam(44, 59, 34, MJG), bam(13, 21, 33, MJG) + bam(47, 21, 33, MJB) + bam(30, 40, 33, MJR) + bam(13, 59, 33, MJB) + bam(47, 59, 33, MJG),
    S3(21, 34) + S3(59, 34, MJB), bam(30, 14, 23, MJR) + S3(40, 23) + S3(66, 23), bam(9, 21, 33, MJG) + bam(51, 21, 33, MJG) + bam(22, 23, 31, MJG, 26) + bam(38, 23, 31, MJG, -26) + bam(9, 59, 33, MJB) + bam(51, 59, 33, MJB) + bam(22, 57, 31, MJB, -26) + bam(38, 57, 31, MJB, 26), S3(14, 23, MJG, MJR) + S3(40, 23, MJG, MJR) + S3(66, 23, MJG, MJR)];
  const flower = [petal(5, 9, 9, 7.500, '#e29b8a') + '<circle cx="30" cy="26" r="4" fill="#f0b32e"/>', petal(8, 15, 5, 2.600, '#d2793d') + '<circle cx="30" cy="26" r="9.500" fill="#e0a11d"/>', '<path d="M30 7Q48 14 45 32Q38 42 30 44Q22 42 15 32Q12 14 30 7Z" fill="#d04028"/><path d="M30 14V48M30 26 21 20M30 26 39 20M30 35 22 30M30 35 38 30" stroke="#fffaf0" stroke-width="2" fill="none"/>', range(3).map(i => `<path d="M30 8V44M25 12 30 17 35 12M25 40 30 35 35 40" stroke="#4792b0" stroke-width="3.600" fill="none" stroke-linecap="round" transform="rotate(${i * 60} 30 26)"/>`).join(''),
    petal(5, 9, 8, 7.500, MJR) + '<circle cx="30" cy="26" r="4" fill="#f0b32e"/>', petal(3, 10, 10, 6, '#aa6789') + petal(3, 7, 7, 4, '#d0a8b7', 30, 26).replace(/rotate\(/g, 'rotate(60 30 26) rotate(') + '<circle cx="30" cy="26" r="3.500" fill="#f0b32e"/>', bam(22, 27, 36, MJG) + `<path d="M28 20Q42 8 50 12Q44 24 28 22ZM28 32Q42 26 50 34Q40 42 28 35Z" fill="${MJG}"/>`, petal(12, 11, 7.5, 2.8, '#d3971b') + '<circle cx="30" cy="26" r="5" fill="#bf8918"/>'];
  const face = k => k < 9 ? txt(MJ.tname(k)[0], 36, 34, '#2f5e77') + txt('萬', 73, 35, MJR) : k < 18 ? D[k - 9] : k < 27 ? B[k - 18] : k < 31 ? txt(MJ.WIND[k - 27], 59, 52, '#254a5f') : k === 31 ? txt('中', 59, 52, MJR) : k === 32 ? txt('發', 58, 50, MJG) : k === 33 ? `<rect x="9" y="10" width="42" height="60" rx="5" fill="none" stroke="${MJB}" stroke-width="5"/><rect x="17" y="18" width="26" height="44" rx="2" fill="none" stroke="${MJB}" stroke-width="2"/>` : flower[k - 34] + txt(MJ.tname(k), 74, 26, k < 38 ? MJR : MJB) + txt((k - 34) % 4 + 1, 15, 16, k < 38 ? MJR : MJB, 8);
  return range(42).map(k => `<symbol id="mj${k}" viewBox="0 0 60 80">${face(k)}</symbol>`).join('');
})();
const mjArt = (x, y, w, k, rz = 0) => `<g transform="translate(${x} ${y}) rotate(${rz})"><rect x="${-w / 2}" y="${-w * .67 + w * .12}" width="${w}" height="${w * 1.34}" rx="${w * .15}" fill="#42785f" stroke="${LINE}" stroke-width="${w * .06}"/><rect x="${-w / 2}" y="${-w * .67}" width="${w}" height="${w * 1.34}" rx="${w * .15}" fill="#faf6ec" stroke="${LINE}" stroke-width="${w * .06}"/><use href="#mj${k}" x="${-w * .4}" y="${-w * .535}" width="${w * .8}" height="${w * 1.07}"/></g>`;
POSTER.mj = () => `<svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice"><circle cx="60" cy="54" r="58" fill="#58a17f"/>${mjArt(29, 58, 36, 18, -13)}${mjArt(91, 58, 36, 32, 13)}${mjArt(60, 50, 42, 31, 0)}</svg>`;

/* ---- 牌 ---- */
const mjt = (id, cls = '', tag = 'span', more = '') => { const k = MJ.kd(id); return `<${tag} class="mjt ${cls}" data-id="${id}" ${tag === 'button' ? `aria-label="${MJ.tname(k)}"` : `role="img" aria-label="${MJ.tname(k)}"`}><svg viewBox="0 0 60 80"><use href="#mj${k}"/></svg>${more}</${tag}>`; };
const mjk = (k, cls = '') => mjt(k < 34 ? k * 4 : k + 102, cls), mjName = s => { const x = S.R.seats[s]; return x.id === me().id && !(S.net.local && humans() > 1) ? '你' : esc(x.name); };
const meld = (m, bk = '') => `<span class="mld">${m.k === 'an' ? m.t.map((i, n) => n === 1 || n === 2 ? mjt(i) : `<span class="mjt bk ${bk}"></span>`).join('') : m.t.map(i => mjt(i)).join('')}</span>`;
const mjLeft = (g, s, ks) => { const c = MJ.seen(g, s); return ks.map(k => `${mjk(k, 'mi')}<small>剩 ${4 - c[k]}</small>`).join(''); };

/* ---- 牌桌 ---- */
function bMJ() {
  const g = S.R.g, el = $('#board'), m = Math.max(0, mySeat()); el.classList.toggle('fin', g.ph === 'sum'); if (g.ph === 'sum') { if (S.mjS !== g.no + '/' + S.R.round) el.scrollTop = 0; S.mjS = g.no + '/' + S.R.round; el.innerHTML = mjResult(g); return; }
  const l = g.last, lastId = l && l.k !== 'next' && l.id != null ? l.id : null, fl = s => g.fl[s].length ? `<i class="fw">${g.fl[s].map(i => `<u class="${i < 140 ? 'r' : 'b'}">${MJ.tname(MJ.kd(i))}</u>`).join('')}</i>` : '';
  const zone = (s, c) => { const x = S.R.seats[s], P = S.P[x.id]; return `<section class="mz ${c}"><div class="mh ${g.ph === 'play' && g.turn === s ? 'on' : ''} ${P?.off ? 'off' : ''}" data-s="${s}">${pav(x)}${ktTag(x)}<b class="${s === g.dealer ? 'dl' : ''}">${MJ.WIND[MJ.windOf(g, s)]}</b><span class="mn2"><span class="nm">${mjName(s)}</span><small>${away(x.id) ? '電腦代打' : P?.off ? '離線' : g.pts[s] + ' 分'}</small></span></div>${fl(s)}${g.mel[s].length ? `<div class="mls">${g.mel[s].map(q => meld(q, eqOf(x).b)).join('')}</div>` : ''}<div class="rv">${g.riv[s].map(i => mjt(i, i === lastId ? 'lt' : '')).join('')}</div></section>`; };
  const who = l && lastId != null ? ({ d: '打出', chi: '吃', pon: '碰', kong: '槓', an: '暗槓', add: '加槓', pass: '打出' })[l.k] : '', show = g.dis?.id ?? lastId, by = g.dis?.s ?? l?.s;
  el.innerHTML = zone((m + 2) % 4, 'zt') + zone((m + 3) % 4, 'zl') + `<div class="zc"><small>東風圈${g.lian ? '・連 ' + g.lian : ''}</small>${show != null && l.k !== 'pass' || g.dis ? `${mjt(show, 'bg')}<b>${mjName(by)} ${g.dis && !g.add ? '打出' : who}</b>` : `<b class="go">第 ${g.no} 局</b>`}<small>還有 <em>${Math.max(0, g.wall.length - MJ.KEEP)}</em> 張</small></div>` + zone((m + 1) % 4, 'zr') + zone(m, 'zb');
}
function mjResult(g) {
  const { hu, d } = g.res, R = S.R, nx = g.next, tiles = h => { const hand = [...g.hands[h.s]]; if (h.self && h.id != null) hand.splice(hand.indexOf(h.id), 1); return `<div class="wt">${g.mel[h.s].map(meld).join('')}<span class="mld">${hand.sort((a, b) => a - b).map(i => mjt(i)).join('')}</span>${h.id != null ? mjt(h.id, 'lt') : ''}${g.fl[h.s].map(i => mjt(i, 'f')).join('')}</div>`; };
  return `<div class="mrs">${hu.length ? hu.map(h => `<section class="hu"><div class="row">${pav(R.seats[h.s], 'h')}<div class="grow"><h3>${mjName(h.s)}${h.self ? ' 自摸' : ' 胡了'}</h3><p class="mut">${h.self ? '三家都要付' : mjName(h.from) + ' 放槍'}${h.more ? `，莊家多付 ${h.more} 台` : ''}</p></div><div class="tt"><b>${h.tai}</b> 台</div></div>${tiles(h)}<div class="ti">${h.items.map(i => `<span>${esc(i[0])}<b>${+i[1]}</b></span>`).join('') || '<span>屁胡，只算底</span>'}</div></section>`).join('') : `<section class="hu dead"><h3>流局</h3><p class="mut">牌摸完了，沒有人胡，莊家連莊</p></section>`}
  <div class="sc4">${range(4).map(i => (g.dealer + i) % 4).map(s => `<div data-s="${s}">${pav(R.seats[s], d[s] > 0 ? 'h' : d[s] < 0 ? 's' : '')}<span class="nm">${mjName(s)}</span><em class="${d[s] > 0 ? 'up' : d[s] < 0 ? 'dn' : ''}">${d[s] > 0 ? '+' : ''}${d[s]}</em><small>共 ${g.pts[s]}</small></div>`).join('')}</div>${g.over ? '' : `<p class="mut">下一局 ${mjName(nx.dealer)} 當莊${nx.lian ? `（連 ${nx.lian}）` : ''}${nx.past > 0 ? `，這圈還剩 ${4 - nx.past} 個莊` : ''}</p>`}</div>`;
}
function aMJ(mine, who, stuck) {
  const g = S.R.g, s = mySeat(), hide = s < 0 || curtain(); if (hide) mine = false; const btn = (a, t, c = '', v = '') => `<button class="btn s ${c}" data-a="${a}" data-v="${v}">${t}</button>`;
  if (g.ph === 'sum') return `<div class="row">${drBoss() ? '<button class="btn p" data-a="mjn">下一局</button>' : '<p class="say">等房主開下一局…</p>'}</div>`;
  const hand = hide ? [] : [...g.hands[s]], N = 5 - (hide ? 0 : g.mel[s].length), full = hand.length % 3 === 2, drew = mine && g.ph === 'play' && hand.includes(g.drew) ? g.drew : null, sel = [...S.sel][0];
  if (S.mjC?.R !== S.R || S.mjC.s !== s) S.mjC = { R: S.R, s, ting: !hide && mine && full ? MJ.ting(g, s) : {}, wait: !hide && !full && hand.length ? MJ.waits(g, s) : [], tip: S.big && mine && !hide ? MJ.ai(g, s, 1) : null };
  const { wait, tip } = S.mjC, ting = drew != null && MJ.canHu(g, s) && sel == null ? {} : S.mjC.ting; let msg = g.ph === 'claim' && !mine ? '看看有沒有人要…' : who, b = '', use = [];
  if (mine && g.ph === 'claim') {
    const o = g.q[0].o, id = g.dis.id, mini = c => `<i class="mn">${[...c, id].sort((x, y) => x - y).map(i => mjt(i, i === id ? 'mi lt' : 'mi')).join('')}</i>`; use = o.chi && !o.pon ? o.chi.flat() : hand.filter(i => MJ.kd(i) === MJ.kd(id));
    msg = `${mjName(g.dis.s)} ${g.add ? '加槓' : '打'} ${MJ.tname(MJ.kd(id))}，${o.hu ? '可以胡了！' : '要不要？'}`;
    b = (o.hu ? btn('mjh', '胡！', 'p') : '') + (o.kong ? btn('mjg', '槓', 'y') : '') + (o.pon ? btn('mjp', '碰', 'y') : '') + (o.chi || []).map(c => btn('mjc', '吃' + mini(c), 'y', c.join())).join('') + btn('mjx', '過<span id="mjcd"></span>');
  } else if (mine) {
    const hu = drew != null && MJ.canHu(g, s), ks = MJ.kongs(g, s), t = sel != null && ting[MJ.kd(sel)], any = Object.keys(ting).length;
    msg = hu && sel == null ? '自摸了！按「自摸」' : t ? `<span class="tg2">打這張就聽 ${mjLeft(g, s, t)}</span>` : sel != null ? `打 ${MJ.tname(MJ.kd(sel))}？再點一下就打出去` : any ? '可以聽牌了！打有「聽」字的牌' : tip?.d != null ? '輪到你，發亮的是建議打的牌' : '輪到你，選一張打出去';
    b = (hu ? btn('mjh', '自摸！', 'p') : '') + ks.map(k => btn('mjk', '槓 ' + MJ.tname(k), 'y', k)).join('') + btn('hint', ic('bulb') + '提示') + `<button class="btn s ${hu ? '' : 'p'}" data-a="mjd" ${sel == null ? 'disabled' : ''}>打出</button>`;
  } else { b = stuck; if (wait.length) msg = `<span class="tg2">聽牌中 ${mjLeft(g, s, wait)}</span>`; }
  const list = hand.filter(i => i !== drew).sort((x, y) => x - y), per = innerWidth >= 700 ? 17 : S.big && innerHeight >= 740 ? 7 : 9, all = drew != null ? [...list, drew] : list, rows = range(Math.ceil(all.length / per)).map(i => all.slice(i * per, i * per + per));
  const one = i => mjt(i, [sel === i ? 'sel' : '', i === drew ? 'dw' : '', use.includes(i) ? 'us' : '', tip?.d === i ? 'tip' : ''].join(' '), 'button', (MJ.kd(i) < 27 ? `<i class="dg">${MJ.kd(i) % 9 + 1}</i>` : '') + (ting[MJ.kd(i)] && mine ? '<i class="tn">聽</i>' : ''));
  return `<p class="say">${msg}</p>${all.length ? `<div class="mjh" style="--n:${per}">${rows.map(r => `<div>${r.map(one).join('')}</div>`).join('')}</div>` : ''}${b ? `<div class="row wr">${b}</div>` : ''}`;
}
function tapMJ(id) {
  const g = S.R.g; if (!myTurn() || g.ph !== 'play') return; if (S.sel.has(id)) { if (play({ d: id })) Snd.fx('place'); return; } S.sel.clear(); S.sel.add(id); Snd.fx('tap'); acts();
}

/* ---- 演出 ---- */
const mjSay = k => k < 27 ? [k % 9 < 2 ? 'm' + (k % 9 + 1) : 'r' + (k % 9 - 2), 'm' + 'wts'[k / 9 | 0]] : ['z' + (k - 27)];
function fxMJ(g) {
  const l = g.last, seat = S.R.seats[l.s], say = (s, k) => Snd.say(S.R.seats[s], k), W = { chi: ['吃！', 'mc'], pon: ['碰！', 'mp'], kong: ['', 'mk'], an: ['', 'mk'], add: ['', 'mk'], hu: ['', 'mh'], zimo: ['', 'mz'] }[l.k];
  if (l.k === 'd') { Snd.fx('place'); say(l.s, mjSay(MJ.kd(l.id))); } else if (l.k === 'next') Snd.fx('draw'); else if (l.k === 'dead') { toast('流局，莊家連莊', 3000); Snd.fx('draw'); }
  if (W) { Snd.fx('place'); if (W[0]) bubble(l.s, W[0]); say(l.s, [W[1]]); }
  if (g.fx) { cutin(S.R.seats[g.fx.s], g.fx.text, g.fx.big ? 'h' : ''); if (g.fx.big) { const c = quip(seat.id, 'cw') ? 'cw' : ''; if (c) { say(l.s, [c]); setTimeout(() => bubble(l.s, quip(seat.id, c)), 500); } Snd.fx('win'); } }
  if (g.fs) { const { s, t } = g.fs; setTimeout(() => bubble(s, '補花 ' + t.map(i => MJ.tname(MJ.kd(i))).join('')), 350); if (Snd.waiting < 2) say(s, ['mf']); }
  if (g.over) { const z = g.rank.at(-1), t = quip(S.R.seats[z]?.id, 'cl'); if (t && z !== l.s) { say(z, ['cl']); setTimeout(() => bubble(z, t), 1200); } }
  if (myTurn() && !S.net.local) { if (!S.big) setTimeout(() => Snd.fx('turn'), 400); try { navigator.vibrate?.(60); } catch { } }
}
const MA = {
  mjd: () => { const id = [...S.sel][0]; if (id != null) play({ d: id }); }, mjh: () => play({ hu: 1 }), mjk: v => play({ k: +v }), mjg: () => play({ kong: 1 }), mjp: () => play({ pon: 1 }), mjc: v => play({ chi: v.split(',').map(Number) }), mjx: () => play({ pass: 1 }), mjn: () => play({ next: 1 }), len: () => lob(R => R.opt.len = R.opt.len === false),
};
function mjHint(a) {
  if (a.d != null) { S.sel.clear(); S.sel.add(a.d); acts(); } else toast(a.hu ? '可以胡了，恭喜！' : a.k != null || a.kong ? '建議槓' : a.pon ? '建議碰' : a.chi ? `建議用 ${a.chi.map(i => MJ.tname(MJ.kd(i))).join('、')} 去吃` : '這張不用拿，按「過」');
}
