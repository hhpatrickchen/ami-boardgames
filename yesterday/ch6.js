'use strict';
/* 第六站：1948–1953 的稻田，和 1966 的高雄加工出口區。扛租穀、穿麵粉袋褲子、上生產線裝收音機 */
THINK[6] = { q: '工廠讓很多人賺到錢，也讓河水變髒。你覺得應該先做什麼？', a: ['請工廠把髒水處理好', '請政府訂規定、常常檢查', '大家一起監督，也少浪費'] };
const zhi = { kind: 'rabbit', name: '阿枝', col: '#e8899e', cloth: '#ffcb3d', trim: '#fff', voice: 410 };
function ch6(S) {
  S.ch = 6; S.oz = -1.4; AU.play('ch6'); UI.era('1948 年', '南部鄉下・稻田'); look({ sky: '#5cc3e8 0%,#c3ecea 44%,#fff0cc 62%', sc: '#fff0c4' });
  const isl = island(S.root, { R: 13.8, ex: 1.06, seed: 17, grass: ['#93c653', '#86ba49', '#a6d468'], paint: a => {
    for (const [x, z, w, d] of [[-8.6, 7.4, 6, 4.6], [-1.4, 8, 6, 4], [6.6, 8, 7, 4.2], [-9, -7.6, 5, 4]]) { a.rect(x, z, w, d, .4, '#8fb98a', '#a98a58'); a.rect(x, z, w - .5, d - .5, .3, '#a9d4c0'); }
    a.path([[-13, 3.6], [0, 3.8], [13.5, 3]], 1.5); a.path([[-5, 0], [-2, 1.4], [0, 3.6]], 1.4); a.path([[5.4, -2], [4.6, 1], [3, 3.6]], 1.4); a.rect(-4.4, -.2, 7.4, 4.4, 1, '#ecd9a8', '#d3b074');
  } });
  S.inside = isl.inside; S.yAt = isl.yAt; const b = new B(), g = new B();
  P3.thatch(b, -5.4, -4, 0, 1); S.box(-5.4, -4, 3.6, 2.8); P3.banyan(b, 10.6, -.6, .95); S.solid(10.6, -.6, .55);
  for (const [x, z, w, d] of [[-8.6, 7.4, 5, 3.6], [-1.4, 8, 5, 3], [6.6, 8, 6, 3.2], [-9, -7.6, 4, 3]]) { for (let i = 0; i * .62 < w; i++) for (let j = 0; j * .62 < d; j++) P3.rice(b, x - w / 2 + i * .62 + .2, z - d / 2 + j * .62 + .2, 1.25, 0, ['#f1d75a', '#a9b344']); S.box(x, z, w + .3, d + .3); }
  for (const [x, z, s] of [[-12, -2, 1], [12, 4.6, .9], [1, -8.6, 1.05], [10, -7.4, 1]]) { P3.tree(b, x, z, s, 1); S.solid(x, z, .34); } for (const [x, z] of [[-3.4, -9.6], [6, -9.4], [-12.6, .8]]) { P3.palm(b, x, z, 1); S.solid(x, z, .25); }
  deco(b, isl.sd, 61, 150, 27, 26, (x, z) => z > 2.2 && z < 5 || z > 5.4 || x > -8.6 && x < 7 && z > -6.4 && z < 3);
  S.root.add(b.mesh(), g.mesh(GLOW, false, false)); clouds(S, 7); hidden(S, 'f1', 12.2, -4); hidden(S, 'f3', -8.2, -4.4);
  /* 地主的牛車（後來換成農會的倉庫） */
  const cart = one(b => P3.cart(b, 6.4, 1, 1.2, 1.15)); S.root.add(cart); const ox = new Quad(S, 'ox', 8.9, 1.9, { s: 1 }); ox.brain = () => { }; ox.want = ox.ry = 1.2; const cs = S.solid(6.4, 1, .8), os = S.solid(8.9, 1.9, .7);
  const P = G.P = new Ent(S, kid({ x: -1.6, z: 2.4, ry: 0, hat: 'li', cloth: '#f4efe2', trim: SAVE.cloth, pants: '#5f7f98' })), E = o => { const e = new Ent(S, o); e.talk = 1; return e; };
  const dad = E({ kind: 'otter', name: '阿水叔', col: '#3f9a7a', x: -3.2, z: -1.4, ry: .3, cloth: '#7f9fb8', trim: '#fff', hat: 'li', voice: 195, s: 1.08 }), mom = E({ kind: 'deer', name: '阿水嬸', col: '#c98a5a', x: -6.6, z: -1.6, ry: .5, cloth: '#e58fa5', trim: '#fff', apron: '#fff', voice: 320 }), lin = E({ kind: 'goat', name: '林頭家', col: '#6d5a86', x: 5, z: 2.1, ry: -.8, cloth: '#5a4a72', trim: '#ffcb3d', btn: '#ffcb3d', hat: 'glass', voice: 205, s: 1.06 }); let bb = null, off = null;
  /* 八袋米：扛幾袋、慢多少、留下幾袋，全部看得見 */
  const spot = i => [-3.2 + (i % 4) * .62, .15 + (i / 4 | 0) * .55], NEED = [4, 3, 2], bag = b => P3.sack(b, 0, 0, .95), geo = (() => { const q = new B(); bag(q); return q.geo(); })(); let pile = [], store = [], load1 = [], r = 0, part = 0, carry = 0, moved = 0;
  const put = (x, y, z) => { const m = new T.Mesh(geo, MAT); m.castShadow = true; m.position.set(x, y, z); S.root.add(m); return m; };
  const harvest = () => { for (const m of [...store, ...load1]) S.root.remove(m); store = []; load1 = []; pile = []; for (let i = 0; i < 8; i++) { const [x, z] = spot(i); pile.push(put(x, 0, z)); } carry = moved = 0; };
  const meter = () => UI.meter(`<span>${['交給地主', '交給地主', '付田的錢'][r]} <b>${moved}</b> / ${NEED[r]}</span><span>自己留 <b>${8 - NEED[r]}</b></span>`);
  const stack = () => { if (!carry) { P.hold(null); P.spd = 0; return; } P.hold(one(q => { for (let i = 0; i < carry; i++) P3.sack(q, (i % 2) * .08 - .04, 0, .85, i * .42); })); P.spd = 4.7 - carry * .55; };
  S.upd.push(() => { if (carry && P.held) P.held.rotation.z = Math.sin(G.t * 5) * .035 * carry * (P.v > .5 ? 1.6 : .5); });
  S.thing({ x: -2.2, z: .5, r: 1.9, quick: 1, get label() { return carry ? '再疊一袋' : '扛一袋'; }, show: () => part === 1 && carry + moved < NEED[r], on: () => { const m = pile.pop(); S.root.remove(m); carry++; stack(); AU.sfx('get'); P.jump(2); if (carry === 3) UI.toast('好重！', .8); } });
  const drop = S.thing({ x: 6.2, z: 1, r: 1.9, quick: 1, get label() { return r === 2 ? '交給農會' : '放上牛車'; }, show: () => part === 1 && carry > 0, on: () => { const n = carry; for (let i = 0; i < n; i++) load1.push(r === 2 ? put(3.8 + (load1.length % 3) * .6, 0, -2 + (load1.length / 3 | 0) * .5) : put(6.1 + (load1.length % 2) * .56, .72, .8 + (load1.length / 2 | 0) * .5)); moved += n; carry = 0; stack(); AU.sfx('chop'); meter(); if (moved >= NEED[r]) { part = 1.5; wait(.35).then(() => interact({ on: done, x: P.x, z: P.z })); } } });
  guide(S, '米', -2.2, .4, () => part === 1 && !carry, 1.5); guide(S, '放', 6.2, 1, () => part === 1 && carry > 0 && r < 2, 2); guide(S, '放', 4.3, -1.6, () => part === 1 && carry > 0 && r === 2, 1.8);
  const start = () => { part = 1; UI.quest(['扛四袋米，放上林頭家的牛車', '扛三袋米，放上林頭家的牛車', '扛兩袋米到農會，付第一年的錢'][r]); meter(); };
  const keep = async () => { for (const m of pile) { const i = store.length, x0 = m.position.x, z0 = m.position.z, tx = -6.9 + (i % 3) * .6, tz = -.9 + (i / 3 | 0) * .5; store.push(m); AU.sfx('pop'); await tween(.22, k => m.position.set(lerp(x0, tx, k), Math.sin(k * Math.PI) * 1.1, lerp(z0, tz, k))); } pile = []; };
  async function done() {
    await keep(); C.focus = { x: -3.6, z: 0 }; C.wantZoom = .8;
    if (r === 0) {
      dad.go(-4.2, .6, 3); await wait(.4); await say(dad, '八袋交四袋，剩下四袋。這些要吃一整年，還要留種子。', { nocam: 1 }); const i = await ask(dad, '你說，田裡的活是誰做的？', ['阿水叔做的', '林頭家做的', '一人做一半']); await say(dad, ['對，都是我們一家在做。', '他是把田借給我種。活呢，全是我們一家在做。', '哈，他坐在樹下喝茶，我在太陽底下彎腰。'][i] + '可是田是他的，以前*交一半*很平常，連颱風那年也要交。', { nocam: 1 });
      await hop(() => { r = 1; harvest(); UI.era('1949 年', '第二年收成'); P.put(1.6, 2.6, .6); lin.put(2.9, 2.5, -.7); dad.put(-.4, 1.6, .7); new Quad(S, 'hen', -6, 1, { roam: [-6, 1.2, 1.6] }); new Quad(S, 'hen', -7, 1.4, { roam: [-6, 1.2, 1.6], c: '#c9723f' }); }, '1949 年', '又到了收成的時候');
      await say(lin, '唉，政府出了新規定，叫做*三七五減租*。'); await say(lin, '一年收成的*千分之三百七十五*，我最多只能收這麼多。');
      for (; ;) { const i = await ask(lin, '八袋的 37.5%，是幾袋？你算算看。', ['兩袋', '三袋', '四袋']); if (i === 1) break; await say(dad, i ? '四袋是一半，50%。以前就是交四袋，現在要比較少。' : '一袋是八分之一，12.5%。兩袋才 25%，還不到。', { nocam: 1 }); }
      AU.sfx('yes'); await say(dad, '三袋！我可以*多留一袋*！那一袋，可以換小雞、換小孩的鞋子。', { nocam: 1 }); start();
    } else if (r === 1) {
      await say(dad, '留了五袋。你看，牆角快放不下了！', { nocam: 1 }); await say(mom, '會多留下來的，大家就想多種一點。隔壁也開始下肥料了。', { nocam: 1 });
      await hop(() => { r = 2; harvest(); UI.era('1953 年', '四年後'); S.root.remove(cart); cs.off = os.off = 1; ox.del(); const q = new B(); P3.brick(q, 4.4, -4.6, 0, 1, { wall: ['#e6ddc8', '#cbbd9e'] }); P3.crate(q, 6.9, -3.6, .9); S.root.add(q.mesh()); S.box(4.4, -4.6, 3.7, 2.2); sign(S, '農會', 4.4, 1.95, -3.24, { w: 1.3, h: .5, bg: '#3f7f4f', fg: '#fff', rim: '#2b5a38' }); drop.x = 4.3; drop.z = -1.8; off = E({ kind: 'spoon', name: '公所的小姐', col: '#4d8fd6', x: 1.2, z: 1.6, ry: -.9, cloth: '#4d8fd6', trim: '#fff', hat: 'glass', voice: 340 }); bb = E(Object.assign({}, zhi, { x: -6.4, z: 1.6, ry: .8, s: .72 })); P.put(-.1, 2.6, 2); dad.put(-1.4, 1.3, .9); lin.put(9, .8, -.6); new Quad(S, 'dog', -7, 2.4, { roam: [-6.6, 2, 1.6] }); }, '1953 年', '四年過去了');
      await say(off, '阿水先生，恭喜！政府推行*耕者有其田*，你種的這塊田，可以變成你自己的了。'); await say(dad, '自……自己的？我阿公、我阿爸，種了一輩子都是別人的田。', { nocam: 1 }); await say(off, '政府先向地主買下來，再賣給種田的人。價錢是一年主要收成的*兩倍半*，分*十年*慢慢付。');
      for (; ;) { const i = await ask(off, '八袋的兩倍半是二十袋，分十年付。一年要付幾袋？', ['兩袋', '五袋', '二十袋']); if (!i) break; await say(off, i === 1 ? '一年五袋，四年就付完了。再想想看，要分十年喔。' : '一次就付完，家裡會沒東西吃的！是分十年喔。'); }
      AU.sfx('yes'); await say(dad, '一年兩袋，比交租還少！十年以後，*一袋都不用交了*。', { nocam: 1 }); start(); lin.mark('…');
    } else await owner();
  }
  dad.on = async () => { await say(dad, !part ? '等一下喔，林頭家快到了。' : r === 0 ? '一次扛越多袋，走得越慢。小心閃到腰！' : r === 1 ? '三袋！我唸了一整個早上：三袋、三袋。' : '我的田。你唸唸看，「我的田」。真好聽。'); };
  mom.on = async () => { await say(mom, ['晚上煮番薯籤飯。番薯多，米少，不過很香喔。', '今天的飯，白米變多了，你看得出來嗎？', '等一下過來，我有東西要給你穿。'][r]); };
  lin.on = async () => {
    if (r < 2) return say(lin, r ? '少收一袋，我也有一家人要養啊。規定就是規定，我照做。' : '這些田是我阿公一塊一塊買下來的。借人種、收租，從以前就是這樣。');
    lin.mark(); await say(lin, '政府買走我大部分的田，付給我的不是現金，是*土地債券*和*公司的股票*。'); const i = await ask(lin, '這些紙，你覺得值多少錢？', ['以後可能會很值錢', '沒有田踏實', '我不知道']); await say(lin, ['有人也這麼說。有的地主就拿著股票，轉行去開工廠了。', '我也這麼想。我認識好幾個人，便宜把股票賣掉，後來很後悔。', '老實說，我也不知道。很多地主都覺得價錢太低了。'][i]); await say(lin, '同一件事，阿水家笑，我家嘆氣。你寫信的時候，*兩邊都要寫*喔。');
  };
  async function owner() {
    await say(off, '收到！第一年的錢付清了。這是土地的證明，請收好。'); G.cutFocus = C.focus = { x: -1.4, z: 2.2 }; await dad.go(-1.2, 2.8, 4); dad.pose = 'cheer'; dad.jump(); confetti(S, -1.2, 2.8); AU.sfx('fan'); await say(dad, '從今天起，這是*我的田*！', { nocam: 1 }); dad.pose = ''; bb.go(-2.6, 2.6, 3); await say(bb, '阿爸，那田裡的青蛙也是我們的嗎？', { nocam: 1 }); await say(dad, '青蛙是牠自己的啦！', { nocam: 1 }); UI.meter('');
    /* 麵粉袋褲子 */
    await mom.go(-.1, 3.1, 4, 4); await say(mom, '{me}，你扛米扛到褲子破一個大洞了！', { nocam: 1 }); P.pose = 'think'; await say(mom, '剛好，美國送來的麵粉吃完了，袋子是棉布的，我縫成褲子了。帽子先拿掉，來，穿穿看！', { nocam: 1 }); await flash(); AU.sfx('pop');
    const px = P.x, pz = P.z; P.del(); const Q = G.P = new Ent(S, kid({ x: px, z: pz, ry: Math.PI, hat: '', hair: SAVE.hair === 'long' ? 'bun' : SAVE.hair, cloth: '#f4efe2', trim: SAVE.cloth, pants: '#fff8e6', bag: false })); Q.put(-1.2, 1.7, Math.PI); dad.put(1.3, .6, -.9); mom.put(1.5, 1.6, -1); bb.put(-2.7, 1.5, 1.3); if (off) off.put(4, 1, -1); sign(S, '中美合作\n淨重\n20公斤', 0, .35, -.335, { w: .52, h: .36, ry: Math.PI, par: Q.inn, bg: '#fff8e6', fg: '#2f6fb0', rim: '#fff8e6', r: 4 }); C.focus = { x: -1, z: 1.9 }; G.cutFocus = C.focus; C.wantZoom = .36; C.wantPitch = .3; await wait(1.1); await say(bb, '哈哈哈！屁股上寫「淨重 20 公斤」！', { nocam: 1, noface: 1 }); Q.jump(); await say(bb, '{me}，你騙人，你*才不只* 20 公斤！', { nocam: 1, noface: 1 }); C.wantZoom = .7; C.wantPitch = .7; Q.want = 0; await say(mom, '笑什麼，全村的小孩都這樣穿。那幾年有*美援*，麵粉、奶粉、黃豆、棉花，都是坐船來的。', { nocam: 1 });
    await say(dad, '阿枝，你要好好長大。以後不一定要種田，*想做什麼就去做什麼*。', { nocam: 1 }); await say(bb, '我要做會唱歌的盒子！', { nocam: 1 }); G.cutFocus = null; load(ch6b);
  }
  S.dbg = { get part() { return part; }, get r() { return r; }, get carry() { return carry; }, need: NEED };
  return async () => { await UI.role(kid({ hat: 'li', cloth: '#f4efe2', trim: SAVE.cloth }), '佃農家的小幫手', '跟著阿水叔一家收成', '佃農，就是跟別人租田來種的人。收成以後，要交一部分給地主，叫做「田租」。'); await say(dad, '{me}，你來得正好！今年收了*八袋*米。', { nocam: 0 }); lin.jump(3); await say(lin, '阿水啊，老規矩，*一半*。四袋，搬到我車上來。'); harvest(); start(); };
}
/* 1966 年：高雄加工出口區 */
function ch6b(S) {
  S.ch = 6; S.oz = -1.2; AU.play('ch6'); UI.era('1966 年', '12 月・高雄加工出口區'); look({ sky: '#5fc4ea 0%,#c6ecf2 46%,#eef6ee 62%' });
  const isl = island(S.root, { R: 15.4, ex: 1, seed: 23, tufts: 0, grass: ['#cdd0c6', '#c4c8bd', '#d6d8ce'], sand: ['#b9bcb4', '#a4a89f'], edge: -1.5, paint: a => {
    a.rect(0, -4.6, 14, 6.4, .3, '#e9dcc0', '#b9a98a'); for (let i = -6; i <= 6; i++) a.path([[i, -7.7], [i, -1.5]], .03, '#d9c9a8', '#d9c9a8'); a.rect(0, 3.4, 29, 2.4, .1, '#8b8f96'); for (let x = -13; x < 14; x += 1.7) a.rect(x, 3.4, .9, .12, .05, '#fff3c4'); a.rect(6, 9, 12, 5, .3, '#c9a77a', '#a5835a');
    for (let i = 0; i < 12; i++) a.path([[.2 + i, 6.6], [.2 + i, 11.4]], .04, '#a5835a', '#a5835a'); a.rect(-9.6, 9, 9, 6, 1.4, '#8fce62', '#78b850');
  } });
  S.inside = (x, z) => isl.inside(x, z) && !(x < -7.2 && z < 5.4 && z > 4.4); S.yAt = isl.yAt; const b = new B(), g = new B();
  /* 廠房：後牆、窗、柱子、輸送帶 */
  b.a(box(14, 3.6, .3, .04), ['#f3ecd9', '#d9ceb2'], [0, 1.8, -7.9]); for (let i = -3; i <= 3; i++) { b.a(box(1.5, 1.3, .1, .03), '#8fae9c', [i * 1.95, 2.1, -7.72]); b.a(box(1.34, 1.14, .08, .02), ['#c9ecf4', '#8ccadb'], [i * 1.95, 2.1, -7.69]); b.a(box(.05, 1.14, .05, .01), '#8fae9c', [i * 1.95, 2.1, -7.64]); } for (const q of [-1, 1]) b.a(box(.3, 3.6, 3, .04), ['#f3ecd9', '#d9ceb2'], [q * 7, 1.8, -6.5]); for (let i = 0; i < 4; i++) b.a(roof(3.7, 1.8, .9, 0), ['#7f9fae', '#5f7f8f'], [-5.3 + i * 3.53, 3.6, -7.7]); S.box(0, -7.9, 14.4, .4); S.box(-7, -6.5, .4, 3); S.box(7, -6.5, .4, 3);
  b.a(box(13, .5, .9, .05), ['#5f7f8f', '#46616e'], [0, .3, -2.5]); b.a(box(13.1, .1, 1, .03), '#3a4247', [0, .6, -2.5]); for (const x of [-6, -3, 0, 3, 6]) b.a(box(.16, .6, 1.06, .03), '#ffcb3d', [x, .3, -2.5]); S.box(0, -2.5, 13.2, 1.1);
  for (let i = -2; i <= 2; i++) if (i) { b.a(box(.8, .08, .5, .03), '#a5703c', [i * 2.1, .42, -4.6]); for (const q of [-.3, .3]) b.a(cyl(1, 1, 6), '#6d5138', [i * 2.1 + q, .2, -4.6], [.04, .4, .04]); }
  /* 港口 */
  P3.ship(b, 12.6, 14.6, 0, .85); for (const [x, z, y] of [[9.6, 8, 0], [10.35, 8, 0], [9.95, 8, .56], [2.4, 10.6, 0], [3.2, 10.4, 0]]) P3.crate(b, x, z, 1, y); S.box(9.9, 8, 1.6, .9); S.box(2.8, 10.5, 1.7, .9); b.a(box(.3, 5, .3, .04), ['#f4694b', '#c8432c'], [12, 2.5, 9.8]); b.a(box(5, .26, .26, .04), '#f4694b', [10.6, 5, 9.8]); b.a(cyl(1, 1, 4), '#54412f', [8.6, 4, 9.8], [.03, 1.8, .03]); b.a(box(.8, .6, .6, .03), '#ffcb3d', [8.6, 2.9, 9.8]); S.solid(12, 9.8, .4);
  P3.factory(b, -11, -8, .3, .62); P3.factory(b, 10.6, -9.6, -.2, .5); for (const [x, z] of [[-13, 6.8], [-6, 11.6], [-12, 10.8]]) { P3.tree(b, x, z, .9, 1); S.solid(x, z, .32); } deco(b, isl.sd, 71, 90, 26, 26, (x, z) => x > -5.4 || z < 6.4, ['#fff', '#ffcb3d', '#ff7f92'], -1.6); for (const x of [-7.6, 7.6]) P3.lamp(b, g, x, 1.4, 1);
  S.root.add(b.mesh(), g.mesh(GLOW, false, false)); clouds(S, 6); sign(S, '高雄加工出口區', 0, 3.32, -7.6, { w: 4.4, h: .62, bg: '#159a8c', fg: '#fff', rim: '#0c7268' }); sign(S, 'MADE IN TAIWAN', 9.95, .3, 8.4, { w: 1.5, h: .3, bg: '#fff3d6' }); hidden(S, 'f2', 13, .4);
  /* 河 */
  const wm = waterMat({ deep: '#3fa9c9', shal: '#8fe3df', flow: [0, .5] }), wg = new T.PlaneGeometry(9, 1.5, 12, 4); wg.rotateX(-Math.PI / 2); wg.setAttribute('sd', new T.BufferAttribute(new Float32Array(65).fill(2.2), 1)); const riv = new T.Mesh(wg, wm); riv.position.set(-10.9, .07, 5.1); S.root.add(riv); S.root.add(one(b => { for (const q of [-.86, .86]) b.a(box(9, .16, .22, .05), '#a5a89f', [-10.9, .08, 5.1 + q]); b.a(cyl(1, 1, 14), '#7d8286', [-8.6, .34, 4.3], [.3, .8, .3], [1.571, 0, 0]); }));
  const ripe = async (d, s, t = 2) => { const a = wm.uniforms.uDeep.value.clone(), c = wm.uniforms.uShal.value.clone(), D = new T.Color(d), H2 = new T.Color(s); await tween(t, k => { wm.uniforms.uDeep.value.copy(a).lerp(D, k); wm.uniforms.uShal.value.copy(c).lerp(H2, k); }); };
  const P = G.P = new Ent(S, kid({ x: -.9, z: .4, ry: Math.PI, hat: 'band', hatC: '#fff', cloth: '#7fb8e8', trim: '#fff' })), E = o => { const e = new Ent(S, o); e.talk = 1; return e; };
  const zi = E(Object.assign({}, zhi, { x: .8, z: -.6, ry: .2, name: '阿枝姊', cloth: '#7fb8e8', hat: 'scarf', hatC: '#7fb8e8', s: 1.05 })), boss = E({ kind: 'bird', name: '線長', col: '#35607a', x: 5.2, z: .2, ry: -.4, cloth: '#35607a', trim: '#ffcb3d', btn: '#ffcb3d', hat: 'cap', voice: 270 }), port = E({ kind: 'bear', name: '碼頭工頭', col: '#a5633a', x: 5.6, z: 8.4, ry: -.5, cloth: '#e5533d', trim: '#fff', hat: 'band', hatC: '#fff', voice: 160, s: 1.12 }), acc = E({ kind: 'cat', name: '會計小姐', col: '#b06a8c', x: -5, z: .3, ry: .4, cloth: '#e58fa5', trim: '#fff', btn: '#fff', hat: 'glass', voice: 330 }), fish = E({ kind: 'frog', name: '阿海伯', col: '#4d9a3a', x: -9.2, z: 7, ry: .3, cloth: '#8a9a5b', hat: 'li', voice: 185 });
  const mates = [[-4.2, 'squirrel', '#c97a4a'], [-2.1, 'deer', '#d9a05a'], [2.1, 'bear', '#c98a9a'], [4.2, 'otter', '#8a7ac9']].map(([x, kind, col], i) => { const e = new Ent(S, { kind, col, x, z: -3.7, ry: 0, cloth: '#7fb8e8', trim: '#fff', hat: 'scarf', hatC: '#7fb8e8', voice: 380 }); e.pose = 'work'; return e; });
  /* 生產線：收音機帶著缺口過來，按下對的零件 */
  const PART = [{ t: '紅\n旋鈕', c: '#d8432f' }, { t: '黃\n喇叭', c: '#cf8f00' }, { t: '藍\n天線', c: '#3f7fc4' }], radio = [], geos = [0, 1, 2, 3].map(m => { const q = new B(); radioModel(q, m); return q.geo(); }); let part = 0, live = false, good = 0, bad = 0, combo = 0, best = 0, v = 1.4;
  const zone = one(b => b.a(tor(.05, 6.2832, 40), '#ffcb3d', [0, 0, 0], [.95, .62, .6], [1.571, 0, 0]), GLOW); zone.position.set(0, .69, -2.5); zone.castShadow = false; zone.visible = false; S.root.add(zone);
  const spawn = m => { const r = { m, x: -6.6, ok: 0, mesh: new T.Mesh(geos[m], MAT) }; r.mesh.castShadow = true; r.mesh.scale.setScalar(.95); S.root.add(r.mesh); r.lb = label('need', PART[m].t.replace('\n', ''), () => [r.x, .06, -1.55]); r.lb.e.style.setProperty('--c', PART[m].c); radio.push(r); };
  const tick1 = dt => { zone.visible = live; for (const r of radio) { r.x += v * dt; r.mesh.position.set(r.x, .66 + (r.pop > 0 ? Math.sin(r.pop * Math.PI) * .35 : 0), -2.5); if (r.pop > 0) r.pop -= dt * 3; if (!r.ok && r.x > 1.35) { r.ok = -1; bad++; combo = 0; r.lb.set('漏掉了'); AU.sfx('no'); show(); } if (r.x > 6.5) { r.gone = 1; S.root.remove(r.mesh); r.lb.del(); } else if (r.ok > 0 && r.x > 1.6) r.lb.hide = true; } for (let i = radio.length - 1; i >= 0; i--) if (radio[i].gone) radio.splice(i, 1); };
  S.upd.push(dt => tick1(dt)); const show = () => UI.meter(`<span>裝好 <b>${good}</b> 臺</span>${combo > 2 ? `<span>連續 <b>${combo}</b></span>` : ''}`);
  const hit = i => { if (!live) return; const r = radio.find(r => !r.ok && r.x > -1.35 && r.x < 1.4); P.pose = 'work'; P.jump(1.6); if (!r) { AU.sfx('tap'); return; } if (r.m === i) { r.ok = 1; r.pop = 1; r.mesh.geometry = geos[3]; r.lb.set('好！'); good++; combo++; best = Math.max(best, combo); AU.sfx(combo % 5 ? 'yes' : 'coin'); puff(S, r.x, 1.3, -2.4, { c: PART[i].c, n: 5 }); } else { r.ok = -1; bad++; combo = 0; r.lb.set('裝錯了'); AU.sfx('no'); C.shake = .3; } show(); };
  async function line1() {
    part = 1; S.hudInCut = 1; await hop(() => { P.put(0, -3.72, 0); P.ctl = 1; zi.mark(); zi.put(1.15, -3.72, -.2); boss.put(5.6, -.2, -2.4); C.focus = G.cutFocus = { x: 0, y: .3, z: -2.4 }; C.wantZoom = .74; }); live = true; UI.quest('缺什麼，就在黃圈裡裝上去'); $('quest').className = 'ask'; show(); UI.pads(PART, hit); const seq = [[6, 1.5, 1.75], [9, 2.1, 1.2], [13, 2.7, .82]], tx = ['第一班：慢慢來', '第二班：變快了！', '第三班：趕出貨！']; let pre = -1, rd = seeded(good + 5 + (Math.random() * 99 | 0));
    for (let w = 0; w < 3; w++) { UI.toast(tx[w], 1.3); v = seq[w][1]; await wait(.7); for (let i = 0; i < seq[w][0]; i++) { let m = rd() * 3 | 0; if (m === pre && rd() < .6) m = (m + 1) % 3; pre = m; spawn(m); await wait(seq[w][2]); } await until(() => !radio.some(r => !r.ok)); await wait(.4); }
    live = false; UI.pads(); $('quest').className = ''; AU.sfx('bell'); await wait(.6); await say(boss, good >= 25 ? `二十八臺裡裝好 ${good} 臺！你的手比機器還快！` : good >= 15 ? `二十八臺裡裝好 ${good} 臺，不錯！剩下的重做就好。` : `裝好 ${good} 臺。第一天都是這樣，明天手就會自己動了。`, { nocam: 1 }); await say(zi, '你只做了一下下，我們一天要站*八個小時*，裝一樣的零件幾百次。', { nocam: 1 }); await say(zi, '眼睛痛、手也痛。可是發薪水那天，我一半以上都寄回家，*弟弟才能繼續念書*。', { nocam: 1 }); S.hudInCut = 0;
    await hop(() => { P.ctl = 0; P.pose = ''; P.put(-.6, .6, 0); zi.put(.9, .4, -.6); boss.put(5.2, .2, -.4); G.cutFocus = null; C.focus = null; UI.meter(''); }); await say(zi, '我一直想不通：零件從國外坐船來，裝好了又坐船回國外。*繞這麼大一圈，為什麼要在臺灣裝？*'); await say(zi, '你去問問看，幫我找出三個原因！'); part = 2; for (const e of [boss, port, acc]) e.mark('?'); UI.quest('加工出口區為什麼設在這裡？（0 / 3）');
  }
  const why = {}; const tell = async (e, k, L, short) => { for (const t of L) await say(e, t); if (part === 2 && !why[k]) { why[k] = 1; e.mark(); AU.sfx('get'); const n = Object.keys(why).length; UI.toast(short, 1.4); UI.quest(`加工出口區為什麼設在這裡？（${n} / 3）`); if (n === 3) { zi.mark('!'); UI.quest('把三個原因告訴阿枝姊'); } } };
  boss.on = () => part < 2 ? say(boss, '第一天上班？跟著阿枝，看一次就會。') : tell(boss, 'tax', ['一般東西從國外進來，要先繳一筆稅。', '可是在這裡不一樣！零件進來做成產品，*再全部賣出國，就不用繳進口的稅*。'], '進口零件免稅');
  port.on = () => part < 2 ? say(port, '借過借過！這箱零件要趕著進廠！') : tell(port, 'port', ['你看，船就停在工廠門口！', '零件早上下船，做好了晚上就上船。省時間，也省運費。*靠近港口*最重要啦！'], '就在高雄港旁邊');
  acc.on = () => part < 2 ? say(acc, '我在算薪水。這裡一個月大概五百塊上下。') : tell(acc, 'pay', ['一個月的薪水，大概五百塊上下。國外的老闆說，在他們那裡請人貴很多。', '鄉下來的年輕人又多，手很巧，也肯學。*人多、工錢低*，所以他們把工作搬過來。'], '年輕人多，工錢低');
  fish.on = async () => { if (part < 3) await say(fish, '這條河啊，以前跳下去就能抓到魚。你看，今天水還藍藍的。'); else await river(); };
  zi.on = async () => {
    if (!part) { await say(zi, '{me}！真的是你！你怎麼都*沒有長大*？'); await say(zi, '我十八歲了，現在在工廠做收音機。你看，*會唱歌的盒子*，我真的做到了！'); await say(zi, '今天線上少一個人，你來旁邊幫我一下。輸送帶不會等人，*看它缺什麼，就裝什麼*！'); await line1(); return; }
    if (part === 2 && Object.keys(why).length < 3) return say(zi, '線長、碼頭工頭、會計小姐，三個人都知道一點點。'); if (part > 2) return say(zi, '晚上我去念夜校。機器怎麼動的，我也想學會。');
    const L = ['進口零件不用繳稅', '旁邊就是港口', '工錢比較低'], i = await ask(zi, '原來如此！這三個原因裡，你覺得哪一個*最會變*？', L); await say(zi, ['規定是人訂的，有一天可能會改。', '嗯……港口應該不會自己走掉吧，哈哈。', '我也這樣想。等大家薪水都變高了，工廠會不會搬到*更便宜的國家*？'][i]); if (i !== 2) await say(zi, '我比較擔心工錢。要是大家薪水都變高了，工廠會不會搬到*更便宜的國家*？'); await say(zi, '到那時候，我們要靠什麼呢？……咦？你聽，誰在喊？'); part = 3; zi.mark(); C.focus = { x: -9.6, z: 5.4 }; C.wantZoom = .8; AU.play('quiet'); await ripe('#6b4a7a', '#c98a5a', 1.8); for (let i = 0; i < 5; i++) { const f = one(b => { b.a(sph(10, 7), ['#e8edf0', '#a9b6bd'], [0, 0, 0], [.24, .1, .12]); b.a(cone(4), '#a9b6bd', [-.28, 0, 0], [.1, .14, .04], [0, 0, 1.571]); b.a(sph(5, 4), '#24201f', [.14, .06, .06], .025); }); f.position.set(-13.4 + i * 1.3, .14, 4.8 + (i % 2) * .5); S.root.add(f); S.upd.push(() => f.position.y = .13 + Math.sin(G.t * 1.6 + i) * .03); } await say(fish, '魚！我的魚怎麼都翻肚子了！', { nocam: 1 }); fish.mark('!'); UI.quest('去河邊看看阿海伯');
  };
  async function river() {
    fish.mark(); fish.pose = 'sad'; await say(fish, '工廠越蓋越多，水先變紅，再變紫。現在一條魚都沒有了。'); await say(fish, '我知道，阿枝她們靠工廠吃飯。可是*我靠這條河吃飯*啊。'); const i = await ask(fish, '你覺得，可以先怎麼做？', ['請工廠先把水弄乾淨再排', '請政府訂規定，派人檢查', '先跟大家說，不要吃河裡的魚']); await say(fish, ['我去講過了。老闆說：「裝設備要花錢，別家都沒裝，為什麼只有我要裝？」', '那時候還沒有專門管河水的法律。你說得對，*應該要有*。', '對，先讓大家平安。可是河還是髒的，*問題還在*。'][i]); fish.pose = ''; await say(fish, '臺灣到 1974 年才訂出*水污染防治法*。河要變回來，花的時間更久。'); await ten();
  }
  /* 十大建設：三個人的麻煩，各要哪一項 */
  async function ten() {
    part = 4; let car; const dr = {}; await hop(() => { UI.era('1974 年', '八年後・同一條路上'); AU.play('ch6'); mates.forEach(e => e.pose = ''); fish.put(-1.7, 7, .7); boss.put(6.4, .4, -.6); acc.put(5.2, .2, -.3); port.put(1.9, 5, -.5); zi.put(.6, 5, -.3); zi.name = '阿枝班長'; P.put(-.6, 5.1, .4); UI.quest('誰需要哪一項建設？'); car = one(b => { for (let i = 0; i < 5; i++) b.at(-9.6 + i * 3.9, 0, 3.3, 0, 1, b => { const c = ['#4d8fd6', '#f4694b', '#5fb86a', '#ffcb3d', '#b79cf0'][i]; b.a(box(1.9, .9, 1.2, .08), ['#e6dcc6', '#c9bb98'], [-.45, .95, 0]); b.a(box(.85, .95, 1.15, .12), c, [.95, .8, 0]); b.a(box(.3, .4, .95, .05), '#bfe8f0', [1.28, 1, 0]); for (const x of [-.9, .85]) for (const z of [-.5, .5]) b.a(cyl(1, 1, 14), '#33302f', [x, .28, z], [.28, .16, .28], [1.571, 0, 0]); }); }); S.root.add(car); S.box(-1.8, 3.3, 18.4, 1.2); dr.a = E({ kind: 'buffalo', name: '貨車司機', col: '#6d6a75', x: -1.9, z: 5, ry: .6, cloth: '#4d8fd6', trim: '#fff', hat: 'cap', hatC: '#4d8fd6', voice: 170 }); dr.c = E({ kind: 'goat', name: '花蓮來的阿嬤', col: '#a06f8c', x: 1.7, z: 6.8, ry: -.8, cloth: '#8c6a9c', trim: '#fff', hat: 'glass2', hatC: '#e6e2ea', voice: 290 }); C.focus = G.cutFocus = { x: 0, z: 5 }; C.wantZoom = .78; }, '1974 年', '石油大漲價，東西都變貴了');
    for (let i = 0; i < 4; i++) wait(i * .3).then(() => AU.sfx('tap')); await say(dr.a, '叭叭叭！塞了三個小時！貨從高雄開到基隆，只有這條小路！', { nocam: 1 }); await say(zi, '政府說，要一口氣蓋*十項大工程*，讓工廠有路、有電、有鋼鐵。你來想想，誰需要哪一項？', { nocam: 1 });
    const Q = async (e, q, o, ok, no, yes) => { for (; ;) { const i = await ask(e, q, o); if (i === ok) { AU.sfx('yes'); e.jump(); await say(e, yes, { nocam: 1 }); return; } AU.sfx('no'); await say(e, no[i], { nocam: 1 }); } };
    await Q(dr.a, '我要趕快從南部送貨到北部！', ['南北高速公路', '蘇澳港', '核能發電廠'], 0, ['', '港口在宜蘭，我這是貨車，不是船啊！', '電很重要，可是我的車在塞車！'], '一條直直的大路，四、五個小時就到！這個好！'); await Q(port, '高雄港、基隆港都排滿了船，中部的貨要停哪裡？', ['鐵路電氣化', '臺中港', '桃園國際機場'], 1, ['火車跑得更快了，可是船還是沒地方停。', '', '飛機載不動這麼重的貨啦！'], '中部有自己的港，就不用全部擠在南北兩邊了！'); await Q(dr.c, '我從臺北回花蓮，山又高又陡，沒有火車可以到。', ['大造船廠', '大煉鋼廠', '北迴鐵路'], 2, ['坐船？我會暈船啦！', '煉鋼廠做的是鋼鐵，不能載我回家啊。', ''], '火車從宜蘭穿過山，一路開到花蓮！回家不用那麼辛苦了。');
    await say(zi, '十項裡，*六項是交通*，三項是重工業，一項是發電廠。這就是*十大建設*。', { nocam: 1 }); await say(fish, '工作變多、路變快，是真的。煙囪變多、海邊的紅樹林變少，也是真的。', { nocam: 1 }); await say(zi, '阿海伯說得對。賺錢跟乾淨的河，我兩個都想要。{me}，*你們的時代做到了嗎？*', { nocam: 1 }); UI.hide(); G.cutFocus = null;
    await finish(6, {
      reply: { parts: ['阿枝：\n你爸爸以前種別人的田，\n八袋米要交出四袋。\n1949 年有了', { o: ['三七五減租', '十大建設', '加工出口區'], h: '從四袋變成三袋的那一年，林頭家說的新規定叫什麼？' }, '，只要交三袋。\n1953 年「耕者有其田」，\n他終於有了', { o: ['自己的田', '自己的工廠', '自己的船'], h: '阿水叔跳起來大喊的那一句。' }, '。\n你長大後到高雄的', { o: ['加工出口區', '製糖會社', '科學園區'], h: '廠房牆上的大招牌寫著什麼？' }, '，\n把進口的零件裝好，再', { o: ['賣到國外去', '丟到海裡', '全部送給鄰居'], h: '碼頭工頭說，做好了晚上就怎麼樣？' }, '。\n日子變好了，河水卻變髒了。\n這兩件事，我都會寫下來。'] },
      thanks: '郵差：\n你的信我貼在工廠的置物櫃裡。\n阿海伯看了半天，說：\n「有把我的河寫進去，很好。」\n我夜校快畢業了。\n老師說，以後會有一種\n比指甲還小的東西，\n能裝下一整臺收音機。\n你相信嗎？\n　　　　　　　　　　　阿枝',
      truth: { h: '真實的歷史', tl: [['1949', '三七五減租：地租最多只能收全年收成的 37.5%。以前常常是一半，有的地方更高。'], ['1951', '公地放領：政府把公有的田賣給農民。同一年起到 1965 年，美國提供經濟援助，叫做美援。'], ['1953', '耕者有其田：地主超過規定的田由政府買下，再賣給種田的人，分十年付清。'], ['1966', '12 月，高雄加工出口區成立，後來又有楠梓和臺中的加工出口區。'], ['1974', '開始推動十大建設，六項交通、三項重工業、一項核能發電廠。']], also: '地主拿到的是土地債券和公司股票，很多人認為價錢太低。工廠帶來工作和外匯，也有長工時、低薪水和汙染。臺灣經濟能起飛，還靠很多中小企業和每個家庭的努力，不是只有一個原因。', fic: '阿水叔一家、林頭家和其他居民都是虛構的。八袋米是為了好算才這樣設計，真正的收成每塊田都不同。工廠不會讓小學生上生產線。' },
      think: THINK[6]
    });
  }
  S.dbg = { hit, radio, why, get part() { return part; }, get good() { return good; }, get live() { return live; } };
  return async () => { UI.toast('1966 年 12 月', 2.2, '十三年後，高雄港邊'); await wait(2); zi.jump(); zi.mark('!'); await say(zi, '咦？那頂帽子……是*{me}*嗎？', { nocam: 1 }); UI.quest('跟阿枝姊說話'); };
}
