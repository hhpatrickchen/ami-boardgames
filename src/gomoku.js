/* ===== 五子棋規則與電腦對手 =====
   13×13（手機上格子才不會太小），第 r 列第 c 行＝ r*13+c。1 黑、2 白，黑方先下。
   橫、直、斜連成五顆以上就贏，沒有禁手 */
const GM = (() => {
  const W = 13, N = W * W, DIR = [[0, 1], [1, 0], [1, 1], [1, -1]], at = (r, c) => r >= 0 && r < W && c >= 0 && c < W ? r * W + c : -1;
  // LN[q][d]：以 q 為中心，某個方向前後各四格（超出棋盤是 -1）
  const LN = range(N).map(q => DIR.map(([a, b]) => [-4, -3, -2, -1, 1, 2, 3, 4].map(k => at((q / W | 0) + a * k, q % W + b * k))));
  /* 棋形表：中間放自己的一顆，前後八格各是 0 空、1 自己、2 擋住，總共 6561 種，先全部算好
     6 連五、5 活四（有兩個地方能成五）、4 衝四、3 活三、2 眠三、1 活二 */
  const P3 = range(8).map(i => 3 ** i), CLS = (() => {
    const T = new Int8Array(6561).fill(-1), w = new Int8Array(9), five = c => { for (let i = 0; i < 9; i++) w[i] = i === 4 ? 1 : (c / P3[i > 4 ? i - 1 : i] | 0) % 3; let a = 4, b = 4; while (a > 0 && w[a - 1] === 1) a--; while (b < 8 && w[b + 1] === 1) b++; return b - a >= 4; };
    const f = c => { if (T[c] >= 0) return T[c]; if (five(c)) return T[c] = 6; const n = [0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < 8; i++) if ((c / P3[i] | 0) % 3 === 0) n[f(c + P3[i])]++; return T[c] = n[6] > 1 ? 5 : n[6] ? 4 : n[5] ? 3 : n[4] ? 2 : n[3] ? 1 : 0; };
    for (let c = 0; c < 6561; c++) f(c); return T;
  })();
  const cls = (b, q, p, d) => { let c = 0; const L = LN[q][d]; for (let i = 0; i < 8; i++) { const t = L[i], x = t < 0 ? 3 : b[t]; if (x) c += P3[i] * (x === p ? 1 : 2); } return CLS[c]; }, shapes = (b, q, p) => [0, 1, 2, 3].map(d => cls(b, q, p, d));
  const wins = (b, p) => range(N).filter(q => !b[q] && shapes(b, q, p).includes(6));   // 再下一顆就成五的地方
  // 這條線上屬於這個棋形的棋子，拿來發亮
  function stones(b, q, p, d) {
    const L = [...LN[q][d].slice(0, 4), q, ...LN[q][d].slice(4)], mine = i => i >= 0 && i < 9 && L[i] >= 0 && b[L[i]] === p, open = i => i >= 0 && i < 9 && L[i] >= 0 && !b[L[i]], o = [4];
    for (const s of [-1, 1]) for (let i = 4 + s, gap = 0; mine(i) || (open(i) && !gap++ && mine(i + s)); i += s) if (mine(i)) o.push(i); return o.sort((x, y) => x - y).map(i => L[i]);
  }

  /* ---- 一局 ---- */
  function init(n, o) {   // 先下的人比較有利，所以上一盤輸的那隊先下
    const k = o?.fst >= 0 && o.fst < n ? o.fst % 2 : Math.random() * 2 | 0, team = [[], []]; range(n).forEach(i => team[(i + k) % 2].push(i));
    return { t: 'gm', n: 0, b: Array(N).fill(0), c: 0, team, ix: [0, 0], turn: team[0][0], h: [], ph: 'play', q: null, no: -9, over: false, rank: null, last: null, fx: null, line: null };
  }
  const undo = g => { const un = []; for (let i = 0; i < 2 && g.h.length; i++) { const q = g.h.pop(); un.push([q, g.b[q]]); g.b[q] = 0; g.c = 1 - g.c; g.ix[g.c]--; } return un; };
  const NAME = { five: '五子連線！', of: '活四！', dd: '雙四！', ft: '四三！', tt: '雙三！', f: '衝四！', t: '活三！' };
  function act(g0, s, a) {
    const g = clone(g0); if (a.res) return XQ.quit(g, a.s ?? s); need(!g.over && g.turn === s, '還沒輪到你'); g.fx = null; const o = XQ.talk(g, s, a, undo); if (o) return o;
    const q = a.q, c = g.c, p = c + 1; need(q >= 0 && q < N, '下在棋盤上'); need(!g.b[q], '這裡已經有棋了');
    const foe = Math.max(...shapes(g.b, q, 3 - p)); g.b[q] = p; g.h.push(q); g.n++; const S = shapes(g.b, q, p), hot = S.map((x, d) => [x, d]).filter(x => x[0] > 2 && x[0] < 7).sort((x, y) => y[0] - x[0]), n4 = S.filter(x => x === 4 || x === 5).length, n3 = S.filter(x => x === 3).length;
    const solid = d => { let k = 1; for (const s of [-1, 1]) for (let i = s < 0 ? 3 : 4; i >= 0 && i < 8 && LN[q][d][i] >= 0 && g.b[LN[q][d][i]] === p; i += s) k++; return k === 4; };   // 四顆真的連在一起才叫活四，中間有洞的是雙四
    const ev = S.includes(6) ? 'five' : S.includes(5) ? solid(S.indexOf(5)) ? 'of' : 'dd' : n4 > 1 ? 'dd' : n4 && n3 ? 'ft' : n3 > 1 ? 'tt' : n4 ? 'f' : n3 ? 't' : '', L = (ev === 'five' ? hot.filter(x => x[0] === 6) : hot).map(([, d]) => stones(g.b, q, p, d));
    g.last = { k: 'mv', s, q, p, ev, L, bk: foe === 6 ? 2 : foe === 5 ? 1 : 0 }; g.ix[c]++; g.c = 1 - c; g.turn = XQ.seatNow(g);
    if (ev === 'five') { g.line = [...new Set(L.flat())]; g.fx = { s, text: NAME.five, big: 1 }; return XQ.finish(g, c, '五子連線'); }
    if (g.h.length === N) return XQ.finish(g, -1, '棋盤下滿了'); return g;
  }

  /* ---- 電腦對手 ----
     先找「連續衝四」能不能直接贏，再擋對方的，最後才用 alpha-beta 往下算 */
  const VS = [0, 12, 30, 260, 420, 9000, 1e6], WS = [0, 1, 9, 60, 420, 0], WIN = 1e7;
  const WD = [], OF = range(N).map(() => []); for (let q = 0; q < N; q++) for (const [a, b] of DIR) { const e = at((q / W | 0) + 4 * a, q % W + 4 * b); if (e < 0) continue; const w = range(5).map(k => q + (a * W + b) * k); w.forEach(x => OF[x].push(WD.length)); WD.push(w); }   // 所有連續五格
  const worth = S => { let v = 0, f = 0, t = 0; for (const x of S) { v += VS[x]; if (x === 4) f++; if (x === 3) t++; } return v + (f > 1 ? 8000 : f && t ? 7000 : t > 1 ? 2500 : 0); };
  function lab(b0, end) {
    const b = Int8Array.from(b0), cnt = [new Int8Array(WD.length), new Int8Array(WD.length)], near = new Int16Array(N); let v = 0, stop = false, nodes = 0;
    const sc = i => { const x = cnt[0][i], y = cnt[1][i]; return x && y ? 0 : WS[x] - WS[y]; }, NB = q => { const r = q / W | 0, c = q % W, o = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const t = at(r + i, c + j); if (t >= 0 && (Math.abs(i) === Math.abs(j) || !i || !j)) o.push(t); } return o; };
    const put = (q, p) => { b[q] = p; for (const i of OF[q]) { v -= sc(i); cnt[p - 1][i]++; v += sc(i); } for (const t of NBR[q] ||= NB(q)) near[t]++; }, take = q => { const p = b[q]; b[q] = 0; for (const i of OF[q]) { v -= sc(i); cnt[p - 1][i]--; v += sc(i); } for (const t of NBR[q]) near[t]--; };
    b0.forEach((p, q) => { if (p) { b[q] = 0; put(q, p); } });
    // 值得考慮的點：自己下的價值加上擋對方的價值
    function cand(p, max) {
      const o = []; let m6 = -1, y6 = -1; for (let q = 0; q < N; q++) { if (b[q] || !near[q]) continue; const A = shapes(b, q, p), B = shapes(b, q, 3 - p), am = Math.max(...A), bm = Math.max(...B); if (am === 6) return [[q, 1e9, 6, bm]]; if (bm === 6) y6 = q; o.push([q, worth(A) * 1.15 + worth(B), am, bm]); }
      if (y6 >= 0) return o.filter(x => x[3] === 6); if (o.some(x => x[2] === 5)) return o.filter(x => x[2] === 5).slice(0, 1); if (o.some(x => x[3] === 5)) { const k = o.filter(x => x[3] >= 4 || x[2] === 4 || (x[3] === 5)); return k.sort((x, y) => y[1] - x[1]).slice(0, max); }   // 對方有活三：只能擋，或自己衝四
      return o.sort((x, y) => y[1] - x[1]).slice(0, max);
    }
    // 連續衝四：每一步都逼對方非擋不可，直到成五
    function vcf(p, d) {
      if ((++nodes & 63) === 0 && Date.now() > end) stop = true; if (stop || d <= 0) return -1; const F = [];
      for (let q = 0; q < N; q++) { if (b[q] || !near[q]) continue; const m = Math.max(...shapes(b, q, p)); if (m === 6) return q; if (Math.max(...shapes(b, q, 3 - p)) === 6) { F.length = 0; if (m >= 4) F.push([q, m]); F.lock = 1; } else if (m >= 4 && !F.lock) F.push([q, m]); }
      F.sort((x, y) => y[1] - x[1]); for (const [q, m] of F) { put(q, p); const w = range(N).filter(t => !b[t] && near[t] && Math.max(...shapes(b, t, p)) === 6); let ok = false; if (w.length > 1) ok = !range(N).some(t => !b[t] && near[t] && Math.max(...shapes(b, t, 3 - p)) === 6); else if (w.length) { put(w[0], 3 - p); ok = Math.max(...shapes2(w[0], 3 - p)) < 6 && vcf(p, d - 2) >= 0; take(w[0]); } take(q); if (ok) return q; if (stop) return -1; }
      return -1;
    }
    const shapes2 = (q, p) => shapes(b, q, p);
    function ab(p, al, be, d, ply) {
      if ((++nodes & 63) === 0 && Date.now() > end) stop = true; if (stop) return 0; const C = cand(p, ply < 2 ? 12 : 8); if (!C.length) return 0; if (C[0][2] === 6) return WIN - ply; if (d <= 0) return (p === 1 ? v : -v) + 14; let bs = -WIN;
      for (const [q] of C) { put(q, p); const r = -ab(3 - p, -be, -al, d - 1 + (C.length === 1 ? 1 : 0), ply + 1); take(q); if (stop) return 0; if (r > bs) { bs = r; if (r > al) al = r; if (al >= be) break; } } return bs;
    }
    return { b, put, take, cand, vcf, ab, get stop() { return stop; }, get nodes() { return nodes; }, get v() { return v; } };
  }
  const NBR = [], MID = (N - 1) / 2;
  function think(g, ms = 420) {
    const t0 = Date.now(), p = g.c + 1, n = g.h.length, one = a => a[Math.random() * a.length | 0]; if (!n) return { q: MID, d: 0 }; if (n === 1) { const r = g.h[0] / W | 0, c = g.h[0] % W, dr = r > 6 ? -1 : 1, dc = c > 6 ? -1 : 1; return { q: at(...one([[r + dr, c + dc], [r + dr, c], [r, c + dc]])), d: 0 }; }
    let B = lab(g.b, t0 + ms * .3); const C0 = B.cand(p, 14); if (!C0.length) return { q: g.b.indexOf(0), d: 0 }; if (C0.length === 1) return { q: C0[0][0], d: 0 };
    const w = B.vcf(p, 16); if (w >= 0) return { q: w, d: 1, v: WIN, vcf: 1 };
    B = lab(g.b, t0 + ms * .6); let C = C0; const y = B.vcf(3 - p, 14); if (y >= 0) { const ok = C0.filter(([q]) => { B.put(q, p); const r = B.vcf(3 - p, 14); B.take(q); return r < 0 && !B.stop; }); if (ok.length) C = ok; else if (!C.some(x => x[0] === y)) C = [[y, 0, 0, 0], ...C]; }   // 對方有連續衝四：先破掉
    B = lab(g.b, t0 + ms); let best = C[0][0], val = 0, dep = 0; for (let d = 1; d <= 10 && !B.stop; d++) { let al = -WIN, bq = -1; for (const [q] of C) { B.put(q, p); const r = -B.ab(3 - p, -WIN, -al, d - 1, 1); B.take(q); if (B.stop) break; if (bq < 0 || r > al) { al = r; bq = q; } } if (B.stop && bq < 0) break; if (!B.stop || bq !== best) { best = bq < 0 ? best : bq; val = al; } if (!B.stop) { dep = d; C = [C.find(x => x[0] === best), ...C.filter(x => x[0] !== best)]; } if (Math.abs(val) > WIN - 50) break; }
    return { q: best, d: dep, v: val, nodes: B.nodes };
  }
  function ai(g, s, lv, ms = 420) {
    if (g.ph === 'ask') return g.q.k === 'u' || g.h.length > 130 ? { yes: 1 } : { no: 1 };
    if (lv) return { q: think(g, ms).q };
    // 放水：看得到馬上會贏的，對方的四幾乎都會擋，活三常常漏看
    const p = g.c + 1; if (!g.h.length) return { q: MID }; const B = lab(g.b, Date.now() + 200), o = range(N).filter(q => !g.b[q] && B.cand(p, 999).length >= 0).map(q => { const A = shapes(g.b, q, p), D = shapes(g.b, q, 3 - p), am = Math.max(...A), dm = Math.max(...D); return [q, am === 6 ? 1e6 : dm === 6 ? Math.random() < .9 ? 1e5 : 0 : A.reduce((x, y) => x + [0, 9, 14, 40, 60, 200][y], 0) + (Math.random() < .55 ? D.reduce((x, y) => x + [0, 5, 9, 45, 40, 150][y], 0) : 0) - Math.hypot((q / W | 0) - 6, q % W - 6) + Math.random() * 26]; }); return { q: o.sort((x, y) => y[1] - x[1])[0][0] };
  }
  return { name: '五子棋', min: 2, max: 4, solo: 2, W, N, DIR, LN, NAME, cls, shapes, wins, stones, think, init, act, ai };
})();
GAMES.gm = GM;
