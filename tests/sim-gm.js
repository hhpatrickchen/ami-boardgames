// 五子棋規則與電腦對手：連五、棋形辨識、擋住的判斷、悔棋認輸分隊、電腦會贏會擋
const fs = require('fs'), path = require('path'), rd = f => fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8');
const { GM, XQ, range } = new Function(rd('engine') + rd('mahjong') + rd('xiangqi') + rd('banqi') + rd('gomoku') + ';return {GM,XQ,range}')();
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('✗ ' + t); } }, W = GM.W, sq = (r, c) => r * W + c, oops = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message) || (console.log('  訊息', e.message), false); } };
// 一行字就是一列棋：x 黑、o 白、. 空，X 是現在要下的黑棋
const line = (t, r = 6, c0 = 0, dir = [0, 1]) => { const b = Array(GM.N).fill(0); let at = -1; [...t].forEach((ch, i) => { const q = sq(r + dir[0] * i, c0 + dir[1] * i); if (ch === 'x') b[q] = 1; if (ch === 'o') b[q] = 2; if (ch === 'X') at = q; }); return [b, at]; };
const G = (b, c = 0) => { const h = range(GM.N).filter(q => b[q]); return { ...GM.init(2), b, c, team: [[0], [1]], turn: c, ix: [0, 0], h }; }, play = (t, ...a) => { const [b, q] = line(t, ...a); return GM.act(G(b), 0, { q }); }, ev = (t, ...a) => play(t, ...a).last.ev;

// 1. 四個方向都能連五；六顆也算；四顆不算；不能繞過邊線
for (const d of [[0, 1], [1, 0], [1, 1]]) ok(play('..xxXxx', 2, 2, d).win === 0, '連五 ' + d); ok(play('..xxXxx', 2, 10, [1, -1]).win === 0, '連五 反斜'); ok(play('.xxxXxx').over && play('.xxxXxx').line.length === 6, '六顆也算'); ok(!play('.xxXx.').over, '四顆不算');
{ const b = Array(GM.N).fill(0); [sq(5, 11), sq(5, 12), sq(6, 0), sq(6, 1)].forEach(q => b[q] = 1); ok(!GM.act(G(b), 0, { q: sq(6, 2) }).over, '不能從右邊接到下一列'); }
// 2. 棋形
for (const [t, want] of [['..xxX...', 't'], ['..x.xX..', 't'], ['oxxX....', ''], ['..xX....', ''], ['..xxxX..', 'of'], ['.oxxxX..', 'f'], ['..xx.xX.', 'f'], ['..oxxxXo', ''], ['..oxxxX.', 'f'], ['.xxX.o..', 't'], ['oxxX..o.', ''], ['.x.xXx.x.', 'dd']]) ok(ev(t, 6, 2) === want, `${t} 應該是「${want}」，得到「${ev(t, 6, 2)}」`);
{ const [b, q] = line('oxxxX...', 6, 2); [sq(4, 6), sq(5, 6)].forEach(x => b[x] = 1); const l = GM.act(G(b), 0, { q }).last; ok(l.ev === 'ft' && l.L.length === 2 && l.L[0].length === 4 && l.L[1].length === 3, '四三 ' + JSON.stringify(l)); const [c, r] = line('..xxX...', 6, 2);[sq(4, 6), sq(5, 6)].forEach(x => c[x] = 1); ok(GM.act(G(c), 0, { q: r }).last.ev === 'tt', '雙三'); }
ok(ev('xxX.....', 6, 0) === '', '貼邊的三不是活三');
// 3. 擋：白的四被擋住是 2，擋活三是 1，隨便下是 0
ok(play('.xooooX', 6, 2).last.bk === 2, '擋住四'); ok(play('..oooX..', 6, 2).last.bk === 1, '擋活三'); ok(play('..oo..X.', 6, 2).last.bk === 0, '沒擋到東西');
ok(oops(() => GM.act(G(line('xx')[0]), 0, { q: sq(6, 0) }), /已經有棋/), '不能下在有棋的地方'); ok(oops(() => GM.act(G(line('xx')[0]), 0, { q: 400 }), /棋盤上/), '不能下到外面');
// 4. 悔棋、和棋、認輸、分隊、下滿
let g = GM.init(2); const t0 = g.turn; for (let i = 0; i < 4; i++) g = GM.act(g, g.turn, GM.ai(g, g.turn, 1, 20)); const b2 = g.h.slice(0, 2).join(); g = GM.act(g, g.turn, { ask: 'u' }); ok(g.ph === 'ask' && g.turn !== t0, '悔棋要問對方'); g = GM.act(g, g.turn, { yes: 1 }); ok(g.h.join() === b2 && g.turn === t0 && g.b.filter(x => x).length === 2 && g.last.un.length === 2, '悔棋退兩手');
g = GM.act(g, g.turn, { res: 1, s: 1 - t0 }); ok(g.over && g.pts[t0] === 1 && g.pts[1 - t0] === -1, '沒輪到也能認輸'); ok(oops(() => GM.act(g, 0, { res: 1, s: 0 }), /已經結束/), '結束了不能再認輸');
for (const n of [3, 4]) { g = GM.init(n); const o = []; for (let i = 0; i < 8; i++) { o.push(g.turn); g = GM.act(g, g.turn, GM.ai(g, g.turn, 0)); if (g.over) break; } ok(o.every((s, i) => XQ.seatSide(g, s) === i % 2), '兩隊交替 ' + o); ok(o.length < 6 || new Set(o).size === n, n + ' 人都有輪到'); }
{ const b = range(GM.N).map(q => ((q / W | 0) + 2 * (q % W)) % 4 < 2 ? 1 : 2); b[0] = 0; const s = G(b, 0); s.h = range(GM.N - 1); const r = GM.act(s, 0, { q: 0 }); ok(r.over && (r.win === -1 ? /下滿/.test(r.why) : true), '下滿算和 ' + r.why); }
// 5. 電腦：能贏就贏、該擋就擋、看得到連續衝四
const best = (t, c = 0, ...a) => GM.ai(G(line(t, ...a)[0], c), c, 1, 200).q; ok([sq(6, 2), sq(6, 7)].includes(best('...xxxx...')), '能贏就贏'); ok(best('..xoooo...') === sq(6, 7), '四要擋'); ok([sq(6, 2), sq(6, 6), sq(6, 1), sq(6, 7)].includes(best('...ooo....')), '活三要擋 ' + best('...ooo....')); { const [b] = line('...oooo...'); b[sq(8, 3)] = b[sq(8, 4)] = b[sq(8, 5)] = b[sq(8, 6)] = 1; ok([sq(8, 2), sq(8, 7)].includes(GM.ai(G(b), 0, 1, 100).q), '自己能贏就不用擋'); }
{ const b = Array(GM.N).fill(0);[[6, 4], [6, 5], [6, 6], [4, 7], [5, 7], [10, 9]].forEach(([r, c]) => b[sq(r, c)] = 1);[[6, 3], [9, 9], [10, 2], [2, 2], [9, 4]].forEach(([r, c]) => b[sq(r, c)] = 2); const r = GM.think(G(b), 300); ok(r.vcf && r.q === sq(6, 7), '四三要看得到 ' + JSON.stringify(r)); }
const N = +process.env.N || 14, MS = +process.env.MS || 60, evs = {}, len = []; let win = 0, slow = 0, draw = 0, first = 0;
const match = lv => { let g = GM.init(2); while (!g.over) { const c = g.c, must = GM.wins(g.b, 2 - c), can = GM.wins(g.b, c + 1), t = Date.now(), a = GM.ai(g, g.turn, lv[g.turn], MS); slow = Math.max(slow, Date.now() - t); if (lv[g.turn]) { if (can.length) ok(can.includes(a.q), '認真的電腦沒把握機會贏'); else if (must.length) ok(must.includes(a.q), '認真的電腦沒擋四'); } g = GM.act(g, g.turn, a); if (g.last.ev) evs[g.last.ev] = (evs[g.last.ev] || 0) + 1; if (g.last.bk === 2) evs.擋住 = (evs.擋住 || 0) + 1; ok(JSON.stringify(g).length < 3000, '資料太大'); } len.push(g.h.length); if (g.win === 0) first++; if (g.win < 0) draw++; return g; };
for (let i = 0; i < N; i++) { const s = i % 2, g = match(s ? [0, 1] : [1, 0]); if (g.pts[s] > 0) win++; } ok(win >= N * .75, '認真的電腦應該贏多數'); console.log(`認真對放水 ${N} 盤，認真贏 ${win}`); for (let i = 0; i < N; i++) match([1, 1]); console.log('手數', Math.min(...len), '～', Math.max(...len), '；和棋', draw, '；先手贏', first, '／', N * 2, '；最久一手', slow, '毫秒', evs);
console.log(bad ? `有 ${bad} 個問題` : '五子棋規則都對'); process.exit(bad ? 1 : 0);
