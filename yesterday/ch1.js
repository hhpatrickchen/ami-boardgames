'use strict';
/* 第一站：1625 大員。通事學徒：翻譯一場交易，再親自趕三年的鹿 */
THINK[1] = { q: '如果你是新港社的長老，當時會怎麼做？', a: ['先問清楚「換」是什麼意思，再決定', '收下布，因為大家都需要', '不換，土地是大家一起用的'] };
function ch1(S) {
  S.ch = 1; AU.play('ch1'); UI.era('1625 年', '大員・新港社'); look({ sky: '#58c1e6 0%,#aee9ee 42%,#fdf3d2 62%', sc: '#fff0c4', hg: '#c9c08a' });
  const PEN = { x: 9.4, z: 6.6, w: 4.4, d: 4.6 }, M = { x: -1.6, z: 7, rx: 8.2, rz: 5 };
  const isl = island(S.root, { R: 15, ex: 1.06, seed: 5, grass: ['#a3cf58', '#93c04c', '#b6dc6c'], paint: a => {
    a.dot(-.5, 7, 9.6, 6, '#c3d368', .55); a.path([[0, 2], [0, -3], [1, -8], [3, -14.5]], 1.7); a.path([[0, -2], [-4, -3], [-8, -4]], 1.4); a.path([[0, 1], [5, 2.6], [7, 6]], 1.2); a.dot(0, -5.4, 3.6, 2.5, '#d3b074'); a.dot(0, -5.4, 3.45, 2.35, '#ecd29a');
    a.rect(PEN.x, PEN.z, PEN.w, PEN.d, .5, '#dcbf83', '#c5a566');
  } });
  S.inside = isl.inside; S.yAt = isl.yAt; const b = new B(), g = new B();
  P3.thatch(b, -8.2, -5.6, .35, 1); S.box(-8.2, -5.6, 3.3, 2.8, .35); P3.thatch(b, -11.6, -1.6, .9, .85); S.solid(-11.6, -1.6, 1.6); P3.thatch(b, -4.6, -10.2, .1, .8); S.box(-4.6, -10.2, 2.8, 2.2, .1);
  P3.ship(b, 1.4, -19.6, .12, 1.25); P3.boat(b, 5.6, -15.8, -.5, 1.1); P3.boat(b, -7.4, 15.6, .3, 1);
  for (let i = 0; i < 8; i++) b.a(box(1.7, .1, .46, .02), i % 2 ? '#c99a62' : '#b8834a', [3, -.12, -13.2 - i * .5]); for (const z of [-14, -16.6]) for (const q of [-1, 1]) b.a(cyl(1, 1, 7), '#7d5232', [3 + q * .85, -.1, z], [.09, 1, .09]);
  /* 磚造小堡壘 */
  b.at(9.6, 0, -8.4, -.35, 1, b => { b.a(box(4.2, 1.7, 3, .06), ['#d8765a', '#b9543c'], [0, .85, 0]); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) b.a(box(.42, .34, .3, .03), '#c9654a', [-1.85 + i * .74, 1.85, q * 1.35]); b.a(box(1.7, 1.9, 1.5, .05), ['#f4e6ca', '#d9c5a0'], [0, 2.5, 0]); b.a(roof(2.1, 1.9, .8), '#7d8a94', [0, 3.4, 0]); b.a(box(.9, 1.1, .1, .04), '#6b3f22', [0, .6, 1.5]); b.a(cyl(1, 1, 7), '#8a5a34', [1.5, 2.9, 1], [.05, 2.6, .05]);[['#e5533d', .2], ['#fff', 0], ['#3f7fc4', -.2]].forEach(([c, q]) => b.a(box(1, .2, .04, .01), c, [2.02, 3.9 + q, 1])); }); S.box(9.6, -8.4, 4.4, 3.2, -.35);
  for (const [x, z, s] of [[-13.2, 4.6, 1.1], [13.2, -2.8, 1], [6, -12.4, 1], [-9, -11, .95], [12.4, 11.4, .9]]) { P3.palm(b, x, z, s); S.solid(x, z, .25); }
  for (const [x, z, s, k] of [[-13.4, -6.8, 1.1, 1], [5.4, -2.6, 1, 0], [-11.4, 11.4, 1, 2], [13.4, 2.2, 1, 0], [-5.8, -1, .85, 1]]) { P3.tree(b, x, z, s, k); S.solid(x, z, .34); }
  /* 布、陶甕、鹿皮架 */
  b.a(box(1.7, .5, .9, .05), ['#d9a566', '#b8834a'], [2.6, .25, -6.4]); S.box(2.6, -6.4, 1.8, 1); ['#e5533d', '#4d8fd6', '#fff6e4', '#ffcb3d', '#5fb86a'].forEach((c, i) => b.a(cyl(1, 1, 12), c, [2 + i * .3, .62 + (i % 2) * .05, -6.4], [.13, .8, .13], [1.571, 0, 0])); P3.barrel(b, 4.3, -7.1); P3.barrel(b, 4.9, -6.5, .9); P3.crate(b, 4.4, -5.9, .9, 0, .3); S.solid(4.6, -6.5, .9);
  for (const x of [-6.3, -5]) b.a(cyl(1, 1, 7), '#8a5a34', [x, .75, -3.2], [.05, 1.5, .05]); b.a(cyl(1, 1, 7), '#8a5a34', [-5.65, 1.4, -3.2], [.045, 1.7, .045], [0, 0, 1.571]); for (const x of [-6, -5.3]) b.a(box(.5, .8, .05, .02), ['#d18e52', '#b87741'], [x, .98, -3.18]); S.box(-5.65, -3.2, 1.6, .3);
  /* 圍欄，西側留門 */
  const L = PEN.x - PEN.w / 2, R = PEN.x + PEN.w / 2, U = PEN.z - PEN.d / 2, D = PEN.z + PEN.d / 2, gt = 1.25; P3.fence(b, L, U, R, U); P3.fence(b, R, U, R, D); P3.fence(b, L, D, R, D); P3.fence(b, L, U, L, PEN.z - gt); P3.fence(b, L, PEN.z + gt, L, D); P3.fence(b, L, PEN.z - gt, L - 1.9, PEN.z - gt - 1.5); P3.fence(b, L, PEN.z + gt, L - 1.9, PEN.z + gt + 1.5);
  for (const [x, z, w, d] of [[PEN.x, U, PEN.w, .2], [PEN.x, D, PEN.w, .2], [R, PEN.z, .2, PEN.d], [L, (U + PEN.z - gt) / 2, .2, PEN.z - gt - U], [L, (D + PEN.z + gt) / 2, .2, D - PEN.z - gt]]) S.box(x, z, w, d); S.box(L - .95, PEN.z - gt - .75, 2.4, .15, -.668); S.box(L - .95, PEN.z + gt + .75, 2.4, .15, .668);
  deco(b, isl.sd, 21, 210, 29, 28, (x, z) => Math.hypot(x, z + 5.4) < 3.8 || Math.abs(x - PEN.x) < 2.6 && Math.abs(z - PEN.z) < 2.8 || Math.abs(x) < 1.3 && z < 3 || x < -6 && z < -1);
  S.root.add(b.mesh(), g.mesh(GLOW, false, false)); clouds(S, 7); hidden(S, 'a1', 7, -12.2); hidden(S, 'a2', -10.6, 7.6); hidden(S, 'a3', -10.4, -7.4);
  const P = G.P = new Ent(S, kid({ x: 0, z: 1.4, ry: Math.PI, hat: 'band', cloth: '#fff1d6', trim: SAVE.cloth, sash: SAVE.cloth, pants: '#b07a4a' }));
  const cat = new Ent(S, { kind: 'cat', name: '快腳', col: '#d98a2f', x: -1.6, z: -1.4, ry: .8, cloth: '#e5533d', trim: '#fff1d6', sash: '#fff1d6', voice: 400, hat: 'band', hatC: '#4d8fd6' });
  const eld = new Ent(S, { kind: 'bear', name: '長老 老茄苳', col: '#5b4a3e', x: -1.7, z: -5.6, ry: 1.2, cloth: '#8a5a34', trim: '#e5533d', sash: '#ffcb3d', hat: 'band', voice: 150, s: 1.12 });
  const clk = new Ent(S, { kind: 'otter', name: '餅乾書記', col: '#3f6fae', x: 1.5, z: -5.2, ry: -1.2, cloth: '#3b4a6b', trim: '#fff', ruff: 1, btn: '#ffcb3d', hat: 'dutch', voice: 260 });
  const shun = new Ent(S, { kind: 'buffalo', name: '阿順頭家', col: '#4f8a68', x: 3.9, z: -4.6, ry: -.8, cloth: '#4f8a68', trim: '#2f5b43', btn: '#2f5b43', voice: 200 });
  const kidA = new Ent(S, { kind: 'rabbit', name: '小米', col: '#c96a8f', x: -7, z: -2, ry: .5, cloth: '#ffcb3d', trim: '#e5533d', voice: 470, s: .85 });
  for (const e of [cat, eld, clk, shun, kidA]) e.talk = 1; let part = 0; const met = {}, gl = label('mark wide', '圍欄', () => [PEN.x, 2, PEN.z]); gl.hide = true;
  cat.on = async () => { if (part < 2) await say(cat, '廣場上那三個人已經比手畫腳一整個早上了。你先去聽聽看！'); else await say(cat, '趕鹿的祕訣：繞到鹿的*另一邊*，再把牠們往圍欄趕。'); };
  kidA.on = async () => { await say(kidA, part < 2 ? '那個戴黑帽子的人給我一塊好硬的餅。我拿來敲核桃了。' : '以前躺在草地上，小鹿會來舔我的耳朵。'); };
  const hear = async (e, k, l) => { for (const t of l) await say(e, t); met[k] = 1; e.mark(); const n = Object.keys(met).length; UI.quest(`聽聽廣場上三個人在說什麼（${n} / 3）`); if (n === 3) { await me('原來他們三個都聽不懂對方！看來得靠我了。'); deal(); } };
  eld.on = async () => { if (part === 1) await hear(eld, 'e', ['（他說的是西拉雅語。你慢慢聽懂了。）', '這些人坐大船來，比了一整天。他們好像很喜歡赤崁那塊地。', '那裡是大家打獵、種小米的地方。他們想要做什麼呢？']); else await say(eld, '草會長回來，水會流回來。鹿呢？'); };
  clk.on = async () => { if (part === 1) await hear(clk, 'c', ['（他說的是荷蘭語，還一邊啃餅乾。）', '我們公司要在這裡做生意，需要一塊地蓋倉庫。喀滋。', '我帶了*十五匹棉布*來換。白紙黑字寫好，就算數了！喀滋喀滋。']); else await say(clk, '帳本、餅乾、羽毛筆。做生意少一樣都不行。喀滋。'); };
  shun.on = async () => { if (part === 1) await hear(shun, 's', ['（他說的是閩南話。）', '我早就在這裡做買賣啦。這裡不用錢，都是*拿東西換東西*。', '鹿皮換布，鹿脯換鹽。最近日本商人一直問：還有沒有鹿皮？']); else await say(shun, '做生意要看遠一點。不過，大家都只看今年的。'); };

  /* 翻譯：你怎麼說，會影響他們怎麼想 */
  async function deal() {
    G.busy = true; part = 1.5; await hop(() => { P.put(0, -4.3, Math.PI); eld.put(-1.7, -5.8, 1.1); clk.put(1.7, -5.8, -1.1); shun.put(3.9, -4.4, -1.2); cat.put(-2.9, -4, 1.6); C.focus = { x: 0, z: -4.9 }; C.wantZoom = .72; });
    G.cutFocus = { x: 0, z: -4.9 }; await say(cat, '安靜安靜！通事來了！（通事就是翻譯的人）', { nocam: 1 }); await say(clk, '太好了。請你告訴他：我用這*十五匹布*，換赤崁那塊地。', { nocam: 1 });
    const i = await ask('', '你要怎麼翻譯給長老聽？', ['他們想用十五匹布，換這塊地', '他們送布來，想在這裡住一陣子', '他們說，這塊地以後永遠是他們的']);
    if (i === 0) { await say(eld, '換？是換來住，換來打獵，還是整塊換走？這三個不一樣喔。', { nocam: 1 }); await say(eld, '你們的話裡，只有一個「換」字嗎？', { nocam: 1 }); }
    if (i === 1) { eld.jump(3); await say(eld, '住一陣子？當然可以，客人嘛！布很漂亮，謝謝。', { nocam: 1 }); await say(clk, '他笑了！那就是答應賣了？', { nocam: 1 }); await me('（糟糕。我翻得好聽一點，兩邊就想到不同的地方去了。）', { think: 1 }); }
    if (i === 2) { await say(eld, '永遠？土地怎麼會是一個人的？大家都在上面走、在上面打獵啊。', { nocam: 1 }); await say(clk, '他的表情好凶。你到底跟他說了什麼？', { nocam: 1 }); await me('（我說得很直接，氣氛就變僵了。翻譯好難。）', { think: 1 }); }
    await say(eld, '那幫我問他：以後，我們*還能不能去那裡打獵*？', { nocam: 1 }); const j = await ask('', '你要不要把這句話翻給書記聽？', ['當然要，一字不漏', '先不說，免得吵起來']);
    if (j === 0) { await say(clk, '打獵？嗯……（翻紙聲）……喀滋。紙上*沒有寫*耶。', { nocam: 1 }); await say(eld, '沒有寫，是可以，還是不可以？', { nocam: 1 }); } else await me('（我沒說。可是這個問題沒有不見，只是沒有人知道而已。）', { think: 1 });
    await nar('1625 年 1 月，十五匹棉布換了赤崁的一塊地。兩邊的人都點了頭。'); await nar('可是，他們心裡想的「換」，是同一件事嗎？');
    G.cutFocus = null; await herdIntro();
  }

  /* 趕鹿：三年，訂單一年比一年多 */
  const herd = []; let caught = 0, need = 0, timeUp = 0, phase = 0, over = false; const rest = () => herd.filter(d => !d.in).length;
  const spawn = n => { herd.splice(0).forEach(d => d.del()); for (let i = 0; i < n; i++) { const a = i * 2.399, r = Math.sqrt((i + .6) / Math.max(n, 6)) * .85, d = new Quad(S, 'deer', M.x - 1.6 + Math.cos(a) * r * M.rx * .8, M.z + Math.sin(a) * r * M.rz, { horn: i % 3 === 0, s: i % 4 === 3 ? .78 : 1 }); d.vx = d.vz = d.wx = d.wz = 0; d.brain = brain(d); herd.push(d); } };
  const brain = d => dt => {
    let ax = 0, az = 0; if (d.in) { d.t0 -= dt; if (d.t0 < 0) { d.t0 = rnd(1.5, 4); d.tx = PEN.x + rnd(-1.5, 1.6); d.tz = PEN.z + rnd(-1.6, 1.6); d.mv = Math.random() < .6; } const dx = d.tx - d.x, dz = d.tz - d.z, l = Math.hypot(dx, dz); d.v = d.mv && l > .3 ? 1 : 0; if (d.v) { d.want = Math.atan2(dx, dz); d.x += dx / l * dt; d.z += dz / l * dt; } return; }
    const dx = d.x - P.x, dz = d.z - P.z, l = Math.hypot(dx, dz) + .01, sc = d.scared = l < 3.5 ? 1 : Math.max(0, (d.scared || 0) - dt * 1.6);
    if (l < 3.5) { const f = (3.5 - l) * 7; ax += dx / l * f; az += dz / l * f; const gx = L - .6 - d.x, gz = PEN.z - d.z, gl = Math.hypot(gx, gz) + .01; if ((gx * dx + gz * dz) / gl / l > .1) { ax += gx / gl * 4; az += gz / gl * 4; } }
    d.t0 -= dt; if (d.t0 < 0) { d.t0 = rnd(2, 5); const a = rnd(6.3); d.wx = Math.random() < .5 ? 0 : Math.cos(a) * .9; d.wz = d.wx ? Math.sin(a) * .9 : 0; } if (sc <= 0) { ax += (d.wx - d.vx) * 2; az += (d.wz - d.vz) * 2; }
    for (const e of herd) if (e !== d && !e.in) { const ex = d.x - e.x, ez = d.z - e.z, q = Math.hypot(ex, ez) + .01; if (q < 1.1) { ax += ex / q * 5; az += ez / q * 5; } else if (sc > 0 && q < 4) { ax -= ex / q * .45; az -= ez / q * .45; } }
    const nx = (d.x - M.x) / M.rx, nz = (d.z - M.z) / M.rz, o = Math.hypot(nx, nz), toGate = d.x > L - 4.8 && Math.abs(d.z - PEN.z) < 3.6; if (toGate && sc > 0 && P.x < d.x) { ax += 7; az += (PEN.z - d.z) * 7; } else if (o > .93) { ax -= nx * (o - .93) * 90; az -= nz * (o - .93) * 90; }
    d.vx = (d.vx + ax * dt) * (sc > 0 ? .965 : .95); d.vz = (d.vz + az * dt) * (sc > 0 ? .965 : .95); let sp = Math.hypot(d.vx, d.vz), mx = sc > 0 ? 4.5 : 1; if (sp > mx) { d.vx *= mx / sp; d.vz *= mx / sp; sp = mx; } if (sp > .15) d.want = Math.atan2(d.vx, d.vz); d.v = sp; d.rad = .3; tryMove(S, d, d.x + d.vx * dt, d.z + d.vz * dt);
    if (phase && d.x > L + .5 && Math.abs(d.z - PEN.z) < PEN.d / 2) { d.in = true; d.t0 = 0; caught++; AU.sfx('get'); puff(S, d.x, .6, d.z, { c: '#fff3b0' }); UI.toast(caught === need ? '訂單完成！' : `趕進 ${caught} 隻`, .8); }
  };
  async function herdIntro() {
    await hop(() => { UI.era('1638 年', '大員・新港社'); part = 3; cat.put(-1.2, 1.6, .9); P.put(.6, 2, -1.5); eld.put(-3.6, 1.4, .8); clk.put(3.4, -.6, 0); shun.put(5.4, 2.4, -.6); kidA.put(-5.4, 2, .4); spawn(12); C.focus = null; }, '十三年後', '1638 年');
    await say(cat, '{me}！十三年沒見，你怎麼都沒長高？'); await say(shun, '來得正好。日本那邊*搶著要鹿皮*，價錢一直漲！'); await say(cat, '真正的獵人用標槍跟繩套。今天簡單一點：把鹿*趕進東邊的圍欄*就好。'); await say(cat, '繞到鹿的*另一邊*，牠會往反方向跑。不用全部趕，*右下角可以收工*。');
    for (let y = 0; y < 3; y++) { await season(y); if (!log[y][1]) break; } await after();
  }
  const orders = [3, 7, 10], yr = [1638, 1639, 1640], log = [];
  async function season(y) {
    need = orders[y]; caught = 0; const start = herd.length; UI.era(yr[y] + ' 年', '大員・新港社');
    if (y === 1) { await say(shun, `今年訂單變多了，要 *${need} 隻*。公司還開放很多漢人獵戶進草原，到處挖陷阱。`); await say(cat, '村裡過冬也要靠鹿肉。你……留一點給明年好不好？'); }
    if (y === 2) { await say(shun, `*${need} 隻*！今年要 ${need} 隻！船已經在等了！`); await say(kidA, start < need ? `可是草原上……只剩 ${start} 隻了耶。` : '小鹿今年春天才出生的……'); }
    UI.hide(); C.focus = null; C.wantZoom = S.zoom = 1.22; P.put(4.6, 3.2, -.8); G.busy = false; G.cut = false; S.hudInCut = 0; phase = 1; over = false; timeUp = G.t + 50; UI.quest(`把鹿趕進圍欄（訂單 ${need} 隻）`); S.act2 = { label: '收工', on: () => over = true }; UI.toast('開始！', 1); AU.play('run'); P.spd = 5.3; gl.hide = false;
    while (!over && G.t < timeUp && rest() > 0) { UI.meter(`<span>圍欄 <b>${caught}</b> / ${need}</span><span>草原剩 <b>${rest()}</b></span><span>${Math.ceil(timeUp - G.t)} 秒</span>`); await wait(.1); }
    phase = 0; gl.hide = true; S.act2 = null; UI.meter(''); AU.sfx('bell'); AU.play('ch1'); P.spd = 0; G.busy = true; S.zoom = 1; C.wantZoom = 1; const left = rest(); log.push([caught, left]); S.log = log; IN.x = IN.y = 0;
    if (y < 2 && left) { let nx = Math.min(14, left + Math.floor(left * .5)); const trap = y === 1 ? Math.min(3, Math.max(0, nx - 1)) : 0; nx -= trap; await UI.card(`<h2>${yr[y]} 年的帳本</h2><table><tr><th>項目</th><th>隻數</th></tr><tr><td>今年草原上的鹿</td><td>${start}</td></tr><tr><td>趕進圍欄，做成鹿皮</td><td>−${caught}</td></tr><tr><td>春天出生的小鹿</td><td>＋${nx + trap - left}</td></tr>${trap ? `<tr><td>被陷阱抓走</td><td>−${trap}</td></tr>` : ''}<tr><td>明年草原上的鹿</td><td style="color:var(--coral);font-size:24px">${nx}</td></tr></table><p>${caught >= need ? '頭家很高興，給村裡好多布。' : `少了 ${need - caught} 隻，頭家有點失望。`}</p><button class="go" data-ok="1">到明年</button>`); await hop(() => { spawn(nx); P.put(.6, 2, -1.5); cat.put(-1.2, 1.6, .9); }, yr[y + 1] + ' 年'); }
  }
  async function after() {
    const left = log[log.length - 1][1], sum = log.reduce((a, l) => a + l[0], 0); UI.era('1640 年', '大員・新港社'); AU.play('quiet'); await hop(() => { herd.filter(d => d.in).forEach(d => { d.del(); herd.splice(herd.indexOf(d), 1); }); P.put(-1, 3.6, 0); cat.put(-2.4, 3.8, .6); eld.put(.8, 3.8, -.4); clk.put(2.6, 3.2, -.9); shun.put(3.8, 4.4, -1.2); kidA.put(-3.6, 5, .9); C.focus = { x: -.6, z: 4.6 }; C.wantZoom = .85; });
    if (left <= 2) { await say(kidA, left ? `草原上只剩 ${left} 隻。小鹿找不到其他小鹿了。` : '一隻都沒有了。草原好安靜。'); cat.pose = 'sad'; await say(cat, log.length < 3 ? `才${log.length === 1 ? '一' : '兩'}年，就把鹿全部抓光了。明年的訂單，要拿什麼交？` : '每一年都想說「再抓一點點沒關係」。結果就變成這樣了。'); }
    else if (left <= 5) { await say(cat, `三年交了 ${sum} 張鹿皮，草原上還剩 ${left} 隻。再晚一點，就來不及了。`); await say(kidA, '我今天走了好久，才看到一隻小鹿。'); }
    else { await say(cat, `你每年都留了一些！還剩 ${left} 隻，明年會有小鹿。`); await say(shun, '訂單沒交滿，我賠了不少錢……不過，明年還有鹿可以抓，也對啦。'); await say(eld, '可惜別的草原，沒有人像你這樣停下來。'); }
    await say(clk, '帳本算完了，喀滋。不只這裡，*整片平原的鹿都變少了*。再這樣下去，明年就沒生意可做。'); const i = await ask(eld, '孩子，你在草原上跑了三年。你覺得該怎麼辦？', ['規定只有某幾個月可以打獵', '限制哪些人可以進草原挖陷阱', '不用管，鹿自己會變多']);
    if (i === 2) await say(cat, '如果每個人都這樣想，就會變成沒有人在管喔。'); else await say(eld, '嗯。讓鹿有時間長大。這個道理，我們的老人家早就知道。'); await say(clk, '公司也決定了：不准漢人獵戶再進草原挖陷阱，*打獵的月份也要限制*。'); await me('公司保護鹿，是因為喜歡鹿嗎？'); await say(clk, '呃……是因為喜歡*生意*。喀滋。'); cat.pose = ''; await say(cat, '不管為了什麼，有鹿就好。*{me}*，可以幫我寫回信了嗎？'); UI.hide();
    await finish(1, {
      reply: { parts: ['快腳：\n我去過你的草原了。\n1625 年，荷蘭人用', { o: ['十五匹棉布', '一張牛皮', '十五箱金幣'], h: '想想餅乾書記帶了什麼到廣場上。' }, '\n換到赤崁的一塊地。\n可是兩邊心裡想的「換」，', { o: ['不一定是同一件事', '每個字都一樣', '都是送禮物的意思'], h: '長老問「還能不能打獵」的時候，紙上有寫嗎？' }, '。\n後來鹿皮被大量運到', { o: ['日本', '美國', '月亮'], h: '阿順頭家說，是哪裡的商人搶著要？' }, '，\n抓得太快，鹿', { o: ['來不及生小鹿，越來越少', '全部搬到山上住', '反而越來越多'], h: '看看三年的帳本，每年草原剩下幾隻？' }, '。\n所以才開始規定打獵的時間。\n謝謝你教我趕鹿。'] },
      thanks: '郵差：\n原來你們那裡的人，還會想知道我們的事。\n我把信念給長老聽，他笑得帽子都歪了。\n下次來，換我教你認草原上的腳印。\n　　　　　　　　　　　快腳',
      truth: { h: '真實的歷史', tl: [['1624', '荷蘭東印度公司離開澎湖，來到大員（今天的臺南安平）做生意。'], ['1625', '1 月，荷蘭人用 15 匹棉布，向新港社換得赤崁附近的一塊地。'], ['1638', '公司引進漢人獵戶，鹿皮出口量大增，大多運往日本。'], ['1640', '鹿明顯變少。公司改變做法，禁止漢人獵戶設陷阱，也管制獵鹿的時間。']], also: '對荷蘭人來說，這是開始做生意；對原住民族來說，是打獵的草原和生活方式開始改變。同一件事，站在不同地方看，會看到不一樣的樣子。', fic: '快腳、長老、書記和頭家都是虛構的角色，他們說的話是我們推想的。鹿的數量是為了遊戲設計的；當時的獵人用標槍、繩套等方法打獵，不是用趕的。' },
      think: THINK[1]
    });
  }
  return async () => {
    await UI.role(kid({ hat: 'band', cloth: '#fff1d6', trim: SAVE.cloth, sash: SAVE.cloth }), '通事學徒', '通事，就是幫大家翻譯的人', '四百年前的大員港，住在這裡的人、坐大船來的人、來做生意的人，全都講不同的話。');
    await cat.go(-.7, .1, 4.5); cat.jump(); await say(cat, '你就是收到信的郵差？好快喔！才過四百年。'); await say(cat, '我是新港社的獵人，跑得最快，所以叫快腳。今天廣場上有三個人一直比手畫腳，沒人聽得懂。'); await say(cat, '你帽子上有郵差的魔法，聽得懂每一種話，對吧？拜託你了！'); part = 1; for (const e of [eld, clk, shun]) e.mark('!'); UI.quest('聽聽廣場上三個人在說什麼（0 / 3）'); UI.hide(); C.focus = null; C.wantZoom = 1; cat.go(-2.6, -1.6, 3).then(() => cat.look(0, 4));
  };
}
