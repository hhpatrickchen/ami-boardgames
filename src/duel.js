/* ===== 一對一：九種原創小對決的規則和電腦對手 =====
   兩個人上場，贏的留下來當擂主，其他人排隊挑戰，先拿到指定勝場的人贏。
   輪流的（tb）：彈水果、翻鬆餅、井中井、圍菜園。同時玩的：紙箱坦克、汽水冰球、紙相撲、守便當、偷餅乾 */
const DUK = {
  tk: { name: '紙箱坦克', tag: '開紙箱車互射顏料球', how: ['左手拖著開車，右手拖方向，按住就會一直發射。', '顏料球碰到書本和牆壁會彈一次，小心打到自己。積木可以打掉，躲進棉被對方看不到你。', '中 5 發就輸。地上的道具：膠帶補血、泡泡紙擋一發、三連發。'] },
  er: { name: '彈水果', tag: '把對方彈下桌', tb: 1, how: ['按住自己的水果橡皮擦往後拉，放手就彈出去。', '把對方的水果全部撞下書桌就贏。', '自己掉下去也算掉。同時掉光，算出手的人輸。先彈的人，第一彈只有七成力。'] },
  hk: { name: '汽水冰球', tag: '瓶蓋射進對方球門', how: ['手指拖著自己的杯墊，把瓶蓋打進上面的球門。', '來回越多次，汽水冒泡越多，瓶蓋越快。', '先進 5 球的人贏。瓶蓋在自己這邊放太久會自動噴走。'] },
  pz: { name: '紙相撲', tag: '敲桌子把對方推出去', how: ['一直按「敲」往前推，但身體會越來越斜。', '斜過頭會自己跌倒，抓好節奏比亂敲有用。', '看對方斜很多時按「閃」，他會撲空。'] },
  lb: { name: '守便當', tag: '貓出現才能蓋', how: ['只有貓伸手的時候，才可以按下去蓋便當。', '別的動物探頭是騙你的，太早蓋就算失敗。', '一共 6 次，每次比誰快。兩支手機各自計時，網路慢也公平。'] },
  ck: { name: '偷餅乾', tag: '猜他會偷哪一罐', how: ['輪流當小偷和守衛，兩個人同時偷偷選一罐。', '選到不同罐：小偷吃掉那罐的餅乾。', '選到同一罐：當場抓到，餅乾全部歸守衛。6 次後比誰多。'] },
  pf: { name: '翻鬆餅', tag: '夾住就翻成你的口味', tb: 1, how: ['放一片自己口味的鬆餅，要夾住對方至少一片。', '橫、直、斜被夾住的，全部翻成你的口味。', '沒地方放就自動跳過。放滿後片數多的人贏。'] },
  nt: { name: '井中井', tag: '九個井字，連成大井字', tb: 1, how: ['在小格裡畫記號，三個連成一線就拿下那個小井字。', '你下在小井字的哪一格，對方就要去那個位置的小井字下。', '拿下的小井字連成一線，就贏了。'] },
  fm: { name: '圍菜園', tag: '圍起來就是你的', tb: 1, how: ['輪流蓋一段籬笆。', '誰蓋上一塊地的第四邊，那塊就是他的，而且可以再蓋一段。', '普通菜地 1 分，南瓜地 2 分。蓋完比總分。'] },
};
const DU = (() => {
  const KS = Object.keys(DUK), rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, one = a => a[Math.random() * a.length | 0];

  /* ---- 彈水果：桌面 360×480。只用加減乘除和開根號，每支手機算出來都一樣 ---- */
  const DESK = [24, 34, 336, 446], FR = 520, VMAX = 820, DT = 1 / 120, OBS = [[], [[180, 240, 26]], [[100, 232, 160, 16]], [[80, 240, 20], [280, 240, 20]], [[120, 190, 14, 100], [226, 190, 14, 100]]];
  const erInit = () => { const A = [[78, 372, 17], [146, 398, 17], [214, 398, 17], [282, 372, 17], [180, 340, 23]]; return { p: [...A.map(([x, y, r]) => [x, y, 0, r, 1]), ...A.map(([x, y, r]) => [360 - x, 480 - y, 1, r, 1])], ob: Math.random() * OBS.length | 0, c: 0, sh: 0 }; };
  const erCap = m => m.sh ? VMAX : VMAX * .72;   // 先彈的人太有利，第一彈只有七成力
  const erBody = p => p.map(([x, y, s, r, on]) => ({ x, y, s, r, on: !!on, vx: 0, vy: 0 }));
  function erStep(B, ob, hit) {
    let mv = 0; const [L, T, R, D] = DESK;
    for (const b of B) { if (!b.on || (!b.vx && !b.vy)) continue; const v = Math.sqrt(b.vx * b.vx + b.vy * b.vy), n = v - FR * DT; if (n <= 0) { b.vx = b.vy = 0; continue; } b.vx = b.vx / v * n; b.vy = b.vy / v * n; b.x += b.vx * DT; b.y += b.vy * DT; mv++; if (b.x < L || b.x > R || b.y < T || b.y > D) { b.on = false; b.off = 1; hit?.('off', b, 1); } }
    for (let i = 0; i < B.length; i++) {
      const a = B[i]; if (!a.on) continue;
      for (let j = i + 1; j < B.length; j++) { const b = B[j]; if (!b.on) continue; const dx = b.x - a.x, dy = b.y - a.y, q = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 >= q * q || !d2) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ma = a.r * a.r, mb = b.r * b.r, o = (q - d) / (ma + mb), u = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; a.x -= nx * o * mb; a.y -= ny * o * mb; b.x += nx * o * ma; b.y += ny * o * ma; if (u > 0) { const k = 1.92 * u / (ma + mb); a.vx -= k * mb * nx; a.vy -= k * mb * ny; b.vx += k * ma * nx; b.vy += k * ma * ny; hit?.('hit', b, u); } }
      for (const o of ob) { let cx = o[0], cy = o[1], q = a.r; if (o.length === 3) q += o[2]; else { cx = Math.max(o[0], Math.min(o[0] + o[2], a.x)); cy = Math.max(o[1], Math.min(o[1] + o[3], a.y)); } const dx = a.x - cx, dy = a.y - cy, d2 = dx * dx + dy * dy; if (d2 >= q * q || !d2) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, u = a.vx * nx + a.vy * ny; a.x += nx * (q - d); a.y += ny * (q - d); if (u < 0) { a.vx -= 1.75 * u * nx; a.vy -= 1.75 * u * ny; hit?.('ob', a, -u); } }
    } return mv;
  }
  function erRun(p, obi, i, vx, vy) { const B = erBody(p); B[i].vx = vx; B[i].vy = vy; let n = 0; while (n < 1400 && erStep(B, OBS[obi])) n++; return { n, p: B.map(b => [Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10, b.s, b.r, b.on ? 1 : 0]) }; }
  const left = (p, s) => p.filter(b => b[4] && b[2] === s).length;
  function erAct(g, m, a) {
    const b = m.p[a.i]; need(b && b[4] && b[2] === m.c, '要彈自己的水果'); const v = Math.sqrt(a.vx * a.vx + a.vy * a.vy); need(v > 60 && v < erCap(m) * 1.03, '再拉遠一點'); const from = m.p, r = erRun(m.p, m.ob, a.i, a.vx, a.vy); m.p = r.p; m.sh++; const w = m.c; m.c = 1 - w; g.last = { k: 'er', i: a.i, vx: a.vx, vy: a.vy, from, n: r.n }; const A = left(m.p, 0), B = left(m.p, 1);
    if (!A && !B) return end(g, 1 - w, '同時掉光，出手的人輸'); if (!A || !B) return end(g, A ? 0 : 1, '對方的水果全部掉下桌'); if (m.sh >= 30) return end(g, A === B ? -1 : A > B ? 0 : 1, `彈了 30 次，桌上剩 ${A} 比 ${B}`);
  }
  function erAI(m, lv) {
    const me = m.c, mine = range(m.p.length).filter(i => m.p[i][4] && m.p[i][2] === me), foe = m.p.filter(b => b[4] && b[2] !== me); let best = null, bv = -1e9;
    for (let t = 0; t < (lv ? 320 : 3); t++) { const i = one(mine), a = m.p[i], f = one(foe), dx = f[0] - a[0] + (Math.random() - .5) * 22, dy = f[1] - a[1] + (Math.random() - .5) * 22, d = Math.sqrt(dx * dx + dy * dy) || 1, v = erCap(m) * (.45 + Math.random() * .54), s = { i, vx: Math.round(dx / d * v), vy: Math.round(dy / d * v) }, r = erRun(m.p, m.ob, i, s.vx, s.vy).p; let e = 0; for (const b of r) { const z = b[2] === me ? 1 : -1; e += b[4] ? z * (100 + Math.min(b[0] - DESK[0], DESK[2] - b[0], b[1] - DESK[1], DESK[3] - b[1], 90) * .22) : 0; } if (!left(r, 1 - me)) e += left(r, me) ? 1e4 : -1e4; if (!left(r, me)) e -= 1e4; if (e > bv) { bv = e; best = s; } }
    const q = lv ? .008 : .15, w = (Math.random() - .5) * 2 * q, x = best.vx - best.vy * w, y = best.vy + best.vx * w; return { i: best.i, vx: Math.round(x), vy: Math.round(y) };
  }

  /* ---- 翻鬆餅：6×6 ---- */
  const W = 6, D8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]], PW = [90, -18, 9, 9, -18, 90, -18, -30, 0, 0, -30, -18, 9, 0, 2, 2, 0, 9, 9, 0, 2, 2, 0, 9, -18, -30, 0, 0, -30, -18, 90, -18, 9, 9, -18, 90];
  const pfFlip = (b, q, p) => { const o = []; if (b[q]) return o; const r = q / W | 0, c = q % W; for (const [a, e] of D8) { const l = []; let y = r + a, x = c + e; while (y >= 0 && y < W && x >= 0 && x < W && b[y * W + x] === 3 - p) { l.push(y * W + x); y += a; x += e; } if (l.length && y >= 0 && y < W && x >= 0 && x < W && b[y * W + x] === p) o.push(...l); } return o; };
  const pfMoves = (b, p) => range(36).filter(q => !b[q] && pfFlip(b, q, p).length), cnt = (b, p) => b.filter(x => x === p).length;
  const pfInit = () => { const b = Array(36).fill(0); b[14] = b[21] = 2; b[15] = b[20] = 1; return { b, c: 0 }; };
  function pfAct(g, m, a) {
    const p = m.c + 1, f = a.q >= 0 && a.q < 36 ? pfFlip(m.b, a.q, p) : []; need(f.length, '那裡夾不到'); m.b[a.q] = p; f.forEach(q => m.b[q] = p); let ps = 0; m.c = 1 - m.c; if (!pfMoves(m.b, m.c + 1).length) { m.c = 1 - m.c; ps = 1; if (!pfMoves(m.b, m.c + 1).length) ps = 2; }
    g.last = { k: 'pf', q: a.q, f, p, ps: ps === 1 ? 1 : 0 }; if (ps === 2) { const x = cnt(m.b, 1), y = cnt(m.b, 2); return end(g, x === y ? -1 : x > y ? 0 : 1, `${x} 片比 ${y} 片`); }
  }
  function pfAI(m, lv) {
    const p = m.c + 1, mv = pfMoves(m.b, p); if (!lv) return { q: Math.random() < .45 ? one(mv) : mv.reduce((a, q) => pfFlip(m.b, q, p).length > pfFlip(m.b, a, p).length ? q : a, mv[0]) };
    const E = cnt(m.b, 0), end = Date.now() + 260, ev = (b, s) => { let v = 0; for (let i = 0; i < 36; i++) if (b[i]) v += (b[i] === s ? 1 : -1) * PW[i]; return v + 7 * (pfMoves(b, s).length - pfMoves(b, 3 - s).length); };
    const ab = (b, s, d, al, be, ps) => { const M = pfMoves(b, s); if (!M.length) { if (ps) return (cnt(b, s) - cnt(b, 3 - s)) * 1000; return -ab(b, 3 - s, d, -be, -al, 1); } if (d <= 0 || Date.now() > end) return ev(b, s); M.sort((x, y) => PW[y] - PW[x]); let v = -1e9; for (const q of M) { const c = b.slice(); c[q] = s; pfFlip(b, q, s).forEach(i => c[i] = s); v = Math.max(v, -ab(c, 3 - s, d - 1, -be, -al, 0)); if (v > al) al = v; if (al >= be) break; } return v; };
    let best = mv[0], bv = -1e9; for (const q of mv.sort((x, y) => PW[y] - PW[x])) { const c = m.b.slice(); c[q] = p; pfFlip(m.b, q, p).forEach(i => c[i] = p); const v = -ab(c, 3 - p, E <= 9 ? 9 : 3, -1e9, 1e9, 0) + (E > 9 ? Math.random() * 16 : 0); if (v > bv) { bv = v; best = q; } } return { q: best };
  }

  /* ---- 井中井：b[小井字*9+格子]，w 是九個小井字的歸屬（3 是平手），nx 是一定要下的小井字（-1 隨便） ---- */
  const L3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], win3 = (b, o, p) => L3.some(l => l.every(i => b[o + i] === p));
  const ntMoves = m => { const o = []; for (let k = 0; k < 9; k++) if (!m.w[k] && (m.nx < 0 || m.nx === k)) for (let i = 0; i < 9; i++) if (!m.b[k * 9 + i]) o.push(k * 9 + i); return o; };
  const ntPut = (m, q) => { const k = q / 9 | 0, p = m.c + 1; m.b[q] = p; let got = 0; if (win3(m.b, k * 9, p)) { m.w[k] = p; got = 1; } else if (!m.b.slice(k * 9, k * 9 + 9).includes(0)) m.w[k] = 3; m.nx = m.w[q % 9] ? -1 : q % 9; m.c = 1 - m.c; return got; };
  function ntAct(g, m, a) { need(ntMoves(m).includes(a.q), m.nx >= 0 ? '要下在亮起來的小井字' : '這格不能下'); const p = m.c + 1, got = ntPut(m, a.q); g.last = { k: 'nt', q: a.q, p, got }; if (win3(m.w, 0, p)) return end(g, p - 1, '小井字連成一線'); if (!ntMoves(m).length) { const x = cnt(m.w, 1), y = cnt(m.w, 2); return end(g, x === y ? -1 : x > y ? 0 : 1, `小井字 ${x} 比 ${y}`); } }
  const line = (b, o, p) => { let v = 0; for (const l of L3) { let a = 0, c = 0; for (const i of l) { const x = b[o + i]; if (x === p) a++; else if (x) c++; } if (!c) v += [0, 1, 5, 0][a]; if (!a) v -= [0, 1, 5, 0][c]; } return v; };
  function ntAI(m, lv) {
    const M = ntMoves(m); if (!lv) { const w = M.filter(q => { const n = { ...m, b: [...m.b], w: [...m.w] }; return ntPut(n, q); }); return { q: w.length && Math.random() < .75 ? one(w) : one(M) }; }
    const till = Date.now() + 260, ev = n => { const p = n.c + 1; let v = 14 * line(n.w, 0, p); for (let k = 0; k < 9; k++) v += n.w[k] === p ? 24 : n.w[k] === 3 - p ? -24 : n.w[k] ? 0 : line(n.b, k * 9, p); return v + (n.nx < 0 ? 6 : 0); };
    const ab = (n, d, al, be) => { if (win3(n.w, 0, 2 - n.c)) return -9e4 - d; const M = ntMoves(n); if (!M.length) return 0; if (d <= 0 || Date.now() > till) return ev(n); let v = -1e9; for (const q of M) { const x = { ...n, b: [...n.b], w: [...n.w] }; ntPut(x, q); v = Math.max(v, -ab(x, d - 1, -be, -al)); if (v > al) al = v; if (al >= be) break; } return v; };
    let best = M[0], bv = -1e9; for (const q of shuffle(M)) { const x = { ...m, b: [...m.b], w: [...m.w] }; ntPut(x, q); const v = -ab(x, M.length > 20 ? 2 : 3, -1e9, -bv); if (v > bv) { bv = v; best = q; } } return { q: best };
  }

  /* ---- 圍菜園：4 欄 5 列。橫的籬笆 0～23，直的 24～48 ---- */
  const FC = 4, FN = 20, FE = 49, BE = range(FN).map(i => { const r = i / FC | 0, c = i % FC; return [r * FC + c, (r + 1) * FC + c, 24 + r * 5 + c, 25 + r * 5 + c]; }), EB = range(FE).map(e => range(FN).filter(i => BE[i].includes(e)));
  const fmInit = () => ({ e: Array(FE).fill(0), o: Array(FN).fill(0), gd: shuffle(range(FN)).slice(0, 3), c: 0 }), fmPt = (m, s) => sum(m.o.map((x, i) => x === s + 1 ? m.gd.includes(i) ? 2 : 1 : 0)), deg = (e, i) => BE[i].filter(x => e[x]).length;
  function fmAct(g, m, a) { need(a.q >= 0 && a.q < FE && !m.e[a.q], '這裡已經有籬笆了'); const p = m.c + 1; m.e[a.q] = p; const got = EB[a.q].filter(i => deg(m.e, i) === 4); got.forEach(i => m.o[i] = p); if (!got.length) m.c = 1 - m.c; g.last = { k: 'fm', q: a.q, p, got }; if (!m.e.includes(0)) { const x = fmPt(m, 0), y = fmPt(m, 1); return end(g, x > y ? 0 : 1, `${x} 分比 ${y} 分`); } }
  function fmAI(m, lv) {
    const E = shuffle(range(FE).filter(e => !m.e[e])), val = i => m.gd.includes(i) ? 2 : 1, take = E.filter(e => EB[e].some(i => deg(m.e, i) === 3)); if (take.length && (lv || Math.random() < .85)) return { q: take.sort((a, b) => sum(EB[b].filter(i => deg(m.e, i) === 3).map(val)) - sum(EB[a].filter(i => deg(m.e, i) === 3).map(val)))[0] };
    const safe = E.filter(e => EB[e].every(i => deg(m.e, i) < 2)); if (safe.length && (lv || Math.random() < .7)) return { q: safe[0] }; if (!lv) return { q: E[0] };
    const cost = e0 => { const e = [...m.e]; e[e0] = 1; let v = 0, go = 1; while (go) { go = 0; for (let i = 0; i < FN; i++) if (deg(e, i) === 3) { e[BE[i].find(x => !e[x])] = 1; go = 1; } } for (let i = 0; i < FN; i++) if (deg(e, i) === 4 && !m.o[i]) v += val(i); return v; }; return { q: E.map(e => [e, cost(e)]).sort((a, b) => a[1] - b[1])[0][0] };   // 非送不可，就送最小的那一塊
  }

  /* ---- 偷餅乾 ---- */
  const JAR = [[1, 2, 4], [1, 3, 3], [2, 2, 3], [1, 2, 5], [2, 3, 4]], ckNew = () => shuffle([...one(JAR)]), ckInit = () => ({ i: 0, v: ckNew(), sc: [0, 0], z: 6 });
  const ckThief = m => m.i % 2, pick = w => { let r = Math.random() * sum(w); for (let i = 0; i < w.length; i++) if ((r -= w[i]) <= 0) return i; return w.length - 1; };
  const ckAI = (m, s, lv) => { if (!lv) return Math.random() < .6 ? m.v.indexOf(Math.max(...m.v)) : Math.random() * 3 | 0; const V = 1 / sum(m.v.map(x => 1 / x)); return pick(s === ckThief(m) ? m.v.map(x => 1 / x) : m.v.map(x => Math.max(0, (1 - V / x) / 2))); };   // 照賽局理論的機率出，沒有規律可以抓
  function ckAct(g, m, a) { const t = ckThief(m), c = [0, 1].map(i => Math.max(0, Math.min(2, a.c?.[i] | 0))), hit = c[0] === c[1], n = m.v[c[t]], who = hit ? 1 - t : t; m.sc[who] += n; g.last = { k: 'ck', c, t, hit, n, v: m.v }; m.i++; m.v = ckNew(); if (m.i >= m.z) { if (m.sc[0] === m.sc[1] && m.z < 10) m.z += 2; else return end(g, m.sc[0] === m.sc[1] ? -1 : m.sc[0] > m.sc[1] ? 0 : 1, `${m.sc[0]} 片比 ${m.sc[1]} 片`); } }

  /* ---- 守便當：同一個種子排出同一套劇本 ---- */
  const LBN = 6, lbPlan = sd => { const r = rng(sd); return range(LBN).map(() => { const n = [0, 1, 1, 2, 2, 3][r() * 6 | 0], f = []; let t = 900 + r() * 900; for (let i = 0; i < n; i++) { f.push([Math.round(t), r() * 4 | 0, r() < .5 ? 0 : 1]); t += 950 + r() * 700; } return { f, c: Math.round(t + r() * 1100), sd: r() < .5 ? 0 : 1 }; }); };
  const lbBot = lv => range(LBN).map(() => Math.random() < (lv ? .05 : .16) ? 9999 : Math.round(lv ? 250 + Math.random() * 190 : 390 + Math.random() * 380));
  function lbAct(g, m, a) { m.r = [0, 1].map(i => range(LBN).map(k => { const v = +a.r?.[i]?.[k]; return v > 0 && v < 9999 ? Math.round(v) : 9999; })); const p = [0, 0]; range(LBN).forEach(k => { const [x, y] = [m.r[0][k], m.r[1][k]]; if (x !== y) p[x < y ? 0 : 1]++; }); m.p = p; const t = m.r.map(l => sum(l)), d = p[0] - p[1] || t[1] - t[0]; g.last = { k: 'lb' }; return end(g, !d ? -1 : d > 0 ? 0 : 1, p[0] === p[1] ? `${p[0]} 比 ${p[1]}，總時間比較快` : `搶贏 ${p[0]} 次比 ${p[1]} 次`); }

  /* ---- 紙箱坦克：12×12 格，每格 30。1 積木（打得掉）、2 書本（會反彈）、3 棉被（躲進去）。只寫上半張，下半張轉 180 度 ---- */
  const TKM = [['............', '..1......1..', '.12.1..1.21.', '....1221....', '33........33', '..2.1..1..2.'], ['............', '.22......22.', '.1...33...1.', '...1.33.1...', '2..1....1..2', '....1..1....'], ['............', '..1.1..1.1..', '..2......2..', '3...1221...3', '3.1......1.3', '.....2......'], ['............', '1.2......2.1', '....3333....', '.11......11.', '....2..2....', '..1......1..']].map(h => [...h.join(''), ...[...h.join('')].reverse()].map(c => +c || 0));
  const TKT = 90, TKHP = 5, TKR = 11.5, tkInit = () => ({ sd: Math.random() * 1e9 | 0, mp: Math.random() * TKM.length | 0 }), tkWall = c => c === 1 || c === 2;
  const tkItems = m => { const r = rng(m.sd), free = range(144).filter(i => i > 47 && i < 96 && !TKM[m.mp][i]); return range(7).map(k => ({ id: k, at: 9 + k * 12, k: ['tape', 'wrap', 'tri'][r() * 3 | 0], c: free[r() * free.length | 0] })).map(x => ({ ...x, x: x.c % 12 * 30 + 15, y: (x.c / 12 | 0) * 30 + 15 })); };
  function tkMove(t, vx, vy, c, dt) {   // 圓形的車跟方格牆壁：推出來，所以會順著牆滑
    t.x += vx * dt; t.y += vy * dt; t.x = Math.max(TKR, Math.min(360 - TKR, t.x)); t.y = Math.max(TKR, Math.min(360 - TKR, t.y)); const cx = t.x / 30 | 0, cy = t.y / 30 | 0;
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) { if (x < 0 || y < 0 || x > 11 || y > 11 || !tkWall(c[y * 12 + x])) continue; const px = Math.max(x * 30, Math.min(x * 30 + 30, t.x)), py = Math.max(y * 30, Math.min(y * 30 + 30, t.y)), dx = t.x - px, dy = t.y - py, d = Math.hypot(dx, dy); if (d < TKR && d > 0) { t.x += dx / d * (TKR - d); t.y += dy / d * (TKR - d); } }
  }
  function tkBall(b, c, dt) {   // 回傳 null 繼續飛、-1 消失、0 以上是打到哪一格積木
    for (const [p, v] of [['x', 'vx'], ['y', 'vy']]) { const o = b[p]; b[p] += b[v] * dt; const out = b[p] < 4 || b[p] > 356, i = out ? -1 : (b.y / 30 | 0) * 12 + (b.x / 30 | 0); if (!out && !tkWall(c[i])) continue; if (!out && c[i] === 1) return i; if (b.n-- <= 0) return -1; b[p] = o; b[v] = -b[v]; b.bn = 1; } return null;
  }
  const tkSee = (a, b, c, w = 1) => { const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 6); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n, k = c[(y / 30 | 0) * 12 + (x / 30 | 0)]; if (k === 2 || (w && k === 1)) return false; } return true; };
  function tkPath(a, b, c) {   // 走到對方那裡的下一格；積木可以打掉，算遠一點
    const s = (a.y / 30 | 0) * 12 + (a.x / 30 | 0), e = (b.y / 30 | 0) * 12 + (b.x / 30 | 0), D = Array(144).fill(1e9), Q = [e]; D[e] = 0; while (Q.length) { const i = Q.shift(), x = i % 12, y = i / 12 | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Y = y + v, j = Y * 12 + X; if (X < 0 || Y < 0 || X > 11 || Y > 11 || c[j] === 2) continue; const d = D[i] + (c[j] === 1 ? 4 : 1); if (d < D[j]) { D[j] = d; Q.push(j); } } }
    let best = s, x = s % 12, y = s / 12 | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Y = y + v, j = Y * 12 + X; if (X >= 0 && Y >= 0 && X < 12 && Y < 12 && D[j] < D[best]) best = j; } return { x: best % 12 * 30 + 15, y: (best / 12 | 0) * 30 + 15, wood: c[best] === 1 };
  }

  const SUB = {
    tk: { init: tkInit, act(g, m, a) { need(a.win != null, ''); g.last = { k: 'tk' }; const h = a.hp; return end(g, a.win, a.to ? `時間到，剩 ${h[0]} 格比 ${h[1]} 格` : '紙箱被打爛了'); } },
    er: { init: erInit, act: erAct, ai: erAI }, pf: { init: pfInit, act: pfAct, ai: pfAI }, nt: { init: () => ({ b: Array(81).fill(0), w: Array(9).fill(0), nx: -1, c: 0 }), act: ntAct, ai: ntAI }, fm: { init: fmInit, act: fmAct, ai: fmAI },
    hk: { init: () => ({ sc: [0, 0] }), act(g, m, a) { need(a.pt === 0 || a.pt === 1, ''); m.sc[a.pt]++; g.last = { k: 'pt', p: a.pt }; if (m.sc[a.pt] >= 5) return end(g, a.pt, `進球 ${m.sc[0]} 比 ${m.sc[1]}`); } },
    pz: { init: () => ({}), act(g, m, a) { need(a.win != null, ''); g.last = { k: 'pz' }; return end(g, a.win, a.win < 0 ? '時間到，不分勝負' : a.to ? '時間到，看誰推得遠' : '推出土俵'); } },
    lb: { init: () => ({ sd: Math.random() * 1e9 | 0 }), act: lbAct }, ck: { init: ckInit, act: ckAct },
  };

  /* ---- 擂台 ---- */
  const ITG = ['tk', 'er', 'hk', 'pz'];   // 道具賽能帶道具的小對決；靠動腦的不賣道具
  function init(n, o) { const q = shuffle(range(n)), g = { t: 'du', n: 0, ph: 'intro', k: '', d: [q.shift(), q.shift()].sort((a, b) => a - b), q, m: null, sc: Array(n).fill(0), rd: 0, fin: o?.dn || 3, fix: DUK[o?.dk] ? o.dk : '', tb: o?.tb ? 1 : 0, itm: o?.it && !o?.tb ? 1 : 0, bag: [], f: Math.random() * 2 | 0, w: -1, why: '', turn: 0, over: false, rank: null, last: null, fx: null }; return fresh(g); }
  function fresh(g) {
    g.rd++; g.ph = 'intro'; g.m = null; g.w = -1; g.why = ''; const ok = KS.filter(k => !g.tb || DUK[k].tb);
    if (g.fix && ok.includes(g.fix)) g.k = g.fix; else { if (!g.bag.length) { g.bag = shuffle([...ok]); if (g.bag[0] === g.k) g.bag.push(g.bag.shift()); } g.k = g.bag.shift(); } g.f = 1 - g.f; g.turn = g.d[g.f]; return g;
  }
  function end(g, w, why) {
    g.ph = 'show'; g.w = w; g.why = why; if (w >= 0) g.sc[g.d[w]]++; if (w < 0 ? g.rd >= 24 : g.sc[g.d[w]] >= g.fin) { g.over = true; g.rank = range(g.sc.length).sort((a, b) => g.sc[b] - g.sc[a]); g.pts = [...g.sc]; } return true;
  }
  function act(g0, s, a) {
    const g = clone(g0); need(!g.over, '這場已經結束了'); g.fx = null; g.n++;
    if (g.ph === 'intro') { need(a.go, '還沒開始'); g.m = SUB[g.k].init(); if (DUK[g.k].tb) g.m.c = g.f; if (g.itm && ITG.includes(g.k)) { g.m.it = [0, 1].map(i => a.it?.[i] ? 1 : 0); if (g.k === 'er') g.m.it.forEach((x, i) => { if (x) g.m.p[4 + i * 5][3] = 27; }); } g.ph = 'play'; g.last = { k: 'go' }; return g; }
    if (g.ph === 'show') { need(a.next, '等下一場'); if (g.sc.length > 2) { const w = g.w >= 0 ? g.w : g.sc[g.d[1]] > g.sc[g.d[0]] ? 1 : 0; g.q.push(g.d[1 - w]); g.d = [g.d[w], g.q.shift()]; } g.last = { k: 'next' }; return fresh(g); }
    const i = g.d.indexOf(a.s ?? s); if (a.gu) { need(i >= 0, '你沒有上場'); g.last = { k: 'gu', i }; end(g, 1 - i, '對方認輸'); return g; }
    if (DUK[g.k].tb) need(i === g.m.c, '還沒輪到你'); if (!SUB[g.k].act(g, g.m, a) && DUK[g.k].tb) g.turn = g.d[g.m.c]; return g;
  }
  function ai(g, s, lv) { if (g.ph === 'intro') return { go: 1 }; if (g.ph === 'show') return { next: 1 }; return DUK[g.k].tb ? SUB[g.k].ai(g.m, lv) : { gu: 1, s }; }
  return { name: '一對一', min: 2, max: 6, solo: 2, KS, init, act, ai, DESK, OBS, erCap, erBody, erStep, left, pfMoves, pfFlip, ntMoves, cnt, BE, EB, fmPt, tk: { M: TKM, T: TKT, HP: TKHP, R: TKR, items: tkItems, move: tkMove, ball: tkBall, see: tkSee, path: tkPath }, ckAI, ckThief, lbPlan, lbBot, LBN };
})();
GAMES.du = DU;
