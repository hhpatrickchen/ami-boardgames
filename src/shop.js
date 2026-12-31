/* ===== 金幣和商店 =====
   帳本：每個人在每支手機各有一格，只有那支手機會改自己那格；連線時互相補齊，餘額＝同一個人所有格子加總，所以不會互相蓋掉。
   一格：{ p: 玩家id, d: 手機, n: 名字, v: 版本, t: 時間, i: 賺, o: 花, b: { 商品: 買了幾個 }, u: { 商品: 用掉幾個 }, q: { f: 頭像框, b: 牌背, c: 貓 }, al: 以前的玩家id } */
const GOODS = {
  ball: { k: 'it', g: 'tk', n: '彈力球', p: 30, t: '紙箱坦克：顏料球可以多彈一次' },
  melon: { k: 'it', g: 'er', n: '大西瓜', p: 30, t: '彈水果：最前面那顆變大變重' },
  pad: { k: 'it', g: 'hk', n: '大杯墊', p: 30, t: '汽水冰球：開場 15 秒杯墊變大' },
  shoe: { k: 'it', g: 'pz', n: '止滑鞋', p: 20, t: '紙相撲：快跌倒時救回一次' },
  fr1: { k: 'f', n: '三花框', p: 200, t: '小虎同款' }, fr2: { k: 'f', n: '櫻花框', p: 250, t: '粉紅花邊' }, fr3: { k: 'f', n: '金框', p: 300, t: '亮晶晶' }, fr4: { k: 'f', n: '彩虹框', p: 500, t: '全場最顯眼' },
  bk1: { k: 'b', n: '海浪', p: 150, t: '青海波花紋' }, bk2: { k: 'b', n: '竹籠', p: 150, t: '編織格紋' }, bk3: { k: 'b', n: '星空', p: 200, t: '夜裡的星星' }, bk4: { k: 'b', n: '貓掌', p: 250, t: '踩滿肉球' },
  cat1: { k: 'c', n: '小二貓', p: 300, t: '12 歲，年輕時拍過廣告' }, cat2: { k: 'c', n: '小虎', p: 300, t: '4 歲，最黏阿牛貓' },
  w1: { k: 'w', w: 1, n: '夜行忍者', p: 300, t: '雙短刀＋長圍巾' }, w2: { k: 'w', w: 2, n: '除妖劍客', p: 300, t: '白袍＋符咒＋桃木劍' }, w3: { k: 'w', w: 3, n: '客廳隊籃球衣', p: 300, t: '每個人背號不同' }, w4: { k: 'w', w: 4, n: '國小運動服', p: 300, t: '胸前星星＋書包' },
  // 大亂鬥的道具：brawl/ 會直接讀這裡買了幾個、用掉幾個（名字和價錢兩邊要一起改）
  bi1: { k: 'bi', n: '隱身斗篷', p: 30, t: '隱形 6 秒，電腦找不到你。一出手或被打到就現形' }, bi2: { k: 'bi', n: '無敵星星', p: 50, t: '5 秒不會受傷、跑更快，碰到人直接撞飛' }, bi3: { k: 'bi', n: '時間暫停', p: 60, t: '全場定住 2 秒，只有你能動' }, bi4: { k: 'bi', n: '替身娃娃', p: 40, t: '被打倒時自動擋一次，原地站起來，補一半血' },
  chao: { k: 'food', n: '貓泥', p: 10, t: '兩隻貓都搶著吃' },
};
const DUIT = { tk: 'ball', er: 'melon', hk: 'pad', pz: 'shoe' }, PAY = { win: 30, lose: 15, ai: 10, cap: 100, first: 50, gift: 100, min: 60e3 };
const Shop = (() => {
  const dev = (() => { let d = disk0('dev'); if (!d) { d = Math.random().toString(36).slice(2, 8); try { localStorage.setItem('wkg.dev', JSON.stringify(d)); } catch { } } return d; })();
  function disk0(k) { try { return JSON.parse(localStorage.getItem('wkg.' + k)); } catch { return null; } }
  // w5＝大亂鬥的「新年雪人裝」：只能用兌換碼拿，店裡不賣，但帳本要留著
  const int = (x, m = 1e7) => Math.max(0, Math.min(m, x | 0)), word = (x, n) => String(x ?? '').replace(/[^\w]/g, '').slice(0, n), cnt = o => Object.fromEntries(Object.entries(o || {}).filter(([k]) => GOODS[k] || k === 'w5').map(([k, v]) => [k, int(v, 1e5)]));
  const okQ = q => Object.fromEntries(['f', 'b', 'c'].map(k => [k, GOODS[q?.[k]]?.k === k ? q[k] : '']));
  function okSlot(s) { const p = word(s?.p, 20), d = word(s?.d, 10); return p && d ? { p, d, n: String(s.n ?? '').replace(/[<>&"'`]/g, '').slice(0, 10), v: int(s.v, 1e9), t: +s.t > 0 && +s.t < Date.now() + 864e5 ? Math.floor(+s.t) : 0, i: int(s.i), o: int(s.o), b: cnt(s.b), u: cnt(s.u), q: okQ(s.q), al: (Array.isArray(s.al) ? s.al : []).slice(0, 8).map(x => word(x, 20)).filter(Boolean) } : null; }
  let W = {}; const load = () => { const o = disk0('wal'); if (Array.isArray(o)) { W = {}; for (const x of o) { const s = okSlot(x); if (s) W[s.p + '.' + s.d] = s; } } }; load();
  const save = () => disk.set('wal', Object.values(W));
  // 外面來的帳本：自己這支手機的那格只信自己的
  function merge(l) { load(); let n = 0; for (const x of (Array.isArray(l) ? l : []).slice(0, 200)) { const s = okSlot(x); if (!s || s.d === dev) continue; const k = s.p + '.' + s.d, old = W[k]; if ((!old && Object.keys(W).length < 200) || old && s.v > old.v) { W[k] = s; n++; } } if (n) save(); return n; }
  const own = p => { const me = W[p.id + '.' + dev]; return Object.values(W).filter(s => s.p === p.id || (p.name && s.n === p.name) || me?.al.includes(s.p)); };
  const sumOf = (p, f) => own(p).reduce((a, s) => a + (f(s) || 0), 0);
  const coins = p => Math.max(0, sumOf(p, s => s.i - s.o)), have = (p, k) => Math.max(0, sumOf(p, s => (s.b[k] || 0) - (s.u[k] || 0)));
  const eq = p => own(p).sort((a, b) => b.t - a.t)[0]?.q || {};
  function edit(p, f) {
    load(); const k = p.id + '.' + dev, mates = own(p), q = eq(p); let s = W[k]; if (!s) s = W[k] = { p: p.id, d: dev, n: '', v: 0, t: 0, i: 0, o: 0, b: {}, u: {}, q: okQ(q), al: [] }; else s.q = okQ(q);
    s.n = p.name || s.n; for (const m of mates) if (m.p !== p.id && !s.al.includes(m.p)) s.al.push(m.p); f(s); s.v++; s.t = Date.now(); save();
  }
  // 第一次打開商店送見面禮。別支手機已經有帳本的人不會再拿一次
  const gift = p => { load(); if (!p.name || own(p).length) return 0; edit(p, s => s.i += PAY.gift); return PAY.gift; };
  const earn = (p, n) => edit(p, s => s.i += n);
  const buy = (p, k) => { const g = GOODS[k]; if (!g || coins(p) < g.p || (one(k) && have(p, k))) return false; edit(p, s => { s.o += g.p; s.b[k] = (s.b[k] || 0) + 1; if (g.k in s.q) s.q[g.k] = k; }); return true; };
  const use = (p, k) => { if (!have(p, k)) return false; edit(p, s => s.u[k] = (s.u[k] || 0) + 1); return true; };
  const wear = (p, k) => { const g = GOODS[k]; if (have(p, k)) edit(p, s => s.q[g.k] = s.q[g.k] === k ? '' : k); };
  const one = k => 'fbcw'.includes(GOODS[k].k);   // 買一次就一直有的
  return { dev, merge, coins, have, eq, gift, earn, buy, use, wear, one, own, okQ, all: () => Object.values(W), stamp: () => Object.values(W).reduce((a, s) => a + s.v, 0) + '.' + Object.keys(W).length };
})();
const eqOf = s => { if (!s?.id || s.ai) return {}; const p = S.profs.find(x => x.id === s.id); return p ? Shop.eq(p) : Shop.okQ(S.P[s.id]?.eq || Shop.eq({ id: s.id, name: s.name })); };

// 大亂鬥的兌換碼：第 1 碼是衣服，2～6 碼是買的人，最後 2 碼是檢查碼。客廳大亂鬥裡有同一套算法，兩邊要一起改
const wearCode = (k, p) => {
  const AB = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', hs = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 13; h = Math.imul(h, 1540483477) >>> 0; h ^= h >>> 15; return h >>> 0; };
  let h = hs('buyer/' + p.id + '/' + k), n = ''; for (let i = 0; i < 5; i++) { n += AB[h % 31]; h = h / 31 | 0; } const s = AB[(GOODS[k].w + AB.indexOf(n[0])) % 31] + n, c = hs('livingroom/' + s), all = s + AB[c % 31] + AB[(c / 31 | 0) % 31]; return all.slice(0, 4) + '-' + all.slice(4);
};
const codeDlg = (k, p, fresh) => dlg(`${head(fresh ? '買到了！' : GOODS[k].n)}<div class="mic"><img class="wpic" alt="" src="${WEARPIC[k]}"><p>「${GOODS[k].n}」的兌換碼</p><p class="wcode">${wearCode(k, p)}</p><button class="btn p" data-a="copy2" data-v="${wearCode(k, p)}">${ic('copy')}複製兌換碼</button></div>${inClaude ? '' : '<p class="mut">這台裝置不用輸入：打開大亂鬥的「我的包包」，已經在裡面了。</p>'}<ol class="rules"><li>別台裝置才需要：打開「客廳大亂鬥」，按「我的包包」。</li><li>按「輸入兌換碼」，貼上再按「兌換」。</li><li>每個角色都可以穿。</li></ol>`);

/* ---- 打完一局發金幣：每支手機只發給自己這邊的人 ----。大亂鬥（brawl/）用同一套規則寫進同一個錢包，改 PAY 時兩邊要一起改 */
function payGame(R) {
  if (!R.t0 || !R.g?.over || R.status !== 'play') return; const id = R.t0.toString(36), paid = disk.get('paid', []); if (paid.includes(id)) return;
  const mine = R.seats.map((s, i) => [S.profs.find(p => p.id === s.id && !s.ai), i]).filter(x => x[0]); if (!mine.length) return; disk.set('paid', [...paid, id].slice(-60)); S.pay = { id: R.t0, l: [], short: R.at - R.t0 < PAY.min }; if (S.pay.short) return;
  const pts = R.g.pts, hi = Math.max(...pts), draw = pts.every(x => x === hi), solo = R.seats.filter(s => !s.ai).length < 2, d = new Date().toDateString(); let c = disk.get('cday', {}); if (c.d !== d) c = { d, ai: {}, w: {} };
  for (const [p, i] of mine) {
    const win = !draw && pts[i] === hi, first = win && !c.w[p.id] ? PAY.first : 0, n = solo ? Math.max(0, Math.min(PAY.ai, PAY.cap - (c.ai[p.id] || 0))) : win ? PAY.win : PAY.lose; if (solo) c.ai[p.id] = (c.ai[p.id] || 0) + n; if (first) c.w[p.id] = 1;
    Shop.gift(p); if (n + first) Shop.earn(p, n + first); S.pay.l.push({ i, n, first, full: solo && !n });
  }
  disk.set('cday', c); shareRec(1500);
}
const payTxt = R => { const x = S.pay; if (!x || x.id !== R.t0) return ''; if (x.short) return '<p class="mut" style="text-align:center">打不到一分鐘，這局沒有金幣</p>'; const many = x.l.length > 1; return x.l.map(e => `<p class="pay">${coin}<span>${many ? esc(R.seats[e.i].name) + ' ' : ''}${e.n + e.first ? `<b>+${e.n + e.first}</b> 金幣` : ''}${e.first ? `<small>含今天第一勝 ${e.first}</small>` : ''}${e.full ? '<small>今天跟電腦練習的金幣拿滿了</small>' : ''}</span></p>`).join(''); };

/* ---- 圖 ---- */
const coin = `<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="10" fill="${SK.k}"/><circle cx="12" cy="11.500" r="9.500" fill="${SK.must}" stroke="${SK.k}" stroke-width="2"/><path d="M12 6V17M8 9.500H16M8.500 13.500H15.500" stroke="${SK.k}" stroke-width="2" stroke-linecap="round"/></svg>`;
// 兩隻貓：1 小二貓（橘白、星星領結、瀟灑的半瞇眼），2 小虎（三花、綠眼睛、粉紅項圈）
function kittyArt(i, m) {
  const o = '#f7a65a', d = '#e0823a', k = '#5a4a55', w = '#fffaf0', main = i === 1 ? o : w, id = 'kc' + i + m;
  const ear = (x, c, r) => `<g transform="rotate(${r} ${x} 30)">${isP(`M${x - 15} 44Q${x - 16} 12 ${x - 4} 8Q${x + 4} 8 ${x + 16} 40Z`, c)}${isP(`M${x - 8} 38Q${x - 9} 20 ${x - 3} 18Q${x + 3} 20 ${x + 8} 36Z`, '#ffc9b8')}</g>`;
  const tail = isL('M88 126Q112 124 108 100Q106 90 98 94', 11, i === 1 ? o : k), body = isBall(60, 116, 31, 30, main) + (i === 1 ? isE(60, 122, 19, 23, w) : `<clipPath id="${id}b"><ellipse cx="60" cy="116" rx="31" ry="30"/></clipPath><g clip-path="url(#${id}b)">${isE(34, 112, 14, 26, o)}${isE(90, 122, 14, 24, k)}</g>`) + isE(48, 141, 10, 6, w) + isE(72, 141, 10, 6, w);
  const headC = `<clipPath id="${id}"><ellipse cx="60" cy="58" rx="42" ry="35"/></clipPath>` + isE(60, 58, 42, 35, main) + (i === 1 ? isE(60, 76, 21, 15, w) + isL('M52 28V38M60 26V40M68 28V38', 4.5, d) : `<g clip-path="url(#${id})">${isE(24, 36, 27, 27, k)}${isE(96, 36, 27, 27, o)}</g>`) + isE(60, 58, 42, 35, 'url(#isH)');
  const neck = i === 1 ? isP('M60 95L42 87Q38 96 42 105ZM60 95L78 87Q82 96 78 105Z', '#ee6f5c') + isBall(60, 95, 6, 6, '#ffd35c') : isL('M38 91Q60 103 82 91', 6, '#f08aa6') + isBall(60, 99, 7, 7, '#a58ae0');
  const face = isFace(m, { y: 58, g: 19, eye: i === 1 ? '#ffd35c' : '#a5d672', ew: 7.5, eh: 9, nose: '#e8776a' }) + isL('M16 62L4 59M16 70L5 73M104 62L116 59M104 70L115 73', 2, '#c9b59b');
  return tail + body + (m === 'h' ? '' : neck) + ear(32, i === 1 ? o : k, -12) + ear(88, o, 12) + headC + face + (m === 'h' ? `<g transform="rotate(16 74 92)"><rect x="66" y="82" width="15" height="34" rx="5" fill="#f7a65a"/><rect x="66" y="92" width="15" height="10" fill="${w}"/><path d="M68 83L73.500 72L79 83Z" fill="#ffe2b8"/></g>` : '');
}
$defs.push(() => [1, 2].map(i => ['', 'h'].map(m => `<symbol id="kt${i}${m}" viewBox="0 0 120 144">${kittyArt(i, m)}</symbol><symbol id="kh${i}${m}" viewBox="8 2 104 100" overflow="hidden">${kittyArt(i, m)}</symbol>`).join('')).join(''));
const kitty = (c, m = '', cls = 'ktb') => `<svg class="${cls}" viewBox="0 0 120 144" aria-hidden="true"><use href="#kt${c.slice(-1)}${m}"/></svg>`;
const melonArt = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 40})"><circle cy="6" r="40" fill="${SK.k}"/><circle r="40" fill="#6fbf62" stroke="${SK.k}" stroke-width="5"/>${[-24, -8, 9, 25].map((a, i) => `<path d="M${a} ${-[30, 37, 37, 29][i]}C${a - 6} -18 ${a + 7} -8 ${a} 4C${a - 6} 14 ${a + 6} 22 ${a} ${[30, 37, 37, 29][i]}" fill="none" stroke="#4f9a52" stroke-width="6.500"/>`).join('')}<path d="M0 -38C2 -48 10 -50 14 -46" fill="none" stroke="#7b5a2c" stroke-width="5"/><ellipse cx="-15" cy="-17" rx="8" ry="5" fill="#fffaf0" opacity=".6" transform="rotate(-35 -15 -17)"/></g>`;
const itPic = k => `<svg class="itp" viewBox="0 0 100 100" aria-hidden="true">${({
  ball: () => `<path d="M8 74L36 34L58 72L84 30" fill="none" stroke="${SK.k}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="72" cy="42" r="21" fill="${SK.red}" stroke="${SK.k}" stroke-width="5"/><circle cx="72" cy="42" r="12" fill="none" stroke="#fffaf0" stroke-width="5"/><path d="M14 84H92" stroke="${SK.k}" stroke-width="5" stroke-linecap="round"/>`,
  melon: () => melonArt(50, 50, 36), pad: () => `<circle cx="53" cy="56" r="38" fill="${SK.k}"/><circle cx="50" cy="50" r="38" fill="${SK.red}" stroke="${SK.k}" stroke-width="5"/><circle cx="50" cy="50" r="24" fill="#fffaf0" stroke="${SK.k}" stroke-width="4"/><circle cx="50" cy="50" r="11" fill="${SK.red}" stroke="${SK.k}" stroke-width="3.500"/>`,
  shoe: () => `<path d="M14 40C18 30 34 30 40 36L62 54C76 58 88 60 89 70V76H14Z" fill="${SK.must}" stroke="${SK.k}" stroke-width="5" stroke-linejoin="round"/><path d="M12 74H90V84H12Z" fill="#fffaf0" stroke="${SK.k}" stroke-width="5" stroke-linejoin="round"/><path d="M22 84V91M36 84V91M50 84V91M64 84V91M78 84V91" stroke="${SK.k}" stroke-width="6"/><path d="M44 40L36 48M52 46L44 54M60 53L53 60" stroke="${SK.k}" stroke-width="4" stroke-linecap="round"/>`,
  bi1: () => `<path d="M50 8C28 8 22 30 22 46C22 66 14 80 10 90H90C86 80 78 66 78 46C78 30 72 8 50 8Z" fill="#8f7be0" stroke="${SK.k}" stroke-width="5" stroke-linejoin="round"/><path d="M50 24C38 24 35 36 36 46C38 58 62 58 64 46C65 36 62 24 50 24Z" fill="#3a2f66" stroke="${SK.k}" stroke-width="4"/><path d="M50 60V88M34 62L27 88M66 62L73 88" stroke="#6a57bd" stroke-width="4" stroke-linecap="round"/><path d="M43 40V45M57 40V45" stroke="#ffe27a" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="60" r="6" fill="#ffc93a" stroke="${SK.k}" stroke-width="3.500"/>`,
  bi2: () => `<path d="M50 6L62 36L94 38L69 59L77 91L50 73L23 91L31 59L6 38L38 36Z" fill="#ffd23a" stroke="${SK.k}" stroke-width="5" stroke-linejoin="round"/><path d="M50 18L42 40L22 42" fill="none" stroke="#fff6c8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M41 47V56M59 47V56" stroke="${SK.k}" stroke-width="6" stroke-linecap="round"/><path d="M44 65Q50 70 56 65" fill="none" stroke="${SK.k}" stroke-width="4" stroke-linecap="round"/>`,
  bi3: () => `<path d="M42 8H58V20H42Z" fill="#ef6a4e" stroke="${SK.k}" stroke-width="5" stroke-linejoin="round"/><path d="M76 20L84 28" stroke="${SK.k}" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="56" r="36" fill="#5fb9f0" stroke="${SK.k}" stroke-width="5"/><circle cx="50" cy="56" r="25" fill="#fffaeb" stroke="${SK.k}" stroke-width="4"/><path d="M43 46V66M57 46V66" stroke="#ef6a4e" stroke-width="8" stroke-linecap="round"/>`,
  bi4: () => `<path d="M22 50L10 60M78 50L90 60M40 80L34 94M60 80L66 94" stroke="${SK.k}" stroke-width="13" stroke-linecap="round"/><path d="M22 50L10 60M78 50L90 60M40 80L34 94M60 80L66 94" stroke="#e8c27a" stroke-width="6" stroke-linecap="round"/><path d="M30 46H70L74 84H26Z" fill="#e8c27a" stroke="${SK.k}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="28" r="21" fill="#f2d294" stroke="${SK.k}" stroke-width="5"/><path d="M28 62H72" stroke="#ef6a4e" stroke-width="8"/><path d="M41 24L47 30M47 24L41 30M53 24L59 30M59 24L53 30" stroke="${SK.k}" stroke-width="3.500" stroke-linecap="round"/><path d="M44 38H56" stroke="${SK.k}" stroke-width="3.500" stroke-linecap="round"/>`,
  chao: () => `<g transform="rotate(18 50 50)"><path d="M36 26H64V92H36Z" fill="#f7a65a" stroke="${SK.k}" stroke-width="5"/><path d="M43 26L50 8L57 26Z" fill="#f7d9b0" stroke="${SK.k}" stroke-width="4.500"/><path d="M36 40H64V54H36Z" fill="#fffaf0" stroke="${SK.k}" stroke-width="3"/><circle cx="50" cy="75" r="7" fill="${SK.k}"/><circle cx="41" cy="65" r="3.500" fill="${SK.k}"/><circle cx="50" cy="62" r="3.500" fill="${SK.k}"/><circle cx="59" cy="65" r="3.500" fill="${SK.k}"/></g>` })[k]()}</svg>`;

/* ---- 商店畫面 ---- */
const TABS = [['it', '道具'], ['w', '大亂鬥'], ['c', '貓咪'], ['f', '頭像框'], ['b', '牌背']], shopMe = () => S.profs.find(p => p.id === S.shopP) || me();
const goodPic = (k, p) => { const g = GOODS[k]; return g.k === 'it' || g.k === 'food' || g.k === 'bi' ? itPic(k) : g.k === 'c' ? kitty(k) : g.k === 'w' ? `<img class="wpic" alt="" src="${WEARPIC[k]}">` : g.k === 'b' ? `<span class="bkc ${k}"></span><span class="bkc ${k}"></span>` : `<span class="frp">${pav({ ...p, fr: k })}</span>`; };
function vShop(tab = S.shopT || 'it') {
  const p = shopMe(), gift = Shop.gift(p), c = Shop.coins(p), q = Shop.eq(p), who = S.profs.filter(x => x.name); S.view = 'shop'; S.shopT = tab;
  const list = Object.keys(GOODS).filter(k => GOODS[k].k === tab || (tab === 'c' && k === 'chao') || (tab === 'w' && GOODS[k].k === 'bi' && !inClaude)); if (tab === 'w') list.sort((a, b) => (GOODS[b].k === 'bi') - (GOODS[a].k === 'bi'));
  app.innerHTML = `<main class="lobby shop"><div class="bar"><button class="ib" data-a="home" aria-label="回首頁">${ic('back')}</button><h2>商店</h2><button class="ib" data-a="shophelp" aria-label="金幣怎麼來">${ic('help')}</button></div>
  <section class="panel purse"><div class="pav">${pav(p)}</div><div class="grow"><b class="nm">${esc(p.name)}</b><span class="cn">${coin}<b id="cnum">${c}</b>金幣</span></div></section>${window.TRY ? `<button class="btn s y" data-a="trycoin">${coin}試玩版：領 1000 金幣</button>` : ''}
  ${who.length > 1 ? `<div class="row shp-w">${who.map(x => `<button class="btn s ${x.id === p.id ? 'y' : ''}" data-a="shopwho" data-v="${x.id}" aria-pressed="${x.id === p.id}">${esc(x.name)}</button>`).join('')}</div>` : ''}
  <div class="tabs" style="grid-template-columns:repeat(5,auto)">${TABS.map(([k, t]) => `<button data-a="shop" data-v="${k}" style="--c:var(--red);--t:#fffaf0" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>
  <p class="mut">${{ w: inClaude ? '「客廳大亂鬥」裡穿的衣服。買了會拿到兌換碼，只換造型，不會變強。' : '「客廳大亂鬥」用的道具和衣服，買了自動放進遊戲裡的「我的包包」。道具每場帶一個，用掉就沒了；衣服只換造型。', it: '在「一對一」開「道具賽」，每場可以帶一個，用掉就沒了。', c: '請一隻貓坐在你的頭像旁邊，家人都看得到。牌桌上點牠可以餵貓泥。', f: '戴在頭像外面，牌桌和天梯都看得到。', b: '打大老二、拉密和麻將時，別人看到的你的牌背。' }[tab]}</p>
  <div class="goods">${list.map(k => { const g = GOODS[k], n = Shop.have(p, k), one = Shop.one(k), on = one && q[g.k] === k; return `<section class="good ${on ? 'on' : ''}"><div class="gp g-${g.k === 'bi' ? 'it' : g.k}">${goodPic(k, p)}${!one && n ? `<em>有 ${n} ${k === 'chao' ? '條' : '個'}</em>` : ''}</div><h3>${g.n}</h3><p>${g.t}</p>${g.k === 'w' && n ? `<button class="btn s y" data-a="wcode" data-v="${k}">看兌換碼</button>` : one && n ? `<button class="btn s ${on ? '' : 'y'}" data-a="wear" data-v="${k}">${on ? g.k === 'c' ? '請牠回家' : '拿下來' : g.k === 'c' ? '請牠來' : '換上'}</button>` : `<button class="btn s ${c >= g.p ? 'p' : 'poor'}" data-a="buy" data-v="${k}" aria-label="買${g.n}，${g.p} 金幣">${coin}${g.p}</button>`}${g.k === 'c' && n ? `<button class="btn s" data-a="feed" data-v="${k}">餵貓泥</button>` : ''}</section>`; }).join('')}</div></main>`;
  if (gift) dlg(`<div class="mic">${kitty('cat2', 'h')}<h2>開店見面禮</h2><p class="pay">${coin}<span><b>+${gift}</b> 金幣</span></p><button class="btn p" data-a="close">謝謝</button></div>`);
}
const NYA = { cat1: ['嗯，這條還可以。', '再一條，我當年可是拍廣告的。', '好吃到鬍子翹起來。', '喵。（年輕時很帥）'], cat2: ['喵嗚～還要還要！', '舔到包裝都乾淨了。', '吃飽了，去找阿牛貓撒嬌。', '喵！喵！（跳起來）'] };
function feedDlg(k, p, line) {
  const n = Shop.have(p, 'chao'), c = Shop.coins(p), can = n || c >= GOODS.chao.p;
  dlg(`${head(GOODS[k].n)}<div class="mic feed ${line ? 'yum' : ''}">${kitty(k, line ? 'h' : '')}${line ? range(5).map(i => `<i class="hrt" style="left:${22 + i * 14}%;animation-delay:${i * .09}s"></i>`).join('') : ''}<p class="ny">${line || (n ? '盯著你手上的貓泥…' : '肚子好像餓了…')}</p></div><button class="btn p" data-a="feed2" data-v="${k}" ${can ? '' : 'disabled'}>${n ? `餵一條貓泥（還有 ${n} 條）` : can ? `${coin}${GOODS.chao.p}　買一條餵牠` : '金幣不夠買貓泥'}</button>`, () => { if (S.view === 'shop') vShop(); });
}
const ktTag = s => { const c = eqOf(s).c; return c ? `<button class="kt" data-a="kt" data-v="${s.id}" aria-label="${GOODS[c].n}"><svg viewBox="8 2 104 100"><use href="#kh${c.slice(-1)}${S.yum?.[s.id] > Date.now() ? 'h' : ''}"/></svg></button>` : ''; };
const bkTag = s => { const b = eqOf(s).b; return `<span class="bkf">${`<i class="bkc ${b}"></i>`.repeat(3)}</span>`; };
function yum(id) { (S.yum ||= {})[id] = Date.now() + 2600; const i = S.R?.seats.findIndex(s => s.id === id) ?? -1; if (i < 0 || S.view !== 'game' || STG(S.R.g)) return; const c = eqOf(S.R.seats[i]).c; if (!c) return; strip(); bubble(i, GOODS[c].n + '：喵～'); Snd.sfxOn && [[700, 980, 0], [980, 520, .12]].forEach(([a, , t]) => Snd.tone(a, t, .16, 'triangle', .07)); setTimeout(() => S.view === 'game' && !STG(S.R?.g) && strip(), 2700); }
const needName = f => named(f), again = () => S.view === 'shop' && vShop(), boughtFx = () => { Snd.tone(1180, 0, .09, 'square', .05); Snd.tone(1560, .08, .16, 'square', .05); };
const SA = {
  shop: v => needName(() => { if (S.view !== 'shop') scrollTo(0, 0); vShop(v || undefined); }), shopwho(v) { S.shopP = v; vShop(); }, trycoin() { if (!window.TRY) return; Shop.earn(shopMe(), 1000); boughtFx(); vShop(); },
  shophelp: () => dlg(`${head('金幣怎麼來')}<ol class="rules"><li>跟家人打一局：贏了 ${PAY.win}，沒贏也有 ${PAY.lose}。</li><li>每天第一次贏，多 ${PAY.first}。</li><li>跟電腦練習一局 ${PAY.ai}，一天最多 ${PAY.cap}。</li><li>打不到一分鐘的不算。</li>${inClaude ? '' : '<li>「客廳大亂鬥」也一樣算：線上跟別人打算「跟家人打」，自己打電腦或同一台一起玩算「跟電腦練習」。</li><li>「霧島守燈人」（六年級數學）：過一關 20，一次到位 30。四夜都守完，再送 200。</li><li>「昨日島郵差」（六年級社會）：完成一站 80，回信一次就寫對 100；明信片一張 10，最後那封信 50。十二站都完成，再送 300。</li><li>這兩款不算在每天的上限裡，每一關只給一次，回到首頁就入帳。</li>'}<li>道具賽和實力賽都有金幣，但道具賽不算天梯。</li></ol><p class="mut">金幣存在手機裡，進同一個房間時會跟家人的手機互相同步。換手機時，用同一個名字進房就會回來；也可以在「家人語音和照片」按備份。名字一樣會被當成同一個人，所以家人請取不同的名字。</p>`),
  buy(k) { const p = shopMe(), g = GOODS[k], c = Shop.coins(p); if (c < g.p) { Snd.fx('bad'); return toast(`還差 ${g.p - c} 金幣`); } if (!Shop.one(k)) return SA.buy2(k); dlg(`<h2>買「${g.n}」嗎？</h2><p class="pay">${coin}<span><b>${g.p}</b> 金幣<small>買完剩 ${c - g.p}</small></span></p><div class="row two"><button class="btn p" data-a="buy2" data-v="${k}">買</button><button class="btn" data-a="close">再想想</button></div>`); },
  buy2(k) { closeDlg(); if (!Shop.buy(shopMe(), k)) return toast('金幣不夠'); boughtFx(); again(); if (GOODS[k].k === 'w') return codeDlg(k, shopMe(), 1); toast(Shop.one(k) ? `「${GOODS[k].n}」${GOODS[k].k === 'c' ? '來了' : '換上了'}` : `買了 1 ${k === 'chao' ? '條' : '個'}${GOODS[k].n}`, 1500); },
  wcode: k => Shop.have(shopMe(), k) && codeDlg(k, shopMe()), async copy2(v) { try { await navigator.clipboard.writeText(v); toast('兌換碼已複製'); } catch { toast('沒辦法自動複製，請長按選取'); } },
  wear(k) { Shop.wear(shopMe(), k); Snd.fx('place'); again(); }, feed: k => { S.feedP = shopMe().id; feedDlg(k, shopMe()); },
  feed2(k) { const p = S.profs.find(x => x.id === S.feedP) || me(); if (!Shop.have(p, 'chao') && !Shop.buy(p, 'chao')) return toast('金幣不夠'); Shop.use(p, 'chao'); const a = NYA[k].filter(x => x !== S.nya); S.nya = a[Math.random() * a.length | 0]; const v = S.view; feedDlg(k, p, S.nya); boughtFx(); yum(p.id); if (v === 'game' && S.net && !S.net.local && p.id === me().id) { S.fd = Date.now(); S.net.put('p', me().id, pl()); } },
  kt(id) { const p = S.profs.find(x => x.id === id), s = S.R?.seats.find(x => x.id === id), c = eqOf(s || p).c; if (!c) return; if (p) { S.feedP = id; feedDlg(c, p); } else toast(`${GOODS[c].n}今天陪${s.name}玩`); },
};
