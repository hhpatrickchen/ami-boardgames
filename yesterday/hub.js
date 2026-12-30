'use strict';
/* 昨日島：主島 */
const BOX = [null,
  { x: -8, z: -3, y: '1625', t: '大員', c: '#1f9a63', at: [-11.4, -5], load: () => ch1 },
  { x: -8, z: 3.4, y: '1719', t: '八堡圳', c: '#1f9a63', at: [-11.8, 2.6], load: () => ch2 },
  { x: -7.2, z: 9.6, y: '1925', t: '二林', c: '#1f9a63', at: [-10.2, 11], load: () => ch3 },
  { x: 5.4, z: 11.4, y: '1949', t: '大稻埕', c: '#d8432f', at: [6, 8.2], load: () => ch4 },
  { x: 10.2, z: 11.4, y: '1996', t: '小鎮', c: '#d8432f', at: [10.8, 8.2], load: () => ch5 },
  { x: 7.4, z: -6.8, y: '1966', t: '高雄', c: '#d8432f', at: [7.8, -10.2], load: () => ch6 },
  { x: 12.4, z: -6.8, y: '1980', t: '新竹', c: '#d8432f', at: [13, -10], load: () => ch7 },
  { x: 17.4, z: -6.8, y: '現在', t: '未來島', c: '#d8432f', at: [18, -10], load: () => ch8 },
  { x: 14.6, z: 11.4, y: '1947', t: '憲法小鎮', c: '#d8432f', at: [15.4, 8.2], load: () => ch9 },
  { x: 18.6, z: 11.4, y: '2017', t: '海邊小城', c: '#d8432f', at: [19.8, 8.2], load: () => ch10 },
  { x: 9.6, z: 2.2, y: '四代', t: '一張餐桌', c: '#d8432f', at: [10.4, -1.2], load: () => ch11 },
  { x: 15.4, z: 2.2, y: '廟口', t: '老街', c: '#d8432f', at: [16.4, -1.4], load: () => ch12 }];
/* 右邊是六年級上學期（照課本單元排：下排第一單元、中排第二單元、上排第三和第四單元），左邊是五年級複習 */
const RT = [4, 5, 9, 10, 11, 12, 6, 7, 8], LT = [1, 2, 3];
const LETTERS = [null,
  ['新港社的獵人　快腳', '給四百年後的人：\n海邊來了好多大船。\n大家都在說話，\n可是沒人聽懂別人。\n你可以來幫我們聽一聽嗎？\n還有，草原上的鹿，\n以後還在嗎？'],
  ['濁水溪邊的農家　阿泥', '給以後的人：\n溪裡明明都是水，\n我們的田卻乾到裂開。\n大人說要挖一條很長很長的圳，\n挖好幾年了，水就是不肯進來。\n你們那裡的水，會自己走路嗎？'],
  ['二林的蔗農　阿甜', '給未來的人：\n我家的甘蔗長得比屋頂還高，\n可是阿爸每次從會社回來，\n錢都比算好的少。\n磅秤會說謊嗎？\n我不敢問大人，只好問你。'],
  ['大稻埕的孩子　米粒', '給七十年後的人：\n阿嬤叫我去買米。\n早上跟下午的價錢不一樣，\n昨天跟今天也不一樣。\n還有，巷口的大人\n最近講話都變得好小聲。\n你可以陪我去買米嗎？'],
  ['小鎮唱片行　阿盤', '給收信的人：\n我等了三十八年，\n有四封信一直不能拆。\n聽說現在，\n大家可以把話說完了。\n你還留著那些信嗎？'],
  ['高雄工廠裡的　阿枝', '給以後的人：\n我每天裝幾百臺收音機，\n裝好就坐船到很遠的國家。\n我自己家裡，還沒有收音機。\n我爸爸以前種別人的田，\n他說日子已經好很多了。\n以後的日子，會更好嗎？'],
  ['新竹工廠的女兒　阿晶', '給以後的人：\n我家做的球鞋，全世界都有人穿。\n可是鞋子賣得那麼貴，\n爸爸還是每天嘆氣。\n錢到底跑去哪裡了？\n還有，聽說有人要在新竹\n做一種比指甲還小的東西，\n那是什麼？'],
  ['未來島的島長　大熊', '給走過好多年代的郵差：\n我們島上有三個村子，\n中間有一大片空地。\n大家都想要工作，\n也想要乾淨的空氣。\n你看過以前的人怎麼做，\n可以來幫我們規劃嗎？'],
  ['憲法小鎮的館長　白先生', '給很久以後的人：\n今天，一本很重要的書開始生效。\n它寫著，每個人都一樣重要，\n每個人都可以說話，\n大家的事，大家決定。\n你們那裡，\n書上寫的，都做到了嗎？'],
  ['海邊的高中生　小鯨', '給看到這封信的人：\n今天，我在沙灘上\n遇到一隻很痛的海龜。\n我想請政府改變一件事，\n可是我還不能投票。\n一個小孩說的話，\n有人會聽嗎？'],
  ['窗戶外面的　阿罔', '給以後的女孩子：\n我哥哥每天去學校，\n我每天背弟弟。\n老師寫字的時候，\n我就站在窗戶外面偷看。\n你們那裡的女孩子，\n可以坐在裡面嗎？'],
  ['廟口文化館　小葉', '給什麼都送得到的郵差：\n廟口要辦一場大節慶。\n我想請六家人一起來，\n可是，有人不吃豬，有人不吃牛，\n有人不拿香，\n大家說的話也不一樣。\n這樣，還能坐在同一張桌子嗎？']];
/* 1996 要拆的信是 1949 收下的，所以只有這一站有先後 */
const unlocked = n => SAVE.all || n !== 5 || SAVE.done[4];
function hub(S) {
  AU.play('hub'); UI.era('昨日島', '時光郵局'); S.zoom = 1;
  const isl = island(S.root, { R: 23, ex: 1, ez: .84, seed: 3, paint: a => {
    for (const p of [[[0, -4], [0, 0], [0, 6], [0, 11.6]], [[0, 1.6], [6, 3.2], [16.6, 3.2]], [[2, 1], [4, -2], [5.4, -5], [8, -5.6], [18.4, -5.6]], [[1.6, 3], [2.6, 8], [4, 12.4], [8, 12.6], [19.6, 12.6]], [[0, 1], [-4, .8], [-7.4, .2]], [[-8, -2.4], [-8, 0], [-8, 5], [-7.4, 10.2]], [[0, 11.6], [1.5, 14.6], [2.4, 18.4]]]) a.path(p, 1.5);
    a.dot(0, 1, 3.3, 2.9, '#d3b074'); a.dot(0, 1, 3.15, 2.75, '#e9cd92'); a.bricks(0, 1, 3.6, 3, .34, ['#dcb878', '#e3c186', '#d6ae6c']);
  } });
  S.inside = isl.inside; S.yAt = isl.yAt; const done = n => SAVE.done[n];
  const b = new B(), g = new B();
  /* 郵局 */
  b.at(0, 0, -6.4, 0, 1, b => {
    b.a(box(5.4, .3, 3.4, .08), ['#d9cdb8', '#b8aa92'], [0, .15, 0]); b.a(box(4.8, 2.3, 2.7, .08), ['#fff2da', '#f0d9b2'], [0, 1.4, 0]); b.a(box(4.84, .5, 2.74, .04), '#159a8c', [0, .5, 0]); b.a(roof(6, 3.8, 1.5, .2), ['#f4694b', '#d24a30'], [0, 2.5, 0]);
    b.a(box(1.5, 1.6, .9, .06), ['#fff2da', '#f0d9b2'], [0, 3.6, .7]); b.a(roof(2.1, 1.5, .7, .1), ['#f4694b', '#d24a30'], [0, 4.35, .7]); b.a(cyl(1, 1, 24), '#fffdf4', [0, 3.75, 1.17], [.5, .05, .5], [1.571, 0, 0]); b.a(tor(.12, 6.2832, 24), '#0c7268', [0, 3.75, 1.18], .5); b.a(box(.04, .3, .03, .01), '#54412f', [0, 3.87, 1.21]); b.a(box(.22, .04, .03, .01), '#54412f', [.09, 3.75, 1.21]);
    b.a(box(1.1, 1.65, .12, .05), ['#a5703c', '#7d5232'], [0, 1.1, 1.36]); b.a(dome(12, 6, .5), '#a8dbe8', [0, 1.4, 1.42], [.36, .36, .03]); b.a(sph(6, 5), '#ffcb3d', [.36, 1.05, 1.44], .05);
    for (const q of [-1, 1]) { b.a(box(1.05, .95, .1, .05), '#fffdf4', [q * 1.55, 1.5, 1.35]); b.a(box(.86, .76, .06, .03), ['#bfe8f0', '#7cc3d6'], [q * 1.55, 1.5, 1.39]); b.a(box(.05, .8, .03, .01), '#fffdf4', [q * 1.55, 1.5, 1.42]); b.a(box(.9, .05, .03, .01), '#fffdf4', [q * 1.55, 1.5, 1.42]); b.a(box(1.15, .24, .34, .06), '#a5703c', [q * 1.55, .93, 1.5]); for (let i = 0; i < 5; i++) b.a(sph(7, 5), i % 2 ? '#ff7f92' : '#ffcb3d', [q * 1.55 - .42 + i * .21, 1.1, 1.52], .1); }
  }); for (const q of [-1, 1]) P3.lantern(b, g, q * .95, 1.75, -4.75, .8); S.box(0, -6.4, 5.4, 3.3); sign(S, '時光郵局', 0, 2.72, -4.36, { w: 1.9, h: .5, bg: '#ffcb3d' });
  for (const [x, z, s, k] of [[-5, -8, 1.15, 0], [-7.4, -8.8, 1, 1], [4.8, -8.4, 1.1, 1], [7.2, -8.6, 1.2, 0], [-14.6, -1, 1, 0], [6.2, .2, 1, 0], [13.2, 5.2, 1.05, 1], [19.6, 4.6, 1, 0], [-4.2, 8.2, .95, 3], [-14.4, 7, .9, 1], [10.2, -13.6, 1, 1], [15.6, -13.2, .95, 0], [20.4, -3.6, .95, 3], [7.6, 15.4, 1, 1], [13.6, 15.4, .95, 0], [-17.6, 1.6, 1.1, 1], [-15.6, -9, 1, 0], [-15.4, 12.4, 1, 0], [3.8, -3.4, .8, 3], [-3.9, -3.2, .8, 3], [-10, -11.4, 1.1, 1], [-3.4, -11.6, 1, 0], [2.6, -11.8, 1.05, 1]]) { P3.tree(b, x, z, s, k); S.solid(x, z, .32 * s); }
  for (const [x, z] of [[-12.6, 15.2], [19.4, 14.6], [-18.4, -5.4], [20.6, .8]]) P3.palm(b, x, z, 1.05);
  const r = seeded(12); for (let i = 0; i < 210; i++) { const x = (r() - .5) * 44, z = (r() - .5) * 36; if (isl.sd(x, z) > -3.7 || Math.hypot(x, z - 1) < 4 || Math.abs(x) < 1.6 || (Math.abs(z - .6) < 1.5 && Math.abs(x) < 9) || x < 0 && Math.abs(x + 7.8) < 1.6 || x > 1 && [3, 12.4, -6].some(q => Math.abs(z - q) < 1.7) || x > 1 && x < 5 || (z < -4 && Math.abs(x) < 3.6) || BOX.some(q => q && Math.hypot(x - q.at[0], z - q.at[1]) < 2.8)) continue; i % 3 ? P3.tuft(b, x, z, .8 + r() * .5) : P3.flower(b, x, z, ['#ff7f92', '#fff', '#ffcb3d', '#b79cf0'][i % 4], 1.1); }
  for (const [x, z] of [[-2.6, -4.2], [2.6, -4.2], [-10, .2]]) P3.bush(b, x, z, .9, '#ff9fb2');
  P3.boat(b, 3.8, 20.4, .4, 1.3); P3.rock(b, -7, 17.4, 1); P3.rock(b, 9.4, 17.2, .8);
  for (let i = 0; i < 5; i++) b.a(box(1.3, .09, .42, .02), i % 2 ? '#c99a62' : '#b8834a', [2.4, -.16, 18 + i * .47]); P3.lamp(b, g, -2.9, 2.6, .9); P3.lamp(b, g, 2.6, 2.6, .9);
  /* 五座年代郵筒與立體場景 */
  sign(S, '六年級上學期 →', 2.75, 1.2, -1.5, { w: 1.9, h: .5, post: 1, bg: '#ffd9cf' }); sign(S, '← 五年級複習', -2.75, 1.2, -1.5, { w: 1.9, h: .5, post: 1, bg: '#d3f3ec' });
  for (const [t, z, c] of [['第一單元　民主政治', 10, '#ffd9cf'], ['第二單元　家庭與族群', 1.3, '#ffe9a6'], ['第三、四單元　經濟與區域', -7.6, '#d9ecff']]) sign(S, t, 4.7 - (z > 5 ? 1.9 : 0), 1.15, z + (z < 0 ? 1.2 : 0), { w: 2.5, h: .46, post: 1, bg: c });
  const tip = [RT.find(i => !done(i) && unlocked(i)), LT.find(i => !done(i))];
  for (let n = 1; n <= 12; n++) {
    const q = BOX[n], on = done(n); P3.post(b, q.x, q.z, q.c, 0, 1.25); S.solid(q.x, q.z, .45);
    sign(S, `${q.y}\n${q.t}`, q.x + (q.x >= 0 ? 1.15 : -1.15), 1.05, q.z, { w: 1.15, h: .8, post: 1, bg: on ? '#d3f3ec' : '#fff3d6' });
    const th = S.thing({ x: q.x, z: q.z, r: 1.8, label: on ? '再去一次' : '看信', on: async () => { if (!unlocked(n)) { AU.sfx('no'); await nar('郵筒還是空的。這裡的信，是 *1949 年*收下來的。先去 1949 吧。', { keep: 1 }); return; } if (await UI.card(`<h2>一封遲到的信</h2><p class="note">寄件人：${LETTERS[n][0]}</p><div class="letter">${LETTERS[n][1]}</div>${prize(n)}<div class="two"><button class="go sub" data-ok="">先不要</button><button class="go" data-ok="1">去送信</button></div>`)) load(q.load()); } });
    if (tip.includes(n)) { const m = label('mark', '信', () => [q.x, 2.1, q.z]); th.lb = m; }
    const [x, z] = q.at;
    if (!on) { b.a(cyl(1, 1, 20), ['#cfd8c8', '#a9b59e'], [x, .03, z], [1.5, .06, 1.2]); g.a(sph(10, 7), '#ffffff', [x, .5, z], [.8, .36, .6]); g.a(sph(10, 7), '#f1fbff', [x + .6, .4, z + .2], [.5, .28, .4]); g.a(sph(10, 7), '#f1fbff', [x - .6, .42, z - .1], [.55, .3, .4]); S.solid(x, z, 1); continue; }
    if (n === 1) { P3.thatch(b, x, z - .6, .15, .72); S.solid(x, z - .6, 1.3); new Quad(S, 'deer', x + 1.8, z + 1, { roam: [x + 1, z + 1.2, 1.6], horn: 1 }); new Quad(S, 'deer', x - 1, z + 1.4, { roam: [x, z + 1.4, 1.6], s: .8 }); }
    if (n === 2) { b.a(box(3, .16, 2.4, .08), '#8a6a42', [x, .05, z]); const w = new T.PlaneGeometry(2.7, 2.1, 6, 6); w.rotateX(-Math.PI / 2); w.setAttribute('sd', new T.BufferAttribute(new Float32Array(49).fill(1.6), 1)); const m = new T.Mesh(w, waterMat()); m.position.set(x, .15, z); S.root.add(m); for (let i = 0; i < 20; i++) P3.rice(b, x - 1.1 + (i % 5) * .55, z - .75 + (i / 5 | 0) * .5, 1, .12); basketCone(b, x - 1.7, z + 1.2, .8); S.solid(x, z, 1.3); }
    if (n === 3) { P3.cane(b, x - 1.7, z - .4, 1); P3.cane(b, x - 2.2, z + .3, 1.05); P3.train(b, x + 2.2, z + .5, 0, .72); S.box(x + 1.4, z + .5, 3.4, .8); }
    if (n === 4) { P3.shop(b, x, z - .5, { s: .85, aw: '#f4694b' }); sign(S, '米', x, 2.05, z + .28, { w: .6, h: .5 }); S.box(x, z - .8, 2.5, 1.9); P3.sack(b, x + .7, z + .8, .9); P3.basket(b, x - .6, z + .9, .8, 0, '#fffaf0'); }
    if (n === 5) { b.at(x, 0, z, .1, 1.1, ballotBox); S.solid(x, z, .7); for (const [i, j] of [[-1.2, .3], [1.2, .2], [-.8, -.9], [.9, -.9], [-1.4, -.5]]) P3.flower(b, x + i, z + j, '#fff', 1.9); }
    if (n === 6) { P3.factory(b, x + .4, z - 1.2, 0, .4); S.box(x + .4, z - 1.2, 2.6, 1.4); b.at(x - .2, 0, z + .7, .2, 1.15, radioModel); S.solid(x - .2, z + .7, .6); P3.sack(b, x + 1.3, z + .8, .9); P3.sack(b, x + 1.8, z + .4, .9); }
    if (n === 7) { b.at(x, 0, z, -.2, 1.15, waferModel); S.solid(x, z, .8); new Ent(S, { kind: 'rabbit', col: '#3f9ab5', x: x - 1.4, z: z + .9, ry: .4, cloth: '#ffffff', trim: '#dfe8ed', btn: '#dfe8ed', pants: '#f2f6f8', hat: 'hood', s: .8 }); }
    if (n === 8) { P3.flat(b, x - .8, z - .6, { n: 3, s: .42 }); P3.flat(b, x + .9, z - .9, { n: 4, s: .4, wall: ['#f7d9c4', '#cfa98d'] }); P3.shop(b, x + .2, z + .9, { s: .42, aw: '#5fb86a' }); S.box(x, z - .4, 3.4, 2.2); }
    if (n === 9) { P3.book(b, x, z, 1.05); S.solid(x, z, .9); for (const [i, j, c] of [[-1.6, -.8, '#4d8fd6'], [1.6, -.8, '#5fb86a']]) P3.shop(b, x + i, z + j, { s: .42, aw: c }); S.box(x, z - 1, 4.6, .9); }
    if (n === 10) { b.a(cyl(1, 1, 24), '#f6e3b0', [x, .02, z], [2, .05, 1.5]); b.at(x - .5, .03, z + .4, .4, 1, turtleModel); S.solid(x - .5, z + .4, .8); flagModel(b, x + .9, z - .3, 1.9); flagModel(b, x - 1.3, z - .8, 1.5); }
    if (n === 11) { P3.brick(b, x, z - .8, 0, .7); S.box(x, z - .8, 2.5, 1.3); mealModel(b, x, z + 1); S.solid(x, z + 1, 1.1); }
    if (n === 12) { P3.temple(b, x, z - .7, 0, .6); S.box(x, z - .7, 3, 1.8); P3.stall(b, x - 1.1, z + 1.1, .1, .62); P3.stall(b, x + 1.1, z + 1.1, -.1, .62, '#4d8fd6', '#e5b34a'); S.box(x, z + 1.1, 3.6, .7); }
  }
  S.root.add(b.mesh(), g.mesh(GLOW, false, false)); clouds(S, 9);
  new Quad(S, 'hen', 3, 4.6, { roam: [3.6, 5, 2] }); new Quad(S, 'hen', 4, 5.4, { roam: [3.6, 5, 2], c: '#c9723f' }); new Quad(S, 'dog', -3, 5, { roam: [-3, 5.6, 2.4] });
  const P = G.P = new Ent(S, kid({ x: 0, z: 2.6, ry: 0 })), n = Object.keys(SAVE.done).length;
  const boss = new Ent(S, { kind: 'pango', name: '捲捲局長', col: '#a5703c', x: 0, z: -2.6, cloth: '#1fb3a3', trim: '#ffcb3d', btn: '#ffcb3d', hat: 'post', voice: 190, s: 1.05 });
  const spot = new Ent(S, { kind: 'cat', name: '小斑', col: '#d98a2f', x: 4.6, z: 1.6, ry: -.7, cloth: '#7fb8e8', trim: '#fff', voice: 390 });
  const bei = new Ent(S, { kind: 'spoon', name: '琵琶姐', col: '#7a86c9', x: -4.6, z: 2.2, ry: .7, cloth: '#f2a7b5', trim: '#fff', voice: 340, hat: 'flower' });
  const fro = new Ent(S, { kind: 'frog', name: '呱叔', col: '#4d9a3a', x: 1, z: 16.4, ry: 2.6, cloth: '#f2d06b', hat: 'li', voice: 230 });
  const all = RT.every(done), next = tip[0] || tip[1], yr = i => BOX[i].y + (i === 8 ? '' : ' 年');
  UI.quest(all && !SAVE.future ? '捲捲局長好像有話要說' : !next ? '全部的信都送完了！想去哪裡都可以' : tip[0] ? `去「${yr(next)}」的郵筒看信` : `想複習的話，去左邊「${yr(next)}」的郵筒`);
  if (all && !SAVE.future) boss.mark('!');
  boss.on = async () => {
    if (all && !SAVE.future) return futureLetter(S, boss, P);
    if (!n) { await say(boss, `往右邊走，寫著 *1949* 的紅色郵筒，就是六年級的第一站。想從五年級的開始也可以，在左邊。`); return; }
    await say(boss, ({ 1: '你身上有海風和草的味道，那是 1625 年的大員吧。', 2: '哇，褲腳都是泥巴！看來水真的自己走過來了。', 3: '甘蔗甜不甜？我聽說，後來甜的部分都是大家一起爭取來的。', 4: '四封還不能拆的信……要好好收著。有些信，本來就要等很久。', 5: '信都拆開了？我在島上也聽到歌聲了。', 6: '你手上有收音機的味道！按得那麼快，手會不會痠？', 7: '你剛剛是不是穿了一件像麻糬的衣服？', 8: '規劃師回來了！要不要順便看看郵局的廁所可以蓋在哪裡？', 9: '你剛剛是不是倒著走進來的？', 10: '海龜還好嗎？牠也寄了一張明信片來，上面只有一個腳印。', 11: '聽說你搶雞腿很厲害？我也來一隻……沒事，我開玩笑的。', 12: '好香！你身上有五種菜的味道！' })[SAVE.last] || '郵差包又變重了一點，真好。'); if (all && await ask(boss, '要看看你寫給未來的信嗎？', ['好，我想改一改', '不用了']) === 0) return futureLetter(S, boss, P); if (next) await say(boss, tip[0] ? `下一封信在${next < 6 || next === 9 || next === 10 ? '右下那一排' : next > 10 ? '右邊中間那一排' : '右上那一排'}，*${yr(next)}*。郵筒上飄著「信」字，很好認。` : `左邊還有五年級學過的年代，*${yr(next)}*的信還沒送喔。`);
  }; boss.talk = 1;
  spot.on = async () => { await say(spot, [`我們郵局專門送「遲到的信」。最慢的一封，遲到了四百年！`, '課本上只有一行字的事，走進去才發現，每個人都有話要說。', '我最喜歡跟同一件事裡的*不同人*聊天。每個人說的都不太一樣喔。', '寫回信有個祕訣：寫你*親眼看到*的，不要寫你猜的。', '你發現了嗎？每次寄出回信，島上就會多一點東西。', '手冊裡有一頁「課本」，可以看每一站對到哪個單元。考試前很好用喔！', '你去過的地方，已經比我多了。', '同一件事，站在不同的位置看，樣子就不一樣。', '走累了嗎？去碼頭吹吹風再出發。', '打開手冊的「課本」，可以直接跳到想去的那一站喔。', '只差一點點了！', '現在整座島都是你的回憶了。'][n]); }; spot.talk = 1;
  bei.on = async () => { const c = Object.keys(SAVE.cards).length; await say(bei, c >= Object.keys(CARDS).length ? '三十六張明信片全部找齊了！你比我還熟這座島的過去。' : c ? `你找到 ${c} 張明信片了。每個年代都藏了*三張*，會亮亮的，記得到角落看看。` : '每個年代的角落都藏著三張*時光明信片*。看到發光的小信封，就撿起來。'); }; bei.talk = 1;
  fro.on = async () => { await say(fro, all ? '時間的海很大，可是你划得很好，呱。' : '這片海叫「時間」。往前划是明天，往後划是昨天，呱。'); }; fro.talk = 1;
  S.boss = boss;
  if (!SAVE.met && !n && G.started) return async () => { await intro(boss, P); };
}
async function intro(boss, P) {
  await boss.go(0, .9, 3); boss.look(P.x, P.z); P.look(boss.x, boss.z); boss.jump(); await wait(.4);
  await say(boss, `哎呀，*{me}*！你就是新來的時光郵差吧？我是局長，大家叫我捲捲。`);
  await say(boss, '這裡是昨日島。一封信要是遲到太久，久到收信的人都變成歷史了，就會漂到我們這裡。');
  await say(boss, '所以我們的郵差不能只站在門口喊「有信喔」。你得*走進那個年代*，跟大家一起生活，才寫得出回信。');
  const i = await ask(boss, '準備好了嗎？', ['我準備好了！', '會不會很難？', '可以帶點心嗎？']); boss.pose = 'cheer';
  await say(boss, ['好氣勢！', '不難，就是要多聽、多看、多問。答錯了，信頂多被退回來重寫。', '點心在你的郵差包裡。不過到了 1949 年，買點心會有點……刺激。'][i]); boss.pose = '';
  await say(boss, '右邊紅色的郵筒，是你們*六年級上學期*正在學的年代。左邊綠色的，是五年級學過的，想複習再去。'); await say(boss, '右邊一共有三排：*第一單元、第二單元，還有第三和第四單元*。第一封信在下面那一排，寫著 *1949*。去吧！'); SAVE.met = true; save(); UI.hide(); C.focus = null; C.wantZoom = 1; boss.go(0, -2.6, 3).then(() => boss.look(0, 9));
}
async function futureLetter(S, boss) {
  if (!SAVE.future) {
    await say(boss, '六年級上學期的九封信，你全部送完了。'); await say(boss, '郵局今天收到最後一封信。奇怪的是……它不是從過去寄來的。');
    await UI.card(`<h2>一封早到的信</h2><p class="note">寄件人：一百年後的小學生</p><div class="letter">你好！\n我們正在上社會課。\n課本裡，你的時代只有短短一頁。\n可是我想知道，\n真正住在那個時候是什麼感覺？\n你每天在煩惱什麼？\n什麼事讓你覺得很重要？</div><button class="go" data-ok="1">原來我也在歷史裡</button>`);
    await say(boss, '你看，你現在過的每一天，都是以後的歷史。這封回信，只有你能寫。');
  }
  const w = (el, done) => { const f = () => $('fu').value.trim(); $('fs').onclick = () => { if (f().length < 5) { $('fu').focus(); AU.sfx('no'); return; } done(f().slice(0, 800)); }; if (UI.auto) { $('fu').value = '我們這裡每天都很忙，可是很好玩。'; setTimeout(() => $('fs').click(), 0); } }; w.manual = true;
  const t = await UI.card(`<h2>寫給一百年後</h2><p class="note">寫下今天的你。可以寫：今天是哪一天、你每天做什麼、最近大家都在談什麼、你希望什麼改變。</p><textarea id="fu" maxlength="800" placeholder="給一百年後的你：">${esc(SAVE.future)}</textarea><button class="go red" id="fs">寄給未來</button>`, w);
  const first = !SAVE.future, won = bank('f', 4); SAVE.future = t; save(); AU.sfx('stamp'); confetti(S, G.P.x, G.P.z); boss.mark(); UI.quest('寄給未來了！想去哪裡都可以');
  if (first) { boss.pose = 'cheer'; await say(boss, '收到！這封信會放進時光郵筒，一百年後準時送達。'); await say(boss, '謝謝你，*{me}*。從今天起，你是昨日島的正式郵差了。'); if (won) await say(boss, `這是你的薪水，*${won} 金幣*。回桌遊社就能領。`); boss.pose = ''; }
}
