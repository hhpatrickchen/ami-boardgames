/* ===== 畫面 ===== */
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const BRUSHED = new Set(/*BRUSHTXT*/''), brush = t => [...String(t).replace(/\s/g, '')].every(c => BRUSHED.has(c)) ? 'br' : '';   // 標題字型只收了會用到的字，有缺字就整句用一般字
const SUIT = ['M12 3a4.6 4.600 0 0 0-3.900 7A4.700 4.700 0 1 0 11 17.500L10 21.500h4l-1-4A4.700 4.700 0 1 0 15.900 10 4.600 4.600 0 0 0 12 3Z', 'M12 2 20 12 12 22 4 12Z', 'M12 21C4 15 2 11.500 2 8a5 5 0 0 1 10-1.800A5 5 0 0 1 22 8c0 3.500-2 7-10 13Z', 'M12 2C5 8 2.500 11 2.500 14.200A4.300 4.300 0 0 0 10.900 17L10 21.500h4L13.100 17a4.300 4.300 0 0 0 8.400-2.800C21.500 11 19 8 12 2Z'];
$('#defs').innerHTML = SPRITE + NSPRITE + MJSPRITE + XQSPRITE + $defs.map(f => f()).join('') + SUIT.map((d, i) => `<symbol id="su${i}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('')
  + ['<circle cx="6" cy="6" r="5"/>', '<path d="M6 1 11.500 11H.5Z"/>', '<rect x="1.500" y="1.500" width="9" height="9"/>', '<path d="m6 .5 1.700 3.600 3.900.5-2.900 2.700.8 3.900L6 9.300l-3.500 1.900.8-3.900L.4 4.600l3.900-.5Z"/>'].map((d, i) => `<symbol id="mk${i}" viewBox="0 0 12 12">${d}</symbol>`).join('');
const ICON = { back: 'M15 5l-7 7 7 7', on: 'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', off: 'M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5', help: 'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 18v.1', chat: 'M4 5h16v11h-9l-5 4v-4H4z', x: 'M5 5l14 14M19 5L5 19', plus: 'M12 5v14M5 12h14', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3M6 11a6 6 0 0 0 12 0M12 17v4', send: 'M4 12l16-7-6 16-3-7z', bulb: 'M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-.8.8-1 1.500-1 2H9c0-.5-.2-1.200-1-2', undo: 'M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10H9', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M9 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', phone: 'M7 3h10v18H7zM11 18h2', cam: 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7', flag: 'M6 21V4M6 5c4-3 7 2 12 0v9c-5 2-8-3-12 0', cup: 'M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 1.500 5 4 5M16 6h4c0 3-1.500 5-4 5M12 14v4M8 20h8' };
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const scRank = i => (SCRIPTS[i].mon === new Date().getMonth() ? 2 : 0) + (SCRIPTS[i].nw || 0);   // 當季的排最前面，再來是新的
const GINFO = { cc: { c: 'var(--yel)', t: 'var(--ink)', sub: '2～6 人' }, rk: { c: 'var(--red)', t: '#fffaf0', sub: '2～4 人' }, b2: { c: 'var(--blu)', t: '#fffaf0', sub: '4 人' }, mj: { c: '#386751', t: '#fffaf0', sub: '4 人，台灣 16 張' }, xq: { c: '#d9772f', t: '#fffaf0', sub: '全盤和半盤（暗棋），2～4 人' }, gm: { c: '#7a4560', t: '#fffaf0', sub: '2 人對下，3～4 人分兩隊' }, du: { c: '#c2553f', t: '#fffaf0', sub: '9 種小對決，2～6 人輪流單挑' }, dr: { c: '#b52f24', t: '#fffaf0', sub: '3～6 人，全家一起演短劇' }, ai: { c: '#31627d', t: '#fffaf0', sub: '3～6 人，幫顧景琛寫劇本' } };
const PC = ['#d6402b', '#1f5a8c', '#f0b32e', '#3f7a63', '#7a4560', '#9cc9d2'];

/* ---- 存檔 ---- */
const mem = {}, disk = { get(k, d) { try { return JSON.parse(localStorage.getItem('wkg.' + k)) ?? mem[k] ?? d; } catch { return mem[k] ?? d; } }, set(k, v) { mem[k] = v; try { v == null ? localStorage.removeItem('wkg.' + k) : localStorage.setItem('wkg.' + k, JSON.stringify(v)); return true; } catch { return false; } } };
const rid = () => Math.random().toString(36).slice(2, 10);
const S = { view: 'home', game: disk.get('game', 'cc'), seen: {}, beat: {}, offAt: {}, awayK: '', profs: disk.get('profs', []), R: null, net: null, code: null, P: {}, vs: -1, sel: new Set(), sort: 'n', d: null, aiT: 0, link: true };
if (!S.profs.length) S.profs = [{ id: rid(), name: '', av: Math.random() * 8 | 0 }];
const me = () => S.profs[0], saveProfs = () => disk.set('profs', S.profs);
S.profs.forEach(p => { const v = disk.get('v.' + p.id); if (v) Snd.packs[p.id] = v; });
Snd.sfxOn = disk.get('sfx', true); Snd.voxOn = disk.get('vox', true); S.big = disk.get('big', false); S.xqf = disk.get('xqf', 1); document.body.classList.toggle('big', S.big);
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; let askInstall = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); askInstall = e; });

/* ---- 小工具 ---- */
let toastT; const toast = (m, ms = 2600) => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); };
let onClose = null; const dlg = (html, bye) => { closeDlg(); $('#dlg').innerHTML = `<div class="panel">${html}</div>`; $('#dlg').hidden = false; onClose = bye; };
const closeDlg = () => { const f = onClose; onClose = null; $('#dlg').onclick = $('#dlg').onkeydown = null; $('#dlg').hidden = true; $('#dlg').innerHTML = ''; f?.(); };
// 按 Enter 送出。一定要用大括號，不能回傳 false，不然其他按鍵會全部被擋掉、打不了字
const onEnter = (el, f) => { el.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) f(e); }; };
const head = t => `<div class="row"><h2 class="grow">${t}</h2><button class="ib" data-a="close" aria-label="關閉">${ic('x')}</button></div>`;
// 外來資料先洗過：字串去掉標記符號並限長
const clean = (o, d = 0) => typeof o === 'string' ? o.replace(/[<>&"'`]/g, '').slice(0, 40) : typeof o === 'number' || typeof o === 'boolean' || o == null ? o : d > 8 ? null : Array.isArray(o) ? o.slice(0, 200).map(x => clean(x, d + 1)) : Object.fromEntries(Object.entries(o).slice(0, 60).map(([k, v]) => [k.replace(/[^\w-]/g, ''), clean(v, d + 1)]));
const okSeat = s => ({ ...s, av: Math.abs(s.av | 0) % 8, name: String(s.name || '家人').slice(0, 10) });

/* ---- 首頁 ---- */
const cloud = (x, y, s, o = 1) => { const c = [[0, 0, 60], [58, -34, 74], [138, -8, 60], [196, 18, 42], [-54, 22, 40], [90, 20, 60]], f = (dx, dy, r, col) => c.map(a => `<circle cx="${a[0] + dx}" cy="${a[1] + dy}" r="${a[2] + r}" fill="${col}"/>`).join(''); return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}">${f(8, 14, 0, '#bbcdcd')}${f(0, 0, -3, '#ebeee6')}${f(-9, -14, -13, '#fffaf0')}</g>`; };
const marble = (x, y, r, c) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c}" stroke="${LINE}" stroke-width="${r * .16}"/><path d="M${-r * .72} ${r * .3}A${r * .8} ${r * .8} 0 0 0 ${r * .74} ${r * .2}A${r * .9} ${r * .9} 0 0 1 ${-r * .72} ${r * .3}" fill="${LINE}" opacity=".28"/><ellipse cx="${-r * .3}" cy="${-r * .38}" rx="${r * .32}" ry="${r * .2}" fill="#fffaf0" transform="rotate(-28 ${-r * .3} ${-r * .38})"/></g>`;
const tileArt = (x, y, w, n, col, rz = 0) => `<g transform="translate(${x} ${y}) rotate(${rz})"><rect x="${-w / 2}" y="${-w * .67 + w * .1}" width="${w}" height="${w * 1.34}" rx="${w * .16}" fill="${LINE}"/><rect x="${-w / 2}" y="${-w * .67}" width="${w}" height="${w * 1.34}" rx="${w * .16}" fill="#f8f4ea" stroke="${LINE}" stroke-width="${w * .07}"/><text y="${w * .2}" text-anchor="middle" font-size="${w * .66}" font-weight="900" fill="${col}">${n}</text></g>`;
const cardArt = (x, y, w, t, su, rz) => `<g transform="translate(${x} ${y}) rotate(${rz})"><rect x="${-w / 2}" y="${-w * .7}" width="${w}" height="${w * 1.4}" rx="${w * .13}" fill="#fffaf0" stroke="${LINE}" stroke-width="${w * .06}"/><text x="${-w * .28}" y="${-w * .3}" text-anchor="middle" font-size="${w * .38}" font-weight="900" fill="${su % 3 ? '#cf3421' : '#26211f'}">${t}</text><use href="#su${su}" x="${-w * .3}" y="${-w * .22}" width="${w * .68}" height="${w * .68}" fill="${su % 3 ? '#cf3421' : '#26211f'}"/></g>`;
Object.assign(POSTER, {
  cc: () => `<svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice"><path d="M-20 100L60 -10L140 100Z" fill="#ecc36d"/>${[[60, 20, 0], [48, 39, 1], [72, 39, 0], [36, 58, 3], [60, 58, 0], [84, 58, 1], [24, 77, 1], [48, 77, 3], [72, 77, 4], [96, 77, 0]].map(([x, y, c]) => marble(x, y, 10.5, PC[c])).join('')}</svg>`,
  rk: () => `<svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice"><circle cx="60" cy="52" r="62" fill="#e38470"/>${tileArt(30, 57, 34, 7, '#cf3421', -14)}${tileArt(90, 57, 34, 9, '#26211f', 14)}${tileArt(60, 50, 38, 8, '#1b5c92', 0)}</svg>`,
  b2: () => `<svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice"><path d="M0 100L30 0H56L40 100ZM70 100L82 0H108L120 100Z" fill="#739ca9"/>${cardArt(34, 58, 38, 'A', 2, -17)}${cardArt(86, 58, 38, 'K', 1, 17)}${cardArt(60, 50, 42, '2', 3, 0)}</svg>`,
});
function heroSVG() {
  const back = [[4, -212, '', 150], [3, -74, 'h', 146], [6, 70, '', 148], [7, 212, 'h', 150]], front = [[5, -276, 'h', 262], [1, -146, 'h', 254], [0, -2, '', 246], [2, 142, 'h', 254]];
  const who = (L, z) => L.map(([i, x, m, y]) => `<use href="#av${i}${m}" x="${600 + x - z / 2}" y="${y}" width="${z}" height="${z}"/>`).join('');
  return `<svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="1200" height="520" fill="${INK.must}"/>${inkRays('#f4cb63', 34, 600, 330, 150, 900, .05)}
  <path d="M0 236Q300 190 600 236T1200 230V520H0Z" fill="${INK.blue}"/>${tone('M0 236Q300 190 600 236T1200 230V520H0Z', 'dW', .22)}${ink('M-10 236Q300 190 600 236T1210 230', 5, .7, .7, .5, LINE, 9)}
  <use href="#np3" x="64" y="250" width="196" height="196"/><use href="#np0" x="190" y="262" width="190" height="190"/><use href="#np2" x="826" y="258" width="190" height="190"/><use href="#np10" x="976" y="262" width="180" height="180"/>
  ${who(back, 178)}${who(front, 206)}
  <path d="M-20 440Q600 416 1220 440V540H-20Z" fill="${INK.red}"/>${tone('M-20 474Q600 450 1220 474V540H-20Z', 'dK', .5)}${ink('M-20 440Q600 416 1220 440', 7, .8, .8, .5, LINE, 9)}
  ${inkify(`${marble(404, 470, 16, PC[0])}${marble(442, 482, 16, PC[1])}${marble(368, 486, 16, PC[2])}<g transform="translate(562 470) scale(1 .8)">${tileArt(-30, 0, 42, 11, '#cf3421', -8)}${tileArt(16, 0, 42, 12, '#cf3421', 2)}${tileArt(62, 2, 42, 13, '#cf3421', 9)}</g><g transform="translate(778 472) scale(1 .76)">${cardArt(-32, 0, 52, 'Q', 2, -16)}${cardArt(4, -2, 52, 'K', 3, 0)}${cardArt(40, 0, 52, 'A', 1, 16)}</g>`, 5, 5)}</svg>`;
}
function voiceCount(id) { return Object.keys(Snd.packs[id] || {}).filter(k => WTXT[k]).length; }
const hasPack = id => Object.entries(Snd.packs[id] || {}).some(([k, v]) => k[0] !== '_' || Object.values(v || {}).some(Boolean));
const photo = (p, k = 'f') => { const own = Snd.packs[p?.id]?._p, q = own?.f || own?.x ? own : Snd.packs[S.profs.find(x => x.name && x.name === p?.name)?.id]?._p; return q?.[k] || (k === 'x' ? q?.f : '') || ''; };
const pav = (p, m = '', cls = '') => { cls = [cls, p.fr ?? eqOf(p).f].filter(Boolean).join(' '); const f = p.ai ? '' : photo(p); return f ? `<img class="av ${cls}" alt="" src="data:image/jpeg;base64,${f}">` : av(p.av, m, cls); };
function vHome() {
  fogPay();
  const last = disk.get('last'), p = me(), n = voiceCount(p.id), can = last && Date.now() - last.t < 432e5;
  app.innerHTML = `<header class="hero">${heroSVG()}<div class="top">${inClaude ? '<claude-people></claude-people><claude-share></claude-share>' : ''}<button class="ib" data-a="sound" aria-label="設定">${ic('set')}</button></div><h1 class="logo">阿米桌遊社</h1></header>
  <main class="home"><div class="games">${Object.keys(GAMES).map(g => `<button class="game g-${g}" style="--c:${GINFO[g].c}" data-a="pick" data-v="${g}" aria-pressed="${S.game === g}">${inkify(POSTER[g](), 5, 5)}<span class="br">${GAMES[g].name}<small>${GINFO[g].sub}</small></span></button>`).join('')}${fogCard()}</div>
  <div class="modes">${can ? `<button class="btn y wide" data-a="resume">回到剛剛的${GAMES[last.game]?.name || '牌局'}${last.code ? '（房號 ' + esc(last.code) + '）' : ''}</button>` : ''}
  <button class="btn p wide" data-a="host">開房，跟家人連線玩</button><button class="btn wide" data-a="join">輸入房號加入</button><button class="btn" data-a="hot">同一台輪流玩</button><button class="btn" data-a="solo">跟電腦練習</button></div>
  <button class="panel lad" data-a="rank" data-v="all"><span class="pic">${ic('cup')}</span><span class="grow"><b>天梯排行</b><span class="mut">${(r => r ? `你目前第 ${r.no} 名・${Lad.TIER[Lad.tier(r.pt)][0]} ${r.pt} 分` : S.rec.length ? `${Lad.sName(Lad.season(Date.now()))}季進行中` : '跟家人打一局就會上榜')(rankOf(p))}</span></span><span class="fc">${Lad.board(S.rec, 'all', Lad.season(Date.now())).slice(0, 3).map(e => pav(e)).join('')}</span></button>
  <button class="panel lad" data-a="shop"><span class="pic">${coin}</span><span class="grow"><b>商店</b><span class="mut">${p.name && Shop.own(p).length ? `你有 ${Shop.coins(p)} 金幣，可以換道具、貓咪和頭像框` : '第一次來送 100 金幣'}</span></span>${kitty('cat1')}${kitty('cat2')}</button>
  <div class="duo"><section class="panel me">${pav(p)}<div class="grow"><h3 class="nm">${esc(p.name) || '還沒取名字'}</h3><p class="mut">朋友和家人會看到這個名字</p></div><button class="btn s" data-a="prof">更換</button></section>
  <section class="panel" style="display:grid;gap:10px"><div class="row"><div class="grow"><h3>家人語音和照片</h3><p class="mut">用本人的聲音報牌，出絕招時真人登場</p></div><button class="btn s y" data-a="voices">${ic('mic')}${hasPack(p.id) ? '管理' : '開始'}</button></div><div class="vbar"><i style="width:${n / WORDS.length * 100}%"></i></div></section></div>
  ${inClaude || installed ? '' : `<section class="panel me"><span class="pic">${ic('phone')}</span><div class="grow"><h3>加到主畫面</h3><p class="mut">像 App 一樣打開，錄音也比較不會被手機清掉</p></div><button class="btn s" data-a="install">怎麼加</button></section>`}
  <div class="row" style="justify-content:center"><button class="btn s" data-a="rules">${GAMES[S.game].name}怎麼玩？</button>${inClaude ? '' : '<button class="btn s" data-a="fam">家庭密碼</button>'}</div></main>`;
}

/* ---- 角色、加入、說明、聲音設定 ---- */
function profDlg(p, title, done) {
  let a = p.av; const draw = () => $('#dlg .avs').innerHTML = CAST.map((c, i) => `<button data-i="${i}" aria-pressed="${i === a}" aria-label="${c.name}">${av(i)}</button>`).join('');
  dlg(`${head(title)}<input class="field" id="pname" maxlength="10" placeholder="你的名字" value="${esc(p.name)}" autocomplete="off"><div class="avs"></div>${S.profs.includes(p) ? `<button class="btn s y" id="pph">${ic('cam')}${photo(p) ? '換真人照片' : '改用真人照片'}</button>` : ''}<button class="btn p" id="pok">好了</button>`); draw();
  $('#dlg .avs').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { a = +b.dataset.i; draw(); Snd.fx('tap'); } };
  const ok = () => { p.av = a; p.name = clean($('#pname').value.trim()).slice(0, 10) || CAST[a].name; saveProfs(); closeDlg(); done?.(); };
  if ($('#pph')) $('#pph').onclick = () => { p.av = a; p.name = clean($('#pname').value.trim()).slice(0, 10) || p.name; saveProfs(); photoDlg(p, () => profDlg(p, title, done)); };
  $('#pok').onclick = ok; onEnter($('#pname'), ok);
}
const named = f => me().name ? f() : profDlg(me(), '先選個角色', () => { if (S.view === 'home') vHome(); f(); });
const hasFam = () => famNorm(disk.get('fam', '')).length >= 8;
function famDlg(done) {
  const old = disk.get('fam', '');
  dlg(`${head('家庭密碼')}<p class="mut">家人的手機要用同一組密碼，才能進到你們的房間。每台手機只要設定一次；點你傳的邀請連結進來，就不用輸入。</p><input class="field" id="fkey" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="家庭密碼" value="${esc(old || famNew())}"><button class="btn s" id="fnew">換一組新的</button><p class="mut">可以自己改，至少 8 個字，越難猜越好。大小寫和「-」不影響。</p><button class="btn p" id="fok">${done ? '好，開房' : '存起來'}</button>`);
  $('#fnew').onclick = () => $('#fkey').value = famNew();
  $('#fok').onclick = () => { const v = $('#fkey').value.trim(); if (famNorm(v).length < 8) return toast('家庭密碼至少要 8 個字'); disk.set('fam', v); closeDlg(); done ? done() : toast('家庭密碼存好了'); };
}
const famReady = f => inClaude || hasFam() ? f() : famDlg(f);
function joinDlg(code = '') {
  const ask = !inClaude && !hasFam(), box = '<input class="field" id="jfam" maxlength="40" placeholder="家庭密碼" aria-label="家庭密碼" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="mut">房主的畫面上有寫。這台手機輸入一次就會記住。</p>';
  dlg(`${head('輸入房號')}<input class="field num" id="jcode" inputmode="numeric" maxlength="6" placeholder="000000" aria-label="房號" value="${esc(code)}" autocomplete="off"><p class="mut">房號在房主的畫面上，共 6 個數字。</p><div id="jbox" style="display:grid;gap:8px">${inClaude ? '' : ask ? box : '<button class="btn s" id="jchg" style="justify-self:start">換一組家庭密碼</button>'}</div><button class="btn p" id="jok">加入</button>`);
  if ($('#jchg')) $('#jchg').onclick = () => { $('#jbox').innerHTML = box; $('#jfam').value = disk.get('fam', ''); };
  const go = async () => {
    const c = $('#jcode').value.replace(/\D/g, ''), f = $('#jfam'); if (c.length !== 6) return toast('房號是 6 個數字');
    if (f) { if (famNorm(f.value).length < 8) return toast('請輸入家庭密碼，至少 8 個字'); disk.set('fam', f.value.trim()); }
    $('#jok').disabled = true; $('#jok').textContent = '連線中…';
    try { await enter(c); closeDlg(); } catch (e) { toast(e instanceof Oops ? e.message : '連線失敗，請再試一次', 4000); if ($('#jok')) { $('#jok').disabled = false; $('#jok').textContent = '加入'; if (!inClaude && !$('#jfam')) $('#jchg')?.click(); } }
  };
  $('#jok').onclick = go; onEnter($('#dlg'), e => { if (e.target.matches('.field') && !$('#jok').disabled) go(); }); if (!code) $('#jcode').focus(); else $('#jfam')?.focus();
}
const RULES = {
  ai: ['你們是編劇，主角是 AI 短劇的霸道總裁顧景琛。一共六集。', '每一集大家投票，決定他要說什麼、做什麼。平手時，由這一集的導演決定。', '每個人有一次「我說了算」，那一票算三票。', '選好以後一起玩小關卡。平均過標準就算圖成功；沒過，AI 就會出包，劇情會變得怪怪的。', '每個選擇都會改變財力、人緣、覺醒三個數值，決定最後的結局。一共有六種結局。', '每個人都有一個秘密目標，互相可能打架。達成就加很多分。', '劇情是事先寫好的分支，不是真的 AI 即時生成。'],
  dr: ['全家一起演一部五集短劇，每集演到最緊張的時候，就停下來玩一個小關卡。', '大家同時玩，全家平均分數過標準，劇情就往爽的方向走；沒過，反派就得逞。', '每個角色都有表面身分和隱藏身分。每集拿最多讚的人，身分會當場被揭穿。', '每個角色有一個絕招，整部戲只能用一次，在小關卡開始前發動。', '有一個人是內鬼。每集開始前，大家都偷偷選一件事：自己人選「加油」或「查線索」，內鬼選「潛伏」或「搞破壞」。', '上面的內鬼值全家共用。沒過關或有人搞破壞就上升，玩得好就下降；大結局前滿 100，內鬼直接得逞。', '有人搞破壞，就會公布一份名單，內鬼一定在裡面。三個人玩時只說有沒有人動手。', '每集結束可以指一個人。最多人指的會被盯上，如果他是內鬼，下一集就不能動手。', '看完五集一起投票抓內鬼。', '最後讚最多的人，就是本季戲精。', '有真人照片和口頭禪的人，會用自己的臉和聲音演出。'],
  cc: ['把自己的 10 顆棋子全部搬到正對面的角落，最先完成的人贏。', '一次走一顆：可以走到旁邊的空格，也可以跳過緊鄰的一顆棋子（自己或別人的都行）。', '跳完還能繼續跳，就可以一路連跳。', '不能停在別人的角落，但可以跳過去。', '開啟「超級跳」後，中間隔一樣多的空格也能跳。', '有人先完成時，如果把你的棋子關在你家裡出不來，那顆會跟他還在外面的棋子換位。', '隨時可以認輸。棋子會收走、名次排最後，其他人繼續下。'],
  xq: ['紅方先走，先把對方的帥（將）將死就贏。沒有棋可以走，也算輸。', '車走直線，隔幾格都行；馬走「日」字，旁邊有棋擋住就不能往那邊跳；炮走法跟車一樣，但吃子時中間一定要隔一顆棋。', '相（象）走「田」字，不能過河，中間有棋就飛不過去；仕（士）走斜線，帥（將）走一格，都不能離開九宮格。', '兵（卒）一次往前走一步，過河以後可以左右走，永遠不能後退。', '兩邊的帥和將不能面對面、中間沒有棋。', '一直將軍讓同樣的局面出現第三次叫「長將」，要換一手。沒有將軍但局面重複三次，或 60 回合沒人吃子，算和棋。', '悔棋、和棋要對方同意；電腦都會讓你悔。隨時可以認輸。', '3～4 個人玩會分成紅黑兩隊，同隊輪流下，可以互相討論。', '動畫看膩了，點一下棋盤可以跳過；「更多」裡可以關掉。'],
  hf: ['半張棋盤，32 顆棋全部蓋著。輪到你就翻一顆，或走一顆自己的棋。', '第一個翻的人翻到什麼色，就是什麼色。', '棋子一次只能走一格，前後左右都行。蓋著的棋不能走，也不能吃。', '大吃小，一樣大也能吃：帥＞仕＞相＞俥＞傌＞炮＞兵。', '兩個例外：兵可以吃帥（將），帥不能吃兵（卒）。', '炮要剛好隔一顆棋（蓋著的也算）跳過去吃，什麼都能吃；旁邊的反而不能吃。', '把對方的棋全部吃光，或讓對方無路可走，就贏了。', '連續 20 回合沒人翻棋也沒吃子，就比剩下的棋，點數多的贏：帥 10、仕 6、炮 5、相 4、俥 3、傌 2、兵 1。', '同樣的局面不能走出第三次。一直追著人家跑的那一方要換一手。', '翻開的棋不能蓋回去，所以剛翻過棋就不能悔棋。隨時可以認輸。', '3～4 個人玩會分成兩隊，同隊輪流。', '動畫看膩了，點一下棋盤可以跳過；「更多」裡可以關掉，也能看還蓋著哪些棋。'],
  gm: ['黑棋先下，兩邊輪流放一顆棋。先下比較有利，所以再來一局時，上一盤輸的先下。', '橫的、直的、斜的，先把自己的五顆以上連成一線就贏。沒有禁手，連六顆也算。', '手機格子小，先點一下看準位置，再點一次（或按「下這裡」）才會放下去。', '衝四：再一顆就五連，對方一定要擋。活三：不擋的話，下一手兩頭都能成四，就擋不住了。', '一次做出兩個威脅（四三、雙三、雙四），對方只能擋一邊，通常就贏了。', '棋子的臉會告訴你局勢：眉毛豎起來的已經連成活三或四，冒冷汗的旁邊有危險。', '長輩模式會標出能贏的點（黃）和非擋不可的點（紅）。', '棋盤下滿還沒分出勝負就是和棋。', '悔棋、和棋要對方同意；電腦都會讓你悔。隨時可以認輸。', '3～4 個人玩會分成黑白兩隊，同隊輪流下。'],
  du: ['兩個人上場單挑，每一場換一種小對決，開始前會說明玩法。房主也可以固定只玩一種。', '兩個人玩：先贏三場的人獲勝。三到六個人玩：贏的留在台上當擂主，其他人排隊挑戰，先贏三場的人獲勝。', '兩邊都按「準備好了」就開始。', '輪流的有四種：彈水果、翻鬆餅、井中井、圍菜園。', '同時玩的有五種：紙箱坦克、汽水冰球、紙相撲、守便當、偷餅乾。', '同一台手機輪流玩時，只會出現輪流的那四種。', '打不贏可以按「這場認輸」，只算這一場。'],
  rk: ['每人 14 張牌，最先把手牌出完的人贏。', '同數字不同顏色 3～4 張，或同顏色連號 3 張以上，就是一組。', '第一次出牌要只用手牌湊滿 30 分（破冰），之後就能拆桌上的牌重新組合。', '每回合最後，桌上每一組都要成立。沒牌可出就抽一張，換下一位。', '鬼牌可以當任何一張；留在手上算 30 分。', '操作：按住牌直接拖過去；或點牌選起來，再點要放的那一組。放進去就成立的組會亮黃框。', '選桌上某一組中間的牌，可以按「從這裡切開」。排錯了按「復原」。', '桌上牌很多要捲動時：滑動是捲桌面，按住一下再拖是拿牌。'],
  mj: ['四個人玩，每人 16 張。輪到你就摸一張、打一張，先湊成五組加一對（眼睛）就胡牌。', '一組可以是同花色連號三張（順子），或一模一樣三張（刻子）。字牌不能組順子。', '別人打出的牌：下家可以「吃」成順子，任何人都可以「碰」成刻子、「槓」四張，湊滿就能「胡」。先後順序是胡、碰槓、吃。', '別人打的牌讓你胡，只有他付分數；自己摸到叫「自摸」，三家都要付。同一張牌可以好幾家一起胡。', '摸到花牌會自動亮出來，再補一張。', '分數是底 30，每一台加 10。常見的台：門清 1、自摸 1（門清自摸 3）、獨聽 1、紅中發財白板各 1、門風圈風各 1、正花 1、平胡 2、三暗刻 2、碰碰胡 4、混一色 4、清一色 8。', '莊家多算 1 台，每連莊一次再加 2 台。莊家胡牌或流局就連莊。牌山剩 16 張還沒人胡就是流局。', '打一圈是四個人都當過莊才結束。台數各家習慣不同，這裡用台灣常見的算法。'],
  b2: ['點數大小：2 最大，接著 A、K、Q…到 3 最小。花色：黑桃 > 紅心 > 方塊 > 梅花。', '拿到梅花 3 的人先出，第一手要包含梅花 3。', '牌型：單張、對子、順子、葫蘆、鐵支、同花順。要跟桌上同牌型，而且更大。', '鐵支和同花順可以壓任何牌型；同花順大過鐵支。', '順子最大是 2-3-4-5-6，再來是 10-J-Q-K-A，最小是 A-2-3-4-5。', '這一輪 PASS 過就不能再出，要等這一輪結束。其他三家都 PASS 後，最後出牌的人重新出，大家又可以一起玩。', '計分：剩幾張扣幾分，10 張以上兩倍，一張都沒出三倍，全部給贏家。'],
};
const rulesDlg = (g, hf) => { const L = k => `<ol class="rules">${RULES[k].map(x => `<li>${x}</li>`).join('')}</ol>`; dlg(`${head((g === 'xq' && hf ? '半盤（暗棋）' : GAMES[g].name) + '怎麼玩')}${g !== 'xq' || hf === false ? L(g) : hf ? L('hf') : `<h3>全盤</h3>${L('xq')}<h3>半盤（暗棋）</h3>${L('hf')}`}`); };
const sw = (a, on, t, sub = '') => `<button class="sw" data-a="${a}" aria-pressed="${!!on}"><span>${t}${sub ? `<br><span class="mut">${sub}</span>` : ''}</span><i></i></button>`;
const lineTxt = () => { if (!S.net || S.net.local || !S.R || inClaude) return ''; const r = S.net.rtt, t = Date.now(); return `<h3>連線狀態</h3><div class="lnk"><div><span>你的手機</span><b class="${r < 0 ? 'no' : r > 700 ? 'mid' : ''}">${r < 0 ? '斷線，重連中' : r ? `${r > 700 ? '有點慢' : '正常'}・${r} 毫秒` : '量測中'}</b></div>${S.R.seats.filter(s => !s.ai && s.id !== me().id).map(s => { const p = S.P[s.id], a = S.seen[s.id] ? Math.round((t - S.seen[s.id]) / 1e3) : null, x = away(s.id) || p?.off || quiet(s.id); return `<div><span>${esc(s.name)}</span><b class="${x ? 'no' : ''}">${p?.left ? '離開了' : p?.off ? '離開畫面' : a == null ? '還沒有消息' : x ? `${a} 秒沒有消息` : '正常'}</b></div>`; }).join('')}</div>`; };
const soundDlg = () => dlg(`${head('設定')}<div>${sw('big', S.big, '長輩模式', '字和牌放大，提醒輪到你，標出能出的牌')}${sw('sfx', Snd.sfxOn, '音效')}${sw('vox', Snd.voxOn, '語音報牌', '同一個房間玩時，留一台開就好')}</div><button class="btn y" data-a="voices">${ic('mic')}家人語音和照片</button><div id="lnk">${lineTxt()}</div>`), lnkT = setInterval(() => { const e = $('#lnk'); if (e) e.innerHTML = lineTxt(); }, 1000);

/* ---- 家人語音：錄音 ---- */
const saveVoice = id => { const ok = disk.set('v.' + id, hasPack(id) ? Snd.packs[id] : null); if (!ok) toast('這台裝置存不下了，關掉網頁後錄音會不見'); try { navigator.storage?.persist?.().catch(() => { }); } catch { } shareVoice(); };
function voicesDlg() {
  const list = () => S.profs.map(p => { const n = voiceCount(p.id); return `<div class="vp"><div class="row"><div style="width:52px">${pav(p)}</div><div class="grow"><b class="nm">${esc(p.name) || '未命名'}</b><span class="mut">${n ? `已錄 ${n}／${WORDS.length} 個詞` : '還沒錄報牌'}</span></div>${n ? `<button class="btn s" data-t="${p.id}">試聽</button>` : ''}</div><div class="row two"><button class="btn s y" data-r="${p.id}">${n ? '修改報牌' : '錄報牌'}</button><button class="btn s" data-q="${p.id}">口頭禪</button><button class="btn s" data-ph="${p.id}">照片</button></div></div>`; }).join('');
  dlg(`${head('家人語音和照片')}<p class="mut">每人照著唸 ${WORDS.length} 個短詞，大約三分鐘。連線時，名字相同的家人會自動套用。</p><div style="display:grid;gap:10px">${list()}</div><button class="btn s" id="vadd">${ic('plus')}加一位家人</button><div class="row two"><button class="btn s" id="vout" ${S.profs.some(p => hasPack(p.id) || Shop.own(p).length) || S.rec.length ? '' : 'disabled'}>備份</button><label class="btn s">還原<input type="file" id="vin" accept=".txt,.json,text/plain,application/json" hidden></label></div><p class="mut">錄音和照片只存在這台裝置；開房連線時，才會加密傳給同一個房間的人。換手機或重裝前，先按「備份」，錄音、照片、天梯戰績和金幣會存成一個檔案。請本人同意再錄、再拍。</p>`, () => { if (S.view === 'home') vHome(); });
  $('#vout').onclick = backup; $('#vin').onchange = e => e.target.files[0] && restore(e.target.files[0]);
  $('#vadd').onclick = () => { const p = { id: rid(), name: '', av: range(8).find(i => !S.profs.some(q => q.av === i)) ?? 0 }; profDlg(p, '這位家人是誰？', () => { S.profs.push(p); saveProfs(); recDlg(p); }); };
  $('#dlg').onclick = e => { const t = e.target.closest('[data-t]'), r = e.target.closest('[data-r]'), q = e.target.closest('[data-q]'), h = e.target.closest('[data-ph]'); if (h) photoDlg(S.profs.find(p => p.id === h.dataset.ph), voicesDlg); if (q) quipDlg(S.profs.find(p => p.id === q.dataset.q)); if (t) sample(S.profs.find(p => p.id === t.dataset.t)); if (r) recDlg(S.profs.find(p => p.id === r.dataset.r)); };
}
function quipDlg(p) {
  const pack = Snd.packs[p.id] ??= {}, q = pack._q ??= {}; let mic = null, on = null; const stop = () => { mic?.stop(); mic = null; on = null; };
  dlg(`${head((esc(p.name) || '我') + '的口頭禪')}<p class="mut">先打字，再錄音。沒錄的話，會用手機內建的聲音唸出來。每句最多 5 秒。</p><div class="ql">${QUIPS.map(([k, t, ex]) => `<div class="qi" data-k="${k}"><label for="q_${k}">${t}</label><input class="field" id="q_${k}" maxlength="16" placeholder="例如：${ex}" value="${esc(q[k])}" autocomplete="off"><button class="btn s rec">錄</button><button class="btn s ply">聽</button></div>`).join('')}</div><p class="mut">三句喊話會出現在連線牌桌的喊話鈕裡。</p><button class="btn p" data-a="close">好了</button>`, () => { stop(); QUIPS.forEach(([k]) => { if (!q[k]) { delete q[k]; delete pack[k]; } }); saveVoice(p.id); if (S.view === 'home') vHome(); });
  const draw = () => $('#dlg').querySelectorAll('.qi').forEach(r => { const k = r.dataset.k, b = r.querySelector('.rec'); b.textContent = on === k ? '停' : pack[k] ? '重錄' : '錄'; b.classList.toggle('p', on === k); r.querySelector('.ply').disabled = !q[k]; });
  const grab = () => QUIPS.forEach(([k]) => q[k] = clean($('#q_' + k).value.trim()).slice(0, 16)); draw();
  $('#dlg .ql').oninput = () => { grab(); draw(); };
  $('#dlg .ql').onclick = async e => {
    const r = e.target.closest('.qi'), k = r?.dataset.k; if (!k) return;
    if (e.target.closest('.ply') && q[k]) { stop(); const v = Snd.voxOn; Snd.voxOn = true; Snd.say(p, [k]); Snd.voxOn = v; return draw(); }
    if (!e.target.closest('.rec')) return; if (on) { stop(); return draw(); } if (!q[k]) { r.querySelector('input').focus(); return toast('先打上這句話，再錄音'); }
    try { on = k; mic = await Snd.listen(f => { pack[k] = Snd.encode(f); stop(); draw(); toast('錄好了，按「聽」試試'); }, null, .9, 5); if (!$('#dlg .ql')) return stop(); toast('請說：' + q[k], 5000); draw(); }
    catch { stop(); draw(); toast(inClaude ? '允許麥克風後再按一次；手機的 Claude App 不支援錄音' : '麥克風沒有開啟，請在瀏覽器允許使用', 4500); }
  };
}
/* 備份與還原：一個文字檔，裡面有名字、角色、錄音、口頭禪、照片、天梯戰績、金幣（不含家庭密碼） */
async function backup() {
  const ps = S.profs.filter(p => hasPack(p.id) || (p.name && Shop.own(p).length)), d = new Date(), z = n => String(n).padStart(2, '0'), name = `ami-backup-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}.txt`;
  const file = new File([JSON.stringify({ app: 'ami-boardgame', v: 1, profs: ps, packs: Object.fromEntries(ps.map(p => [p.id, Snd.packs[p.id]])), rec: S.rec, wal: Shop.all() })], name, { type: 'text/plain' });
  try { if (/iPhone|iPad|Android/i.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: '阿米桌遊社備份' }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  if (inClaude) return toast('在 Claude 裡不能存檔，請用網站版備份', 4000);
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); toast('備份檔已下載：' + name, 4000);
}
function cleanPack(j) { const out = {}; for (const [k] of [...WORDS, ...QUIPS]) if (/^[\w+/=]{20,90000}$/.test(j?.[k] || '')) out[k] = j[k]; const q = {}; for (const [k] of QUIPS) if (typeof j?._q?.[k] === 'string') q[k] = clean(j._q[k]).slice(0, 16); if (Object.values(q).some(Boolean)) out._q = q;
  const h = {}; for (const k of ['f', 'x']) if (/^\/9j\/[\w+/=]{200,90000}$/.test(j?._p?.[k] || '')) h[k] = j._p[k]; if (h.f || h.x) out._p = h; return out; }
async function restore(file) {
  let j; try { j = JSON.parse(await file.text()); if (j.app !== 'ami-boardgame' || !Array.isArray(j.profs)) throw 0; } catch { return toast('這不是阿米桌遊社的備份檔'); }
  const blank = !me().name && !hasPack(me().id), got = [], wal = Shop.merge(j.wal);
  for (const o of j.profs.slice(0, 30)) {
    const id = String(o.id).replace(/[^\w]/g, '').slice(0, 20), pk = cleanPack(j.packs?.[o.id]); if (!id) continue;
    let p = S.profs.find(x => x.id === id) || S.profs.find(x => x.name && x.name === o.name); if (!p) { p = okSeat({ id, name: clean(String(o.name || '')), av: o.av }); p = { id, name: p.name, av: p.av }; S.profs.push(p); }
    const old = Snd.packs[p.id] || {}; Snd.packs[p.id] = { ...old, ...pk, ...(old._q || pk._q ? { _q: { ...old._q, ...pk._q } } : {}), ...(old._p || pk._p ? { _p: { ...old._p, ...pk._p } } : {}) }; saveVoice(p.id); got.push(p);
  }
  const more = addRecs(Array.isArray(j.rec) ? j.rec : []); if (!got.length) { if (more) { vHome(); voicesDlg(); } return toast(more ? `已還原 ${more} 場戰績` : wal ? '已還原金幣' : '備份檔裡沒有資料'); } saveProfs();
  if (!blank) { voicesDlg(); return toast(`已還原 ${got.length} 個人的資料`); }
  dlg(`<h2>這台手機是誰的？</h2><div class="seats">${got.map(p => `<button class="st" data-me="${p.id}">${pav(p)}<b>${esc(p.name)}</b></button>`).join('')}</div><button class="btn s" data-me="">都不是，我是新的人</button>`);
  $('#dlg').querySelectorAll('[data-me]').forEach(b => b.onclick = () => { const p = S.profs.find(x => x.id === b.dataset.me); if (p) { S.profs = [p, ...S.profs.filter(x => x !== p && (x.name || hasPack(x.id)))]; saveProfs(); } closeDlg(); vHome(); toast(`已還原 ${got.length} 個人的資料`); });
}
function installDlg() {
  if (askInstall) { askInstall.prompt(); askInstall = null; return; } const ua = navigator.userAgent, ios = /iPhone|iPad/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (/Line\//.test(ua)) return dlg(`${head('先換到瀏覽器')}<p>你現在是在 LINE 裡面看。請按下面的按鈕，用手機的瀏覽器打開，再加到主畫面。</p><a class="btn p" href="${esc(location.pathname)}?openExternalBrowser=1">用瀏覽器打開</a>`);
  dlg(`${head('加到主畫面')}<ol class="rules">${(ios ? ['用 Safari 打開這個網站。', '按「分享」按鈕（方框加向上箭頭）。', '往下找到「加入主畫面」，按「加入」。'] : ['按瀏覽器右上角的「⋮」選單。', '選「加到主畫面」或「安裝應用程式」。', '按「安裝」或「新增」。']).map(x => `<li>${x}</li>`).join('')}</ol><p class="mut">${ios ? '主畫面版和 Safari 的資料是分開的，所以請先加到主畫面，再從主畫面打開來錄音。已經在 Safari 錄好的，按「家人語音和照片」裡的「備份」，再到主畫面版按「還原」。' : '加好之後，從主畫面的圖示打開就可以了。'}</p><p class="mut">之後家人傳邀請連結來，也可以從主畫面打開，直接輸入房號加入。</p>`);
}
function sample(p) {
  const h = k => Snd.packs[p.id]?.[k], pick = a => a.filter(h), on = Snd.voxOn; Snd.voxOn = true;
  const r = shuffle(pick(range(13).map(i => 'r' + i)))[0], one = pick(['s', 'f', 'win', 'e0', 'rummi'])[0]; const q = h('pair') && r ? ['pair', r] : r ? [r] : [];
  Snd.say(p, q); if (one) Snd.say(p, [one]); if (!q.length && !one) Snd.say(p, [WORDS.find(w => h(w[0]))[0]]); Snd.voxOn = on;
}
function recDlg(p) {
  const pack = Snd.packs[p.id] ??= {}; let i = Math.max(0, WORDS.findIndex(w => !pack[w[0]])), mic = null;
  const stop = () => { mic?.stop(); mic = null; };
  dlg(`${head((esc(p.name) || '我') + '的聲音')}<div class="mic"><span class="mut" id="rg"></span><div class="word" id="rw"></div><div class="lv"><i id="rl"></i></div><p class="mut" id="rs"></p></div><div class="row" style="justify-content:center"><button class="btn p" id="rgo">${ic('mic')}開始錄</button><button class="btn s" id="rplay">聽這個</button><button class="btn s" id="rskip">跳過</button></div><div class="wl"></div>
  <div class="row"><label class="btn s">匯入一段錄音<input type="file" id="rfile" accept="audio/*,.m4a,.mp3,.wav" hidden></label><button class="btn s" id="rdel">全部刪掉</button></div><p class="mut">不能用麥克風時：先用手機錄音程式，照清單順序唸，每個詞中間停一秒，再把檔案匯入，會自動切好。</p>`, () => { stop(); saveVoice(p.id); if (S.view === 'home') vHome(); });
  const draw = () => {
    const w = WORDS[i]; $('#rg').textContent = `${w[2]}・第 ${i + 1}／${WORDS.length} 個`; $('#rw').textContent = w[1]; $('#rplay').disabled = !pack[w[0]];
    $('#rs').textContent = mic ? '看到字就唸，唸完會自動換下一個' : pack[w[0]] ? '這個已經錄好，再錄會蓋掉' : '按「開始錄」，再把上面的字唸出來';
    $('#rgo').innerHTML = mic ? '停止' : ic('mic') + '開始錄'; $('#dlg .wl').innerHTML = WORDS.map((x, k) => `<button data-k="${k}" class="${pack[x[0]] ? 'ok' : ''} ${k === i ? 'cur' : ''}">${x[1]}</button>`).join('');
    const c = $('#dlg .wl .cur'), l = $('#dlg .wl'); l.scrollTop = c.offsetTop - l.offsetTop - 60;
  };
  const next = () => { if (i < WORDS.length - 1) i++; else { stop(); $('#rl').style.width = 0; toast('全部錄好了！'); } draw(); };
  $('#rgo').onclick = async () => {
    if (mic) { stop(); return draw(); }
    try { mic = await Snd.listen(f => { pack[WORDS[i][0]] = Snd.encode(f); Snd.tone(1200, 0, .06, 'sine', .05); mic?.pause(.5); next(); }, (l, h) => { const e = $('#rl'); if (e) { e.style.width = l * 100 + '%'; e.closest('.mic').classList.toggle('hear', h); } }); if (!$('#rgo')) stop(); else draw(); }
    catch { mic = null; toast(inClaude ? '允許麥克風後再按一次；手機的 Claude App 不支援，請改用「匯入一段錄音」' : '麥克風沒有開啟，請在瀏覽器允許使用', 4500); }
  };
  $('#rplay').onclick = () => { mic?.pause(2); const b = Snd.ac() && Snd.buf(p.id, WORDS[i][0]); if (b) Snd.play([b]); };
  $('#rskip').onclick = () => { i = (i + 1) % WORDS.length; draw(); };
  $('#dlg .wl').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { i = +b.dataset.k; draw(); if (!mic) $('#rplay').click(); } };
  let sure = 0; $('#rdel').onclick = e => { if (Date.now() - sure > 3000) { sure = Date.now(); e.target.textContent = '再按一次確定刪掉'; return; } WORDS.forEach(([k]) => delete pack[k]); i = 0; stop(); saveVoice(p.id); e.target.textContent = '全部刪掉'; draw(); toast('已刪掉'); };
  $('#rfile').onchange = async e => { const f = e.target.files[0]; if (!f) return; stop(); toast('正在切開錄音…'); try { const seg = await Snd.fromFile(f); if (!seg.length) return toast('這個檔案裡聽不到聲音'); cutDlg(p, seg); } catch { toast('這個檔案打不開，請換成 m4a、mp3 或 wav'); } };
  draw();
}
function cutDlg(p, seg) {   // 匯入後的核對：每一段對到哪個詞
  const pack = Snd.packs[p.id] ??= {}; Snd.packs._cut = {}; $('#toast').hidden = true;
  dlg(`${head('核對切好的聲音')}<p class="mut" id="cn"></p><div class="wl" style="grid-template-columns:repeat(auto-fill,minmax(136px,1fr));max-height:46vh"></div><button class="btn p" id="cok">就用這些</button>`, () => delete Snd.packs._cut);
  const draw = () => { $('#cn').textContent = `找到 ${seg.length} 段，應該有 ${WORDS.length} 段。點字試聽；咳嗽或唸錯的那段按 × 刪掉，後面會自動往前補。`; $('#dlg .wl').innerHTML = seg.map((_, k) => `<div class="row" style="flex-wrap:nowrap;gap:4px"><button class="grow ${WORDS[k] ? 'ok' : ''}" data-k="${k}">${WORDS[k]?.[1] ?? '多的'}</button><button data-x="${k}" aria-label="刪掉這段" style="width:44px;display:grid;place-items:center">${ic('x')}</button></div>`).join(''); };
  $('#dlg .wl').onclick = e => { const k = e.target.closest('[data-k]'), x = e.target.closest('[data-x]'); if (x) { seg.splice(+x.dataset.x, 1); draw(); } else if (k) { Snd.ac(); Snd.packs._cut.t = Snd.encode(seg[+k.dataset.k]); const b = Snd.buf('_cut', 't'); if (b) Snd.play([b]); } };
  $('#cok').onclick = () => { seg.slice(0, WORDS.length).forEach((f, k) => pack[WORDS[k][0]] = Snd.encode(f)); saveVoice(p.id); recDlg(p); toast('匯入完成'); }; draw();
}
// 連線時分享語音包：分段傳，每段約 60 KB
const shared = {};
function shareVoice() {
  if (!S.net || S.net.local || !S.R) return; const sk = S.code + S.R.seats.map(s => s.id + s.name).join(), st = Date.now(); if (S.svK === sk && st - S.svT < 15e3) return; S.svK = sk; S.svT = st;   // 語音包很大，不用每一步都檢查
  S.R.seats.forEach(s => {
    if (s.ai) return; const mine = S.profs.find(p => p.id === s.id && hasPack(p.id)) || (!hasPack(s.id) && S.profs.find(p => p.name && p.name === s.name && hasPack(p.id))); if (!mine) return;
    const str = JSON.stringify(Snd.packs[mine.id]), h = str.length + '_' + (() => { let a = 7; for (let i = 0; i < str.length; i += 53) a = (a * 31 + str.charCodeAt(i)) % 999983; return a; })(), key = S.code + s.id + h; if (shared[key]) return; shared[key] = 1; if (mine.id !== s.id) Snd.packs[s.id] = Snd.packs[mine.id];
    const z = inClaude ? 6e4 : 24e3, n = Math.ceil(str.length / z); range(n).forEach(i => S.net.put('v', s.id + '_' + i, { h, n, i, d: str.slice(i * z, i * z + z) }));
  });
}
const parts = {};
function gotVoice(id, o) {
  const pid = id.replace(/_\d+$/, ''); if (S.profs.some(p => p.id === pid) || typeof o?.d !== 'string' || !(o.n <= 60)) return;
  const b = parts[pid]?.h === o.h ? parts[pid] : parts[pid] = { h: o.h, a: [] }; b.a[o.i | 0] = o.d;
  if (range(o.n).every(i => b.a[i])) try { Snd.packs[pid] = cleanPack(JSON.parse(b.a.join(''))); if (S.R && S.view === 'lobby') vLobby(); else if (S.view === 'game') strip(); } catch { }
}

/* ---- 照片：拍照或選相簿，裁成正方形後縮小存檔 ---- */
function photoDlg(p, back) {
  const pack = Snd.packs[p.id] ??= {}, ph = () => pack._p || {}, slot = (k, t, sub) => `<div class="ps"><div class="pp">${ph()[k] ? `<img alt="${t}" src="data:image/jpeg;base64,${ph()[k]}">` : av(p.av, k === 'x' ? 'h' : '')}</div><div class="grow"><h3>${t}</h3><p class="mut">${sub}</p><div class="row two"><label class="btn s y">${ic('cam')}拍照<input type="file" id="cam_${k}" accept="image/*" capture="user" hidden></label><label class="btn s">相簿<input type="file" id="alb_${k}" accept="image/*" hidden></label></div>${ph()[k] ? `<button class="lk" data-del="${k}">刪掉這張</button>` : ''}</div></div>`;
  dlg(`${head((esc(p.name) || '我') + '的照片')}${slot('f', '平常的臉', '用在座位和排行榜')}${slot('x', '絕招臉', '出大招時衝出畫面，越誇張越好！')}<button class="btn" id="ptry">試看絕招特效</button><p class="mut">照片只存在這台裝置，連線時才加密傳給同房的人。沒放照片就用原本的角色。</p><button class="btn p" id="pback">好了</button>`, () => { if (S.view === 'home') vHome(); });
  for (const k of ['f', 'x']) for (const w of ['cam_', 'alb_']) $('#' + w + k).onchange = e => e.target.files[0] && cropDlg(p, k, e.target.files[0], back);
  $('#dlg').querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const h = { ...ph() }; delete h[b.dataset.del]; if (h.f || h.x) pack._p = h; else delete pack._p; saveVoice(p.id); photoDlg(p, back); });
  $('#ptry').onclick = () => { cutin(p, '同花順！', 'h'); if (quip(p.id, 'cx')) Snd.say(p, ['cx']); else Snd.say(p, ['x']); };
  $('#pback').onclick = () => { closeDlg(); back?.(); };
}
async function cropDlg(p, k, file, back) {
  const img = new Image(), url = URL.createObjectURL(file); img.src = url; try { await img.decode(); } catch { URL.revokeObjectURL(url); return toast('這張照片打不開，請換一張'); }
  const big = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), src = document.createElement('canvas'); src.width = Math.round(img.naturalWidth * big); src.height = Math.round(img.naturalHeight * big); src.getContext('2d').drawImage(img, 0, 0, src.width, src.height); URL.revokeObjectURL(url);
  const min = Math.min(src.width, src.height); let z = 1, cx = src.width / 2, cy = src.height / 2 - (src.height > src.width ? (src.height - min) * .15 : 0);
  dlg(`${head('把臉放進框裡')}<div class="crop"><canvas id="cv" width="600" height="600"></canvas><svg viewBox="0 0 100 100"><path fill-rule="evenodd" d="M0 0H100V100H0ZM50 9C28 9 22 30 22 48C22 72 36 91 50 91C64 91 78 72 78 48C78 30 72 9 50 9Z" fill="#284f65" opacity=".5"/><path d="M50 9C28 9 22 30 22 48C22 72 36 91 50 91C64 91 78 72 78 48C78 30 72 9 50 9Z" fill="none" stroke="#fffaf0" stroke-width="1.200" stroke-dasharray="4 3"/></svg></div><label class="zm" for="zz">縮放<input type="range" id="zz" min="1" max="5" step=".02" value="1"></label><p class="mut">拖曳移動，兩指或滑桿縮放。</p><div class="row two"><button class="btn" id="cno">取消</button><button class="btn p" id="cyes">用這張</button></div>`);
  const cv = $('#cv'), side = () => min / z, fit = () => { const h = side() / 2; cx = Math.max(h, Math.min(src.width - h, cx)); cy = Math.max(h, Math.min(src.height - h, cy)); }, put = (c, n) => c.drawImage(src, cx - side() / 2, cy - side() / 2, side(), side(), 0, 0, n, n);
  const draw = () => { fit(); put(cv.getContext('2d'), 600); $('#zz').value = z; }; draw(); const zoom = v => { z = Math.max(1, Math.min(5, v)); draw(); };
  $('#zz').oninput = e => zoom(+e.target.value); const box = $('.crop'), pt = new Map(); let gap = 0;
  const spread = () => { const [a, b] = [...pt.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  box.onpointerdown = e => { box.setPointerCapture(e.pointerId); pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pt.size === 2) gap = spread(); };
  box.onpointermove = e => { const o = pt.get(e.pointerId); if (!o) return; const r = side() / box.clientWidth; if (pt.size === 1) { cx -= (e.clientX - o.x) * r; cy -= (e.clientY - o.y) * r; } o.x = e.clientX; o.y = e.clientY; if (pt.size === 2 && gap) { const n = spread(); z = Math.max(1, Math.min(5, z * n / gap)); gap = n; } draw(); };
  box.onpointerup = box.onpointercancel = e => { pt.delete(e.pointerId); gap = 0; }; box.onwheel = e => { e.preventDefault(); zoom(z * (e.deltaY < 0 ? 1.08 : .926)); };
  $('#cno').onclick = () => photoDlg(p, back);
  $('#cyes').onclick = () => {
    const n = k === 'f' ? 192 : 460, out = document.createElement('canvas'); out.width = out.height = n; const c = out.getContext('2d'); c.fillStyle = '#fffaf0'; c.fillRect(0, 0, n, n); c.imageSmoothingQuality = 'high'; put(c, n);
    let q = .84, b; do { b = out.toDataURL('image/jpeg', q).split(',')[1]; q -= .08; } while (b.length > (k === 'f' ? 24e3 : 7e4) && q > .3);
    const pack = Snd.packs[p.id] ??= {}; pack._p = { ...pack._p, [k]: b }; saveVoice(p.id); Snd.fx('win'); photoDlg(p, back); if (k === 'x') setTimeout(() => $('#ptry')?.click(), 250);
  };
}

/* ---- 天梯 ---- */
S.rec = Lad.merge([], disk.get('rec', []));
function addRecs(l) { const n = S.rec.length, o = S.rec; S.rec = Lad.merge(S.rec, l.slice(0, 600)); if (S.rec !== o) disk.set('rec', S.rec); return S.rec === o ? 0 : Math.max(1, S.rec.length - n); }
let recT = 0; const shareRec = (ms = 0) => { if (!S.net || S.net.local || !(S.rec.length || Shop.all().length)) return; clearTimeout(recT); recT = setTimeout(() => { if (!S.net || S.net.local) return; const h = S.rec.length + (S.rec.at(-1)?.i || '') + '/' + Shop.stamp(); if (S.recH === S.code + h) return; S.recH = S.code + h; S.net.put('r', me().id, { m: S.rec.slice(-400), w: Shop.all() }); }, ms); };
const real = s => !s.ai && !String(s.id).startsWith('loc');
function noteGame(R) {   // 牌局結束：記一筆，並算出這局天梯加減幾分
  if (!R.t0 || !R.g?.over || S.noted?.id === R.t0) return; const ps = R.seats.map((s, i) => [s.id, s.name, s.av, R.g.pts[i]]).filter((_, i) => real(R.seats[i]));
  S.noted = { id: R.t0, d: null }; if (ps.length < 2 || R.g.itm) return; const s = Lad.season(R.at), old = S.rec.filter(r => r.i !== (R.code || 'L') + '.' + R.t0.toString(36)), a = Lad.board(old, 'all', s); addRecs([{ i: (R.code || 'L') + '.' + R.t0.toString(36), t: R.at, g: R.game, p: ps }]);
  const b = Lad.board(S.rec, 'all', s), key = Lad.keyer(S.rec), d = {}; ps.forEach(x => { const k = key(x), n = b.find(e => e.key === k), o = a.find(e => e.key === k); if (n) d[x[0]] = { d: n.pt - (o?.pt ?? 1000), up: Lad.tier(n.pt) > Lad.tier(o?.pt ?? 1000) ? Lad.TIER[Lad.tier(n.pt)][0] : '' }; }); S.noted.d = d; if (isHost()) shareRec(1500);
}
const rankOf = p => { const b = Lad.board(S.rec, 'all', Lad.season(Date.now())), i = b.findIndex(e => e.id === p.id || (p.name && e.name === p.name)); return i < 0 ? null : { ...b[i], no: i + 1 }; };
const badge = pt => { const t = Lad.tier(pt); return `<span class="bd t${t}">${Lad.TIER[t][0]}</span>`; };
function vRank(g = S.rankG || 'all') {
  S.view = 'rank'; S.rankG = g; const now = Lad.season(Date.now()), b = Lad.board(S.rec, g, now), d = new Date(), left = new Date(d.getFullYear(), d.getMonth() + 1, 1) - d, days = Math.ceil(left / 864e5), mine = me();
  const past = [...new Set(S.rec.map(r => Lad.season(r.t)))].filter(s => s < now).sort((a, b) => b - a).slice(0, 12), col = { all: '#fffaf0', cc: 'var(--yel)', rk: 'var(--red)', b2: 'var(--blu)', mj: '#386751', xq: '#d9772f', gm: '#7a4560', du: '#c2553f', dr: '#b52f24', ai: '#31627d' }, tx = { all: 'var(--ink)', cc: 'var(--ink)', rk: '#fffaf0', b2: '#fffaf0', mj: '#fffaf0', xq: '#fffaf0', gm: '#fffaf0', du: '#fffaf0', dr: '#fffaf0', ai: '#fffaf0' };
  const pod = [b[1], b[0], b[2]].map((e, i) => { const n = [2, 1, 3][i]; return e ? `<div class="pd p${n}">${n === 1 ? `<span class="kg">${Lad.KING[g]}</span>` : ''}${pav(e, n === 1 ? 'h' : '')}<b class="nm">${esc(e.name)}</b><span class="pt">${e.pt}</span><div class="bx">${n}</div></div>` : `<div class="pd p${n} no"><div class="bx">${n}</div></div>`; }).join('');
  app.innerHTML = `<main class="lobby rank"><div class="bar"><button class="ib" data-a="home" aria-label="回首頁">${ic('back')}</button><h2>天梯排行</h2><button class="ib" data-a="rankhelp" aria-label="天梯說明">${ic('help')}</button></div>
  <div class="tabs four">${[['all', '總榜'], ...Object.keys(GAMES).map(k => [k, ({ dr: '劇場', ai: 'AI劇' })[k] || GAMES[k].name])].map(([k, t]) => `<button data-a="rank" data-v="${k}" style="--c:${k === 'all' ? 'var(--teal)' : col[k]};--t:${k === 'all' ? '#fffaf0' : tx[k]}" aria-pressed="${k === g}">${t}</button>`).join('')}</div>
  <p class="say" style="color:var(--ink)">${Lad.sName(now)}季・還有 ${days} 天</p>
  ${b.length ? `<div class="pod">${pod}</div><section class="panel ls">${b.map((e, i) => `<div class="${e.id === mine.id || (mine.name && e.name === mine.name) ? 'mine' : ''}"><i>${i + 1}</i>${pav(e)}<div class="grow"><b class="nm">${esc(e.name)}${e.st >= 2 ? `<small>${e.st} 連勝</small>` : ''}</b><span class="mut">${e.n} 戰 ${e.w} 勝</span></div>${badge(e.pt)}<em>${e.pt}</em></div>`).join('')}</section>`
    : `<section class="panel mic"><div style="width:120px">${av(1, '')}</div><h2>這一季還沒有戰績</h2><p class="mut">兩位以上的真人一起打完一局，就會出現在這裡。</p><button class="btn p" data-a="home">去開一局</button></section>`}
  ${past.length ? `<section class="panel"><h3>歷屆冠軍</h3><div class="hs">${past.map(s => { const c = Lad.board(S.rec, g, s)[0]; return c ? `<div><span>${Lad.sName(s)}</span><div style="width:36px">${pav(c, 'h')}</div><b class="nm grow">${esc(c.name)}</b><em>${c.pt}</em></div>` : ''; }).join('')}</div></section>` : ''}</main>`;
}

/* ---- 誰還在 ----
   每支手機幾秒報一次「我還在，看到第幾步」。太久沒消息就由電腦代打，回來再接手；步數對不上就補傳牌局 */
const LIM = { gone: 25e3, beat: 2000, claim: 20e3, stuck: 30e3 };
const away = id => { if (!S.net || S.net.local || !id || id === me().id || S.R?.seats.some(s => s.ai && s.id === id)) return false; const p = S.P[id], t = Date.now(); return !!(p?.left || (p?.off && t - (S.offAt[id] || t) > LIM.gone) || (S.beat[id] && t - S.seen[id] > LIM.gone) || (!p && !S.seen[id] && t - S.inAt > LIM.gone)); };
const quiet = id => { const p = S.P[id], t = Date.now(); return !S.net || S.net.local || !id || id === me().id || away(id) || p?.left ? 0 : p?.off ? Math.max(1, Math.ceil((LIM.gone - (t - (S.offAt[id] || t))) / 1e3)) : S.beat[id] && t - S.seen[id] > 6500 ? Math.max(1, Math.ceil((LIM.gone - (t - S.seen[id])) / 1e3)) : 0; };   // 幾秒後由電腦代打；0 是正常
const lineReset = () => { const t = Date.now(); S.ackN = {}; S.svK = ''; S.seen = {}; S.beat = {}; S.offAt = {}; S.inAt = t; S.rAt = t; S.pushAt = S.askAt = 0; S.awayK = ''; S.pulseAt = t; };
function wake() {   // 手機剛從背景回來：先別急著判斷別人不見了，問一下現在打到哪
  const t = Date.now(); for (const k in S.seen) S.seen[k] = t; for (const k in S.offAt) S.offAt[k] = t; S.inAt = t; S.pulseAt = t;
  if (S.net && !S.net.local) { S.net.put('p', me().id, pl()); S.net.wake?.(); }
}
function gotBeat(id, o) {
  S.beat[id] = 1; const R = S.R, t = Date.now(); if (!R) return; (S.ackN ||= {})[id] = Math.max(+o?.n || 0, S.ackR === S.code ? S.ackN[id] || 0 : 0); S.ackR = S.code; const q = S.P[id]; if (q?.off && !q.left && t - (S.offAt[id] || 0) > 1000) { q.off = 0; delete S.offAt[id]; if (S.view === 'game') { strip(); acts(); } } const n = +o?.n || 0, by = String(o?.b || ''), d = n - R.seq || (by === R.by ? 0 : by > R.by ? 1 : -1); if (!d || t - S.rAt < (d > 0 ? 300 : 2500)) return;
  if (d > 0) { if (t - S.askAt > 1500) { S.askAt = t; S.net.ask?.(1); } } else if (t - S.pushAt > 4000) { S.pushAt = t; setTimeout(() => S.R === R && S.net && !S.net.local && S.net.put('s', '0', R), Math.random() * 900); }
}
function pulse() {
  const R = S.R, t = Date.now(); if (!S.net || S.net.local || !R) return void (S.pulseAt = t); if (t - S.pulseAt > 9e3) wake(); S.pulseAt = t;
  if (!document.hidden) S.net.beat?.({ n: R.seq, b: R.by });
  const g = R.seats.filter(s => !s.ai && away(s.id)), k = g.map(s => s.id).join(); if (k !== S.awayK) { const old = S.awayK.split(','); S.awayK = k; if (S.view === 'game') { g.filter(s => !old.includes(s.id) && !S.P[s.id]?.left).forEach(s => toast(s.name + ' 沒有回應，電腦先代打', 3500)); strip(); acts(); schedule(); if (STG(R.g) && D.mode === 'wait') drTurns(); } else if (S.view === 'lobby') vLobby(); }
  const qk = (S.net.up?.() === false ? 'x' : '') + R.seats.map(s => s.ai ? 0 : quiet(s.id)).join(); if (qk !== S.quietK) { S.quietK = qk; if (S.view === 'game' && !STG(R.g)) { strip(); acts(); } }
  if (STG(R.g)) drGuard();
}
setInterval(pulse, LIM.beat);
document.addEventListener('visibilitychange', () => { if (!S.net || S.net.local) return; if (document.hidden) { if (!inClaude) S.net.put('p', me().id, { ...pl(), off: 1 }); } else wake(); });
addEventListener('pageshow', e => e.persisted && wake()); addEventListener('online', () => wake());

/* ---- 房間狀態 ---- */
const isHost = () => !!S.net?.local || S.R?.host === me().id || (!!S.R && away(S.R.host) && S.R.seats.find(s => !s.ai && !away(s.id))?.id === me().id);
const mySeat = () => S.net?.local ? (S.vs >= 0 ? S.vs : S.R.seats.findIndex(s => !s.ai)) : S.R.seats.findIndex(s => s.id === me().id);
const isBot = s => !!(s.ai || away(s.id));
const humans = () => S.R.seats.filter(s => !s.ai).length;
const myTurn = () => { const { R } = S, g = R?.g; if (!g || STG(g) || g.ph === 'sum' || g.over || R.status !== 'play') return false; if (g.t === 'du') return duMine(); return g.turn === mySeat() && !isBot(R.seats[g.turn]); };
const curtain = () => { const { R } = S, g = R.g; return S.net?.local && humans() > 1 && !OPEN(g.t) && !STG(g) && g.ph !== 'sum' && !g.over && !R.seats[g.turn].ai && S.vs !== g.turn; };
const pl = () => ({ id: me().id, name: me().name, av: me().av, off: 0, left: 0, e: S.e || null, eq: Shop.eq(me()), fd: S.fd || 0 });
function commit(R) { R = clone(R); R.seq++; R.by = me().id; R.at = Date.now(); S.net.put('s', '0', R); applyR(R); if (!S.net?.local) resend(R, 0); }
// 送出去以後，每個在線上的人都會馬上回「收到了」；沒回的就再送一次，不用等
function resend(R, k) { clearTimeout(S.rsT); S.rsT = setTimeout(() => { if (S.R !== R || !S.net || S.net.local) return; const t = Date.now(); if (R.seats.some(s => !s.ai && s.id !== me().id && !away(s.id) && !S.P[s.id]?.off && S.beat[s.id] && !((S.ackN?.[s.id] || 0) >= R.seq))) { S.net.put('s', '0', R); if (k < 4) resend(R, k + 1); } }, [900, 1200, 2000, 3000, 4000][k]); }
// 長輩模式：輪到你時跳大字提醒，25 秒沒動作再提醒一次
function nag(first) {
  clearTimeout(S.nagT); if (!S.big || S.view !== 'game' || !myTurn() || (S.net.local && humans() > 1)) return; const seq = S.R.seq, s = S.R.seats[S.R.g.turn];
  const show = () => { if (S.R?.seq !== seq || !myTurn()) return; const idle = Date.now() - (S.actAt || 0); if (idle < 22e3 && S.R.g.t === 'rk') return void (S.nagT = setTimeout(show, 25e3 - idle)); if ($('#dlg').hidden) { $('#cut').innerHTML = `<div class="yt">${pav(s, 'h')}<b>輪到你了！</b></div>`; Snd.fx('turn'); if (Snd.voxOn && Snd.ac()) Snd.tail = Snd.tail.then(() => Snd.tts('輪到你了', s.av)); setTimeout(() => $('#cut .yt')?.remove(), 1700); } S.nagT = setTimeout(show, 25e3); };
  S.nagT = setTimeout(show, first ? 500 : QB(S.R.g) ? xqMs(S.R.g) + 300 : S.R.g.fx ? 2100 : 700);
}
const tips = () => { const g = S.R.g, s = mySeat(); if (!S.big || !myTurn() || curtain() || QB(g)) return null; if (S.tip?.R === S.R) return S.tip.v;   // 這一手能出的牌
  const v = new Set(); if (g.t === 'b2') B2.plays(g.hands[s]).filter(c => B2.legal(g, s, c)).flat().forEach(c => v.add(c)); else if (g.t === 'rk') { const a = RK.ai(g, s, 1); if (a.sets) a.sets.flat().filter(i => g.hands[s].includes(i)).forEach(i => v.add(i)); } else g.p[s].filter(c => CC.moves(g, s, c).size).forEach(c => v.add(c)); S.tip = { R: S.R, v }; return v; };
function applyR(R) {
  const old = S.R; if (old && old.code === R.code && (R.seq < old.seq || (R.seq === old.seq && String(R.by) <= String(old.by)))) return;   // 兩個人同時動作：大家都採用同一份
  S.R = R; S.rAt = Date.now(); disk.set('last', { t: Date.now(), game: R.game, code: S.net.local ? null : R.code, R });
  if (R.status === 'lobby') { drStop(); duStop(); if (old?.status === 'play') closeDlg(); S.view = 'lobby'; S.vs = -1; vLobby(); hostSync(); }
  else {
    const isNew = !old || old.round !== R.round || old.status !== 'play';
    if (isNew) { S.sel.clear(); S.d = null; S.skel = ''; S.pile = []; closeDlg(); S.vs = -1; S.shownEnd = 0; }
    if (R.g.t !== 'du') duStop(); if (S.net.local && OPEN(R.g.t) && !R.seats[R.g.turn].ai) S.vs = R.g.turn;
    if (isNew) S.A = {}; if (S.net.local && humans() === 1) S.vs = R.seats.findIndex(s => !s.ai);
    const same = !isNew && !!old.g && JSON.stringify(old.g) === JSON.stringify(R.g); if (!same || !myTurn()) rkDrop();   // 牌局沒變（只是有人連線、換名字），排到一半的牌和選好的都要留著
    S.view = 'game'; if (!same) { S.d = null; if (!myTurn() || R.g.t !== 'b2') S.sel.clear(); }
    if (STG(R.g)) { vDrama(isNew); drTick(); } else { vGame(isNew); if (!isNew && old.g.n !== R.g.n) effects(old.g, R.g); schedule(); nag(isNew); }
  }
  if (R.g?.t === 'du' && old?.g?.t === 'du' && old.t0 === R.t0 && old.g.rd === R.g.rd && old.g.ph === 'intro' && R.g.ph !== 'intro') R.g.m?.it?.forEach((x, i) => { const p = x && S.profs.find(p => p.id === R.seats[R.g.d[i]].id); if (p) Shop.use(p, DUIT[R.g.k]); });   // 帶上場的道具，開打就用掉
  shareVoice(); shareRec(600); noteGame(R); payGame(R);
}
function gotP(id, o) {
  o = okSeat(clean(o)); const old = S.P[id]; S.P[id] = o; if (o.off) { if (!old?.off) S.offAt[id] = Date.now(); } else delete S.offAt[id]; if (!S.R || id === me().id) return;
  if (o.e && (!old || old.e?.k !== o.e.k) && Date.now() - o.e.k < 9000) emote(id, o.e.i);
  if (o.fd && o.fd !== old?.fd && Date.now() - o.fd < 9000) yum(id);
  if (S.R.status === 'lobby') hostSync(); else if (!old || old.off !== o.off || old.left !== o.left) { if (o.left && !old?.left) toast(o.name + ' 離開了，電腦先代打'); strip(); acts(); schedule(); }
}
const NEXTAV = R => range(8).find(i => !R.seats.some(s => s.av === i)) ?? 0;
const bot = R => { const a = NEXTAV(R); return { id: 'bot' + rid(), name: CAST[a].name, av: a, ai: 1 }; };
function mergeSeats(N) {   // 把新加入的人排進座位，沒位子就換掉電腦
  const max = GAMES[N.game].max; let ch = false; N.seats = N.seats.filter(s => { const gone = !s.ai && S.P[s.id]?.left; ch ||= gone; return !gone; });
  for (const [id, p] of Object.entries(S.P)) {
    if (p.left) continue; const s = N.seats.find(x => x.id === id);
    if (s) { if (s.name !== p.name || s.av !== p.av) { s.name = p.name; s.av = p.av; ch = true; } continue; }
    if (p.off) continue; if (N.seats.length >= max) { const b = N.seats.findLastIndex(x => x.ai); if (b < 0) continue; N.seats.splice(b, 1); }
    N.seats.push({ id, name: p.name, av: p.av }); ch = true; Snd.fx('turn');
  }
  return ch;
}
function hostSync() { const R = S.R; if (!R || S.net.local || R.status !== 'lobby' || !isHost()) return; const N = clone(R); if (mergeSeats(N)) commit(N); }
const freshR = (code, seats) => ({ code, game: S.game, opt: { lv: 1, far: false, dr: -1, hf: disk.get('hf', 0) }, status: 'lobby', host: me().id, seats, g: null, seq: 1, by: '', at: Date.now(), round: 0, sc: {} });
const seatOf = p => ({ id: p.id, name: p.name || CAST[p.av].name, av: p.av });
function local(kind) {
  leaveQuiet(); S.net = { local: true, put() { }, close() { }, ok: () => true }; S.P = {}; S.code = null;
  const R = freshR('', [seatOf(me())]); if (kind === 'solo') while (R.seats.length < (GAMES[S.game].solo || GAMES[S.game].min === 4 || S.game === 'dr' || S.game === 'ai' ? GAMES[S.game].solo || 4 : 3)) R.seats.push(bot(R)); else { const q = S.profs[1]; R.seats.push(q ? seatOf(q) : { id: 'loc' + rid(), name: CAST[NEXTAV(R)].name, av: NEXTAV(R) }); }
  applyR(R);
}
const onNet = (kind, id, o) => { try { if (kind !== 's' && kind !== 'r') S.seen[id] = Date.now(); if (kind === 'b') return gotBeat(id, o); if (kind === 's') { const R = clean(o); if (!R?.seats || !GAMES[R.game]) return; R.seats = R.seats.map(okSeat); if (S.net) { const was = S.R?.seq; applyR(R); if (S.R && !S.net.local && (S.R.seq !== was || R.by !== me().id) && !document.hidden) S.net.beat?.({ n: S.R.seq, b: S.R.by }); } else S.first = R; } else if (kind === 'p') gotP(id, o); else if (kind === 'a') { if (S.A) { S.A[id] = clean(o); if (STG(S.R?.g)) drTick(); else if (S.R?.g?.t === 'du') duGot(); else rkGot(id, S.A[id]); } } else if (kind === 'z') duLive(id, o); else if (kind === 'v') gotVoice(id, o); else if (kind === 'r' && Array.isArray(o?.m)) { if (addRecs(o.m) + Shop.merge(o.w)) { if (S.R && S.view === 'lobby') vLobby(); shareRec(2500); } } } catch (e) { console.warn(e); } };
const onLink = up => { S.link = up; if (up && S.net) S.net.put('p', me().id, pl()); if (S.view === 'game' && S.R && !STG(S.R.g)) acts(); clearTimeout(S.lnT); if (!up) S.lnT = setTimeout(() => S.net && !S.net.local && S.net.up?.() === false && toast('連線中斷，正在重新連線…'), 1200); };
async function host() {
  leaveQuiet(); toast('正在開房…', 9000); let net, code, err; S.P = {}; S.first = null; lineReset(); const seg = inClaude ? [Math.random() * 8 | 0] : [Math.random() * 4 | 0, 4 + (Math.random() * 4 | 0)];
  for (const d of seg) { code = (d + 1) + String(Math.random() * 1e5 | 0).padStart(5, '0'); try { net = await openNet(code, pl(), onNet, onLink); break; } catch (e) { err = e; } }
  if (!net) return toast(err instanceof Oops ? err.message : '開房失敗，請再試一次', 4000); $('#toast').hidden = true;
  S.net = net; S.code = code; S.link = true; const R = freshR(code, [seatOf(me())]); net.put('p', me().id, pl()); net.put('s', '0', R); applyR(R); if (inClaude) sweepRooms().catch(() => { });
}
async function enter(code, saved) {
  leaveQuiet(); S.P = {}; S.first = null; S.R = null; lineReset(); const net = await openNet(code, pl(), onNet, onLink);
  for (let i = 0; i < (saved ? 45 : 80) && !S.first; i++) { if (i % 15 === 14) net.ask?.(); await new Promise(r => setTimeout(r, 100)); }
  if (!S.first && saved?.code === code) { S.first = saved; net.put('s', '0', saved); }   // 大家都重開過：用這支手機存的牌局接著玩
  if (!S.first) { net.close(); throw new Oops(inClaude ? '找不到這個房間，請確認房號' : '找不到這個房間，請確認房號和家庭密碼'); }
  S.net = net; S.code = code; S.link = true; net.put('p', me().id, pl()); applyR(S.first);
}
function leaveQuiet() { drStop(); duStop(); rkDrop(); S.A = {}; clearTimeout(S.drT); clearTimeout(S.aiT); clearTimeout(S.nagT); if (S.net && !S.net.local) S.net.put('p', me().id, { ...pl(), left: 1 }); S.net?.close(); S.net = null; S.R = null; S.e = null; $('#bub').innerHTML = $('#cut').innerHTML = ''; xfStop(); document.querySelectorAll('.petal').forEach(x => x.remove()); }
const leave = () => { leaveQuiet(); disk.set('last', null); S.view = 'home'; history.replaceState?.(null, '', '#'); vHome(); };
function startGame() {
  const R = clone(S.R), G = GAMES[R.game]; if (!S.net.local) mergeSeats(R); while (R.seats.length < G.min) R.seats.push(bot(R)); R.seats = R.seats.slice(0, G.max);
  const was = R.g; R.opt.fst = was?.t === 'gm' && was.over && was.win >= 0 ? was.team[1 - was.win][0] : -1; R.opt.tb = S.net.local && R.seats.filter(s => !s.ai).length > 1 ? 1 : 0; R.g = G.init(R.seats.length, R.opt); if (R.game === 'dr') R.opt.prev = R.g.sc; R.status = 'play'; R.round++; R.t0 = Date.now(); Snd.fx('place'); commit(R);
}
function play(a) {
  const R = S.R; if (!S.net.ok()) { toast('連線中斷，正在重新連線…'); return false; } if (S.net.up?.() === false) toast('網路斷了，連上就會自動送出這一步');
  try { const g = GAMES[R.game].act(R.g, R.g.turn, a), N = { ...clone(R), g }; if (g.over) R.seats.forEach((s, i) => N.sc[s.id] = (N.sc[s.id] || 0) + g.pts[i]); S.sel.clear(); S.d = null; commit(N); return true; }
  catch (e) { if (!(e instanceof Oops)) throw e; Snd.fx('bad'); toast(e.message); return false; }
}
function schedule() {   // 電腦（或離線代打）出手
  if (STG(S.R?.g)) return drTick();
  clearTimeout(S.aiT); clearInterval(S.clT); if (S.R?.g?.t === 'du') return; const R = S.R, g = R?.g; if (!g || g.over || R.status !== 'play') return;
  if (g.t === 'mj' && g.ph === 'claim' && myTurn() && !S.net.local) { const end = Date.now() + LIM.claim * (g.q[0].o.hu ? 2.5 : S.big ? 1.5 : 1), f = () => { if (S.R !== R) return clearInterval(S.clT); const n = Math.ceil((end - Date.now()) / 1e3), e = $('#mjcd'); if (e) e.textContent = `（${Math.max(0, n)}）`; if (n <= 0) { clearInterval(S.clT); play({ pass: 1 }); } }; f(); S.clT = setInterval(f, 500); }
  if (g.ph === 'sum') { if (!S.net.local) S.aiT = setTimeout(() => S.R === R && play({ next: 1 }), 30e3 + (isHost() ? 0 : 6000 + mySeat() * 2500)); return; } const seat = R.seats[g.turn], seq = R.seq;
  if (!isBot(seat)) { if (!S.net.local && g.turn !== mySeat()) S.aiT = setTimeout(acts, Math.max(500, LIM.stuck + 1000 - (Date.now() - Math.max(R.at, busyAt())))); return; }
  const wait = (isHost() ? 0 : 5000 + mySeat() * 2500) + (g.ph === 'claim' ? 450 : 850) + (QB(g) ? xqMs(g) - 300 : (g.fx ? 1900 : 0) + (g.t === 'cc' && g.last ? g.last.path ? g.last.path.length * 190 : 1200 : 0)), t0 = Date.now();
  const go = () => { if (S.R?.seq !== seq) return; if (Snd.waiting && Date.now() - t0 < wait + 3500) return S.aiT = setTimeout(go, 200); botMove(); }; S.aiT = setTimeout(go, wait);
}
const botMove = () => { const { R } = S, g = R.g; play(GAMES[R.game].ai(g, g.turn, R.opt.lv)); };

/* ---- 房間畫面 ---- */
function vLobby() {
  const R = S.R, h = isHost(), G = GAMES[R.game], loc = S.net.local, link = !inClaude && location.protocol.startsWith('http') ? location.origin + location.pathname + '?openExternalBrowser=1#r' + R.code + '.' + encodeURIComponent(famNorm(disk.get('fam', ''))) : '';
  const txt = `來玩${G.name}！房號 ${R.code}` + (link ? '\n' + link : '，打開「阿米桌遊社」輸入房號就能加入');
  app.innerHTML = `<main class="lobby"><div class="bar"><button class="ib" data-a="leave" aria-label="離開">${ic('back')}</button><h2>${loc ? '準備開始' : '等家人加入'}</h2><button class="ib" data-a="rules" aria-label="玩法">${ic('help')}</button><button class="ib" data-a="sound" aria-label="設定">${ic('set')}</button></div>
  ${loc ? '' : `<section class="panel" style="text-align:center;display:grid;gap:10px;justify-items:center"><p class="mut">房號</p><div class="code">${esc(R.code)}</div><div class="row" style="justify-content:center"><button class="btn s" data-a="copy" data-v="${esc(txt)}">${ic('copy')}${link ? '複製連結' : '複製房號'}</button><a class="btn s" style="background:#61a886" target="_blank" rel="noopener" href="https://line.me/R/share?text=${encodeURIComponent(txt)}">${ic('send')}用 LINE 傳</a></div>${inClaude ? '' : `<p class="mut">家庭密碼：<b style="color:var(--ink);font-size:17px">${esc(disk.get('fam', ''))}</b><br>點連結進來的人不用輸入。連結含密碼，只傳給家人就好。</p>`}</section>`}
  <div class="tabs four">${Object.keys(GAMES).map(k => `<button data-a="game" data-v="${k}" style="--c:${GINFO[k].c};--t:${GINFO[k].t}" aria-pressed="${k === R.game}" ${h ? '' : 'disabled'}>${GAMES[k].name}</button>`).join('')}</div>
  <section class="panel" style="display:grid;gap:14px"><div class="row"><h3 class="grow">座位 ${R.seats.length}／${G.max}</h3>${G.min === 4 && R.seats.length < 4 ? '<span class="mut">空位開始時由電腦補上</span>' : ''}</div><div class="seats">
  ${R.seats.map((s, i) => { const rk = real(s) ? rankOf(s) : null; return `<div class="st"><button class="st" ${loc && !s.ai ? `data-a="seatname" data-v="${i}"` : 'disabled style="color:inherit"'}>${pav(s)}<b>${esc(s.name)}</b><small>${s.ai ? '電腦' : s.id === R.host && !loc ? '房主' + (rk ? '・' + rk.pt : '') : loc ? '點我改名' : rk ? `${Lad.TIER[Lad.tier(rk.pt)][0]} ${rk.pt}` : voiceCount(s.id) ? '有本人語音' : '已加入'}</small></button>${h && s.id !== me().id ? `<button class="x" data-a="kick" data-v="${i}" aria-label="移除 ${esc(s.name)}">${ic('x')}</button>` : ''}</div>`; }).join('')}
  ${h && R.seats.length < G.max ? `${loc ? `<button class="st" data-a="addp"><span class="add">${ic('plus')}</span><b>加一位家人</b><small>同一台玩</small></button>` : ''}<button class="st" data-a="addbot"><span class="add">${ic('plus')}</span><b>加電腦</b><small>補位</small></button>` : ''}</div></section>
  ${R.game === 'du' ? duPick(R, h) : ''}
  ${R.game === 'xq' ? `<section class="panel"><h3>全盤還是半盤？</h3><div class="hfs">${[['全盤', '一般象棋'], ['半盤', '暗棋，翻開來玩']].map(([a, b], i) => `<button data-a="hf" data-v="${i}" aria-pressed="${!!R.opt.hf === !!i}" ${h ? '' : 'disabled'}>${hfPic(i)}<span><b class="${brush(a)}">${a}</b><small>${b}</small></span></button>`).join('')}</div></section>` : ''}
  ${R.game === 'dr' ? `<section class="panel"><h3>選一部短劇</h3><div class="scs">${[-1, ...range(SCRIPTS.length).sort((a, b) => scRank(b) - scRank(a))].map(i => { const x = SCRIPTS[i], on = (R.opt.dr ?? -1) === i; return `<button data-a="drs" data-v="${i}" aria-pressed="${on}" ${h ? '' : 'disabled'}>${x ? scene(x.eps[0].bg) + `<svg class="fo" viewBox="0 0 120 120"><use href="#np${x.foe}"/></svg>${x.nw ? '<em>新</em>' : ''}` : '<b class="qq">？</b>'}<span><b>${x ? x.title : '隨機'}</b><small>${x ? x.tag : '讓命運決定'}</small></span></button>`; }).join('')}</div></section>` : ''}
  ${h ? `<section class="panel" style="padding-block:8px">${sw('lv', R.opt.lv, '電腦認真打', R.game === 'dr' || R.game === 'ai' ? '關掉後電腦放水，過關標準也變低' : '關掉會放水，適合小朋友和長輩')}${R.game === 'du' ? sw('dn', R.opt.dn !== 1, '先贏三場', '關掉就是一場定勝負') + (loc && humans() > 1 ? '' : sw('ditm', R.opt.it, '道具賽', '每場可以帶一個商店買的道具；有金幣，但不算天梯')) : ''}${R.game === 'cc' ? sw('far', R.opt.far, '超級跳', '中間隔一樣多的空格也能跳') : ''}${R.game === 'mj' ? sw('len', R.opt.len !== false, '打一圈', '四個人都當過莊才結束；關掉就是一局定勝負') : ''}</section><button class="btn p" style="min-height:62px;font-size:21px" data-a="start">開始${R.game === 'xq' && R.opt.hf ? '半盤（暗棋）' : G.name}</button>` : '<p class="say">等房主按開始…</p>'}</main>`;
}

/* ---- 牌桌 ---- */
function vGame(fresh) {
  const R = S.R, g = R.g, key = R.code + '|' + R.round + '|' + g.t;
  if (fresh || S.skel !== key) {
    S.skel = key; S.ccView = null;
    app.innerHTML = `<main class="play ${g.t === 'rk' ? 'rkp' : g.t === 'mj' ? 'mjp' : QB(g) ? 'xqp' : g.t === 'du' ? 'dup' : ''}"><div class="bar"><button class="ib" data-a="askleave" aria-label="離開">${ic('back')}</button><h2>${QB(g) ? xqName(g) : GAMES[g.t].name}${R.code ? '・' + esc(R.code) : ''}</h2>${S.net.local ? '' : `<button class="ib" data-a="emo" aria-label="喊話">${ic('chat')}</button>`}<button class="ib" data-a="rules" aria-label="玩法">${ic('help')}</button><button class="ib" data-a="sound" aria-label="設定">${ic('set')}</button></div><div class="strip" id="strip"></div><div class="${QB(g) ? 'xq' : OPEN(g.t) ? g.t : 'felt ' + g.t}" id="board"></div><div class="acts" id="acts"></div></main>`;
  }
  strip(); board(); if (hfWait(g)) strip(); acts();   // 第一顆還在翻，先不要講是什麼色
  if (curtain()) setTimeout(() => { if (S.R !== R || !curtain()) return; const s = R.seats[g.turn]; dlg(`<div class="mic"><div style="width:120px">${pav(s, 'h')}</div><h2>換 ${esc(s.name)} 了</h2><p class="mut">把手機交給 ${esc(s.name)}，其他人先別偷看</p><button class="btn p" data-a="reveal">我是 ${esc(s.name)}，開始</button></div>`); }, fresh ? 0 : g.fx ? 2000 : 450);
  if (g.over && S.shownEnd !== R.round) { S.shownEnd = R.round; setTimeout(() => S.R?.round === R.round && S.R.g?.over && S.endBy !== R.t0 && vEnd(), fresh ? 0 : g.t === 'mj' ? 12e3 : g.t === 'du' ? duEndMs() : QB(g) ? xqMs(g) + 1300 : 2300); }
}
function strip() {
  const el = $('#strip'), R = S.R, g = R?.g; if (!el || !g) return; if (g.t === 'mj') return $('#board').innerHTML ? bMJ() : 0; const m = mySeat();
  el.innerHTML = R.seats.map((s, i) => { const sd = QB(g) ? g.hf && (!g.set || (g.last?.first && XF.on)) ? -1 : XQ.seatSide(g, i) : 0, n = g.t === 'du' ? (g.ph === 'show' && DV.busy > Date.now() && g.d[g.w] === i ? g.sc[i] - 1 : g.sc[i]) + ' 勝' : g.t === 'ai' ? g.pt[i] + ' 分' : g.t === 'dr' ? g.pt[i] + ' 萬' : g.t === 'cc' ? g.out?.includes(i) ? '認輸了' : CC.inGoal(g, i) + '／10' : QB(g) ? sd < 0 ? '還沒定色' : sideName(g, sd) + (g.hf && R.seats.length < 3 ? ' ' + BQ.left(g, sd) + ' 顆' : '') : bkTag(s) + g.hands[i].length + ' 張', hot = g.t === 'b2' && g.hands[i].length <= 2; const p = S.P[s.id], rank = g.rank?.indexOf(i) ?? -1;
    return `<div class="seat ${g.t === 'b2' && B2.isOut(g, i) ? 'out' : g.out?.includes(i) ? 'out quit' : ''} ${!g.over && (g.t === 'du' && !(g.ph === 'play' && DUK[g.k].tb) ? g.d.includes(i) : g.turn === i) ? 'on' : ''} ${STG(g) && !g.over && g.sub[i] ? 'done' : ''} ${g.t === 'dr' && !g.over && g.hold === i && g.ph !== 'show' ? 'held' : ''} ${p?.off ? 'off' : ''}" data-s="${i}">${pav(s, g.over ? (g.rank[0] === i ? 'h' : '') : '')}${ktTag(s)}${g.t === 'du' && g.d.includes(i) ? `<i class="pc" style="background:${DUC[g.d.indexOf(i)]}"></i>` : g.t === 'cc' ? `<i class="pc" style="background:${PC[i]}"></i>` : g.t === 'gm' ? `<i class="xs1">${gsv(1 + sd, 'n')}</i>` : g.t === 'xq' ? `<i class="xs1">${qp(sd < 0 ? 16 : 1 + 8 * sd)}</i>` : ''}${g.t === 'dr' && g.sus[i] ? `<i class="susn" aria-label="被指 ${g.sus[i]} 次">${g.sus[i]}</i>` : ''}<span class="nm">${i === m && !(S.net.local && humans() > 1) ? '你' : esc(s.name)}</span><span class="mt ${hot ? 'hot' : ''}">${g.t === 'cc' && rank >= 0 && !g.out?.includes(i) ? '第 ' + (rank + 1) + ' 名' : away(s.id) ? '電腦代打' : p?.off ? '離線' : quiet(s.id) ? '訊號不穩' : n}</span></div>`; }).join('');
}
const hfPic = i => i ? `<svg viewBox="0 0 120 72">${`<rect width="120" height="72" fill="#e9bd72"/>` + ink('M30 0V72M60 0V72M90 0V72M0 36H120', 2.4, .8, .8)}${[16, 16, 1, 16, 12, 16, 16, 7].map((p, k) => `<use href="#qp${p}" x="${k % 4 * 30 + 2}" y="${(k >> 2) * 36 + 5}" width="26" height="26"/>`).join('')}</svg>` : `<svg viewBox="0 0 120 72"><rect width="120" height="72" fill="#e9bd72"/><path d="M0 30H120V44H0Z" fill="#8fb7bd"/>${ink('M12 0V30M36 0V30M60 0V30M84 0V30M108 0V30M12 44V72M36 44V72M60 44V72M84 44V72M108 44V72M0 8H120M0 30H120M0 44H120M0 66H120', 2.2, .8, .8)}${[[13, 36, 8], [9, 60, 8], [12, 84, 8], [15, 60, 30], [6, 36, 44], [7, 60, 44], [5, 36, 66], [1, 60, 66], [4, 84, 66]].map(([p, x, y]) => `<use href="#qp${p}" x="${x - 11}" y="${y - 11}" width="22" height="22"/>`).join('')}</svg>`;
// 認輸：棋類都有，不用等輪到自己。同一台輪流玩的時候，只有輪到的人能按，才知道是誰認輸
const canRes = () => { const R = S.R, g = R?.g, s = mySeat(); return !!g && g.t !== 'du' && OPEN(g.t) && !g.over && R.status === 'play' && s >= 0 && !R.seats[s].ai && !g.out?.includes(s) && !(g.t === 'cc' && g.rank.includes(s)) && !(S.net.local && humans() > 1 && !myTurn()); };
const resBtn = () => canRes() ? `<button class="btn s" data-a="resign">${ic('flag')}認輸</button>` : '';
const resEnd = s => { const { R } = S, g = R.g; return g.t === 'cc' && R.seats.length > 2 && !R.seats.some((x, i) => i !== s && !isBot(x) && !g.rank.includes(i) && !g.out?.includes(i)); };   // 認輸之後只剩電腦在下，就直接結束
const board = () => ({ cc: bCC, rk: bRK, b2: bB2, mj: bMJ, xq: bXQ, gm: bXQ, du: bDU })[S.R.g.t]();
function acts() {
  if (STG(S.R?.g)) return; if (RD && S.R?.g?.t === 'rk') return void (S.late = 1);
  const el = $('#acts'), R = S.R, g = R?.g; if (!el || !g) return; const s = R.seats[g.turn], mine = myTurn();
  if (g.over) return void (el.innerHTML = `<div class="row"><button class="btn y" data-a="end">${g.t === 'mj' && g.len ? '看這一圈的成績' : '看結果'}</button></div>`);
  const stuck = !mine && !S.net.local && !isBot(s) && (S.P[s.id]?.off || Date.now() - Math.max(R.at, busyAt()) > LIM.stuck) && mySeat() >= 0 ? `<button class="btn s y" data-a="sub">請電腦幫 ${esc(s.name)} 出這一手</button>` : '';
  const qs = quiet(s.id), who = mine ? '' : S.net.up?.() === false ? '你的網路斷了，正在重新連線…' : qs ? `${esc(s.name)} ${S.P[s.id]?.off ? '離開畫面了' : '的網路斷了'}，${qs} 秒後電腦代打` : g.out?.includes(mySeat()) ? '你認輸了，等其他人下完' : mySeat() < 0 ? `觀戰中，輪到 ${esc(s.name)}` : Date.now() - busyAt() < 14e3 ? `${esc(s.name)} 正在排牌…` : `等 ${esc(s.name)} ${OPEN(g.t) ? '走棋' : '出牌'}…`;
  if (g.t === 'du') return void (el.innerHTML = aDU(mine, stuck, (a, t, c = '', off) => `<button class="btn ${c}" data-a="${a}" ${off ? 'disabled' : ''}>${t}</button>`));
  el.innerHTML = ({ cc: aCC, rk: aRK, b2: aB2, mj: aMJ, xq: aXQ, gm: aXQ })[g.t](mine, who, stuck); if (g.t === 'rk') rkSize($('#board'));   // 手牌畫好了，桌面剩多高才確定
}

/* 跳棋 */
const U = 24, XY = (i, k) => { const [x, , z] = CC.cells[CC.R[(6 - k) % 6][i]]; return [(x + z / 2) * U, z * U * .8660254]; };
function bCC() {
  const { R } = S, g = R.g, m = mySeat(), k = S.net.local && humans() > 1 || m < 0 ? g.home[0] : g.home[m], el = $('#board');
  if (S.ccView !== k) {
    S.ccView = k; const tri = h => { const a = CC.homes[h].map(c => XY(c, k)), cx = sum(a.map(p => p[0])) / 10, cy = sum(a.map(p => p[1])) / 10, far = a.map(p => [p, (p[0] - cx) ** 2 + (p[1] - cy) ** 2]).sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => x[0]); return far.map(p => p.join()).join(' '); };
    const lines = []; CC.cells.forEach((p, i) => CC.cells.forEach((q, j) => { if (j > i && Math.max(...p.map((v, n) => Math.abs(v - q[n]))) === 1) lines.push('M' + XY(i, k) + 'L' + XY(j, k)); }));
    el.innerHTML = `<svg viewBox="-190 -190 380 380" id="cc"><circle cy="7" r="181" fill="${LINE}"/><circle r="181" fill="#fffaf0" stroke="${LINE}" stroke-width="4"/><circle r="171" fill="#dde4de"/>
    ${range(6).map(h => { const s = g.home.indexOf(h); return `<polygon points="${tri(h)}" fill="${s >= 0 ? PC[s] : '#fffaf0'}" stroke="${s >= 0 ? PC[s] : '#fffaf0'}" stroke-width="32" stroke-linejoin="round" opacity="${s >= 0 ? .42 : .8}"/>`; }).join('')}
    <polygon points="${range(6).map(i => [Math.cos(i * Math.PI / 3) * U * 4, Math.sin(i * Math.PI / 3) * U * 4].join()).join(' ')}" fill="#fffaf0" stroke="#fffaf0" stroke-width="30" stroke-linejoin="round"/>
    <path d="${lines.join('')}" stroke="#95b3ba" stroke-width="1.600"/>${CC.cells.map((_, i) => { const [x, y] = XY(i, k); return `<circle cx="${x}" cy="${y}" r="7" fill="#fffaf0" stroke="#709aa7" stroke-width="1.800"/>`; }).join('')}
    ${m >= 0 && !(S.net.local && humans() > 1) ? `<polygon points="${tri((g.home[m] + 3) % 6)}" fill="none" stroke="${PC[m]}" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round"/>` : ''}<g id="ccd"></g><g id="ccp">${g.p.map((a, s) => a.map((_, i) => `<g class="pcg" id="p${s}_${i}"><g class="ball">${marble(0, 0, 10.4, PC[s])}</g></g>`).join('')).join('')}</g></svg>`;
    S.ccN = null;
  }
  const anim = S.ccN != null && S.ccN < g.n && g.last; if (S.ccN !== g.n) { S.ccA?.forEach(a => a.cancel()); S.ccA = null; }
  g.p.forEach((a, s) => a.forEach((c, i) => { const [x, y] = XY(c, k); $(`#p${s}_${i}`).setAttribute('transform', `translate(${x} ${y})`); }));
  for (const s of g.out || []) range(10).forEach(i => {   // 認輸的人棋子收走；剛認輸就讓它們一顆一顆飛出去
    const e = $(`#p${s}_${i}`); if (!e) return; if (!anim || g.last.k !== 'res' || g.last.s !== s || matchMedia('(prefers-reduced-motion:reduce)').matches) return void (e.style.display = 'none');
    const [x, y] = XY(S.ccP[s][i], k), r = Math.hypot(x, y) || 1, a = e.firstChild.animate([{ transform: 'none' }, { transform: `translate(${-x / r * 14}px,${-y / r * 14}px) scale(1.25)`, offset: .3, easing: 'ease-in' }, { transform: `translate(${x / r * 260}px,${y / r * 260}px) rotate(500deg) scale(.7)` }], { duration: 620, delay: i * 55, fill: 'forwards' }); e.parentNode.append(e); (S.ccA ||= []).push(a); a.onfinish = a.oncancel = () => { e.style.display = 'none'; }; setTimeout(() => Snd.fx('hop'), i * 55 + 180);
  });
  if (anim && g.last.path) {
    const { s, i, path, sw } = g.last, e = $(`#p${s}_${i}`), pts = path.map(c => XY(c, k)), end = XY(g.p[s][i], k); e.parentNode.append(e);
    const fr = []; pts.forEach((p, n) => { if (n) { const q = pts[n - 1]; fr.push({ transform: `translate(${(p[0] + q[0]) / 2 - end[0]}px,${(p[1] + q[1]) / 2 - end[1] - (path.length > 2 || Math.hypot(p[0] - q[0], p[1] - q[1]) > U * 1.5 ? 15 : 0)}px) scale(1.2)` }); } fr.push({ transform: `translate(${p[0] - end[0]}px,${p[1] - end[1]}px) scale(1)` }); });
    const mv = e.firstChild.animate(fr, { duration: (path.length - 1) * 190 + 40, easing: 'linear', fill: sw ? 'forwards' : 'none' }); S.ccA = [mv];
    if (sw && S.ccP) g.p.forEach((a, q) => a.forEach((c, n) => {   // 完賽換位：等特寫播完，再讓棋子滑過去
      const me = q === s && n === i, was = me ? path.at(-1) : S.ccP[q][n]; if (was === c) return; const [x, y] = XY(c, k), [u, v] = XY(was, k), el = $(`#p${q}_${n}`), at = `translate(${u - x}px,${v - y}px) scale(1)`; el.parentNode.append(el);
      const an = el.firstChild.animate([{ transform: at }, { transform: `translate(${(u - x) / 2}px,${(v - y) / 2}px) scale(1.5)` }, { transform: 'none' }], { duration: 800, delay: (path.length - 1) * 190 + 1500, easing: 'ease-in-out', fill: me ? 'none' : 'backwards' }); S.ccA.push(an); if (me) an.onfinish = () => mv.cancel();
    })); pts.slice(1).forEach((_, n) => setTimeout(() => Snd.fx('hop'), n * 190 + 120));
  }
  S.ccN = g.n; S.ccP = g.p; dots();
}
function dots() {
  const g = S.R.g, k = S.ccView, from = S.sel.size ? [...S.sel][0] : null, d = $('#ccd'); if (!d) return; let h = '';
  if (from == null) for (const c of tips() || []) { const [x, y] = XY(c, k); h += `<circle class="hint" cx="${x}" cy="${y}" r="14.5" fill="var(--yel)" stroke="${LINE}" stroke-width="1.500"/>`; }
  if (g.last?.path) h += `<path d="M${g.last.path.map(c => XY(c, k)).join('L')}" fill="none" stroke="${PC[g.last.s]}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>`;
  if (from != null) { const [x, y] = XY(from, k); h += `<circle cx="${x}" cy="${y}" r="15" fill="var(--yel)" stroke="${LINE}" stroke-width="2.500"/>` + [...CC.moves(g, g.turn, from).keys()].map(c => { const [a, b] = XY(c, k), t = S.hintTo === c; return `<circle class="${t ? 'hint' : ''}" cx="${a}" cy="${b}" r="${t ? 11 : 8.5}" fill="${t ? 'var(--red)' : 'var(--yel)'}" stroke="${LINE}" stroke-width="2.200"/>`; }).join(''); }
  d.innerHTML = h;
}
function tapCC(e) {
  if (!myTurn()) return; const svg = $('#cc'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), g = S.R.g;
  let best = -1, bd = 17; CC.cells.forEach((_, i) => { const [x, y] = XY(i, S.ccView), d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = i; } }); if (best < 0) return;
  if (g.p[g.turn].includes(best)) { const same = S.sel.has(best); S.sel.clear(); S.hintTo = null; if (!same) { S.sel.add(best); if (!CC.moves(g, g.turn, best).size) toast('這顆現在不能動'); } Snd.fx('tap'); dots(); acts(); }
  else if (S.sel.size) { const from = [...S.sel][0]; if (CC.moves(g, g.turn, from).has(best)) play({ from, to: best }); else { Snd.fx('bad'); toast('跳不到那裡，黃色圓點才可以'); } }
}
const aCC = (mine, who, stuck) => { const s = S.R.seats[S.R.g.turn]; return `<p class="say">${mine ? (S.net.local && humans() > 1 ? '輪到 ' + esc(s.name) + '：' : '輪到你：') + (S.sel.size ? '點黃色圓點放下' : S.big ? '點發亮的棋子' : '點一顆棋子') : who}</p><div class="row">${mine ? `<button class="btn s" data-a="hint">${ic('bulb')}提示</button>` : stuck}${resBtn()}</div>`; };

/* 大老二 */
const card = (c, cls = '', tag = 'button') => { const r = B2.rk(c), s = B2.su(c), f = B2.FACE[r], m = { 8: 1, 9: 0, 10: 5 }[r]; return `<${tag} class="card ${s === 1 || s === 2 ? 'rd' : ''} ${cls}" data-id="${c}" aria-label="${WTXT['u' + s]} ${f}"><span class="ix">${f}<svg viewBox="0 0 24 24"><use href="#su${s}"/></svg></span>${m != null ? av(m) : `<svg class="mid" viewBox="0 0 24 24"><use href="#su${s}"/></svg>`}</${tag}>`; };
const kname = cs => { const k = B2.kind(cs); return k ? (k.k === 1 ? WTXT['u' + B2.su(cs[0])] + ' ' + B2.FACE[B2.rk(cs[0])] : k.k === 2 ? '一對 ' + B2.FACE[B2.rk(cs[0])] : B2.NAME[k.k]) : ''; };
function bB2() {
  const g = S.R.g, top = g.top, el = $('#board'); S.pile ??= []; const key = top?.cards.join();
  if (!top) S.pile = []; else if (S.pile.at(-1)?.key !== key) S.pile.push({ key, c: top.cards, z: Math.random() });
  const p = S.pile.slice(-3); el.innerHTML = `<div class="pile">${p.map((x, i) => i < p.length - 1 ? `<div class="fan old" style="--dx:${(x.z - .5) * 150}px;--dy:${i ? -62 : -84}px;--rz:${(x.z - .5) * 34}deg">${x.c.map(c => card(c, '', 'span')).join('')}</div>` : `<div class="fan now">${x.c.map(c => card(c, '', 'span')).join('')}</div>`).join('')}${top ? `<span class="tag">${esc(S.R.seats[top.s].name)}：${kname(top.cards)}</span>` : `<p class="empty" style="color:#fffaf0">${g.first ? '有梅花 3 的人先出' : '新的一輪，任何牌型都可以'}</p>`}</div>`;
}
function aB2(mine, who, stuck) {
  const g = S.R.g, s = mySeat(), h = s >= 0 && !curtain() ? [...g.hands[s]].sort((a, b) => S.sort === 'n' ? a - b : B2.su(a) - B2.su(b) || a - b) : [], per = innerWidth >= 640 ? 13 : S.big ? 5 : 7, cut = Math.ceil(h.length / Math.ceil(h.length / per)) || 1, sel = [...S.sel], k = B2.legal(g, s, sel), tp = tips();
  const rows = range(Math.ceil(h.length / cut)).map(i => h.slice(i * cut, i * cut + cut));
  return `<p class="say">${mine ? sel.length ? (B2.kind(sel) ? kname(sel) + (k ? '' : g.first && !sel.includes(0) ? '，第一手要有梅花 3' : '，壓不過') : '還不成牌型') : tp && !tp.size ? '沒有牌壓得過，按 PASS' : g.top ? '壓過它，或 PASS（這輪就不能再出）' : '輪到你先出' : who}</p>${rows.length ? `<div class="hand">${rows.map(r => `<div class="hrow" style="--n:${Math.max(2, cut)}">${r.map(c => card(c, S.sel.has(c) ? 'sel' : tp && !tp.has(c) ? 'no' : '')).join('')}</div>`).join('')}</div>` : ''}
  <div class="row">${s < 0 || !h.length ? '' : `<button class="btn s" data-a="sort">${S.sort === 'n' ? '排花色' : '排點數'}</button>`}${mine ? `<button class="btn s" data-a="hint">${ic('bulb')}提示</button><button class="btn s y" data-a="pass" ${g.top ? '' : 'disabled'}>PASS</button><button class="btn s p" data-a="throw" ${k ? '' : 'disabled'}>出牌</button>` : stuck}</div>`;
}

/* ---- 演出 ---- */
function bubble(i, t) { const el = $(`[data-s="${i}"]`); if (!el) return; const r = el.getBoundingClientRect(), b = document.createElement('div'); b.className = 'bb'; b.textContent = t; const up = el.closest('.zb'); b.classList.toggle('up', !!up); b.style.top = (up ? r.top - 46 : r.bottom + 6) + 'px'; $('#bub').append(b); const w = b.offsetWidth / 2 + 6; b.style.left = Math.max(w, Math.min(innerWidth - w, r.left + r.width / 2)) + 'px'; setTimeout(() => b.remove(), 1900); }
const CUTC = ['#eaa18f', '#8aacb5', '#e7b347', '#da905c', '#749da9', '#9bb7bd', '#cda4b4', '#6aac8b'];
function cutin(seat, t, mood) { const x = seat.ai ? '' : photo(seat, 'x'), el = document.createElement('div'); el.className = 'cutin' + (x ? ' real' : '') + (t.length > 6 ? ' long' : ''); el.style.setProperty('--cb', CUTC[seat.av]); el.style.setProperty('--n', t.length);
  el.innerHTML = (x ? `<div class="shot"><img alt="" src="data:image/jpeg;base64,${x}"></div>` : av(seat.av, mood)) + `<b class="${brush(t)}">${esc(t)}</b>`; $('#cut').replaceChildren(el); Snd.fx('cut'); setTimeout(() => el.remove(), x ? 1950 : 1500); }
function voiceOf(g) {
  const l = g.last, big = g.over && g.rank[0] === l.s; if (g.t === 'cc') return g.rank.includes(l.s) && g.fx?.big ? [['home'], g.rank[0] === l.s ? ['win'] : []] : l.path.length > 3 ? [['jump'], l.path.length > 4 ? ['cx'] : []] : [];
  if (l.k === 'pass') return [['pass']]; if (g.t === 'rk') return l.k === 'draw' ? [['draw']] : big && !g.hands[l.s].length ? [['rummi'], ['win']] : g.fx?.text.startsWith('破冰') ? [['break']] : [['play'], g.fx ? ['cx'] : []];
  const k = B2.kind(l.cards), c = l.cards[0], n = g.hands[l.s].length; return [k.k === 1 ? ['u' + B2.su(c), 'r' + B2.rk(c)] : k.k === 2 ? ['pair', 'r' + B2.rk(c)] : [k.k], n === 1 ? ['one'] : n ? k.k === 'x' || k.k === 'q' ? ['cx'] : [] : ['win']];
}
function effects(old, g) {
  if (g.t === 'du') return fxDU(old, g);
  if (g.t === 'mj') return fxMJ(g); if (QB(g)) return fxXQ(g);
  if (g.last.k === 'res') {   // 跳棋有人認輸
    const l = g.last, x = S.R.seats[l.s]; Snd.xq('womp'); setTimeout(() => cutin(x, '我認輸…', 's'), 500); if (g.over) setTimeout(() => { if (S.R?.g !== g) return; Snd.fx('win'); if (quip(x.id, 'cl')) { Snd.say(x, ['cl']); bubble(l.s, quip(x.id, 'cl')); } }, 1900); else toast(`${x.name} 認輸了，棋子收走，其他人繼續`, 3500); return;
  }
  const l = g.last, seat = S.R.seats[l.s]; if (g.t !== 'cc') Snd.fx(l.k === 'play' ? 'place' : 'draw');
  const t = g.t === 'b2' ? (l.k === 'pass' ? 'PASS' : '') : g.t === 'rk' ? (l.k === 'draw' ? '抽一張' : l.k === 'pass' ? '跳過' : '出 ' + l.fresh.length + ' 張') : ''; if (t) bubble(l.s, t);
  const wait = g.t === 'cc' ? (l.path.length - 1) * 190 : 0; setTimeout(() => { if (g.fx) cutin(seat, g.fx.text, g.fx.big ? 'h' : ''); 
    voiceOf(g).forEach(k => { const c = k[0] === 'win' && quip(seat.id, 'cw') ? 'cw' : k[0]; if (c?.[0] === 'c' && quip(seat.id, c)) { Snd.say(seat, [c]); setTimeout(() => bubble(l.s, quip(seat.id, c)), 500); } else Snd.say(seat, k); });
    if (g.over) { Snd.fx('win'); const z = g.rank.at(-1), t = quip(S.R.seats[z]?.id, 'cl'); if (t && z !== l.s) { Snd.say(S.R.seats[z], ['cl']); setTimeout(() => bubble(z, t), 1200); } } }, wait);
  if (g.t === 'cc' && l.sw) { const nm = i => S.R.seats[i].id === me().id && !(S.net.local && humans() > 1) ? '你' : S.R.seats[i].name; setTimeout(() => toast(l.sw.map(([r, o]) => `${nm(r)}先完成，${nm(o)}被關住的棋子換到外面了`).join('；'), 4200), wait + 1500); }
  if (myTurn() && !S.net.local) { if (!S.big) setTimeout(() => Snd.fx('turn'), wait + 500); try { navigator.vibrate?.(60); } catch { } }
}
function emote(id, i) { const k = S.R?.seats.findIndex(s => s.id === id), c = /^c[123]$/.test(i), t = c ? quip(id, i) : EMO[i | 0] ? EMO[i | 0] + '！' : ''; if (k >= 0 && t) { if (S.view === 'game') bubble(k, t); else toast(S.R.seats[k].name + '：' + t); Snd.say(S.R.seats[k], [c ? i : 'e' + (i | 0)]); } }
function vEnd() {
  S.endBy = S.R.t0; const R = S.R, g = R.g, h = isHost(), many = R.round > 1; noteGame(R); const lad = S.noted?.id === R.t0 ? S.noted.d : null; Snd.fx('win');
  dlg(`<h2 style="text-align:center">${STG(g) ? (g.t === 'ai' ? '金牌編劇：' : '本季戲精：') + esc(R.seats[g.rank[0]].name) : QB(g) ? xqTitle(g) : g.pts.every(x => !x) ? '流局，不分勝負' : esc(R.seats[g.rank[0]].name) + ' 獲勝！'}</h2>${g.why ? `<p class="mut" style="text-align:center">${esc(g.why)}</p>` : ''}${payTxt(R)}${g.itm ? '<p class="mut" style="text-align:center">道具賽不算天梯</p>' : ''}<div class="res">${g.rank.map((i, n) => `<div>${pav(R.seats[i], n === 0 ? 'h' : n === g.rank.length - 1 ? 's' : '')}<span class="nm">${esc(R.seats[i].name)}</span><em>${g.pts[i] > 0 ? '+' : ''}${+g.pts[i]}${many ? `<small>累計 ${+R.sc[R.seats[i].id] || 0}</small>` : ''}${lad?.[R.seats[i].id] ? `<small class="${lad[R.seats[i].id].d < 0 ? 'dn' : 'up'}">天梯 ${lad[R.seats[i].id].d > 0 ? '+' : ''}${lad[R.seats[i].id].d}${lad[R.seats[i].id].up ? '，升上' + lad[R.seats[i].id].up : ''}</small>` : ''}</em></div>`).join('')}</div>${h ? `<button class="btn p" data-a="again">${g.t === 'mj' && g.len ? '再打一圈' : '再來一局'}</button><div class="row" style="justify-content:center"><button class="btn s" data-a="tolobby">換遊戲或換人</button><button class="btn s" data-a="close">${g.t === 'dr' ? '關閉' : OPEN(g.t) ? '看棋盤' : '看牌桌'}</button></div>` : `<p class="say">等房主開下一局…</p><button class="btn s" data-a="close">看牌桌</button>`}`);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) for (let i = 0; i < 26; i++) { const p = document.createElement('i'); p.className = 'petal'; p.style.cssText = `left:${Math.random() * 100}vw;--x:${Math.random() * 160 - 80}px;animation-duration:${3 + Math.random() * 3}s;animation-delay:${Math.random() * 1.6}s`; document.body.append(p); setTimeout(() => p.remove(), 8000); }
}

/* ---- 操作 ---- */
const lob = f => { const R = clone(S.R); f(R); commit(R); };
const A = {
  pick(v) { S.game = v; disk.set('game', v); vHome(); }, host: () => named(() => famReady(host)), fam: () => famDlg(), join: () => named(() => joinDlg()), hot: () => named(() => local('hot')), solo: () => named(() => local('solo')),
  prof: () => profDlg(me(), '你的角色', vHome), voices: voicesDlg, rules: () => rulesDlg(S.R?.game || S.game, S.R ? !!(S.R.g ? S.R.g.hf : S.R.opt.hf) : undefined), sound: soundDlg, close: closeDlg,
  rank: vRank, home() { S.view = 'home'; vHome(); scrollTo(0, 0); }, rankhelp: () => dlg(`${head('天梯怎麼算')}<ol class="rules"><li>每個月一季，月初大家都從 1000 分重新開始。</li><li>兩位以上的真人一起打完才算，連線或同一台輪流玩都可以。</li><li>只跟真人比名次，電腦不算。贏分數比你高的人，加得比較多。</li><li>中途離開讓電腦代打，還是會算進自己的成績。</li><li>「一對一」的道具賽不算天梯。</li><li>段位：${Lad.TIER.map((t, i) => i ? `${t[0]} ${t[1]}` : t[0]).join('、')}。</li></ol><p class="mut">每支手機各存一份戰績，進同一個房間時會自動互相補齊。同一個人請固定用同一個名字。</p>`),
  install: installDlg, big() { S.big = !S.big; S.tip = null; disk.set('big', S.big); document.body.classList.toggle('big', S.big); soundDlg(); if (S.view === 'game' && !STG(S.R.g)) { vGame(); if (S.R.g.t === 'cc') dots(); } },
  sfx() { Snd.sfxOn = !Snd.sfxOn; disk.set('sfx', Snd.sfxOn); soundDlg(); }, vox() { Snd.voxOn = !Snd.voxOn; disk.set('vox', Snd.voxOn); if (!Snd.voxOn) window.speechSynthesis?.cancel(); soundDlg(); },
  async resume() { const l = disk.get('last'); if (!l.code) { S.net = { local: true, put() { }, close() { }, ok: () => true }; S.P = {}; S.R = null; applyR(l.R); } else { toast('正在回到房間…', 8000); try { await enter(l.code, l.R); $('#toast').hidden = true; } catch (e) { toast(e instanceof Oops ? e.message : '連線失敗，請再試一次'); disk.set('last', null); vHome(); } } },
  leave, askleave: () => dlg(`<h2>要離開這局嗎？</h2><p>${S.net.local ? '這局會結束。' : '電腦會先幫你代打，你可以再用房號回來。'}</p><div class="row"><button class="btn p" data-a="leave">離開</button><button class="btn" data-a="close">繼續玩</button></div>`),
  async copy(v) { try { await navigator.clipboard.writeText(v); toast('已複製，貼給家人就好'); } catch { toast('無法複製，請直接唸房號給家人'); } },
  game: v => lob(R => { if (R.game !== v) R.sc = {}; R.game = v; S.game = v; while (R.seats.length > GAMES[v].max) { const b = R.seats.findLastIndex(s => s.ai); R.seats.splice(b < 0 ? R.seats.length - 1 : b, 1); } }),
  addbot: () => lob(R => R.seats.push(bot(R))), kick: v => lob(R => { const [s] = R.seats.splice(+v, 1); if (!s.ai) S.P[s.id] = { ...S.P[s.id], left: 1 }; }),
  addp: () => { const q = S.profs.find(p => p.name && !S.R.seats.some(s => s.id === p.id)); if (q) return lob(R => R.seats.push(seatOf(q))); const p = { id: rid(), name: '', av: NEXTAV(S.R) }; profDlg(p, '這位家人是誰？', () => { S.profs.push(p); saveProfs(); lob(R => R.seats.push(seatOf(p))); }); },
  seatname: v => { const s = S.R.seats[+v]; let p = S.profs.find(q => q.id === s.id); const isNew = !p; p ??= { id: rid(), name: s.name, av: s.av }; profDlg(p, '換名字和角色', () => { if (isNew) { S.profs.push(p); saveProfs(); } lob(R => R.seats[+v] = seatOf(p)); }); },
  lv: () => lob(R => R.opt.lv = R.opt.lv ? 0 : 1), hf: v => { disk.set('hf', +v); lob(R => R.opt.hf = +v); }, far: () => lob(R => R.opt.far = !R.opt.far), start: startGame,
  reveal() { S.vs = S.R.g.turn; S.d = null; S.sel.clear(); closeDlg(); vGame(); }, sub: () => botMove(), end: vEnd, again() { closeDlg(); startGame(); }, tolobby() { closeDlg(); lob(R => { R.status = 'lobby'; R.g = null; }); },
  emo: () => dlg(`${head('喊一聲')}<div class="emos">${EMO.map((t, i) => `<button class="btn" data-a="shout" data-v="${i}">${t}！</button>`).join('')}${['c1', 'c2', 'c3'].filter(k => quip(me().id, k)).map(k => `<button class="btn y" data-a="shout" data-v="${k}">${esc(quip(me().id, k))}</button>`).join('')}</div>${['c1', 'c2', 'c3'].some(k => quip(me().id, k)) ? '' : '<button class="btn s" data-a="myquip">加自己的口頭禪</button>'}`), myquip: () => quipDlg(me()),
  shout(v) { closeDlg(); v = v[0] === 'c' ? v : +v; S.e = { i: v, k: Date.now() }; S.net.put('p', me().id, pl()); emote(me().id, v); },
  resign() {
    const R = S.R, g = R.g, s = mySeat(); if (!canRes()) return; S.resS = s; const mates = g.team ? g.team[XQ.seatSide(g, s)].filter(i => i !== s).map(i => esc(R.seats[i].name)) : [], many = g.t === 'cc' && R.seats.length > 2;
    dlg(`<h2>${S.net.local && humans() > 1 ? esc(R.seats[s].name) + '，真' : '真'}的要認輸嗎？</h2><p>${many ? resEnd(s) ? '只剩電腦在下，這一盤會直接結束，你排最後。' : '你的棋子會收走，名次排最後，其他人繼續下。' : mates.length ? `你們這隊會一起輸，先問一下${mates.join('、')}。` : '這一盤會算對方贏。'}</p><div class="row"><button class="btn p" data-a="resign2">認輸</button><button class="btn" data-a="close">再拚一下</button></div>`);
  },
  resign2() {
    closeDlg(); const s = S.resS, id = S.R?.t0, go = () => { const g = S.R?.g; if (g && S.R.t0 === id && !g.over && !g.out?.includes(s)) play({ res: 1, s, end: resEnd(s) ? 1 : 0 }); }; go(); if (!S.net?.local) setTimeout(go, 1500);   // 剛好跟別人同時動作，可能被蓋掉，再送一次
  },
  sort() { S.sort = S.sort === 'n' ? 'c' : 'n'; acts(); }, put: putTiles, draw: () => play({ draw: 1 }), done: () => play({ sets: draft().sets }), pass: () => play({ pass: 1 }), throw: () => play({ cards: [...S.sel] }),
  undo() { const d = draft(), p = d.undo.pop(); if (p) Object.assign(d, p); S.sel.clear(); rkBusy(); rkDraw(); },
  hint() {
    const g = S.R.g, s = g.turn, a = GAMES[g.t].ai(g, s, 1); if (g.t === 'mj') return mjHint(a); S.sel.clear(); if (QB(g)) { if (XF.on) xfStop(); if (a.q != null) { S.sel.add(a.q); dotsXQ(); return acts(); } if (a.up != null) { S.hintUp = a.up; dotsXQ(); return toast('翻這一顆'); } if (a.f == null) return toast(a.yes ? '答應也沒關係' : '你比較好，可以不要答應'); S.hintUp = null; S.sel.add(a.f); S.hintTo = a.t; dotsXQ(); return acts(); }
    if (g.t === 'cc') { S.sel.add(a.from); S.hintTo = a.to; dots(); acts(); } else if (g.t === 'b2') { if (a.pass) toast('這手 PASS 比較好'); else a.cards.forEach(c => S.sel.add(c)); acts(); }
    else if (a.draw) toast('這手沒得出，抽牌吧'); else { S.d = null; const d = draft(), used = a.sets.flat(); d.undo.push(clone({ sets: d.sets, hand: d.hand })); d.sets = a.sets; d.hand = d.hand.filter(i => !used.includes(i)); toast(`可以出 ${d.own.length - d.hand.length} 張，按「完成出牌」`); bRK(); acts(); }
  },
};
Object.assign(A, DA, MA, XA, GA, RA, DUA, SA, FOGA);
document.addEventListener('click', e => {
  if (Date.now() < dragged) { dragged = 0; return; } const b = e.target.closest('[data-a]'); if (b) { if (b.disabled) return; if (b.dataset.a !== 'throw' && b.dataset.a !== 'mjd') Snd.fx('tap'); return A[b.dataset.a]?.(b.dataset.v); }
  if (e.target.closest('#cc')) return tapCC(e); if (e.target.closest('#xqb')) return tapXQ(e); const t = e.target.closest('.rack .tile, #board .tile'); if (S.R?.g?.t === 'rk' && S.view === 'game') { if (t) return tapTile(+t.dataset.id); if (e.target.closest('#board, .rack')) return tapRK(e); }
  const mt = e.target.closest('.mjh .mjt'); if (mt) return tapMJ(+mt.dataset.id);
  const c = e.target.closest('.hand .card'); if (c) { const id = +c.dataset.id; S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); Snd.fx('tap'); acts(); }
});
document.addEventListener('pointerdown', e => {
  S.actAt = Date.now(); Snd.ac(); if (!S.ttsOk && window.speechSynthesis) { S.ttsOk = 1; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch { } }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#dlg').hidden && !$('#dlg [data-a=reveal]')) { e.preventDefault(); closeDlg(); } });
$('#dlg').addEventListener('pointerdown', e => { if (e.target.id === 'dlg' && !$('#dlg [data-a=reveal]') && !$('#rw')) closeDlg(); });
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (S.view !== 'game') return; if (S.R?.g?.hf || S.R?.g?.t === 'rk') board(); acts(); }, 150); });

/* ---- 開場 ---- */
const boot = d => { vHome(); const hx = /^#r(\d{6})(?:\.(.+))?$/.exec(location.hash), c = hx?.[1];
  if (hx?.[2] && !inClaude) { try { const f = famNorm(decodeURIComponent(hx[2])).slice(0, 40); if (f.length >= 8) disk.set('fam', f); } catch { } history.replaceState?.(null, '', location.pathname); }
  if (d?.R && d.local) { S.net = { local: true, put() { }, close() { }, ok: () => true }; applyR(d.R); } else if (d?.code) enter(d.code).catch(() => vHome()); else if (c) named(() => joinDlg(c)); };
window.claude?.hot?.snapshot?.(() => S.R ? { local: !!S.net?.local, code: S.code, R: S.net?.local ? S.R : null } : {});
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
