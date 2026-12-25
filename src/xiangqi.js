/* ===== 象棋規則與電腦對手 =====
   棋盤 90 格，第 r 列第 c 行＝ r*9+c，第 0 列是黑方底線，第 9 列是紅方底線（紅方的左手邊是第 0 行）。
   棋子：1 帥 2 仕 3 相 4 俥 5 傌 6 炮 7 兵；黑方加 8。兩個人對下，三、四個人就分兩隊輪流下 */
const XQ = (() => {
  const SZ = 90, NAME = ['', '帥仕相俥傌炮兵', '將士象車馬包卒'], nm = p => NAME[1 + (p >> 3)][(p & 7) - 1], sideOf = p => p >> 3;
  const R = q => q / 9 | 0, C = q => q % 9, at = (r, c) => r >= 0 && r < 10 && c >= 0 && c < 9 ? r * 9 + c : -1, pal = (r, c, s) => c >= 3 && c <= 5 && (s ? r >= 0 && r <= 2 : r >= 7 && r <= 9);
  /* 先把每一格走得到的地方算好 */
  const RAY = [], KM = [[], []], AM = [[], []], BM = [[], []], NM = [], NR = [], PM = [[], []];
  for (let q = 0; q < SZ; q++) {
    const r = R(q), c = C(q); RAY[q] = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const o = []; for (let k = 1, t; (t = at(r + a * k, c + b * k)) >= 0; k++) o.push(t); return o; });
    NM[q] = []; NR[q] = [];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const s of [1, -1]) {
      const leg = at(r + a, c + b), to = at(r + 2 * a + (a ? 0 : s), c + 2 * b + (b ? 0 : s)); if (to >= 0) NM[q].push([leg, to]);
      const l2 = at(r + (a || s), c + (b || s)), f = at(r + 2 * a + (a ? 0 : s), c + 2 * b + (b ? 0 : s)); if (f >= 0) NR[q].push([l2, f]);   // 會踩到這一格的馬在哪、拐馬腳在哪
    }
    for (const s of [0, 1]) {
      KM[s][q] = []; AM[s][q] = []; BM[s][q] = []; PM[s][q] = [];
      if (pal(r, c, s)) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (pal(r + a, c + b, s)) KM[s][q].push(at(r + a, c + b)); for (const a of [1, -1]) for (const b of [1, -1]) if (pal(r + a, c + b, s)) AM[s][q].push(at(r + a, c + b)); }
      if (s ? r <= 4 : r >= 5) for (const a of [1, -1]) for (const b of [1, -1]) { const t = at(r + 2 * a, c + 2 * b); if (t >= 0 && (s ? r + 2 * a <= 4 : r + 2 * a >= 5)) BM[s][q].push([at(r + a, c + b), t]); }
      const f = at(r + (s ? 1 : -1), c); if (f >= 0) PM[s][q].push(f); if (s ? r >= 5 : r <= 4) for (const b of [1, -1]) { const t = at(r, c + b); if (t >= 0) PM[s][q].push(t); }
    }
  }
  const START = (() => { const b = Array(SZ).fill(0), back = [4, 5, 3, 2, 1, 2, 3, 5, 4]; back.forEach((p, c) => { b[c] = p + 8; b[81 + c] = p; }); for (const c of [1, 7]) { b[18 + c] = 14; b[63 + c] = 6; } for (const c of [0, 2, 4, 6, 8]) { b[27 + c] = 15; b[54 + c] = 7; } return b; })();

  /* 產生走法（還沒檢查會不會送帥）。cap：只要吃子的 */
  function gen(b, s, cap, out = []) {
    const add = (q, t) => { const p = b[t]; if (p ? p >> 3 !== s : !cap) out.push(q * 90 + t); };
    for (let q = 0; q < SZ; q++) {
      const p = b[q]; if (!p || p >> 3 !== s) continue;
      switch (p & 7) {
        case 1: for (const t of KM[s][q]) add(q, t); for (const t of RAY[q][s ? 0 : 1]) if (b[t]) { if ((b[t] & 7) === 1) add(q, t); break; } break;   // 王不見王：正面對到就能直接吃
        case 2: for (const t of AM[s][q]) add(q, t); break;
        case 3: for (const [e, t] of BM[s][q]) if (!b[e]) add(q, t); break;
        case 4: for (const L of RAY[q]) for (const t of L) { add(q, t); if (b[t]) break; } break;
        case 5: for (const [l, t] of NM[q]) if (!b[l]) add(q, t); break;
        case 6: for (const L of RAY[q]) { let i = 0; for (; i < L.length && !b[L[i]]; i++) if (!cap) out.push(q * 90 + L[i]); for (i++; i < L.length; i++) if (b[L[i]]) { if (b[L[i]] >> 3 !== s) out.push(q * 90 + L[i]); break; } } break;
        case 7: for (const t of PM[s][q]) add(q, t);
      }
    }
    return out;
  }
  const kingAt = (b, s) => { const k = 1 + s * 8; for (let r = s ? 0 : 7; r < (s ? 3 : 10); r++) for (let c = 3; c < 6; c++) if (b[r * 9 + c] === k) return r * 9 + c; return -1; };
  // 誰正在將這一方的軍：回傳攻擊者的位置
  function hitters(b, s, k = kingAt(b, s)) {
    const e = (1 - s) * 8, o = []; if (k < 0) return [0];
    for (const L of RAY[k]) { let i = 0; while (i < L.length && !b[L[i]]) i++; if (i >= L.length) continue; const p = b[L[i]]; if (p === e + 4 || p === e + 1) o.push(L[i]); for (i++; i < L.length; i++) if (b[L[i]]) { if (b[L[i]] === e + 6) o.push(L[i]); break; } }
    for (const [l, f] of NR[k]) if (b[f] === e + 5 && !b[l]) o.push(f);
    for (const t of [k + (s ? 9 : -9), C(k) ? k - 1 : -1, C(k) < 8 ? k + 1 : -1]) if (t >= 0 && b[t] === e + 7) o.push(t);
    return o;
  }
  const checked = (b, s) => hitters(b, s).length > 0;
  const safe = (b, s, m) => { const f = m / 90 | 0, t = m % 90, x = b[t]; b[t] = b[f]; b[f] = 0; const ok = !checked(b, s); b[f] = b[t]; b[t] = x; return ok; };
  const legal = (b0, s) => { const b = [...b0]; return gen(b, s).filter(m => safe(b, s, m)); };

  /* ---- 紀錄：每一步壓成一個數字，只留最近 130 步，拿來悔棋和判斷重複 ---- */
  const pack = (f, t, x, c) => ((f * 90 + t) * 16 + x) * 2 + c, open = n => ({ c: n & 1, x: n >> 1 & 15, t: (n >> 5) % 90, f: (n >> 5) / 90 | 0 });
  const back = (b, n) => { const { f, t, x } = open(n); b[f] = b[t]; b[t] = x; };
  const quiet = h => { let k = 0; for (let i = h.length - 1; i >= 0 && !open(h[i]).x; i--) k++; return k; };   // 連續幾步沒吃子
  // 這一步走完，同樣的局面是第幾次出現；這段時間雙方是不是每一步都在將軍
  function repeat(b, h) {
    const x = [...b], key = b.join(); let n = 1, me = true, you = true, M = true, Y = true;
    for (let i = h.length - 1, k = 0; i >= 0; i--, k++) { const o = open(h[i]); if (o.x) break; if (k % 2) you &&= !!o.c; else me &&= !!o.c; back(x, h[i]); if (k % 2 && x.join() === key) { n++; M = me; Y = you; } }
    return { n, me: n > 1 && M, you: n > 1 && Y };
  }
  const banned = (g, f, t) => { const s = g.c, b = [...g.b], x = b[t]; if (x) return false; b[t] = b[f]; b[f] = 0; if (!checked(b, 1 - s)) return false; const r = repeat(b, [...g.h, pack(f, t, 0, 1)]); return r.n >= 3 && r.me && !r.you; };   // 長將：同一個局面不能靠一直將軍出現第三次
  const all = g => legal(g.b, g.c).filter(m => !banned(g, m / 90 | 0, m % 90));
  const moves = (g, q) => g.b[q] && sideOf(g.b[q]) === g.c ? all(g).filter(m => (m / 90 | 0) === q).map(m => m % 90) : [];

  /* ---- 棋譜：炮二平五 ---- */
  const HAN = '一二三四五六七八九';
  function note(b, f, t) {   // b 是走之前的棋盤
    const p = b[f], s = sideOf(p), k = p & 7, num = c => s ? String(c + 1) : HAN[8 - c], d = (R(t) - R(f)) * (s ? 1 : -1), same = range(10).map(r => r * 9 + C(f)).filter(q => b[q] === p);
    const dir = d > 0 ? '進' : d < 0 ? '退' : '平', n = d && [1, 4, 6, 7].includes(k) ? (s ? String(Math.abs(d)) : HAN[Math.abs(d) - 1]) : num(C(t)); let head = nm(p) + num(C(f));
    if (same.length > 1 && k !== 2 && k !== 3) { const o = s ? [...same].reverse() : same, i = o.indexOf(f); head = (i === 0 ? '前' : i === o.length - 1 ? '後' : '中') + nm(p); }
    return head + dir + n;
  }

  /* ---- 一局 ---- */
  function init(n) {
    const k = Math.random() * 2 | 0, team = [[], []]; range(n).forEach(i => team[(i + k) % 2].push(i));
    return { t: 'xq', n: 0, b: [...START], c: 0, team, ix: [0, 0], turn: team[0][0], h: [], lost: [], ph: 'play', q: null, no: -9, over: false, rank: null, last: null, fx: null };
  }
  const seatSide = (g, i) => g.team[0].includes(i) ? 0 : 1;
  const seatNow = g => g.team[g.c][g.ix[g.c] % g.team[g.c].length];
  function finish(g, win, why) {
    const n = g.team[0].length + g.team[1].length; g.over = true; g.why = why; g.ph = 'play'; g.q = null;
    g.pts = range(n).map(i => win < 0 ? 0 : seatSide(g, i) === win ? 1 : -1); g.rank = range(n).sort((a, b) => g.pts[b] - g.pts[a] || a - b); g.win = win; return g;
  }
  /* 悔棋、和棋、認輸：幾種棋共用。undo 負責把棋退回去；不是這幾種動作就回傳 null。時間用總手數 n 算 */
  function quit(g, s) { need(!g.over, '這一盤已經結束了'); g.n++; g.ph = 'play'; g.q = null; g.last = { k: 'res', s }; g.fx = { s, text: '認輸', res: 1 }; return finish(g, 1 - seatSide(g, s), '認輸'); }   // 認輸：不用等輪到自己
  function talk(g, s, a, undo) {
    if (g.ph === 'ask') {
      const { k, s: w } = g.q; g.n++; g.ph = 'play'; g.q = null; g.turn = w;
      if (!a.yes) { g.no = g.n; g.last = { k: 'no', s, w: k }; return g; }
      if (k === 'd') { g.last = { k: 'draw', s }; return finish(g, -1, '雙方同意和棋'); }
      g.last = { k: 'undo', s: w, un: undo(g) }; g.turn = seatNow(g); return g;
    }
    if (!a.ask) return null;
    need(a.ask === 'd' || a.ask === 'u', '沒有這個動作'); need(g.n >= g.no + 6, '剛剛被拒絕，過幾手再問'); if (a.ask === 'u') need(g.h.length >= 2, g.hf ? '剛翻過棋，翻開就不能蓋回去了' : '還沒有棋可以悔'); else need(g.n >= 10, '才剛開始，再下一下');
    g.n++; g.ph = 'ask'; g.q = { k: a.ask, s }; g.last = { k: 'ask', s, w: a.ask }; const T = g.team[1 - g.c]; g.turn = T[g.ix[1 - g.c] % T.length]; return g;
  }
  const unplay = g => { const un = []; for (let i = 0; i < 2 && g.h.length; i++) { const x = g.h.pop(), o = open(x); back(g.b, x); g.c = 1 - g.c; g.ix[g.c]--; un.push([o.f, o.t, o.x]); if (o.x) g.lost.splice(g.lost.lastIndexOf(o.x), 1); } return un; };
  function act(g0, s, a) {
    const g = clone(g0); if (a.res) return quit(g, a.s ?? s); need(!g.over && g.turn === s, '還沒輪到你'); g.fx = null; const o = talk(g, s, a, g => { const un = unplay(g); g.ch = checked(g.b, g.c); return un; }); if (o) return o;
    const { f, t } = a, p = g.b[f]; need(p && sideOf(p) === g.c, '這不是你的棋子'); const L = legal(g.b, g.c); need(L.includes(f * 90 + t), checked(g.b, g.c) ? '被將軍了，這樣走擋不住' : '這樣走不行'); need(!banned(g, f, t), '一直將軍算長將，要換一手');
    const x = g.b[t], c = g.c, over = !!(R(f) >= 5) !== !!(R(t) >= 5), text = note(g.b, f, t), via = (p & 7) === 6 && x ? (() => { for (const L of RAY[f]) if (L.includes(t)) return L.find(q => g.b[q]); })() : null;
    g.b[t] = p; g.b[f] = 0; const ck = checked(g.b, 1 - c); g.h.push(pack(f, t, x, ck ? 1 : 0)); if (g.h.length > 130) g.h.shift(); if (x) g.lost.push(x);
    g.n++; g.last = { k: 'mv', s, f, t, p, x, note: text, ck, river: over && (p & 7) === 7 ? 1 : 0, via }; g.ix[c]++; g.c = 1 - c; g.turn = seatNow(g); g.ch = ck;
    if (ck) { g.fx = { s, text: '將軍！' }; g.last.by = hitters(g.b, g.c); }
    if (!legal(g.b, g.c).length) { g.fx = { s, text: ck ? '將死！' : '困斃！', big: 1 }; return finish(g, c, ck ? '將死' : '困斃，無棋可走也算輸'); }
    const r = repeat(g.b, g.h), men = g.b.some(q => q && (q & 7) > 3);
    if (!men) return finish(g, -1, '兩邊都沒有能過河的子'); if (r.n >= 3) return finish(g, -1, '同樣的局面出現三次'); if (quiet(g.h) >= 120) return finish(g, -1, '雙方連續 60 回合沒吃子');
    if (!all(g).length) return finish(g, c, '只剩長將的棋可以走');
    return g;
  }

  /* ---- 電腦對手：疊代加深的 alpha-beta，限時，不會讓手機卡住 ---- */
  const VAL = [0, 6000, 120, 120, 600, 270, 285, 30];
  const PST = (() => {   // 位置分，以紅方的角度寫，黑方上下翻過來用
    const T = { 4: ['6 8 7 13 14 13 7 8 6', '6 12 9 16 33 16 9 12 6', '6 8 7 14 16 14 7 8 6', '6 13 13 16 16 16 13 13 6', '8 11 11 14 15 14 11 11 8', '8 12 12 14 15 14 12 12 8', '4 9 4 12 14 12 4 9 4', '-2 8 4 12 12 12 4 8 -2', '5 8 6 12 0 12 6 8 5', '-6 6 4 12 0 12 4 6 -6'],
      5: ['2 2 2 8 2 8 2 2 2', '2 8 15 9 6 9 15 8 2', '4 10 11 15 11 15 11 10 4', '5 20 12 19 12 19 12 20 5', '2 12 11 15 16 15 11 12 2', '2 10 13 14 15 14 13 10 2', '4 6 10 7 10 7 10 6 4', '5 4 6 7 4 7 6 4 5', '-3 2 4 5 -10 5 4 2 -3', '0 -3 2 0 2 0 2 -3 0'],
      6: ['4 4 0 -5 -6 -5 0 4 4', '2 2 0 -4 -7 -4 0 2 2', '1 1 0 -5 -4 -5 0 1 1', '0 3 3 2 4 2 3 3 0', '0 0 0 0 4 0 0 0 0', '-1 0 3 0 4 0 3 0 -1', '0 0 0 0 0 0 0 0 0', '1 0 4 3 5 3 4 0 1', '0 1 2 2 2 2 2 1 0', '0 0 1 3 3 3 1 0 0'],
      7: ['0 3 6 9 12 9 6 3 0', '18 36 56 80 120 80 56 36 18', '14 26 42 60 80 60 42 26 14', '10 20 30 34 40 34 30 20 10', '6 12 18 18 20 18 18 12 6', '2 0 8 0 8 0 8 0 2', '0 0 -2 0 4 0 -2 0 0'] };
    return range(8).map(k => range(SZ).map(q => { const row = T[k]?.[R(q)]; let v = row ? +row.split(' ')[C(q)] : 0; if (k === 7 && R(q) <= 4) v += 40; if (k === 1) v = [0, 0, 0, 0, 0, 0, 0, -20, -10, C(q) === 4 ? 12 : 5][R(q)]; if (k === 2 && q === 76) v = 4; if (k === 3) v = q === 67 ? 6 : C(q) % 8 ? 0 : -4; return v + VAL[k]; }));
  })();
  const sc = (p, q) => p >> 3 ? -PST[p & 7][89 - q - 8 + 2 * C(q)] : PST[p & 7][q];   // 紅方正、黑方負；黑方的位置上下翻
  const score = b => { let v = 0; for (let q = 0; q < SZ; q++) if (b[q]) v += sc(b[q], q); return v; };
  const ZK = (() => { let x = 1234567; const n = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return x | 0; }; return range(16 * SZ).map(n); })(), ZS = 0x5bd1e995 | 0;
  const TN = 1 << 17, tk = new Int32Array(TN), tm = new Int32Array(TN), tv = new Int32Array(TN), td = new Int8Array(TN), tf = new Int8Array(TN), WIN = 9000;
  function think(g, ms, maxD, root0) {
    const b = Int8Array.from(g.b), end = Date.now() + ms, hist = new Int32Array(8100), kill = []; let v = score(b), nodes = 0, stop = false, key = g.c ? ZS : 0; for (let q = 0; q < SZ; q++) if (b[q]) key ^= ZK[b[q] * SZ + q];
    const seen = new Map(), past = (() => { const x = [...g.b]; let k = key; for (let i = g.h.length - 1; i >= 0; i--) { seen.set(k, (seen.get(k) || 0) + 1); const o = open(g.h[i]); if (o.x) break; k ^= ZK[x[o.t] * SZ + o.t] ^ ZK[x[o.t] * SZ + o.f] ^ ZS; back(x, g.h[i]); } })();
    const mk = m => { const f = m / 90 | 0, t = m % 90, p = b[f], x = b[t]; v += sc(p, t) - sc(p, f); key ^= ZK[p * SZ + f] ^ ZK[p * SZ + t] ^ ZS; if (x) { v -= sc(x, t); key ^= ZK[x * SZ + t]; } b[t] = p; b[f] = 0; return x; };
    const un = (m, x) => { const f = m / 90 | 0, t = m % 90, p = b[t]; v -= sc(p, t) - sc(p, f); key ^= ZK[p * SZ + f] ^ ZK[p * SZ + t] ^ ZS; if (x) { v += sc(x, t); key ^= ZK[x * SZ + t]; } b[f] = p; b[t] = x; };
    const sort = (L, best, ply) => { const K = kill[ply] || 0, w = L.map(m => { const x = b[m % 90]; return m === best ? 1e9 : x ? 1e6 + VAL[x & 7] * 16 - VAL[b[m / 90 | 0] & 7] / 8 : m === K ? 9e5 : hist[m]; }); return L.map((m, i) => i).sort((i, j) => w[j] - w[i]).map(i => L[i]); };
    function quies(s, al, be, d) {
      nodes++; const st = s ? -v : v; if (st >= be || d <= 0) return st; if (st > al) al = st; let bs = st;
      for (const m of sort(gen(b, s, true), 0, 99)) { if ((b[m % 90] & 7) === 1) return WIN; if (st + VAL[b[m % 90] & 7] + 90 < al) continue; const x = mk(m), r = -quies(1 - s, -be, -al, d - 1); un(m, x); if (r > bs) { bs = r; if (r > al) al = r; if (al >= be) break; } }
      return bs;
    }
    function ab(s, al, be, d, ply) {
      if ((++nodes & 1023) === 0 && Date.now() > end) stop = true; if (stop) return 0;
      if (ply && seen.get(key)) return 0; const ck = checked(b, s); if (ck && ply < 12) d++; if (d <= 0) return quies(s, al, be, 6);
      const i = key & TN - 1; let best = 0; if (tk[i] === key) { best = tm[i]; if (ply && td[i] >= d) { const r = tv[i]; if (tf[i] === 0 || (tf[i] === 1 && r >= be) || (tf[i] === 2 && r <= al)) return r > WIN - 200 ? r - ply : r < 200 - WIN ? r + ply : r; } }
      if (ply && !ck && d >= 3 && be < WIN - 200) { key ^= ZS; const r = -ab(1 - s, -be, 1 - be, d - 3, ply + 1); key ^= ZS; if (stop) return 0; if (r >= be) return be; }   // 讓對手多走一步還贏，就不用細算
      const L = sort(gen(b, s), best, ply); let bs = -WIN + ply, bm = 0, fl = 2, n = 0; seen.set(key, 1);
      for (const m of L) {
        if ((b[m % 90] & 7) === 1) { bs = WIN - ply; bm = m; fl = 0; break; }
        const x = mk(m); let r; if (n++ === 0) r = -ab(1 - s, -be, -al, d - 1, ply + 1); else { const cut = n > 8 && d >= 3 && !x && !ck ? 1 : 0; r = -ab(1 - s, -al - 1, -al, d - 1 - cut, ply + 1); if (r > al && (cut || r < be)) r = -ab(1 - s, -be, -al, d - 1, ply + 1); } un(m, x); if (stop) break;
        if (r > bs) { bs = r; bm = m; if (r > al) { al = r; fl = 0; } if (al >= be) { fl = 1; if (!x) { hist[m] += d * d; kill[ply] = m; } break; } }
      }
      seen.delete(key); if (stop) return 0; tk[i] = key; tm[i] = bm; tv[i] = bs > WIN - 200 ? bs + ply : bs < 200 - WIN ? bs - ply : bs; td[i] = d; tf[i] = fl; return bs;
    }
    let root = sort(root0, 0, 0), ans = root[0], val = 0, dep = 0, list = [];
    for (let d = 1; d <= maxD && !stop; d++) {
      let al = -WIN, bm = 0; const got = [];
      for (const m of root) { const x = mk(m); let r; if (!bm) r = -ab(1 - g.c, -WIN, -al, d - 1, 1); else { r = -ab(1 - g.c, -al - 1, -al, d - 1, 1); if (r > al) r = -ab(1 - g.c, -WIN, -al, d - 1, 1); } un(m, x); if (stop) break; got.push([m, r]); if (!bm || r > al) { al = r; bm = m; } }
      if (bm && (!stop || bm !== ans)) { ans = bm; val = al; if (!stop) { dep = d; list = got; } } root = [ans, ...root.filter(m => m !== ans)]; if (Math.abs(val) > WIN - 200) break;
    }
    return { m: ans, v: val, d: dep, nodes, list };
  }
  // 開局先走常見的幾手，才不會每盤都一樣
  const BOOK = [[70, 67], [64, 67], [88, 69], [82, 63 + 2], [87, 67], [60, 51], [56, 47], [70, 66], [64, 68]];
  function ai(g, s, lv, ms = 420) {
    if (g.ph === 'ask') { if (g.q.k === 'u') return { yes: 1 }; const v = score(g.b) * (g.q.s != null && seatSide(g, s) ? -1 : 1); return v < -60 || quiet(g.h) > 60 ? { yes: 1 } : { no: 1 }; }
    const L = all(g), mv = m => ({ f: m / 90 | 0, t: m % 90 });
    if (g.h.length < 2 && lv) { const o = BOOK.map(([f, t]) => g.c ? [89 - f - 8 + 2 * C(f), 89 - t - 8 + 2 * C(t)] : [f, t]).map(([f, t]) => f * 90 + t).filter(m => L.includes(m) && (!g.c || !hangs(g, m))); if (o.length) return mv(o[Math.random() * o.length | 0]); }
    if (!lv) {   // 放水：只看一兩步，常常漏看，也不會把你殺得太快
      const w = L.map(m => { const b = Int8Array.from(g.b), x = b[m % 90]; b[m % 90] = b[m / 90 | 0]; b[m / 90 | 0] = 0; const back = Math.max(0, ...gen(b, 1 - g.c, true).filter(q => q % 90 === m % 90).map(() => VAL[b[m % 90] & 7])), see = Math.random() < .72; return [m, (x ? VAL[x & 7] * .8 : 0) - (see ? back * .8 : 0) + (sc(g.b[m / 90 | 0], m % 90) - sc(g.b[m / 90 | 0], m / 90 | 0)) * (g.c ? -1 : 1) * .6 + Math.random() * 60]; }).sort((a, b) => b[1] - a[1]);
      return mv(w[0][0]);
    }
    const r = think(g, ms, 12, L); if (g.h.length < 10 && r.list.length) { const top = r.list.filter(x => x[1] >= r.v - 8 && x[1] > -WIN); if (top.length > 1 && Math.random() < .5) { const m = top[Math.random() * top.length | 0][0]; if (!hangs(g, m)) return mv(m); } }
    return mv(r.m);
  }
  const hangs = (g, m) => { const b = [...g.b], t = m % 90; b[t] = b[m / 90 | 0]; b[m / 90 | 0] = 0; return legal(b, 1 - g.c).some(x => x % 90 === t) && !legal(b, g.c).some(x => x % 90 === t); };
  return { name: '象棋', min: 2, max: 4, solo: 2, nm, sideOf, seatSide, seatNow, finish, talk, quit, unplay, pack, START, R, C, RAY, gen, legal, all, moves, checked, hitters, repeat, note, open, quiet, score, think, init, act, ai, HAN };
})();
