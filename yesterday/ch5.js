'use strict';
/* 第五站：1987–1996。拆開四封信，把顏色還給小鎮；在投票所當小幫手 */
THINK[5] = { q: '民主社會裡，你覺得哪一件事最重要？', a: ['每個人都可以說出想法', '每個人都有一票', '願意聽跟自己不一樣的意見'] };
function ch5(S) {
  S.ch = 5; S.oz = -1.6; AU.play('quiet'); UI.era('1987 年', '7 月 15 日・小鎮'); look({ sky: '#7cc9ea 0%,#c9eef0 44%,#f3f6e2 62%' }); street(S, 1987); hidden(S, 'e1', 11, -4.6); hidden(S, 'e2', -12.4, 7.8); hidden(S, 'e3', 12.6, 5.2); G.uSat.value = .12;
  const P = G.P = new Ent(S, kid({ x: 0, z: 4, ry: Math.PI })), E = (o, x, z, ry) => { const e = new Ent(S, Object.assign({ x, z, ry }, o)); e.talk = 1; return e; };
  const mi = E({ kind: 'otter', name: '米粒（長大了）', col: '#c98a2f', cloth: '#ffcb3d', trim: '#fff', hat: 'glass', voice: 300, s: 1.05 }, 1.4, 5.2, -2.4), rec = E({ kind: 'cat', name: '唱片行阿盤', col: '#8c5a86', cloth: '#7a5aa8', trim: '#ffcb3d', btn: '#ffcb3d', hat: 'glass2', hatC: '#e6e2ea', voice: 250 }, 4.1, -4.6, 0), book = E({ kind: 'spoon', name: '書店老紙', col: '#5f7f9a', cloth: '#5f7f9a', trim: '#fff', hat: 'glass', voice: 200 }, 9.8, -4.5, -.2), stu = E({ kind: 'rabbit', name: '小筆老師', col: '#4d8fd6', cloth: '#4d8fd6', trim: '#fff', btn: '#fff', hat: 'glass', voice: 330 }, -8.2, -3.8, .3), ma = E({ kind: 'deer', name: '阿春姨', col: '#c96a6a', cloth: '#c98a8a', trim: '#fff', hat: 'glass2', hatC: '#efe9ec', voice: 260 }, 0, 8.6, 0);
  let part = 0; const got = {};
  const lan = [[-3.2, 5.6], [3.2, 5.6]].map(([x, z]) => { S.root.add(one(b => b.a(cyl(1, 1, 7), '#7d5232', [x, .7, z], [.05, 1.4, .05]))); const m = one(b => b.a(sph(12, 9), ['#fff0b0', '#ffb347'], [0, 0, 0], [.28, .32, .28]), GLOW); m.position.set(x, 1.55, z); m.castShadow = false; S.root.add(m); return m; });
  mi.on = async () => { await say(mi, part === 1 ? '去吧，他們等這一天等了三十八年。' : '你看，我現在講話很大聲吧！'); };
  const bright = async n => { AU.sfx('fan'); const a = G.uSat.value, b = [.12, .34, .56, .78, 1][n]; flash(); await tween(1.4, k => G.uSat.value = lerp(a, b, k)); if (n === 2) AU.play('ch5'); };
  const TALK = {
    rec: [rec, '是你！你一點都沒變。信還在嗎？我的手一直在抖。', ['現在，我要把它放到最大聲！', '你聽，悲傷的歌唱出來，心裡反而比較輕鬆。'], '♪'],
    book: [book, '這封信，我以為這輩子等不到了。', ['米缸裡的書有點米香，哈哈。', '今天起，它放在門口*第一排*。想看什麼書，讓看書的人自己決定。'], '！'],
    stu: [stu, '當年收信的郵差！我後來當老師了喔。', ['我都跟學生說：你家裡說的話，*臺語、客語、原住民族語*，都很好聽。', '班上那塊牌子，我親手把它丟掉了。'], '！'],
    mom: [ma, '你回來了。……燈，我每天晚上都有點。', ['四十年了。以前，我連這句話都不能說。', '今天我要把他的名字，*大聲唸出來*。這樣，他就不會被忘記。'], '…']
  };
  const openL = async k => {
    const [e, hi, after] = TALK[k]; if (got[k]) return say(e, { rec: '下一首，要聽什麼？', book: '慢慢看，不買也沒關係。', stu: '下禮拜的作文題目是：我家的語言。', mom: '謝謝你，記得他。' }[k]);
    await say(e, hi); AU.sfx('paper'); await say(e, LINES[k][1], { open: 1 }); await wait(1.2); got[k] = 1; e.mark(); const n = Object.keys(got).length; UI.hide(); await bright(n); if (k === 'rec') { e.jump(); e.pose = 'cheer'; for (let i = 0; i < 6; i++) wait(i * .25).then(() => puff(S, 5.8, 1.9, -4.9, { n: 3, c: ['#ff7f92', '#ffcb3d', '#4d8fd6'][i % 3], sp: 1.6, d: 1.2, g: -1.2 })); } for (const t of after) await say(e, t); e.pose = ''; UI.quest(`把四封信還給他們，一起拆開（${n} / 4）`); if (n === 4) await freed();
  };
  rec.on = () => openL('rec'); book.on = () => openL('book'); stu.on = () => openL('stu'); ma.on = () => openL('mom');
  async function freed() {
    part = 2; await hop(() => { P.put(0, 5.4, 0); [[mi, -1.3, 5.8, .8], [rec, -2.6, 7.2, 1.2], [book, 2.7, 7.4, -1.2], [stu, 1.4, 5.9, -.8], [ma, 0, 8.4, Math.PI]].forEach(([e, x, z, r]) => e.put(x, z, r)); C.focus = { x: 0, z: 6.8 }; C.wantZoom = .85; G.cutFocus = C.focus; });
    await say(mi, '那天晚上沒有放煙火。大家只是慢慢發現，講話*不用再那麼小聲*了。', { nocam: 1 }); await say(stu, '可是，還有很多事沒改完喔。國會的代表，好多人四十年沒有重選過。總統也不是我們自己選的。', { nocam: 1 }); const i = await ask(rec, '那你覺得，以後要怎麼決定大家的事？', ['大家一起投票', '找一個最厲害的人決定', '吵到最大聲的人贏']); await say(stu, ['對！可是要怎麼投才*公平*，也要想清楚喔。', '如果那個人決定錯了，又不准別人說，怎麼辦？我們才剛從那種日子走出來。', '哈哈，那聲音小的人就沒有人聽了。'][i], { nocam: 1 }); G.cutFocus = null;
    await hop(null, '1990 年 3 月', '大學生坐在廣場上，要求改選國會'); await hop(null, '1992 年 12 月', '國會全面改選'); await hop(vote0, '1996 年 3 月 23 日', '第一次，人民自己選總統'); await vote();
  }
  /* 投票所 */
  const vs = [
    { k: 'cat', n: '阿盤', y: 72, o: { cloth: '#7a5aa8', trim: '#ffcb3d', hat: 'glass2', hatC: '#e6e2ea' }, t: '我等了一輩子，今天要投下第一張總統選票。', ok: 1, w: '身分證正確，滿二十歲，請進！' },
    { k: 'otter', n: '小小米', y: 12, o: { cloth: '#ffcb3d', trim: '#fff' }, t: '我社會考一百分，比我爸還懂！讓我投嘛。', ok: 0, w: '1996 年規定要滿*二十歲*才能投票。很懂也要再等幾年。' },
    { k: 'buffalo', n: '錢董', y: 55, o: { cloth: '#35405a', trim: '#fff', btn: '#ffcb3d', sash: '#ffcb3d' }, t: '我繳的稅最多，公司員工一千人。我應該可以投三張吧？', ok: 0, w: '有錢沒錢，都是一人一票，票票一樣重。這叫*平等選舉*。' },
    { k: 'goat', n: '月娥', y: 38, o: { cloth: '#e58fa5', trim: '#fff', hat: 'flower' }, t: '我先生去日本出差，他的證件在我這裡，我幫他投一張。', ok: 0, w: '每個人都要自己到場、自己投，不能代替。這叫*直接選舉*。' },
    { k: 'rabbit', n: '罔市阿嬤', y: 81, o: { cloth: '#8c6a9c', trim: '#fff', hat: 'scarf', hatC: '#8c6a9c' }, t: '我沒讀過書，字看不懂。這樣也可以投嗎？', ok: 1, w: '當然可以！不管讀過多少書、是男是女，年滿二十歲的國民都能投。這叫*普通選舉*。' },
    { k: 'frog', n: '阿志', y: 24, o: { cloth: '#f4694b', trim: '#fff', hat: 'cap', hatC: '#c2402c' }, t: '我蓋好了！大家快來看，我投給——', ok: 0, w: '快把票摺起來！選票不能亮給別人看，才不會有人被威脅。這叫*無記名選舉*。', b: ['讓他給大家看', '請他馬上摺起來'] },
    { k: 'squirrel', n: '娜告', y: 29, o: { cloth: '#c9402f', trim: '#fff1d6', sash: '#3f6f5a', hat: 'band', hatC: '#fff1d6' }, t: '我從部落坐了三個小時的車下山。我的戶籍在這裡，來得及嗎？', ok: 1, w: '還沒四點，來得及！住得再遠，這一票都一樣重要。' },
    { k: 'pango', n: '阿財', y: 47, o: { cloth: '#8a9a5b' }, t: '剛剛有人塞五百元給我，叫我一定要投給他。我就聽他的吧。', ok: 0, w: '用錢買票是*違法*的，買的人和收的人都有罪。這件事要馬上報告。', b: ['讓他照做', '攔下來，報告主任'] }];
  let line = []; function vote0() {
    part = 3; UI.era('1996 年', '3 月 23 日・投票所'); AU.play('ch5'); [rec, book, ma, mi].forEach(e => e.del()); const b = new B(); b.a(box(3, .85, .9, .05), ['#c99a62', '#96693c'], [-1.4, .43, 5]); b.a(box(3.2, .08, 1.05, .03), '#fff6e2', [-1.4, .88, 5]); b.a(box(.5, .05, .36, .01), '#fff', [-1.9, .94, 5]); b.a(box(.34, .12, .24, .03), '#e5533d', [-.7, .97, 5]); b.at(3, 0, 6.2, -.25, 1.05, ballotBox); for (const x of [2, 3.3, 4.6]) { b.a(box(1.1, 1.5, .06, .02), '#f4efe2', [x, .95, 3.2]); for (const q of [-.55, .55]) b.a(box(.06, 1.5, .8, .02), '#e6dcc6', [x + q, .95, 3.6]); b.a(box(1.1, .06, .7, .02), '#c99a62', [x, .85, 3.55]); } S.root.add(b.mesh()); sign(S, '投票所', -1.4, 2.2, 3.4, { w: 2, h: .6, bg: '#e5533d', fg: '#fff', rim: '#fff', post: 1 }); S.box(-1.4, 5, 3.2, 1); S.solid(3, 6.2, .7); S.box(3.3, 3.3, 3.8, .8);
    stu.put(.7, 4.3, .3); stu.name = '小筆主任'; P.put(-1.4, 4.15, 0); line = vs.map((v, i) => { const e = new Ent(S, Object.assign({ kind: v.k, name: v.n, x: -1.4 - (i > 3 ? (i - 3) * 1.1 : 0), z: 6.4 + Math.min(i, 3) * 1.05, ry: Math.PI, voice: 200 + i * 30, col: '#8a745c' }, v.o)); return e; }); C.focus = { x: -.2, z: 5.6 }; C.wantZoom = .86; G.cutFocus = C.focus;
  }
  async function vote() {
    S.hudInCut = 1; UI.quest('核對身分，決定能不能投票'); await say(stu, '{me}，今天請你當投票所小幫手！你負責看身分證，我站在旁邊。', { nocam: 1 }); await say(stu, '四個祕訣：*普通、平等、直接、無記名*。遇到狀況，想想怎麼樣才公平。', { nocam: 1 }); let sc = 0;
    for (let i = 0; i < vs.length; i++) {
      const v = vs[i], e = line[i]; UI.hide(); UI.meter(`<span>第 <b>${i + 1}</b> / ${vs.length} 位</span><span>答對 <b>${sc}</b></span>`); e.jump(3); e.talkT = .6; AU.voice('你', e.voice);
      const p = UI.card(`<div class="idc"><canvas id="ic" width="192" height="192"></canvas><b>${v.n}</b><span>年齡：${v.y} 歲</span><span class="note">1996 年 3 月 23 日　投票通知單</span></div><div class="quote">「${v.t}」</div><div class="two"><button class="go red" data-ok="0">${v.b ? v.b[1] : '不行喔'}</button><button class="go" data-ok="1">${v.b ? v.b[0] : '可以，請進'}</button></div>`); portrait($('ic'), Object.assign({ kind: v.k }, v.o)); const a = +await p, good = a === v.ok; if (good) sc++; AU.sfx(good ? 'stamp' : 'no'); UI.toast(good ? '沒錯！' : '等一下！', .9); await wait(.5); await say(stu, v.w, { nocam: 1 }); UI.hide();
      line.slice(i + 1).forEach((q, j) => { q.go(-1.4 - (j > 3 ? (j - 3) * 1.1 : 0), 6.4 + Math.min(j, 3) * 1.05, 3).then(() => q.want = Math.PI); }); if (v.ok || v.k === 'frog') { e.go(.6, 5.8, 4).then(() => e.go(3, 5.1, 4)).then(() => { AU.sfx('paper'); e.jump(); return e.go(6.5 + i * .5, 8.6, 4); }).then(() => e.want = -.6); } else e.go(-6 - i * .4, 8.8, 4).then(() => e.want = .6); await wait(.55);
    }
    UI.meter(''); await say(stu, sc === 8 ? '八位全部處理正確！你可以當真正的選務人員了。' : `八位裡處理對了 ${sc} 位。每一種狀況，真的投票所都會遇到喔。`, { nocam: 1 }); await say(stu, '下午四點，投票結束。全臺灣*每四個人就有三個*去投了票。', { nocam: 1 }); await ballot();
  }
  /* 小朋友的模擬投票：你的一票決定結果 */
  async function ballot() {
    await say(stu, '小小米說小孩也想投。那我們就來投一件跟小孩有關的事：廣場的空地要蓋什麼？', { nocam: 1 }); const O = ['大樹公園', '小圖書館', '溜冰場']; const w = (el, done) => { let v = -1; const dr = () => { el.innerHTML = `<h2 style="text-align:center">兒童模擬投票</h2><p class="note" style="text-align:center">在圈選欄蓋一個章。只能選一個，也不用告訴別人。</p><table>${O.map((o, i) => `<tr><td style="font-size:21px">${i + 1}　${o}</td><td style="width:92px"><button data-v="${i}" aria-label="圈選${o}" style="width:76px;height:60px;background:#fff;border:3px solid #54412f;border-radius:8px;font-size:34px;color:#e5533d;line-height:1">${v === i ? '㊣' : ''}</button></td></tr>`).join('')}</table><button class="go red" id="vb" ${v < 0 ? 'disabled' : ''}>摺起來，投進票匭</button>`; el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { v = +b.dataset.v; AU.sfx('stamp'); dr(); }); $('vb').onclick = () => done(v); }; dr(); if (UI.auto) setTimeout(() => { el.querySelector('[data-v="1"]').click(); $('vb').click(); }, 0); }; w.manual = true; const my = await UI.card('', w); UI.hide(); P.go(1.2, 6.6, 4).then(() => P.look(3, 6.2)); await wait(.8); AU.sfx('paper'); puff(S, 3, 1.6, 6.2, { c: '#fff', n: 8 }); await wait(.7);
    const cnt = [0, 0, 0], lose = (my + 1) % 3, seq = []; for (let i = 0; i < 5; i++) seq.push(my, lose); for (let i = 0; i < 3; i++) seq.splice(3 + i * 3, 0, (my + 2) % 3); const T0 = [...seq]; let shown = 0; UI.toast('開票！', 1); const draw = () => UI.meter(O.map((o, i) => `<span>${o} <b>${cnt[i]}</b></span>`).join('')); draw(); await wait(.8); while (shown < T0.length) { cnt[T0[shown++]]++; draw(); AU.sfx('tap'); await wait(.22); } await say(stu, `${O[my]} 5 票，${O[lose]} 也是 5 票……還有*最後一張*！`, { nocam: 1 }); cnt[my]++; draw(); AU.sfx('fan'); confetti(S, 3, 6); UI.toast(O[my] + '！', 1.6); await wait(1.2); await say(stu, `${O[my]} 6 票，贏了！差一票，結果就不一樣。`, { nocam: 1 }); await say(stu, `不過，另外八個人的想法也要聽。蓋${O[my]}的時候，可不可以留一個角落給${O[lose]}？`, { nocam: 1 }); await say(stu, '投票決定方向，*討論*讓更多人願意一起走。這兩件事，少一個都不行。', { nocam: 1 }); UI.meter(''); UI.hide(); G.cutFocus = null;
    await finish(5, {
      reply: { parts: ['阿盤：\n四封信，我都送到了。\n從 1949 年到', { o: ['1987 年', '1950 年', '2020 年'], h: '你們拆信的那一天，是哪一年？' }, '，\n臺灣戒嚴了三十八年。\n解嚴以後，唱歌、看書、說母語，\n', { o: ['不用再躲躲藏藏', '還是要先問過警察', '都要付錢'], h: '想想拆開信以後，小鎮的顏色怎麼了。' }, '。\n1996 年，人民第一次\n自己投票選出', { o: ['總統', '班長', '里長'], h: '阿盤說他等了一輩子，要投下第一張什麼選票？' }, '。\n不管有沒有錢、讀過多少書，\n都是', { o: ['一人一票', '繳稅多的人多幾票', '爸爸幫全家投'], h: '錢董想投三張，你有讓他投嗎？' }, '。\n這些不是一下子就有的，\n是很多人慢慢爭取來的。'] },
      thanks: '郵差：\n信收到了。我一邊聽歌，一邊大聲唸給店裡的客人聽。\n大家都說，好多年沒收過這麼長的信了。\n對了，昨天有個小孩問我：\n「以前真的不能唱歌嗎？」\n我好高興，他覺得這件事很奇怪。\n　　　　　　　　　　　阿盤',
      truth: { h: '真實的歷史', tl: [['1987', '7 月 15 日解除戒嚴，戒嚴一共持續了 38 年又 56 天。'], ['1988', '1 月 1 日解除報禁，可以自由辦報紙。'], ['1990', '3 月野百合學運，大學生要求國會全面改選。'], ['1992', '12 月，立法院全面改選。'], ['1996', '3 月 23 日第一次總統、副總統直接選舉，投票率 76.04%。']], also: '解嚴那天，不是所有限制都一起消失，有些不合理的法律過了好幾年才修改。1995 年，總統代表政府向二二八事件的受難者家屬道歉。', fic: '小鎮和居民都是虛構的；八位投票的人是把常見的狀況集合在一起。真正的投票所有很多工作人員，不會讓小學生檢查身分證。' },
      think: THINK[5]
    });
  }
  S.dbg = { got, get part() { return part; } };
  return async () => { await UI.role(kid(), '時光郵差', '這一次，你就是你自己', '帽子還是那頂帽子。包包裡，四封不能拆的信，已經放了快四十年。'); await mi.go(.9, 4.9, 3); mi.jump(); await say(mi, '{me}！我是*米粒*啊！我長大了，你怎麼還是小學生？'); await say(mi, '你看，這條街灰灰的，大家習慣了什麼都不說。可是今天，收音機說：*解除戒嚴*了。'); await say(mi, '那四封信，*可以拆了*。快去還給他們！'); part = 1; for (const k in TALK) TALK[k][0].mark('信'); UI.quest('把四封信還給他們，一起拆開（0 / 4）'); UI.hide(); C.focus = null; C.wantZoom = 1; };
}
