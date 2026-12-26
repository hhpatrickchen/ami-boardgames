// 一對一：電腦對電腦跑完每一種輪流的小對決，檢查規則、平衡和思考時間
const fs = require('fs'), R = f => fs.readFileSync(__dirname + '/../src/' + f + '.js', 'utf8');
const { DU, DUK, clone, range } = new Function(R('engine') + '\n' + R('duel') + '\nreturn {DU,DUK,clone,range}')();
let bad = 0; const ok = (c, t, x = '') => { console.log((c ? '✓ ' : '✗ ') + t, x); if (!c) bad++; }, N = +process.env.N || 24;
for (const k of DU.KS.filter(k => DUK[k].tb)) {
  let w = [0, 0, 0], st = 0, slow = 0, hi = 0, len = []; for (let i = 0; i < N; i++) {
    let g = DU.init(2, { dn: 1, dk: k }); g = DU.act(g, 0, { go: 1 }); const f = g.m.c, h = i % 2; let n = 0;
    while (g.ph === 'play' && n++ < 200) { const t = Date.now(), a = DU.ai(g, g.turn, i < N / 2 ? 1 : +(g.m.c === h)); slow = Math.max(slow, Date.now() - t); const b = JSON.stringify(g); const g2 = DU.act(g, g.turn, a); if (JSON.stringify(g) !== b) { ok(false, k + ' 改到舊的牌局'); } g = g2; }
    if (g.ph !== 'show') { ok(false, k + ' 沒有結束'); break; } len.push(n); if (i < N / 2) w[g.w < 0 ? 2 : g.w === f ? 0 : 1]++; else { hi++; if (g.w === h) st++; }
  } ok(st / hi > .65, DUK[k].name, `先手 ${w[0]}・後手 ${w[1]}・平手 ${w[2]}；認真打贏放水 ${st}/${hi}；平均 ${(len.reduce((a, b) => a + b) / len.length).toFixed(0)} 手；最慢 ${slow} 毫秒`);
}
// 彈水果：同一桿重播，結果一定一樣
{ let g = DU.act(DU.init(2, { dk: 'er' }), 0, { go: 1 }); const a = DU.ai(g, g.turn, 1), x = DU.act(g, g.turn, a), y = DU.act(clone(g), g.turn, a), B = DU.erBody(x.last.from); B[a.i].vx = a.vx; B[a.i].vy = a.vy; let n = 0; while (n < 1400 && DU.erStep(B, DU.OBS[g.m.ob])) n++; ok(JSON.stringify(x.m) === JSON.stringify(y.m) && n === x.last.n && B.every((b, i) => !b.on === !x.m.p[i][4] && Math.abs(b.x - x.m.p[i][0]) < .06), '彈水果重播一致'); }
// 偷餅乾：小偷和守衛的理論勝率接近
{ const m = { i: 0, v: [1, 2, 4] }; let d = 0; for (let i = 0; i < 40000; i++) { const t = DU.ckAI(m, 0, 1), s = DU.ckAI(m, 1, 1); d += t === s ? -m.v[t] : m.v[t]; } ok(Math.abs(d / 40000 - .571) < .06, '偷餅乾電腦照最佳機率出', (d / 40000).toFixed(2)); }
// 擂台：四個人，贏的留下
{ let g = DU.init(4, { dn: 3 }), n = 0, seen = new Set(); while (!g.over && n++ < 4000) { seen.add(g.k); if (g.ph !== 'play') { const w = g.w >= 0 ? g.d[g.w] : -1, s = g.ph === 'show'; g = DU.act(g, 0, s ? { next: 1 } : { go: 1 }); if (s && w >= 0 && !g.d.includes(w)) ok(false, '贏的人沒留下'); if (new Set([...g.d, ...g.q]).size !== 4) ok(false, '有人不見了'); } else if (DUK[g.k].tb) g = DU.act(g, g.turn, DU.ai(g, g.turn, 0)); else g = DU.act(g, g.d[Math.random() * 2 | 0], { gu: 1 }); } ok(g.over && Math.max(...g.sc) === 3 && g.rank.length === 4, '四人擂台打得完', `${g.rd} 場，玩到 ${seen.size} 種`); }
{ let bad2 = 0; for (let i = 0; i < 3000; i++) for (const r of DU.lbPlan(i)) if (r.f.some((f, j) => (r.f[j + 1]?.[0] ?? r.c) - f[0] < 900) || r.c > 8000) bad2++; ok(!bad2, '守便當：騙人的和貓不會疊在一起'); }
process.exit(bad ? 1 : 0);
