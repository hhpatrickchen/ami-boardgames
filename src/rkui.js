/* ===== 拉密：排牌畫面和拖曳 =====
   原則：手指還按著的時候，絕對不重畫牌（重畫會把按著的那張換掉，iPhone 上拖曳就斷了），要更新的先記著，放開再畫。
   選牌、拖曳都不會讓桌上的組合跳位 */
const tile = (id, cls = '', tag = 'button') => RK.J(id) ? `<${tag} class="tile kj ${cls}" data-id="${id}" aria-label="鬼牌">${av(id === 104 ? 2 : 7, 'h')}</${tag}>` : `<${tag} class="tile k${RK.col(id)} ${cls}" data-id="${id}" aria-label="${['紅', '藍', '黑', '橘'][RK.col(id)]} ${RK.num(id)}">${RK.num(id)}<svg viewBox="0 0 12 12"><use href="#mk${RK.col(id)}"/></svg></${tag}>`;
const sortRack = h => [...h].sort((a, b) => RK.J(a) - RK.J(b) || (S.sort === 'n' ? RK.num(a) - RK.num(b) || RK.col(a) - RK.col(b) : RK.col(a) - RK.col(b) || RK.num(a) - RK.num(b)) || a - b);
const draft = () => { const g = S.R.g, s = mySeat(); if (!S.d) S.d = { sets: g.table.map(x => [...x]), hand: s >= 0 ? [...g.hands[s]] : [], own: s >= 0 ? [...g.hands[s]] : [], undo: [] }; return S.d; };
const rkFree = id => S.R.g.open[mySeat()] || draft().own.includes(id);   // 破冰前不能動桌上原本的牌
const rkSel = () => { const d = draft(); return [...S.sel].filter(i => d.hand.includes(i) || d.sets.some(x => x.includes(i))); };
// 選好的牌放到這組會怎樣：fit 剛好成立、can 可以放（但還要再排）、空白是不能放
const rkFits = (x, ids) => !ids.length || ids.every(i => x.includes(i)) || (!S.R.g.open[mySeat()] && x.some(i => !draft().own.includes(i))) ? '' : RK.arrange([...x.filter(i => !ids.includes(i)), ...ids]) || rkSplit([...x, ...ids]) ? 'fit' : 'can';
const rkNew = ids => { const a = RK.arrange(ids); return `<button class="drop ${a ? 'good' : ''}" data-a="put" data-v="new" data-drop="new">＋ 新的一組${a ? `（${a.val} 分）` : ''}</button>`; };
function bRK() {
  if (RD) return void (S.late = 1);
  const g = S.R.g, d = draft(), mine = myTurn(), last = g.last?.fresh || [], olds = new Set(g.table.map(x => x.join())), sel = mine ? rkSel() : [], el = $('#board'), top = el.scrollTop; el.classList.toggle('mine', mine);
  el.innerHTML = d.sets.map((x, i) => `<div class="set ${RK.arrange(x) ? olds.has(x.join()) ? '' : mine ? 'chg' : '' : 'bad'} ${mine ? rkFits(x, sel) : ''}" data-drop="${i}">${x.map(id => tile(id, (S.sel.has(id) ? 'sel ' : '') + (d.own.includes(id) || (!mine && last.includes(id)) ? 'new' : ''))).join('')}</div>`).join('') + (d.sets.length ? '' : '<p class="empty">桌上還沒有牌<br>第一次出牌要湊滿 30 分</p>');
  rkSize(el); el.scrollTop = top;
}
// 牌太多就縮小，盡量整桌都看得到。同一手裡只會縮、不會忽大忽小
function rkSize(el) {
  const k = [S.R.round, S.R.g.n, innerWidth, S.big].join(), lo = S.big ? 33 : 27; if (S.rkK !== k) { S.rkK = k; S.rkW = Math.min(S.big ? 48 : 42, Math.max(lo + 5, innerWidth * (S.big ? .104 : .092))); }
  el.style.setProperty('--rw', S.rkW + 'px'); while (S.rkW > lo && el.scrollHeight > el.clientHeight + 1) { S.rkW = Math.max(lo, S.rkW - 1.5); el.style.setProperty('--rw', S.rkW + 'px'); }
}
// 手牌架：算好一排放幾張，全部都看得到，不用捲
function rackW(n) {
  const W = ($('#acts')?.clientWidth || innerWidth - 16) - 22, max = S.big ? 52 : innerHeight < 700 ? 38 : 44, min = S.big ? 41 : 33; for (let r = 1; r < 5; r++) { const per = Math.ceil(n / r), w = (W - (per - 1) * 4) / per; if (w >= min || r === 4) return Math.max(28, Math.min(max, Math.floor(w * 10) / 10)); }
}
function aRK(mine, who, stuck) {
  const g = S.R.g, d = draft(), s = mySeat(), fresh = d.sets.flat().filter(i => d.own.includes(i)), hide = curtain(), tp = tips(), sel = mine ? rkSel() : [], at = sel.length === 1 ? d.sets.findIndex(x => x.includes(sel[0])) : -1; let msg = who;
  if (mine) { msg = '輪到你'; if (!g.open[s]) { const v = sum(d.sets.filter(x => x.every(i => fresh.includes(i))).map(x => RK.arrange(x)?.val || 0)); msg += v >= 30 ? `：${v} 分，可以破冰了` : `：破冰還差 ${30 - v} 分`; } else msg += fresh.length ? `：這次出 ${fresh.length} 張` : '：拖牌，或點牌再點位置'; const bad = d.sets.filter(x => !RK.arrange(x)).length; if (bad) msg = `還有 ${bad} 組沒排好（紅框）`; }
  if (tp && !fresh.length) msg = tp.size ? '發亮的牌可以出，按「提示」幫你排好' : '沒有牌可以出，按「抽牌」'; const cut = at >= 0 && d.sets[at].indexOf(sel[0]) > 0 && rkFree(sel[0]), back = sel.length && sel.every(i => fresh.includes(i));
  return `<div class="slot" data-drop="new">${sel.length ? rkNew(sel) : `<p class="say">${msg}</p>`}</div>${s < 0 || hide ? '' : `<div class="rack ${mine ? 'mine' : ''}" style="--kw:${rackW(d.hand.length)}px">${sortRack(d.hand).map(i => tile(i, (S.sel.has(i) ? 'sel' : g.last?.got === i && g.last.s === s ? 'new' : '') + (tp?.has(i) ? ' tip' : ''))).join('')}</div>`}
  <div class="row">${s < 0 || hide ? '' : cut ? '<button class="btn s" data-a="rkcut">從這裡切開</button>' : `<button class="btn s" data-a="sort">${S.sort === 'n' ? '排顏色' : '排數字'}</button>`}${mine ? `${cut ? '' : `<button class="btn s" data-a="hint">${ic('bulb')}提示</button>`}${back ? '<button class="btn s" data-a="put" data-v="hand">收回</button>' : d.undo.length ? `<button class="btn s" data-a="undo">${ic('undo')}復原</button>` : ''}${d.undo.length || fresh.length ? '<button class="btn s p" data-a="done">完成出牌</button>' : `<button class="btn s y" data-a="draw">${g.pool.length ? '抽牌（剩 ' + g.pool.length + '）' : '跳過'}</button>`}` : stuck}</div>`;
}
/* 重畫桌面和手牌，牌從原來的位置滑到新位置，才看得懂誰動了。from 是剛放開的牌在畫面上的位置 */
function rkDraw(from) {
  const at = new Map(); document.querySelectorAll('.rk .tile, .rack .tile').forEach(e => at.set(+e.dataset.id, e.getBoundingClientRect())); if (from) for (const [i, r] of from) at.set(i, r); bRK(); acts();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; document.querySelectorAll('.rk .tile, .rack .tile').forEach(e => { const a = at.get(+e.dataset.id), b = e.getBoundingClientRect(); if (!a) return; const x = a.left - b.left, y = a.top - b.top; if (Math.abs(x) + Math.abs(y) > 9) e.animate([{ transform: `translate(${x}px,${y}px)`, zIndex: 3 }, { transform: 'none', zIndex: 3 }], { duration: 150, easing: 'cubic-bezier(.2,.8,.3,1)' }); });
}
// 順子裡多一張一樣的（3 4 5 6 7 再放一張 5），自動分成 3 4 5 和 5 6 7
function rkSplit(ids) {
  if (ids.some(RK.J) || new Set(ids.map(RK.col)).size > 1) return null; const s = [...ids].sort((a, b) => RK.num(a) - RK.num(b)), k = s.findIndex((x, i) => i && RK.num(x) === RK.num(s[i - 1])); if (k < 0) return null; const A = s.slice(0, k), B = s.slice(k); return RK.arrange(A) && RK.arrange(B) ? [A, B] : null;
}
function putTiles(to, from) {
  const d = draft(), g = S.R.g, ids = rkSel(); if (!ids.length || !myTurn()) return false; const no = m => { toast(m); return false; }, snap = clone({ sets: d.sets, hand: d.hand });
  if (to === 'hand') { if (ids.every(i => d.hand.includes(i))) { S.sel.clear(); rkDraw(from); return true; } if (ids.some(i => !d.own.includes(i))) return no('桌上原本的牌不能收回手裡'); }
  else if (to !== 'new' && !g.open[mySeat()] && d.sets[+to].some(i => !d.own.includes(i))) return no('要先破冰（自己出滿 30 分），才能接桌上的牌');
  const target = to === 'new' ? [] : to === 'hand' ? null : d.sets[+to]; if (target && (ids.every(i => target.includes(i)) || (to === 'new' && d.sets.some(x => x.length === ids.length && ids.every(i => x.includes(i)))))) { S.sel.clear(); rkDraw(from); return true; }
  d.undo.push(snap); d.sets.forEach(x => { for (const i of ids) { const k = x.indexOf(i); if (k >= 0) x.splice(k, 1); } }); d.hand = d.hand.filter(i => !ids.includes(i));
  if (to === 'hand') d.hand.push(...ids); else { target.push(...ids); if (to === 'new') d.sets.push(target); const two = RK.arrange(target) ? null : rkSplit(target); if (two) { d.sets.splice(d.sets.indexOf(target), 1, ...two); toast('自動分成兩組'); } }
  d.sets = d.sets.filter(x => x.length).map(RK.tidy); S.sel.clear(); Snd.fx('place'); rkBusy(); rkDraw(from); const el = $('#board .set .tile[data-id="' + ids[0] + '"]'); if (el) { const r = el.getBoundingClientRect(), b = $('#board').getBoundingClientRect(); if (r.bottom > b.bottom - 4) $('#board').scrollTop += r.bottom - b.bottom + 14; else if (r.top < b.top + 4) $('#board').scrollTop -= b.top - r.top + 14; } return true;
}
/* 點牌：第一下選起來；已經選了別處的牌，再點桌上某一組（點到那組的牌也算）就放進去。
   同一組、或都在手上的，可以一次選好幾張 */
function tapTile(id) {
  if (!myTurn()) return; const d = draft(); if (!d.hand.includes(id) && !d.sets.some(x => x.includes(id))) return; const x = d.sets.find(x => x.includes(id)), sel = rkSel(), k = x ? d.sets.indexOf(x) : -1; rkBusy();
  if (x && sel.length && !S.sel.has(id) && !sel.every(i => x.includes(i))) { if (putTiles(k) === false) { S.sel.clear(); rkDraw(); } return; }
  if (!rkFree(id)) return toast('要先破冰（自己出滿 30 分），才能動桌上的牌'); S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); Snd.fx('tap'); rkDraw();
}
const tapRK = e => { if (!myTurn() || !rkSel().length) return; const z = e.target.closest('#board [data-drop]'); if (z) putTiles(z.dataset.drop); else if (e.target.closest('#board')) putTiles('new'); else if (e.target.closest('.rack')) putTiles('hand'); };
const RA = {
  rkcut() { const d = draft(), id = rkSel()[0], k = d.sets.findIndex(x => x.includes(id)), i = k < 0 ? -1 : d.sets[k].indexOf(id); if (i < 1) return; d.undo.push(clone({ sets: d.sets, hand: d.hand })); d.sets.splice(k, 1, d.sets[k].slice(0, i), d.sets[k].slice(i)); S.sel.clear(); Snd.fx('place'); rkBusy(); rkDraw(); },
};
// 我正在排牌：跟其他人說一聲，別人那邊就不會一直跳出「請電腦幫他出」
function rkBusy() { const t = Date.now(); if (S.net && !S.net.local && myTurn() && (S.busyN !== S.R.t0 + '|' + S.R.g.n || t - S.busyP > 7e3)) { S.busyP = t; S.busyN = S.R.t0 + '|' + S.R.g.n; S.net.put('a', me().id, { k: 'rk', n: S.R.g.n, t }); } }
const rkGot = (id, o) => { const g = S.R?.g; if (g?.t !== 'rk' || o?.k !== 'rk' || o.n !== g.n || S.R.seats[g.turn]?.id !== id) return; S.busy = { n: g.n, r: S.R.round, t: Date.now() }; acts(); schedule(); clearTimeout(S.busyT); S.busyT = setTimeout(() => S.view === 'game' && S.R?.g?.t === 'rk' && acts(), 15e3); };
const busyAt = () => S.busy && S.R.g.t === 'rk' && S.busy.n === S.R.g.n && S.busy.r === S.R.round ? S.busy.t : 0;

/* ---- 拖曳 ---- */
let RD = null, dragged = 0;   // dragged：這個時間以前的 click 不算（放開手指時已經處理過了）。RD：手指從按下到放開的整段；mode 是 null 剛按下、drag 拖牌、pan 捲桌面、no 不能拖
const rkFlush = () => { if (S.late && !RD) { S.late = 0; if (S.view === 'game' && S.R?.g?.t === 'rk') { bRK(); acts(); } } };
function rkDrop() {   // 中途取消（換人、離開、來電）
  const d = RD; if (!d) return; RD = null; clearTimeout(d.tm); cancelAnimationFrame(d.raf); d.ghost?.remove(); if (d.pre) S.sel = new Set(d.pre); S.late = 1; setTimeout(rkFlush, 0);
}
function rkLift() {
  const D = RD, t = $(`.rk .tile[data-id="${D.id}"], .rack .tile[data-id="${D.id}"]`); if (!t) return rkDrop(); D.mode = 'drag'; D.pre = [...S.sel]; if (!S.sel.has(D.id)) S.sel = new Set([D.id]); D.ids = rkSel(); rkBusy();
  document.querySelectorAll('.rk .tile, .rack .tile').forEach(e => { e.classList.remove('sel', 'held'); e.classList.toggle('lift', S.sel.has(+e.dataset.id)); }); const d = draft(); document.querySelectorAll('#board .set').forEach(e => { e.classList.remove('fit', 'can'); const c = rkFits(d.sets[+e.dataset.drop], D.ids); if (c) e.classList.add(c); });
  $('.slot').innerHTML = rkNew(D.ids); const w = Math.max(40, t.getBoundingClientRect().width * 1.12); D.ghost = document.createElement('div'); D.ghost.className = 'ghost'; D.ghost.style.setProperty('--gw', w + 'px'); D.ghost.innerHTML = RK.tidy(D.ids).map(i => tile(i, '', 'span')).join(''); document.body.append(D.ghost); D.up = D.touch ? w * .67 + 10 : 0;   // 手指拖的時候牌浮在手指上面，才不會被擋住
  D.gw = D.ghost.offsetWidth; D.gh = D.ghost.offsetHeight; navigator.vibrate?.(8); rkLoop();
}
// 現在放開會放到哪：以看得到的那張牌為準，不是手指。離哪一組近就算哪一組
function rkZone(D) {
  const b = $('#board').getBoundingClientRect(), k = $('.rack')?.getBoundingClientRect(), s = $('.slot').getBoundingClientRect(), x = D.x, y = Math.max(D.y - D.up, D.y > b.top ? b.top + 4 : -1e4), on = x > b.left - 30 && x < b.right + 30 && y > b.top - 30 && y < b.bottom - 1; let best = 'new', far = 17;
  if (on) document.querySelectorAll('#board .set').forEach(e => { const r = e.getBoundingClientRect(), q = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (q < far) { far = q; best = e.dataset.drop; } }); if (far < 5) return best;   // 牌已經蓋在某一組上面，就是那一組
  if (x > s.left - 12 && x < s.right + 12) { if (y > s.top - 4 && y < s.bottom - 2 && (!D.up || Math.abs(D.y0 - D.y) > 14)) return 'new'; if (D.y > s.top - 2 && D.y < s.bottom + 2) return 'new'; if (k && D.y > k.top && D.y < k.bottom + 90) return 'hand'; }
  return on ? best : null;
}
function rkLoop() {
  const D = RD; if (D?.mode !== 'drag') return; const B = $('#board'); if (!B || !$('.slot')) return rkDrop(); const b = B.getBoundingClientRect(), y = D.y - D.up;
  D.ghost.style.transform = `translate3d(${Math.max(2, Math.min(innerWidth - D.gw - 2, D.x - D.gw / 2))}px,${y - D.gh / 2}px,0)`;
  const z = rkZone(D), S1 = z != null && z !== 'new' && z !== 'hand' ? $(`#board .set[data-drop="${z}"]`)?.getBoundingClientRect() : null;
  if (B.scrollHeight > B.clientHeight + 2) {   // 停在上下邊緣一下，桌面自己捲；正對著一組完整看得到的牌就先不捲，免得目標跑掉，再往外推一點才繼續
    const up = b.top + 30 - y, dn = y - (b.bottom - 26), way = up > 0 && up < 90 ? -1 : dn > 0 && dn < 40 ? 1 : 0, full = S1 && S1.top >= b.top - 1 && S1.bottom <= b.bottom + 1; if (!way || (full && Math.max(up, dn) < 17)) D.ed = 0; else if (!D.ed) D.ed = performance.now(); else if (performance.now() - D.ed > 220) B.scrollTop += way * Math.min(7, 1 + Math.max(up, dn) / 5); }
  if (z !== D.z) { D.z = z; document.querySelectorAll('.set.over, .slot.over, .rack.over').forEach(e => e.classList.remove('over')); (z === 'new' ? $('.slot') : z === 'hand' ? $('.rack') : z != null ? $(`#board .set[data-drop="${z}"]`) : null)?.classList.add('over'); } D.raf = requestAnimationFrame(rkLoop);
}
document.addEventListener('pointerdown', e => {
  dragged = 0; if (RD) { if (e.pointerId === RD.pid || e.isPrimary) rkDrop(); return; } if (S.R?.g?.t !== 'rk' || S.view !== 'game' || e.button > 0 || !myTurn() || curtain()) return; const t = e.target.closest?.('.rack .tile, #board .tile'); if (!t) return;
  const B = $('#board'), touch = e.pointerType !== 'mouse', pan = touch && !!t.closest('#board') && B.scrollHeight > B.clientHeight + 2; RD = { id: +t.dataset.id, pid: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch, pan, st: B.scrollTop, mode: null, v: 0 };
  if (pan) RD.tm = setTimeout(() => { if (RD && !RD.mode && rkFree(RD.id)) { RD.pan = false; t.classList.add('held'); } }, 100);   // 桌面放不下、可以捲的時候：一碰就快速上下滑是捲動，停一下（0.1 秒）再動就是拿牌
});
document.addEventListener('pointermove', e => {
  const D = RD; if (!D || e.pointerId !== D.pid) return; const dy = e.clientY - D.y; D.x = e.clientX; D.y = e.clientY; const X = D.x - D.x0, Y = D.y - D.y0;
  if (!D.mode) { if (Math.hypot(X, Y) < (D.touch ? 7 : 4)) return; clearTimeout(D.tm); if (D.pan && Math.abs(Y) > Math.abs(X) * 1.4) D.mode = 'pan'; else if (!rkFree(D.id)) { D.mode = 'no'; toast('要先破冰（自己出滿 30 分），才能動桌上的牌'); } else rkLift(); }
  if (RD?.mode === 'pan') { $('#board').scrollTop = D.st - Y; D.v = D.v * .4 - dy * .6; }
});
const rkEnd = e => {
  const D = RD; if (!D || e.pointerId !== D.pid) return; if (e.type === 'pointercancel') return rkDrop(); D.x = e.clientX; D.y = e.clientY; clearTimeout(D.tm); cancelAnimationFrame(D.raf); dragged = Date.now() + 400;   // 後面跟著來的 click 不要再算一次
  if (D.mode === 'drag') {
    const z = rkZone(D), from = new Map([...D.ghost.querySelectorAll('.tile')].map(t => [+t.dataset.id, t.getBoundingClientRect()])); D.ghost.remove(); RD = null; S.late = 0; if (z == null || putTiles(z, from) === false) { S.sel = new Set(D.pre); rkDraw(from); } return;
  }
  document.querySelector('.tile.held')?.classList.remove('held'); RD = null; if (!D.mode) tapTile(D.id); else if (D.mode === 'pan') { let v = D.v; const B = $('#board'), go = () => { if (RD || Math.abs(v) < .5 || !B.isConnected) return; B.scrollTop += v; v *= .94; requestAnimationFrame(go); }; go(); } rkFlush();
};
document.addEventListener('pointerup', rkEnd); document.addEventListener('pointercancel', rkEnd); addEventListener('blur', rkDrop); document.addEventListener('visibilitychange', () => document.hidden && rkDrop());
document.addEventListener('touchmove', e => { if (RD && e.cancelable) e.preventDefault(); }, { passive: false });   // iPhone 有時還是會想捲頁面，拖牌的時候擋掉
document.addEventListener('contextmenu', e => { if (e.target.closest?.('.tile')) e.preventDefault(); });   // 安卓長按不要跳選單
