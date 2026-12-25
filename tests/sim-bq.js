// 半盤（暗棋）規則與電腦對手：大吃小、炮隔子、翻棋的機率、長捉、比點數、悔棋，再讓電腦自己對下
const fs = require('fs'), path = require('path'), rd = f => fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8');
const { BQ, XQ, GAMES, range } = new Function(rd('engine') + rd('mahjong') + rd('xiangqi') + rd('banqi') + ';return {BQ,XQ,GAMES,range}')();
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('✗ ' + t); } }, _ = BQ.UP;
const put = o => { const b = Array(32).fill(0); for (const [q, p] of o) b[q] = p; return b; }, G = (b, c = 0, more = {}) => ({ ...BQ.init(2), set: 1, pool: b.filter(x => x === _).map((x, i) => BQ.START()[i]), b, c, team: [[0], [1]], turn: c, ix: [0, 0], h: [], ...more });
const oops = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message) || (console.log('  訊息', e.message), false); } }, can = (a, x) => BQ.gen(put([[5, a], [6, x + 8]]), 0, true).includes(5 * 32 + 6);

// 1. 誰能吃誰：列出整張表
const want = { 1: [1, 2, 3, 4, 5, 6], 2: [2, 3, 4, 5, 6, 7], 3: [3, 4, 5, 6, 7], 4: [4, 5, 6, 7], 5: [5, 6, 7], 6: [], 7: [1, 7] };
for (let a = 1; a < 8; a++) ok(range(8).slice(1).filter(x => can(a, x)).join() === want[a].join(), XQ.nm(a) + ' 能吃的不對：' + range(8).slice(1).filter(x => can(a, x)));
// 炮：剛好隔一顆，蓋著的也算；隔兩顆、沒隔、目標蓋著都不行
const cap = b => BQ.gen(put(b), 0, true).map(m => m & 31); ok(cap([[1, 6], [5, _], [13, 9]]).includes(13), '炮隔蓋著的棋吃將'); ok(!cap([[1, 6], [13, 9]]).length, '炮沒隔子不能吃'); ok(!cap([[1, 6], [5, _], [9, 5], [13, 9]]).includes(13), '炮隔兩顆不能吃'); ok(!cap([[1, 6], [5, 7], [13, _]]).length, '炮不能吃蓋著的'); ok(!cap([[1, 6], [5, 9]]).length, '炮不能吃旁邊的');
ok(BQ.moves(G(put([[0, 1], [31, 9]])), 0).join() === '4,1' || BQ.moves(G(put([[0, 1], [31, 9]])), 0).sort().join() === '1,4', '一次走一格'); ok(!BQ.moves(G(put([[3, 1], [31, 9]])), 3).includes(4), '不能從右邊穿到下一列左邊');
const E = (b, a, re, t) => ok(oops(() => BQ.act(G(put(b)), 0, a), re), t); E([[5, 1], [6, 15], [31, 9]], { f: 5, t: 6 }, /帥和將吃不了兵卒/, '說明帥不能吃卒'); E([[5, 5], [6, 12], [31, 9]], { f: 5, t: 6 }, /傌吃不了車/, '說明太小'); E([[5, 6], [6, 12], [31, 9]], { f: 5, t: 6 }, /不能吃旁邊/, '說明炮'); E([[5, 5], [6, _], [31, 9]], { f: 5, t: 6 }, /蓋著的棋不能吃/, '說明蓋著'); E([[5, 5], [31, 9]], { f: 5, t: 7 }, /一次只能走一格/, '說明一格'); E([[5, 5], [31, 9]], { f: 31, t: 30 }, /不是你的棋子/, '不能走對方的');

// 2. 翻棋：答案不能藏在資料裡；每一種棋出現的機率要對；第一顆決定顏色
let g = BQ.init(2); ok(g.b.every(x => x === _) && g.pool.join() === BQ.START().join(), '蓋著的棋沒有寫出是誰'); const cnt = {}, T = 32000; for (let i = 0; i < T; i++) { const x = BQ.act(g, g.turn, { up: i % 32 }).last.p; cnt[x] = (cnt[x] || 0) + 1; }
const exp = { 1: 1, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 5 }; for (const p in cnt) ok(Math.abs(cnt[p] / T - exp[p & 7] / 32) < .008, XQ.nm(+p) + ' 出現機率 ' + cnt[p] / T);
for (let i = 0; i < 60; i++) { g = BQ.init(2 + i % 3); const f = g.turn, n = BQ.act(g, f, { up: 9 }); ok(XQ.seatSide(n, f) === n.last.p >> 3 && n.set && n.c === 1 - (n.last.p >> 3) && XQ.seatSide(n, n.turn) === n.c && !n.last.md, '先翻的人是翻到的顏色'); }

// 3. 結束：全滅、困斃、誰也吃不了誰、比點數
g = BQ.act(G(put([[5, 4], [6, 13]])), 0, { f: 5, t: 6 }); ok(g.over && g.win === 0 && /吃光/.test(g.why) && g.pts.join() === '1,-1', '全滅 ' + g.why);
g = BQ.act(G(put([[0, 15], [1, 4], [8, 4]])), 0, { f: 8, t: 4 }); ok(g.over && g.win === 0 && /走不動/.test(g.why), '困斃 ' + g.why);
g = BQ.act(G(put([[0, 1], [31, 15], [30, 15]])), 0, { f: 0, t: 1 }); ok(!g.over, '卒還能吃帥，不能算和'); g = BQ.act(G(put([[0, 6], [31, 14]])), 0, { f: 0, t: 1 }); ok(g.over && g.win === -1, '只剩兩顆炮算和 ' + g.why);
g = G(put([[0, 2], [31, 15]])); let k = 0; const walk = [[0, 1], [31, 30], [1, 2], [30, 29], [2, 3], [29, 28], [3, 2], [28, 29], [2, 1], [29, 30], [1, 0], [30, 31], [0, 4], [31, 27], [4, 5], [27, 26], [5, 6], [26, 25], [6, 7], [25, 24], [7, 6], [24, 25], [6, 5], [25, 26], [5, 4], [26, 27], [4, 0], [27, 31]];
while (!g.over && k < 60) { const [f, t] = walk[k % walk.length]; let a = { f, t }; if (!BQ.all(g).includes(f * 32 + t)) { const m = BQ.all(g).filter(m => !g.b[m & 31])[0]; a = { f: m >> 5, t: m & 31 }; } g = BQ.act(g, g.turn, a); k++; } ok(g.over && k === BQ.QUIET && g.win === 0 && /紅 6 點，黑 1 點/.test(g.why) && g.fx.s === 0, '比點數 ' + k + ' ' + g.why); ok(g.why.length <= 40, '說明太長會被切掉');

// 4. 同樣的局面不能第三次；一直追的人要換手，被追的人可以繼續逃
g = G(put([[0, 2], [31, 9], [16, 15]])); const loop = [[0, 1], [31, 30], [1, 0], [30, 31]]; let stop = -1; for (let i = 0; i < 14; i++) { const [f, t] = loop[i % 4]; try { g = BQ.act(g, g.turn, { f, t }); } catch (e) { stop = i; ok(/第三次/.test(e.message), e.message); break; } } ok(stop > 5 && stop < 12, '重複第三次要換手 ' + stop);
g = G(put([[5, 4], [2, 13], [31, 10]])); const run = [[5, 1], [2, 6], [1, 5], [6, 2]]; stop = -1; for (let i = 0; i < 16; i++) { const [f, t] = run[i % 4]; if (!BQ.all(g).includes(f * 32 + t)) { stop = i; break; } g = BQ.act(g, g.turn, { f, t }); } ok(stop >= 0 && stop % 2 === 0, '該換手的是追的那一方 ' + stop);

// 5. 悔棋：走棋可以退，翻開的不能蓋回去
g = G(put([[0, 2], [31, 9], [9, _], [10, 4], [14, 15]])); const b0 = g.b.join(); g = BQ.act(g, 0, { f: 10, t: 14 }); g = BQ.act(g, 1, { f: 31, t: 30 }); g = BQ.act(g, 0, { ask: 'u' }); ok(g.ph === 'ask' && g.turn === 1, '悔棋要問對方'); g = BQ.act(g, 1, { yes: 1 }); ok(g.b.join() === b0 && g.turn === 0 && !g.lost.length, '悔棋回到原樣'); g = BQ.act(g, 0, { up: 9 }); g = BQ.act(g, 1, { f: 31, t: 30 }); ok(oops(() => BQ.act(g, 0, { ask: 'u' }), /不能蓋回去/), '翻過棋不能悔'); ok(BQ.act(g, 0, { res: 1 }).win === 1, '認輸');

// 6. 翻完的反應要有道理：被吃得到才「慘了」，吃得到才「賺到」
const flip = (b, p, c = 0) => { const s = G(put(b), c); s.pool = [p, ...s.pool.slice(1)]; const r = Math.random; Math.random = () => 0; try { return BQ.act(s, c, { up: 5 }).last; } finally { Math.random = r; } };
let l = flip([[5, _], [6, 1], [31, 9], [30, _], [0, 3]], 15); ok(l.md === 'bad' && l.big && l.a.join() === '5,6', '翻出卒在自己的帥旁邊 ' + JSON.stringify(l)); l = flip([[5, _], [6, 12], [2, _], [7, _], [10, _], [31, 9], [0, 3], [20, _]], 1); ok(l.md === 'good' && l.a.join() === '5,6', '翻出帥，旁邊的車跑不掉 ' + JSON.stringify(l)); l = flip([[5, _], [31, 9], [0, 3], [20, _]], 15); ok(!l.md, '旁邊沒人就沒反應 ' + JSON.stringify(l));

// 7. 分隊
for (const n of [3, 4]) { g = BQ.init(n); const o = []; for (let i = 0; i < 9; i++) { o.push(g.turn); g = BQ.act(g, g.turn, BQ.ai(g, g.turn, 1, 15)); } ok(new Set(o).size === n, n + ' 人都有輪到 ' + o); ok(o.every((s, i) => XQ.seatSide(g, s) === XQ.seatSide(g, o[i % 2])), '兩隊交替 ' + o); }
ok(GAMES.xq.init(2, { hf: 1 }).hf && !GAMES.xq.init(2, { hf: 0 }).hf && !GAMES.xq.init(2).hf, '房間設定決定全盤或半盤');

// 8. 電腦：看得到便宜會吃，自己對下能下完，認真的贏放水的
let a = BQ.ai(G(put([[5, 4], [6, 13], [31, 9], [0, 1], [20, _]])), 0, 1, 80); ok(a.f === 5 && a.t === 6, '白吃的馬要吃 ' + JSON.stringify(a));
const N = +process.env.N || 16, MS = +process.env.MS || 40, why = {}, len = []; let win = 0, slow = 0, md = 0, hit = 0;
const play = lv => { let g = BQ.init(2), p = 0, was = null; while (!g.over && p < 700) { const t = Date.now(), a = BQ.ai(g, g.turn, lv[g.turn], MS); slow = Math.max(slow, Date.now() - t); g = BQ.act(g, g.turn, a); p++; if (was) { md++; if (g.last.x) hit++; } was = g.last.md === 'bad'; ok(g.b.filter(x => x && x !== _).length + g.pool.length + g.lost.length === 32 && g.b.filter(x => x === _).length === g.pool.length, '棋子數量不對'); ok(JSON.stringify(g).length < 4000, '資料太大'); if (bad > 5) break; } ok(g.over, '下不完'); why[g.why.replace(/，比.*/, '，比點數')] = (why[g.why.replace(/，比.*/, '，比點數')] || 0) + 1; len.push(p); return g; };
for (let i = 0; i < N; i++) { const s = i % 2, g = play(s ? [0, 1] : [1, 0]); if (g.pts[s] > 0) win++; } console.log(`認真對放水 ${N} 盤，認真贏 ${win}`); ok(win >= N * .75, '認真的電腦應該贏多數');
for (let i = 0; i < N; i++) play([1, 1]); console.log('結束方式', why, '手數', Math.min(...len), '～', Math.max(...len), '，最久一手', slow, '毫秒；喊慘了之後真的被吃', Math.round(hit / md * 100) + '%');
console.log(bad ? `有 ${bad} 個問題` : '半盤規則都對'); process.exit(bad ? 1 : 0);
