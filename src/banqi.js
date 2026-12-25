/* ===== 半盤象棋（暗棋）規則與電腦對手 =====
   棋盤 32 格，直的放：第 r 列第 c 行＝ r*4+c。棋子編號跟全盤一樣（1～7 紅、9～15 黑），16 是蓋著的。
   蓋著的棋「還沒決定是誰」：翻開那一刻才從剩下的棋裡抽一顆。機率跟先洗好牌完全一樣，但牌局資料裡沒有答案，誰都偷看不到，電腦也是 */
const BQ = (() => {
  const N = 32, UP = 16, sideOf = p => p >> 3, at = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 4 ? r * 4 + c : -1;
  const RAY = range(N).map(q => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const o = []; for (let k = 1, t; (t = at((q >> 2) + a * k, (q & 3) + b * k)) >= 0; k++) o.push(t); return o; }).filter(L => L.length));
  // 大吃小：帥仕相俥傌炮兵。帥吃不了兵，兵吃得了帥；炮要隔一顆棋跳過去吃，旁邊的不能吃
  const EAT = range(8).map(a => range(8).map(x => a && x ? a === 6 ? false : a === 1 ? x !== 7 : a === 7 ? x === 7 || x === 1 : a <= x : false));
  function gen(b, s, cap, out = []) {
    for (let q = 0; q < N; q++) {
      const p = b[q]; if (!p || p === UP || p >> 3 !== s) continue; const k = p & 7;
      for (const L of RAY[q]) {
        const x = b[L[0]]; if (!x) { if (!cap) out.push(q * 32 + L[0]); } else if (k !== 6 && x !== UP && x >> 3 !== s && EAT[k][x & 7]) out.push(q * 32 + L[0]);
        if (k === 6) { let i = 0; while (i < L.length && !b[L[i]]) i++; i++; while (i < L.length && !b[L[i]]) i++; if (i < L.length) { const y = b[L[i]]; if (y !== UP && y >> 3 !== s) out.push(q * 32 + L[i]); } }
      }
    }
    return out;
  }
  const covered = b => range(N).filter(q => b[q] === UP), left = (g, s) => g.b.filter(p => p && p !== UP && p >> 3 === s).length + g.pool.filter(p => p >> 3 === s).length;
  const chase = (b, s, t) => gen(b, s, true).some(m => m >> 5 === t);   // 剛走的這顆正在追對方的棋
  // 同樣的局面不能走出第三次，要換一手。被對方一直追著跑的人例外，該換的是追的那個人（長捉）
  function banned(g, f, t) { if (g.b[t] || g.h.length < 6) return false; const b = [...g.b]; b[t] = b[f]; b[f] = 0; const r = XQ.repeat(b, [...g.h, XQ.pack(f, t, 0, chase(b, g.c, t) ? 1 : 0)]); return r.n >= 3 && !r.you; }
  const all = g => { if (!g.set) return []; const L = gen(g.b, g.c), o = L.filter(m => !banned(g, m >> 5, m & 31)); return o.length || g.b.includes(UP) ? o : L; };
  const moves = (g, q) => g.set && g.b[q] && g.b[q] !== UP && sideOf(g.b[q]) === g.c ? all(g).filter(m => m >> 5 === q).map(m => m & 31) : [];

  const QUIET = 40, PT = [0, 10, 6, 4, 3, 2, 5, 1];   // 連續 40 手（20 回合）沒翻棋也沒吃子就比點數，免得一直你追我跑
  const pts = (g, s) => sum([...g.b, ...g.pool].filter(p => p && p !== UP && p >> 3 === s).map(p => PT[p & 7]));
  function judge(g) {   // 太久沒吃子：剩下的棋點數多的贏
    const a = pts(g, 0), b = pts(g, 1), w = a === b ? -1 : a > b ? 0 : 1; if (w >= 0) g.fx = { s: g.team[w][0], text: '點數獲勝！', big: 1 }; return XQ.finish(g, w, `${QUIET / 2} 回合沒翻棋也沒吃子，比剩下的棋：紅 ${a} 點，黑 ${b} 點`);
  }
  function init(n) {
    const k = Math.random() * 2 | 0, team = [[], []]; range(n).forEach(i => team[(i + k) % 2].push(i));
    return { t: 'xq', hf: 1, n: 0, b: Array(N).fill(UP), pool: START(), set: 0, c: 0, team, ix: [0, 0], turn: team[0][0], h: [], lost: [], run: [0, 0], ph: 'play', q: null, no: -9, over: false, rank: null, last: null, fx: null };
  }
  const START = () => [0, 8].flatMap(s => [1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 7, 7, 7].map(p => p + s));
  function next(g) { g.c = 1 - g.c; g.turn = XQ.seatNow(g); }
  function act(g0, s, a) {
    const g = clone(g0); if (a.res) return XQ.quit(g, a.s ?? s); need(!g.over && g.turn === s, '還沒輪到你'); g.fx = null; const o = XQ.talk(g, s, a, g => { g.run = [0, 0]; return XQ.unplay(g); }); if (o) return o;
    if (a.up != null) {   // 翻棋
      const q = a.up; need(g.b[q] === UP, '這顆已經翻開了'); const p = g.pool.splice(Math.random() * g.pool.length | 0, 1)[0], first = !g.set; g.b[q] = p; g.n++; g.h = []; g.ix[g.c]++; g.run[g.c] = 0;
      if (first) { g.set = 1; if (p >> 3 !== g.c) { g.team.reverse(); g.ix.reverse(); g.run.reverse(); g.c = 1 - g.c; } }   // 第一顆翻到什麼色，就是什麼色
      g.last = { k: 'fl', s, t: q, p, note: '翻出' + XQ.nm(p), first: first ? 1 : 0 }; const c = g.c; if (!first) Object.assign(g.last, mood(g, c, q)); next(g); return end(g, c);
    }
    const { f, t } = a, p = g.b[f], x = g.b[t]; need(g.set, '先翻一顆棋'); need(p && p !== UP && sideOf(p) === g.c, '這不是你的棋子'); need(x !== UP, '蓋著的棋不能吃，要先翻開');
    need(gen(g.b, g.c).includes(f * 32 + t), why(g, f, t)); need(all(g).includes(f * 32 + t), '同樣的局面第三次了，要換一手'); const c = g.c, L = RAY[f].find(L => L.includes(t)), via = (p & 7) === 6 && x ? L.find(q => g.b[q]) : null;
    g.b[t] = p; g.b[f] = 0; g.h.push(XQ.pack(f, t, x, chase(g.b, c, t) ? 1 : 0)); if (x) g.lost.push(x); g.n++; g.ix[c]++; g.run[c] = x ? g.run[c] + 1 : 0;
    g.last = { k: 'mv', s, f, t, p, x, via, note: x ? XQ.nm(p) + '吃' + XQ.nm(x) : XQ.nm(p) + '走一步', run: g.run[c], rev: (p & 7) === 7 && (x & 7) === 1 ? 1 : 0 }; next(g); return end(g, c);
  }
  function why(g, f, t) {   // 走不了的時候，講清楚原因
    const p = g.b[f] & 7, x = g.b[t], near = RAY[f].some(L => L[0] === t); if (x && sideOf(x) === g.c) return '那是自己的棋'; if (p === 6 && x) return near ? '炮不能吃旁邊的，要隔一顆棋跳過去' : '炮要剛好隔一顆棋才能吃'; if (!near) return '一次只能走一格'; if (p === 1 && (x & 7) === 7) return '帥和將吃不了兵卒';
    return `${XQ.nm(g.b[f])}吃不了${XQ.nm(x)}`;
  }
  function end(g, c) {   // c 剛走完，輪到 g.c
    const e = 1 - c, s = g.last.s, up = g.b.includes(UP);
    if (!left(g, e)) { g.fx = { s, text: '全滅！', big: 1 }; return XQ.finish(g, c, '對方的棋全部被吃光'); }
    if (!up) {
      if (!gen(g.b, e).length) { g.fx = { s, text: '困斃！', big: 1 }; return XQ.finish(g, c, '對方的棋都被堵住，走不動了'); }
      const A = g.b.filter(p => p), can = A.some(p => A.some(x => p >> 3 !== x >> 3 && (EAT[p & 7][x & 7] || ((p & 7) === 6 && A.length > 2)))); if (!can) return XQ.finish(g, -1, '剩下的棋誰也吃不了誰');
    }
    if (XQ.quiet(g.h) >= QUIET) return judge(g);
    return g;
  }

  /* ---- 電腦對手：看得到的棋用 alpha-beta 往下算，蓋著的棋把每一種可能都翻翻看再平均 ---- */
  const VAL = [0, 1000, 560, 330, 200, 130, 430, 90], DIST = range(N).map(a => range(N).map(b => Math.abs((a >> 2) - (b >> 2)) + Math.abs((a & 3) - (b & 3))));
  const ZK = (() => { let x = 7654321; const n = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return x | 0; }; return range(17 * N).map(n); })(), ZS = 0x3c6ef372 | 0, ZP = 0x1b873593 | 0;
  const TN = 1 << 16, tk = new Int32Array(TN), tm = new Int16Array(TN), tv = new Int32Array(TN), td = new Int8Array(TN), tf = new Int8Array(TN), WIN = 30000;
  function lab(b0, pool, end) {
    const b = Int8Array.from(b0), cnt = new Int8Array(16), V = new Int32Array(17); let nodes = 0, stop = false, key = 0, nu = 0, mat = 0; const kill = [], hist = new Int32Array(1024), seen = new Map();
    for (const p of [...b, ...pool]) if (p && p !== UP) cnt[p]++; const tot = cnt.reduce((x, y) => x + y, 0);
    for (let p = 1; p < 16; p++) { const k = p & 7, e = 8 - (p & 8); if (!k) continue; let v = VAL[k]; if (k === 7) v = cnt[e + 1] ? 90 + (5 - Math.min(5, cnt[p])) * 26 : 45; if (k === 1 && !cnt[e + 7]) v = 1200; if (k === 6) v = tot > 20 ? 430 : tot > 8 ? 340 : 210; V[p] = v; }   // 對方的帥沒了，兵就不值錢；棋越少，炮越難用
    const live = [cnt.slice(1, 8).reduce((x, y) => x + y, 0), cnt.slice(9, 16).reduce((x, y) => x + y, 0)];
    for (let q = 0; q < N; q++) { const p = b[q]; if (!p) continue; key ^= ZK[p * N + q]; if (p === UP) nu++; else mat += p >> 3 ? -V[p] : V[p]; }
    const put = (q, p) => { const o = b[q]; if (o) { key ^= ZK[o * N + q]; if (o === UP) nu--; else mat -= o >> 3 ? -V[o] : V[o]; } b[q] = p; if (p) { key ^= ZK[p * N + q]; if (p === UP) nu++; else mat += p >> 3 ? -V[p] : V[p]; } };
    const mk = m => { const f = m >> 5, t = m & 31, x = b[t]; if (x) live[x >> 3]--; put(t, b[f]); put(f, 0); return x; }, un = (m, x) => { const f = m >> 5, t = m & 31; put(f, b[t]); put(t, x); if (x) live[x >> 3]++; };
    // 靜態分數：子力，加上「追得到的離多近」
    function stat(s) {
      let v = mat; if (nu < 14) { const P = []; for (let q = 0; q < N; q++) if (b[q] && b[q] !== UP) P.push(q); for (const y of P) { const x = b[y], k = x & 7; let d = 9; for (const a of P) { const p = b[a]; if (p >> 3 !== x >> 3 && EAT[p & 7][k] && DIST[a][y] < d) d = DIST[a][y]; } if (d < 9) v += (x >> 3 ? 1 : -1) * (9 - d) * V[x] * .014; } }
      return Math.round(s ? -v : v);
    }
    const sort = (L, best, ply) => { const K = kill[ply] || 0, w = L.map(m => { const x = b[m & 31]; return m === best ? 1e9 : x ? 1e6 + V[x] * 16 - V[b[m >> 5]] : m === K ? 9e5 : hist[m]; }); return L.map((m, i) => i).sort((i, j) => w[j] - w[i]).map(i => L[i]); };
    function quies(s, al, be, d) {
      nodes++; if (!live[s]) return -WIN + 50; const st = stat(s); if (st >= be || d <= 0) return st; if (st > al) al = st; let bs = st;
      for (const m of sort(gen(b, s, true), 0, 99)) { if (st + V[b[m & 31]] + 120 < al) continue; const x = mk(m), r = -quies(1 - s, -be, -al, d - 1); un(m, x); if (r > bs) { bs = r; if (r > al) al = r; if (al >= be) break; } }
      return bs;
    }
    function ab(s, al, be, d, ply, ps) {
      if ((++nodes & 511) === 0 && Date.now() > end) stop = true; if (stop) return 0; if (!live[s]) return -WIN + ply; const k0 = key ^ (s ? ZS : 0) ^ (ps ? ZP : 0); if (ply && !ps && seen.get(k0)) return 0; if (d <= 0) return quies(s, al, be, 5);
      const i = k0 & TN - 1; let best = 0; if (tk[i] === k0 && td[i] >= 0) { best = tm[i]; if (ply && td[i] >= d) { const r = tv[i]; if (tf[i] === 0 || (tf[i] === 1 && r >= be) || (tf[i] === 2 && r <= al)) return r; } }
      const L = sort(gen(b, s), best, ply); let bs = -WIN + ply, bm = 0, fl = 2; const a0 = al; if (!ps) seen.set(k0, 1);
      if (nu && !ps) { bs = -ab(1 - s, -be, -al, d - 1, ply + 1, 1) - 6; if (bs > al) { al = bs; fl = 0; } } else if (nu && !L.length) bs = stat(s);   // 還有蓋著的棋，就可以翻別的棋等一手
      if (al < be) for (const m of L) { const x = mk(m), r = -ab(1 - s, -be, -al, d - 1, ply + 1, 0); un(m, x); if (stop) break; if (r > bs) { bs = r; bm = m; if (r > al) { al = r; fl = 0; } if (al >= be) { fl = 1; if (!x) { hist[m] += d * d; kill[ply] = m; } break; } } } else fl = 1;
      if (!ps) seen.delete(k0); if (stop) return 0; if (al <= a0) fl = 2; tk[i] = k0; tm[i] = bm; tv[i] = bs; td[i] = d; tf[i] = fl; return bs;
    }
    return { b, V, ab, mk, un, put, stat, sort, seen, get key() { return key; }, get stop() { return stop; }, get nodes() { return nodes; }, get mat() { return mat; }, fresh() { tk.fill(0); td.fill(-1); } };
  }
  const kinds = pool => { const m = new Map(); pool.forEach(p => m.set(p, (m.get(p) || 0) + 1)); return [...m]; };
  // 翻出這一顆之後，是賺到還是慘了：雙方往下算三步，看誰會先吃虧
  function mood(g, c, q) {
    const e = 1 - c, B = lab(g.b, g.pool, Date.now() + 120); B.fresh(); const v = -B.ab(e, -WIN, WIN, 3, 1, 0) - B.stat(c), hit = (s, only) => B.sort(gen(g.b, s, true).filter(only), 0, 99)[0], near = m => m >> 5 === q || (m & 31) === q;
    if (B.stop) return {}; if (v <= -80) { const m = hit(e, near); if (m) return { md: 'bad', a: [m >> 5, m & 31], big: B.V[g.b[m & 31]] >= 300 ? 1 : 0 }; } if (v >= 80) { const m = hit(c, near); if (m) return { md: 'good', a: [m >> 5, m & 31], big: B.V[g.b[m & 31]] >= 300 ? 1 : 0 }; }
    return {};
  }
  function think(g, ms, maxD = 14) {
    const t0 = Date.now(), B = lab(g.b, g.pool, t0 + ms), s = g.c, b = [...g.b]; B.fresh();
    for (let i = g.h.length - 1, x = [...g.b], side = s; i >= 0; i--) { const o = XQ.open(g.h[i]); if (o.x) break; x[o.f] = x[o.t]; x[o.t] = 0; side = 1 - side; let k = side ? ZS : 0; x.forEach((p, q) => { if (p) k ^= ZK[p * N + q]; }); B.seen.set(k, 1); }
    const root = all(g), Q = b.includes(UP) ? covered(b) : [], K = kinds(g.pool), n = g.pool.length; let bf = null;
    const flip = (q, d) => { let v = 0; for (const [p, c] of K) { B.put(q, p); v -= c * (B.ab(1 - s, -WIN, WIN, d, 1, 0) + (p >> 3 === s ? B.V[p] : -B.V[p])); B.put(q, UP);   // 棋本來就在場上，翻開不算多賺一顆
      if (B.stop) return null; } return v / n + 4; };
    if (Q.length) { let L = Q.map(q => [q, flip(q, 1)]).filter(x => x[1] != null).sort((x, y) => y[1] - x[1]); for (let d = 2; d < 5 && L.length && Date.now() - t0 < ms * .3; d++) { const top = L.slice(0, 5).map(([q]) => [q, flip(q, d)]); if (top.some(x => x[1] == null)) break; L = top.sort((x, y) => y[1] - x[1]); } if (L.length) { const o = L.filter(x => x[1] > L[0][1] - 4); bf = o[Math.random() * o.length | 0]; } else bf = [Q[Math.random() * Q.length | 0], -WIN]; }
    let L = B.sort(root, 0, 0), ans = L[0], val = -WIN, dep = 0;
    for (let d = 1; d <= maxD && !B.stop && L.length; d++) { let al = -WIN, bm = 0; for (const m of L) { const x = B.mk(m), r = -B.ab(1 - s, -WIN, -al, d - 1, 1, 0); B.un(m, x); if (B.stop) break; if (!bm || r > al) { al = r; bm = m; } } if (B.stop) break; ans = bm; val = al; dep = d; L = [ans, ...L.filter(m => m !== ans)]; if (Math.abs(val) > WIN - 100) break; }
    return { m: ans, v: val, d: dep, up: bf, nodes: B.nodes };
  }
  function ai(g, s, lv, ms = 420) {
    const score = () => { const B = lab(g.b, g.pool, Date.now() + 50); return B.stat(XQ.seatSide(g, s)); };
    if (g.ph === 'ask') { if (g.q.k === 'u') return { yes: 1 }; const v = score(); return v < -250 || (v < 120 && XQ.quiet(g.h) > 24) ? { yes: 1 } : { no: 1 }; }
    const Q = covered(g.b), rnd = a => a[Math.random() * a.length | 0], mv = m => ({ f: m >> 5, t: m & 31 }); if (!g.set) return { up: rnd(Q) };
    if (!lv) {   // 放水：看得到的大便宜會吃，但常常漏看，也不太會逃
      const L = all(g), cap = L.filter(m => g.b[m & 31]), B = lab(g.b, g.pool, Date.now() + 50); if (cap.length && Math.random() < .72) return mv(B.sort(cap, 0, 99)[0]); if (Q.length && (Math.random() < .75 || !L.length)) return { up: rnd(Q) };
      const r = think(g, 40, 2); return Math.random() < .5 && r.m != null ? mv(r.m) : mv(rnd(L));
    }
    const r = think(g, ms); return r.up && (r.m == null || r.up[1] >= r.v) ? { up: r.up[0] } : mv(r.m);
  }
  return { UP, RAY, EAT, QUIET, PT, pts, gen, all, moves, banned, covered, left, mood, think, init, act, ai, START };
})();
// 象棋底下有兩種下法：全盤和半盤，看房間的設定
GAMES.xq = { ...XQ, init: (n, o) => o?.hf ? BQ.init(n) : XQ.init(n), act: (g, s, a) => (g.hf ? BQ : XQ).act(g, s, a), ai: (g, s, lv, ms) => (g.hf ? BQ : XQ).ai(g, s, lv, ms) };
