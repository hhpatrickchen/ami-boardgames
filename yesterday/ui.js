'use strict';
/* 昨日島郵差：對話、選項、信件、郵票冊 */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (n, s) => { const r = seeded(s * 7 + 3), a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const UI = {
  talking: false, d: null, auto: null, seed: 1,
  /* w 可以是角色、'me' 或一般名字；*重點*、[[被塗黑]] */
  say(w, t, o = {}) {
    return new Promise(r => {
      const D = $('dlg'), e = w && w.tick ? w : null, me = w === 'me', X = $('txt'); t = t.replace(/\{me\}/g, SAVE.name || '郵差'); if (G.S && G.S.tx && e) t = G.S.tx(t, e);
      const nm = me ? SAVE.name || '郵差' : e ? e.name : w || ''; $('who').textContent = nm; $('who').style.setProperty('--c', me ? '#159a8c' : e && e.col || '#8a745c');
      let h = '', em = 0, u = 0; for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === '*') { h += em ? '</em>' : '<em>'; em ^= 1; continue; } if (t.startsWith('[[', i)) { h += '<u>'; i++; continue; } if (t.startsWith(']]', i)) { h += '</u>'; i++; continue; } h += c === '\n' ? '<br>' : `<i class="c" style="font-style:normal;opacity:0">${esc(c)}</i>`; }
      X.innerHTML = h; X.className = o.open ? 'open' : ''; D.className = o.think ? 'think' : ''; if (D.hidden) D.hidden = false; this.talking = true;
      this.d = { c: [...X.querySelectorAll('.c')], n: 0, k: 0, r, e: me ? G.P : e, v: me ? 430 : e ? e.voice : 0, done: false, sp: o.slow ? 13 : 36 };
      if (e && e !== G.P) { G.P && !o.noface && !e.goal && e.face(G.P); const Z = G.P; if (Z && !o.nocam && !Z.goal && !Z.ctl && Math.abs(Z.x - e.x) < 1.05 && Math.hypot(Z.x - e.x, Z.z - e.z) < 3) beside(G.S, Z, e).then(() => { if (G.P === Z) { Z.face(e); e.goal || e.face(Z); } }); if (G.P && !o.nocam) { C.focus = { x: (G.P.x + e.x) / 2, y: e.y, z: (G.P.z + e.z) / 2 }; C.wantZoom = .68; } } else if (o.zoom) C.wantZoom = o.zoom;
      if (this.auto) { this.d.c.forEach(c => c.style.opacity = 1); this.next(); this.next(); }
    });
  },
  next() { const d = this.d; if (!d) return; if (!d.done) { d.n = d.c.length; d.c.forEach(c => c.style.opacity = 1); d.done = true; $('dlg').classList.add('done'); if (d.e) d.e.talkT = 0; return; } this.d = null; $('dlg').classList.remove('done'); AU.sfx('tap'); d.r(); },
  tick(dt) { if (this.talking && !this.d && canMove()) { this.hide(); C.focus = null; C.wantZoom = G.S.zoom || 1; } const d = this.d; if (!d || d.done) return; d.k += dt * d.sp; while (d.n < d.c.length && d.k >= 1) { const c = d.c[d.n++], s = c.textContent; c.style.opacity = 1; d.k -= '，。！？、…'.includes(s) ? 5 : 1; if (d.v && d.n % 2 && !/[，。！？、…「」（）\s]/.test(s)) AU.voice(s, d.v); if (d.e && d.e.talkT !== undefined) d.e.talkT = .22; } if (d.n >= d.c.length) { d.done = true; $('dlg').classList.add('done'); } },
  hide() { $('dlg').hidden = true; $('opts').hidden = true; this.talking = false; this.d = null; },
  shut() { this.hide(); if (!G.cut) { C.focus = null; C.wantZoom = G.S && G.S.zoom || 1; } },
  clear() { this.hide(); this.pads(); $('quest').className = ''; $('labels').className = ''; G.modal = false; $('modal').hidden = true; $('modal').innerHTML = ''; $('quest').textContent = ''; $('meter').innerHTML = ''; $('toast').className = ''; $('act2').hidden = true; },
  choose(opts) { return new Promise(r => { const O = $('opts'); O.innerHTML = ''; opts.forEach((t, i) => { const b = document.createElement('button'); b.textContent = t; b.style.animationDelay = i * .06 + 's'; b.onclick = () => { O.hidden = true; AU.sfx('pop'); r(i); }; O.append(b); }); O.hidden = false; const dh = $('dlg').hidden ? 40 : $('dlg').offsetHeight + 34; O.style.bottom = `calc(var(--sb) + ${dh}px)`; if (this.auto) { const i = this.auto(opts); setTimeout(() => O.children[i].click(), 0); } }); },
  card(html, wire) {
    return new Promise(r => { const M = $('modal'); G.modal = true; M.innerHTML = `<div class="card">${html}</div>`; M.hidden = false; M.scrollTop = 0; AU.sfx('paper'); const done = v => { M.hidden = true; M.innerHTML = ''; G.modal = false; AU.sfx('pop'); r(v); }; M.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => done(b.dataset.ok)); wire && wire(M.firstChild, done); if (this.auto && !(wire && wire.manual)) setTimeout(() => { const b = M.querySelector('[data-ok]'); b && b.click(); }, 0); });
  },
  /* 組裝線用的大按鈕；不給參數就收起來 */
  pads(L, f) { const e = $('pads'); e.hidden = !L; e.style.setProperty('--n', (L || []).length); e.innerHTML = ''; this.pf = f; (L || []).forEach((p, i) => { const b = document.createElement('button'); b.textContent = p.t; b.style.setProperty('--c', p.c); b.onpointerdown = v => { v.preventDefault(); f(i); }; e.append(b); }); },
  toast(t, s = 1.5, sm) { const e = $('toast'); e.className = ''; e.textContent = t; if (sm) { const q = document.createElement('small'); q.textContent = sm; e.append(q); } e.offsetWidth; e.className = 'on'; clearTimeout(this.tt); this.tt = setTimeout(() => e.className = '', s * 1000); },
  quest(t) { const q = $('quest'); if (t && G.S && G.S.tq) t = G.S.tq(t); if (q.textContent !== t) { q.textContent = t || ''; } },
  era(a, b) { $('era').innerHTML = `<b>${esc(a)}</b><span>${esc(b)}</span>`; },
  meter(h) { const m = $('meter'); if (m.h !== h) m.innerHTML = m.h = h || ''; },
  near(o) { const A = $('act'), show = canMove() && !G.modal, l = show ? (G.S && G.S.actLabel ? G.S.actLabel(o) : o && (o.label || '說話')) : ''; $('hud').hidden = !G.S || G.S.nohud || G.cut && !G.S.hudInCut; A.hidden = !l; if (l && A.t !== l) A.firstChild.textContent = A.t = l; const s = G.S && G.S.act2, B = $('act2'); B.hidden = !(show && s && s.label); if (s && s.label && B.t !== s.label) B.textContent = B.t = s.label; },
  async role(kid, h, sub, li) { const id = 'rc'; const p = this.card(`<div class="role"><canvas id="${id}" width="420" height="380"></canvas><p style="margin:0">你現在的身分是</p><h2>${h}</h2><p>${sub}</p></div>${li ? `<div class="quote">${li}</div>` : ''}<button class="go" data-ok="1">走吧！</button>`); portrait($(id), kid); await p; },
  async postcard(id) { const c = CARDS[id], w = bank(/^c/.test(id) ? 'p' + id : id, 3);   /* 二林的明信片叫 c1～c3，和第 1～3 站同名，記錄時前面加 p */
    await this.card(`<div style="text-align:center;font-size:16px;color:var(--soft)">撿到一張時光明信片（${Object.keys(SAVE.cards).length} / ${Object.keys(CARDS).length}）</div><h2 style="text-align:center;margin-top:4px">${c[0]}</h2><div class="letter">${c[1]}</div>${w ? `<p class="coin"><b>＋${w}</b> 金幣</p>` : ''}<button class="go" data-ok="1">收進手冊</button>`); }
};
addEventListener('keydown', e => { const n = +e.key; if (n && !$('pads').hidden && !e.repeat && n <= $('pads').children.length) UI.pf(n - 1); });
$('dlg').addEventListener('click', () => $('opts').hidden && UI.next());
const say = (...a) => UI.say(...a), choose = o => UI.choose(o), me = (t, o) => UI.say('me', t, o), nar = (t, o) => { if (!o || !o.keep) C.focus = G.cutFocus || null; return UI.say('', t, o); };
const ask = async (w, t, o) => { say(w, t, G.cutFocus ? { nocam: 1 } : {}); const d = UI.d; if (d) { d.keep = 1; } const i = await UI.choose(o); UI.d = null; return i; };

/* 把 3D 模型拍成小圖：身分證、郵票都用同一個世界的東西 */
function snap(can, build, o = {}) {
  const s = new T.Scene(), S = { root: new T.Group(), ents: [], upd: [], yAt: () => 0, inside: () => true, solids: [] }; s.add(S.root); s.add(new T.HemisphereLight(0xffffff, 0xd8cfa8, .9)); const d = new T.DirectionalLight(0xfff0cf, .75); d.position.set(-3, 6, 5); s.add(d); build(S); if (o.bg) s.background = new T.Color(o.bg);
  const c = new T.PerspectiveCamera(o.fov || 28, can.width / can.height, .1, 60); c.position.set(...(o.cam || [0, 1.3, 4.4])); c.lookAt(...(o.at || [0, .85, 0])); const b = G.uBend.value, u = G.uSat.value; G.uBend.value = 0; G.uSat.value = 1;
  const pr = ren.getPixelRatio(); ren.setPixelRatio(1); ren.setSize(can.width, can.height, false); ren.setClearColor(0, 0); ren.render(s, c); const g = can.getContext('2d'); g.clearRect(0, 0, can.width, can.height); g.drawImage(cv, 0, 0, can.width, can.height);
  ren.setPixelRatio(pr); ren.setSize(W, H, false); G.uBend.value = b; G.uSat.value = u; S.root.traverse(q => { if (q.geometry && !q.geometry.keep) q.geometry.dispose(); }); if (G.S) ren.render(scene, cam);
}
const portrait = (can, o) => snap(can, S => { const e = new Ent(S, Object.assign({}, o, { x: 0, z: 0, ry: .25 })); e.pose = 'wave'; for (let i = 0; i < 12; i++) e.tick(.016); e.blink = 3; e.eyes.scale.y = 1; }, { cam: [0, 1.15, 4.1], at: [0, .84, 0] });
const kid = (o = {}) => Object.assign({ kind: 'human', hair: SAVE.hair, hc: SAVE.hc, cloth: SAVE.cloth, trim: '#fff6e4', pants: '#4f6f8f', hat: 'post', bag: true, voice: 430, name: SAVE.name }, o);

/* ---------- 明信片（收集） ---------- */
const CARDS = {
  a1: ['十五匹棉布', '1625 年 1 月，荷蘭人拿 15 匹棉布，向新港社換到赤崁附近的一塊地。至於「用一張牛皮騙到土地」的故事，是後來才流傳開來的傳說。'],
  a2: ['鹿皮的旅行', '西拉雅人用鹿肉過日子，鹿的每個部位都派得上用場。後來大批鹿皮被裝上船，運到日本去賣。'],
  a3: ['沒有錢，也能買東西', '那時西拉雅人不習慣用錢幣，買賣靠「以物易物」：鹿脯、鹿皮換布、換鹽、換鐵器。'],
  b1: ['石笱長什麼樣', '竹子或藤編成圓錐形的大籠子，裡面塞滿石頭，一個個排在溪裡。因為樣子像倒過來的竹筍，所以叫石笱。'],
  b2: ['跑在水前面的人', '新水圳第一次放水時，有人在乾圳道裡帶著水往前跑。今天彰化二水每年還有「跑水節」，紀念開圳的人。'],
  b3: ['八堡是哪八堡', '「堡」是清代的行政區。這條圳灌溉了當時彰化縣十三堡裡的八堡、一百零三個莊，所以叫八堡圳。'],
  c1: ['第一憨', '「第一憨，種甘蔗予會社磅」是日治時期流傳的俗諺：世上最傻的事，就是辛苦種了甘蔗，再交給糖廠自己過磅。'],
  c2: ['只能賣給一家', '1905 年起，每家新式糖廠都分到一塊「原料採取區」。區裡的甘蔗只能賣給那家糖廠，價錢也由糖廠決定。'],
  c3: ['五分車', '載甘蔗的小火車叫「五分車」。它的鐵軌寬 762 毫米，大約是標準軌的一半，臺語的「五分」就是一半。'],
  d1: ['先付錢再吃麵', '有位老人家回憶：1948、1949 年吃麵要先付錢，因為點的時候一碗 12 萬元，吃完可能已經漲到 20 萬元。'],
  d2: ['四萬換一元', '1949 年 6 月 15 日，政府發行新臺幣，規定 4 萬元舊臺幣換 1 元新臺幣。今天我們用的，就是新臺幣。'],
  d3: ['三十八年又五十六天', '臺灣從 1949 年 5 月 20 日開始戒嚴，到 1987 年 7 月 15 日才解除，一共 38 年又 56 天。'],
  e1: ['報紙只能印三大張', '戒嚴時期有「報禁」：不能隨便辦新報紙，每份報紙也有張數限制。1988 年 1 月 1 日，報禁才解除。'],
  e2: ['廣場上的野百合', '1990 年 3 月，許多大學生坐在臺北的廣場上，要求國會全面改選。這場行動叫「野百合學運」。1992 年底，國會真的全面改選了。'],
  e3: ['每四個人就有三個', '1996 年第一次總統直接選舉，投票率是 76.04%，大約每四個可以投票的人，就有三個走進投票所。']
};
Object.assign(CARDS, {
  f1: ['三七五是什麼', '「三七五減租」規定：佃農交給地主的租，最多只能是一年收成的千分之三百七十五，也就是 37.5%。在這之前，常常要交一半。'],
  f2: ['姊姊們撐起的工廠', '高雄加工出口區 1966 年成立。十年內，每五個員工就有四個是女生。很多人把薪水寄回家，讓弟弟妹妹念書。'],
  f3: ['麵粉袋內褲', '美援時期的麵粉袋是棉布做的，捨不得丟，就拿來縫成褲子。穿起來，屁股上還看得到「中美合作」和「淨重 20 公斤」。'],
  g1: ['豆漿店裡的大決定', '1974 年 2 月 7 日，七個人在臺北一家豆漿店吃早餐。吃完，他們決定了一件事：臺灣要發展「積體電路」，也就是晶片。'],
  g2: ['為什麼選新竹', '1980 年 12 月 15 日，臺灣第一個科學園區在新竹開幕。附近有清華大學、交通大學和工業技術研究院，找人才和技術都方便。'],
  g3: ['穿得像兔子的人', '在晶片工廠上班，要穿從頭包到腳的無塵衣。不是怕人弄髒，是怕人身上的頭髮和皮屑弄髒晶片。'],
  h1: ['宜蘭算北部還是東部？', '在四大區域計畫裡，宜蘭縣屬於北部區域。可是很多人平常會說「宜花東」。區域怎麼分，要看是為了什麼事情而分。'],
  h2: ['穿過一座山', '雪山隧道長約 12.9 公里，2006 年通車。臺北到宜蘭變得很快，生活圈變大了；可是假日塞車、房價變高，也跟著來了。'],
  h3: ['六大區域', '政府從民國 113 年開始推動「六大區域產業及生活圈」：北北基宜、桃竹苗、中彰投雲、嘉南高屏、宜花東屏南、金馬澎。']
});
Object.assign(CARDS, {
  i1: ['憲法可以改嗎', '可以，但是很難。要很多立法委員同意，再讓全國的人投票。同意票要超過所有能投票的人的一半，才能改。因為它太重要了，不能隨便換。'],
  i2: ['稅跑到哪裡去了', '你念的學校、走的馬路、看的公共圖書館，很多都是用大家繳的稅蓋的。買東西的時候，價錢裡也已經包含一點點的稅。'],
  i3: ['幾歲可以投票', '現在滿二十歲可以投票選總統、縣市長和議員；滿十八歲就可以參加公民投票。'],
  j1: ['1999 是什麼', '很多縣市都有「1999」市民專線。路燈不亮、馬路破洞，不知道該找誰，打這個號碼就會有人幫你轉。'],
  j2: ['政府一定要回答', '在公共政策網路參與平臺上，六十天內有五千人附議，負責的機關就要研究，還要公開說明「做」或「不做」的理由。'],
  j3: ['一根吸管可以用多久', '我們喝一杯飲料，大概用吸管十分鐘。可是塑膠丟進海裡，很多年以後都還在。'],
  k1: ['為什麼叫阿罔', '以前有的家庭想生男孩，生到女孩就取名「罔市」「招弟」。「罔市」是臺語，意思是「隨便養一養」。名字裡，藏著那時候的想法。'],
  k2: ['第一間女學堂', '1884 年，淡水女學堂開學，是臺灣第一間專門給女生念的新式學校。那時候學費、交通都不用錢，還是很難找到學生。'],
  k3: ['兩個孩子恰恰好', '1960 年代，臺灣人口增加很快，政府開始推動家庭計畫。「兩個孩子恰恰好」是大人都會背的標語。現在，換成鼓勵大家多生了。'],
  l1: ['神社變成什麼', '日治時期臺灣有兩百多座大大小小的神社。戰後有的拆掉，有的改成忠烈祠、公園或學校。走在公園裡，看看有沒有石燈籠或階梯留下來。'],
  l2: ['南腔北調的眷村', '眷村的鄰居來自中國大陸不同的省分，說話的腔調都不一樣。你家包餃子，我家做豆瓣醬，換來換去，就換出新的味道。'],
  l3: ['車站裡的開齋節', '每年開齋節，很多穆斯林會到臺北車站的大廳團聚、吃東西、聊天。他們很多是從印尼來臺灣工作的人。']
});
/* 對照康軒版 115 學年度的單元（只對照主題，內容都是自己寫的） */
const UNIT = { 1: '五上第四單元', 2: '五下第二單元', 3: '五下第三單元', 4: '六上第一單元・第 1 課', 6: '六上第三單元・第 1 課', 7: '六上第三單元・第 2 課', 5: '六上第一單元・第 1 課', 8: '六上第四單元', 9: '六上第一單元・第 2 課', 10: '六上第一單元・第 3 課', 11: '六上第二單元・第 1 課', 12: '六上第二單元・第 2 課' };
const KW = { 1: '大航海時代、荷蘭東印度公司、新港社、鹿皮貿易', 2: '移民開墾、水圳、八堡圳、平埔族群', 3: '製糖會社、原料採取區、蔗農組合、二林蔗農事件', 4: '政權轉移、通貨膨脹、新臺幣、二二八事件、戒嚴、白色恐怖', 5: '解嚴、言論自由、國會全面改選、總統直選、普通選舉、平等選舉、直接選舉、無記名選舉', 6: '三七五減租、公地放領、耕者有其田、美援、民生工業、加工出口區、十大建設', 7: '代工、MIT、科學園區、研發、科技與環境雙贏', 8: '工業化、都市化、生活圈、四大區域計畫、六大區域、均衡發展', 9: '憲法、平等權、自由權、參政權、納稅、服兵役、受國民教育', 10: '中央政府、地方政府、民意、附議、公聽會、訴願、國家賠償', 11: '受教育機會、九年國民教育、家庭型態、少子化、性別刻板印象、性別工作平等、家務分工', 12: '多元族群、傳統聚落、眷村、宗教信仰、文化資產保存、新住民、尊重包容' };
const kwHTML = n => `<div class="kw">${KW[n].split('、').map(k => `<i>${k}</i>`).join('')}</div>`;
const BOOKMAP = [['第一單元　民主政治的發展', [['第 1 課　爭取民主自由的歷程', [4, 5]], ['第 2 課　人民的權利和義務', [9]], ['第 3 課　政府與人民的關係', [10]]]], ['第二單元　個人發展與族群文化', [['第 1 課　社會變遷與個人發展', [11]], ['第 2 課　族群交流與文化', [12]]]], ['第三單元　戰後經濟發展', [['第 1 課　經濟發展如何影響生活', [6]], ['第 2 課　邁向科技島', [7]]]], ['第四單元　城鄉與區域發展', [['第 1～3 課　都市化、生活圈、區域', [8]]]]];

/* ---------- 郵票 ---------- */
const STAMPS = {
  1: ['大員 1625', '#ffd98a', S => { new Quad(S, 'deer', -.35, .5, { horn: 1 }).ry = .7; S.root.add(one(b => { b.a(sph(20, 10), ['#8fd95d', '#5fae45'], [0, -1.5, 0], [2.6, 1.6, 1.6]); P3.ship(b, .9, -2.6, .3, .42, .2); P3.palm(b, -1.1, -.3, .62); P3.tuft(b, .5, .7); P3.tuft(b, .8, .3); })); }],
  2: ['八堡圳 1719', '#a7e3f2', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#b8e36a', '#6fb344'], [0, -1.5, 0], [2.7, 1.6, 1.7]); b.a(cyl(1, 1, 8), '#4fc0dc', [.1, .02, .5], [.36, 3.2, .16], [1.45, 0, .5]); basketCone(b, .75, .5, .62); basketCone(b, 1.1, -.1, .5); for (let i = 0; i < 9; i++) P3.rice(b, -1 + (i % 3) * .32, .7 - (i / 3 | 0) * .4, 1.1); P3.bamboo(b, -1, -1, .62); })); }],
  3: ['二林 1925', '#f6b98f', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#d9b872', '#b98a45'], [0, -1.5, 0], [2.7, 1.6, 1.7]); P3.cane(b, -.85, -.3, .95); P3.cane(b, -.35, -.8, 1.05); P3.cane(b, -1.2, -1, 1); b.at(.5, .05, .3, -.3, .8, scaleModel); })); }],
  4: ['大稻埕 1949', '#c9b6e4', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#d6c8b4', '#a99a86'], [0, -1.5, 0], [2.7, 1.6, 1.7]); P3.shop(b, 0, -1.2, { s: .62, aw: '#f4694b' }); moneySack(b, -.5, .75, .95); moneySack(b, .15, .95, .75); P3.sack(b, .75, .7, .8); })); }],
  5: ['第一張選票 1996', '#8fe0c8', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#8fd95d', '#5fae45'], [0, -1.5, 0], [2.7, 1.6, 1.7]); b.at(0, .05, .4, .3, 1.05, ballotBox); P3.flower(b, -.95, .8, '#fff', 1.5); P3.flower(b, .95, .7, '#ff7f92', 1.5); P3.flower(b, -1.2, .2, '#ffcb3d', 1.4); P3.bush(b, 1.2, -.3, .9, '#fff'); })); }],
  6: ['高雄 1966', '#f7c6a3', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#c9ccd2', '#9aa0a8'], [0, -1.5, 0], [2.7, 1.6, 1.7]); b.at(-.15, .1, .7, .25, 1.25, radioModel); P3.sack(b, 1.05, .6, .95); P3.factory(b, -.4, -2.6, 0, .42); })); }],
  7: ['新竹 1980', '#bfe3f7', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#a9dc7a', '#6fb344'], [0, -1.5, 0], [2.7, 1.6, 1.7]); b.at(.55, .1, .2, -.3, 1, waferModel); P3.tree(b, 1.35, -1.2, .6, 1); })); const e = new Ent(S, { kind: 'rabbit', x: -.75, z: .5, ry: .35, cloth: '#ffffff', trim: '#dfe8ed', pants: '#f2f6f8', hat: 'hood', s: .95 }); e.blink = 3; e.tick(.016); }],
  8: ['未來島 現在', '#ffe08a', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#8fd95d', '#5fae45'], [0, -1.5, 0], [2.7, 1.6, 1.7]); P3.flat(b, -.7, -.9, { n: 3, s: .38 }); P3.flat(b, .5, -1.2, { n: 5, s: .36, wall: ['#f7d9c4', '#cfa98d'] }); P3.brick(b, 1.2, .5, -.3, .3); P3.thatch(b, -1.25, .6, .4, .28); b.a(tor(.1, 6.2832, 30), '#f4f1e6', [.0, .1, .3], [1.15, .62, .5], [1.571, 0, 0]); P3.tree(b, .1, .35, .42, 3); })); }],
  9: ['憲法小鎮 1947', '#f4d9a8', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#e6dcc6', '#c4b592'], [0, -1.5, 0], [2.7, 1.6, 1.7]); P3.book(b, 0, .3, 1); P3.shop(b, -1.5, -1.4, { s: .5, aw: '#4d8fd6' }); P3.shop(b, 1.5, -1.4, { s: .5, aw: '#5fb86a' }); for (const [x, y, r] of [[-1, 2.2, .4], [.9, 2.5, -.5], [.1, 2.9, .2]]) b.a(box(.4, .5, .03, .01), '#fff', [x, y, .2], 1, [.2, r, r]); })); }],
  10: ['五千個附議 2017', '#bfe8f0', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#f6e3b0', '#e0c07a'], [0, -1.5, 0], [2.7, 1.6, 1.7]); b.at(-.3, .05, .3, .5, 1.1, turtleModel); flagModel(b, .9, -.4, 1.9); flagModel(b, -1.3, -.8, 1.5); P3.palm(b, 1.7, -1, .7); })); }],
  11: ['四代餐桌', '#f7cfc0', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#ecd9a8', '#c9ab6a'], [0, -1.5, 0], [2.7, 1.6, 1.7]); P3.brick(b, 0, -1.4, 0, .74); mealModel(b, 0, .6); })); }],
  12: ['廟口 現在', '#5a5f9a', S => { S.root.add(one(b => { b.a(sph(20, 10), ['#dccfae', '#b5a47c'], [0, -1.5, 0], [2.7, 1.6, 1.7]); P3.temple(b, 0, -1.2, 0, .5); P3.stall(b, -.95, .7, .2, .66); P3.stall(b, .95, .7, -.2, .66, '#4d8fd6', '#e5b34a'); })); S.root.add(one(b => { for (let i = 0; i < 6; i++) b.a(sph(9, 7), i % 2 ? ['#ff7a52', '#e23b2a'] : ['#ffd95c', '#f0a52f'], [-1.6 + i * .64, 2.55 - Math.sin(i / 5 * 3.14) * .25, .5], [.14, .16, .14]); }, GLOW)); }]
};
const turtleModel = b => { b.a(dome(16, 8, .5), ['#6fa85a', '#4d8040'], [0, .2, 0], [.62, .5, .74]); b.a(sph(12, 8), '#cfd8a0', [0, .2, 0], [.6, .14, .72]); for (const [x, z] of [[.55, .45], [-.55, .45], [.5, -.5], [-.5, -.5]]) b.a(sph(9, 6), '#8fc47a', [x, .14, z], [.3, .07, .16], [0, x * z > 0 ? .7 : -.7, 0]); b.a(sph(12, 9), '#8fc47a', [0, .36, .86], [.22, .22, .26]); for (const q of [-.12, .12]) b.a(sph(7, 5), '#24201f', [q, .44, 1.04], .04); };
const flagModel = (b, x, z, h = 1.9) => { b.a(cyl(1, 1, 7), '#8a6242', [x, h / 2, z], [.05, h, .05]); b.a(box(1, .62, .05, .02), '#1fb36a', [x + .52, h - .32, z]); b.a(sph(12, 9), '#fff', [x + .52, h - .32, z + .03], [.17, .17, .02]); };
const mealModel = (b, x, z) => { P3.table(b, x, z, 1.1); for (let i = 0; i < 5; i++) { const a = i * 1.257; b.a(cyl(1, .7, 12), '#fff', [x + Math.sin(a) * .7, .81, z + Math.cos(a) * .7], [.2, .07, .2]); b.a(sph(8, 6), '#fffaf0', [x + Math.sin(a) * .7, .87, z + Math.cos(a) * .7], [.15, .09, .15]); } b.a(cyl(1, .8, 16), '#ffe08a', [x, .82, z], [.36, .07, .36]); for (const q of [-.1, .12]) { b.a(sph(10, 8), ['#d9843a', '#a85a22'], [x + q, .94, z + q * .6], [.17, .13, .13]); b.a(cyl(1, 1, 7), '#fff3d6', [x + q + .22, .97, z + q * .6], [.035, .22, .035], [0, 0, 1.571]); } };
const radioModel = (b, miss) => { b.a(box(1.05, .68, .38, .09), ['#f4694b', '#d24a30'], [0, .36, 0]); b.a(box(.95, .1, .4, .03), '#fff3d6', [0, .62, 0]); b.a(box(.36, .16, .02, .01), '#fff8e4', [.24, .42, .195]); if (miss !== 1) b.a(cyl(1, 1, 18), '#ffcb3d', [-.24, .33, .195], [.2, .05, .2], [1.571, 0, 0]); if (miss !== 0) for (const x of [.14, .36]) b.a(cyl(1, 1, 12), '#7c2f28', [x, .2, .21], [.075, .08, .075], [1.571, 0, 0]); if (miss !== 2) { b.a(cyl(1, 1, 6), '#4d8fd6', [.4, .98, -.06], [.022, .72, .022], [0, 0, -.35]); b.a(sph(8, 6), '#4d8fd6', [.52, 1.32, -.06], .05); } };
const waferModel = b => { b.a(cyl(.8, 1, 14), ['#c9d3da', '#93a2ad'], [0, .4, 0], [.3, .8, .3]); b.a(cyl(1, 1, 30), '#5b6f8f', [0, .86, 0], [.95, .07, .95], [.35, 0, 0]); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j < 11) b.a(box(.2, .03, .2, .01), (i + j) % 2 ? '#9fd6e8' : '#c7b6f2', [i * .24, .92 - j * .24 * .34, j * .24 * .94], 1, [.35, 0, 0]); };
const basketCone = (b, x, z, s, y = 0, empty) => b.at(x, y, z, x, s, b => { for (let i = 0; i < 12; i++) { const a = i * .5236, r = .3; b.a(cyl(.8, 1, 5), i % 2 ? '#e0b566' : '#c4954a', [Math.cos(a) * r, .86, Math.sin(a) * r], [.035, 1.78, .035], [Math.sin(a) * -.24, 0, Math.cos(a) * .24]); } for (let i = 0; i < 5; i++) b.a(tor(.07, 6.2832, 16), '#96693c', [0, .1 + i * .3, 0], [.5 - i * .072, .5 - i * .072, .4], [1.571, 0, 0]); if (!empty) for (let i = 0; i < 15; i++) { const l = i / 6 | 0, a = i * 1.05 + l * .5, r = .3 - l * .08; b.a(sph(8, 6), i % 2 ? ['#cfd2d5', '#8f949b'] : ['#b9b2a6', '#857d72'], [Math.cos(a) * r, .16 + l * .27, Math.sin(a) * r], .17 - l * .012); } });
const scaleModel = b => { b.a(box(1.7, .16, 1.3, .04), ['#7d8a94', '#5f6b75'], [0, .1, 0]); b.a(box(1.5, .05, 1.1, .02), '#b8834a', [0, .2, 0]); b.a(box(.2, 1.5, .2, .04), '#3f6f5a', [.0, .9, -.75]); b.a(cyl(1, 1, 24), '#3f6f5a', [0, 1.75, -.75], [.5, .16, .5], [1.571, 0, 0]); b.a(cyl(1, 1, 24), '#fffaf0', [0, 1.75, -.67], [.43, .04, .43], [1.571, 0, 0]); for (let i = 0; i < 9; i++) { const a = -2.2 + i * .55; b.a(box(.03, .09, .02, .005), '#5b3f28', [Math.sin(a) * .35, 1.75 + Math.cos(a) * .35, -.645], 1, [0, 0, -a]); } };
const moneySack = (b, x, z, s = 1, y = 0) => { P3.sack(b, x, z, s, y, ['#e8d6a0', '#bfa05c']); b.at(x, y, z, 0, s, b => { for (let i = 0; i < 5; i++) b.a(box(.2, .02, .11, .005), i % 2 ? '#9cc9a0' : '#c7e0b8', [(i - 2) * .07, .6 + (i % 2) * .05, (i % 3) * .04 - .04], 1, [.3 * (i - 2), i, .3]); }); };
const ballotBox = b => { b.a(box(1, .95, .8, .05), ['#e5533d', '#bf3b28'], [0, .5, 0]); b.a(box(1.08, .1, .88, .03), '#ffcb3d', [0, 1, 0]); b.a(box(.5, .03, .1, .01), '#4a2416', [0, 1.055, 0]); b.a(box(.62, .42, .03, .01), '#fff', [0, .52, .41]); b.a(box(.34, .3, .02, .01), '#fffef8', [.02, 1.2, 0], 1, [0, 0, .12]); b.a(tor(.2, 6.2832, 12), '#e5533d', [.02, 1.23, .015], .06); };
const SC = {};
function stampCanvas(n) { if (SC[n]) return SC[n]; const c = document.createElement('canvas'); c.width = 320; c.height = 400; snap(c, STAMPS[n][2], { bg: STAMPS[n][1], cam: [0, 1.7, 6], at: [0, .72, 0], fov: 30 }); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = '30px Huninn,"PingFang TC","Noto Sans CJK TC",sans-serif'; g.textAlign = 'left'; g.shadowColor = '#54412f'; g.shadowBlur = 6; g.fillText(STAMPS[n][0], 14, 384); g.textAlign = 'right'; g.fillText('昨日島', 308, 38); return SC[n] = c; }
const putStamp = (el, n) => { const s = stampCanvas(n), c = document.createElement('canvas'); c.width = 320; c.height = 400; c.getContext('2d').drawImage(s, 0, 0); el.append(c); };

/* ---------- 來信、回信、真實的歷史 ---------- */
const letterIn = (from, txt, btn = '我去送信！') => UI.card(`<h2>一封遲到的信</h2><p class="note">寄件人：${from}</p><div class="letter">${txt}</div><button class="go" data-ok="1">${btn}</button>`);
function reply(o) {
  const B = o.parts.filter(p => p.o); B.forEach((b, i) => { b.v = null; b.s = ''; b.ord = shuffle(b.o.length, o.n * 10 + i); }); let cur = 0, hint = '';
  const wire = (el, done) => {
    const draw = () => {
      let i = 0; const body = o.parts.map(p => p.o ? (k => `<button data-b="${k}" class="${p.v !== null ? 'on' : ''} ${p.s}">${p.v === null ? '　？　' : esc(p.o[p.v])}</button>`)(i++) : esc(p)).join('');
      const full = B.every(b => b.v !== null), b = B[cur];
      el.innerHTML = `<h2>寫回信</h2>${hint ? `<div class="hint">${hint}</div>` : '<p class="note">點黃色的空格，把你親身經歷的事填進去。</p>'}<div class="letter">${body}</div>` + (b ? `<div class="pick">${b.ord.map(k => `<button data-k="${k}">${esc(b.o[k])}</button>`).join('')}</div>` : '') + `<button class="go red" id="send" ${full ? '' : 'disabled'}>貼上郵票，寄出</button>`;
      el.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { cur = +x.dataset.b; if (B[cur].s === 'ok') return cur = -1, draw(); AU.sfx('tap'); draw(); });
      el.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { b.v = +x.dataset.k; b.s = ''; AU.sfx('pop'); const n = B.findIndex(q => q.v === null); cur = n; draw(); });
      $('send').onclick = () => { const bad = B.findIndex(q => q.v !== 0); B.forEach(q => q.s = q.v === 0 ? 'ok' : 'no'); if (bad < 0) { hint = ''; AU.sfx('stamp'); done(1); } else { o.miss = 1; hint = `信被退回來了！${B[bad].h}`; cur = bad; AU.sfx('no'); draw(); el.parentNode.scrollTop = 0; } };
    }; draw();
    if (UI.auto) { B.forEach(b => b.v = 0); draw(); setTimeout(() => $('send').click(), 0); }
  }; wire.manual = true; return UI.card('', wire);
}
const truth = (o, n) => UI.card(`<h2>${o.h}</h2>${n ? `<p class="note" style="margin:0">課本關鍵詞（${UNIT[n]}）</p>${kwHTML(n)}` : ''}<div class="tl">${o.tl.map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('')}</div>${o.also ? `<h3>別忘了另一面</h3><p>${o.also}</p>` : ''}<h3>這一站改編的地方</h3><p class="note">${o.fic}</p><button class="go" data-ok="1">我知道了</button>`);
async function finish(n, o) {
  G.busy = true; const R = Object.assign({ n }, o.reply); await reply(R); const won = bank('c' + n, R.miss ? 1 : 2); await UI.card(`<h2 style="text-align:center">回信寄到了！</h2><div class="letter">${o.thanks}</div><button class="go" data-ok="1">拆開信封裡的東西</button>`);
  await truth(o.truth, n);
  const t = await UI.card(`<h2>你怎麼想？</h2><p>${o.think.q}</p><p class="note">這題沒有標準答案，選最接近你想法的。</p><div class="pick">${o.think.a.map((a, i) => `<button data-ok="${i}">${a}</button>`).join('')}</div>`); SAVE.think[n] = +t; SAVE.done[n] = true; SAVE.last = n; save();
  const p = UI.card(`<div style="text-align:center"><div class="sh"><div class="stamp big" id="ns"></div></div><h2>得到新郵票！</h2><p>${STAMPS[n][0]}</p>${won ? `<p class="coin"><b>＋${won}</b> 金幣${R.miss ? '' : '，回信一次就寫對'}</p>${stations() > 11 ? '<p class="coin">十二站都完成！全破獎金 <b>＋300</b> 金幣</p>' : ''}` : ''}</div><button class="go" data-ok="1">回昨日島</button>`); putStamp($('ns'), n); AU.sfx('stamp'); setTimeout(() => AU.sfx('fan'), 350); await p; load(hub);
}

/* ---------- 郵差手冊 ---------- */
const THINK = {};
async function book(tab = 0) {
  if (G.modal) return; const was = G.busy; G.busy = true; $('dot').hidden = true;
  const goB = i => `<button class="goB${SAVE.done[i] ? ' ok' : ''}" data-go="${i}">${STAMPS[i][0]}${SAVE.done[i] ? '　✓' : ''}</button>`;
  const wire = (el, done) => {
    const draw = () => {
      const n = Object.keys(SAVE.done).length, pg = [
        () => `<h2>郵票冊</h2><p class="note">寄出回信就會得到一張。已收集 ${n} / 12。</p>${prizeAll()}<div class="album">${[4, 5, 9, 10, 11, 12, 6, 7, 8, 1, 2, 3].map(i => `<div><div class="stamp" data-s="${i}">${SAVE.done[i] ? '' : '<div>？</div>'}</div><span>${SAVE.done[i] ? STAMPS[i][0] : '還沒去過'}</span></div>`).join('')}</div>${Object.keys(SAVE.think).length ? `<h3>我的想法</h3><ul class="pcs">${Object.keys(SAVE.think).map(k => THINK[k] ? `<li><b>${THINK[k].q}</b>${THINK[k].a[SAVE.think[k]] || ''}</li>` : '').join('')}</ul>` : ''}${SAVE.future ? `<h3>我寫給未來的信</h3><div class="letter">${esc(SAVE.future)}</div>` : ''}`,
        () => `<h2>時光明信片</h2><p class="note">每個年代藏了三張，會發光${PID ? '，一張 10 金幣' : ''}。已找到 ${Object.keys(SAVE.cards).length} / ${Object.keys(CARDS).length}。</p><ul class="pcs">${Object.keys(CARDS).map(k => SAVE.cards[k] ? `<li><b>${CARDS[k][0]}</b>${CARDS[k][1]}</li>` : `<li class="no">還藏在${{ a: '1625 大員', b: '1719 八堡圳', c: '1925 二林', d: '1949 大稻埕', e: '1996 小鎮', f: '1966 高雄', g: '1980 新竹', h: '現在的未來島', i: '1947 憲法小鎮', j: '2017 海邊小城', k: '四代人的院子', l: '神社和廟口' }[k[0]]}</li>`).join('')}</ul>`,
        () => `<h2>課本對照</h2><p class="note">對照康軒版 115 學年度六年級上學期社會。單元主題參考公開的課程計畫，遊戲內容和台詞都是另外寫的。點綠色按鈕就能直接出發。</p>${BOOKMAP.map(([u, L]) => `<h3>${u}</h3><ul class="pcs tb">${L.map(([t, ns]) => `<li class="${ns.length ? '' : 'no'}"><b style="color:inherit">${t}</b>${ns.map(goB).join('')}${ns.length ? `<small>${ns.map(i => KW[i]).join('、')}</small>` : ''}</li>`).join('')}</ul>`).join('')}<h3>五年級複習</h3><ul class="pcs tb">${[1, 2, 3].map(i => `<li><b style="color:inherit">${UNIT[i]}</b>${goB(i)}<small>${KW[i]}</small></li>`).join('')}</ul>`,
        () => `<h2>設定</h2><div class="row"><button id="s1" class="${SAVE.music ? 'on' : ''}">音樂：${SAVE.music ? '開' : '關'}</button><button id="s2" class="${SAVE.mute ? '' : 'on'}">音效：${SAVE.mute ? '關' : '開'}</button></div><p class="note">走路：在畫面上拖曳，或用方向鍵、WASD。點人物會自動走過去說話。</p>${G.S && G.S.ch ? '<button class="go sub" id="s3">離開這個年代，回昨日島</button>' : ''}${PID ? '<button class="go sub" id="s5">回阿米桌遊社</button><p class="note" style="margin-top:8px">賺到的金幣，回桌遊社首頁就會入帳。</p>' : ''}<h3>給家長和老師</h3><p class="note">島上右邊九站是六年級上學期，照課本的單元排；左邊三站是五年級複習。不用照順序玩（1996 要先玩過 1949）。要考哪一課，就在「課本」那一頁點那一站。每一站結束都有「真實的歷史」，也會寫明哪些地方是遊戲改編。動物村民只代表個性，不代表任何族群。進度只存在這台裝置的瀏覽器裡。</p><div class="row"><button id="s4" class="${SAVE.all ? 'on' : ''}">全部年代開放：${SAVE.all ? '開' : '關'}</button></div>`
      ]; el.innerHTML = `<button class="x" aria-label="關閉">✕</button><div class="tabs">${['郵票', '明信片', '課本', '設定'].map((t, i) => `<button data-t="${i}" class="${i === tab ? 'on' : ''}">${t}</button>`).join('')}</div>` + pg[tab]();
      el.querySelector('.x').onclick = () => done(0); el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = +b.dataset.t; AU.sfx('tap'); draw(); });
      el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const i = +b.dataset.go; if (!unlocked(i)) { AU.sfx('no'); b.textContent = '先玩 1949'; return; } done({ go: i }); });
      el.querySelectorAll('[data-s]').forEach(d => SAVE.done[d.dataset.s] && putStamp(d, +d.dataset.s));
      const on = (id, f) => { const b = $(id); if (b) b.onclick = () => { f(); save(); AU.set(); AU.sfx('tap'); draw(); }; }; on('s1', () => SAVE.music = !SAVE.music); on('s2', () => SAVE.mute = !SAVE.mute); on('s4', () => { SAVE.all = !SAVE.all; }); if ($('s3')) $('s3').onclick = () => done('home'); if ($('s5')) $('s5').onclick = () => { save(); location.href = '../'; };
    }; draw();
  }; wire.manual = true; const r = await UI.card('', wire); G.busy = was; if (r && r.go) { G.busy = true; load(BOX[r.go].load()); } else if (r === 'home') load(hub); else if (G.S && G.S.refresh) G.S.refresh();
}
$('menuBtn').addEventListener('click', () => book());

/* ---------- 關卡共用 ---------- */
async function hop(fn, big, small) { const ir = $('iris'); UI.hide(); ir.classList.add('move'); ir.offsetWidth; ir.classList.add('shut'); AU.sfx('whoosh'); await wait(.75); fn && fn(); if (big) { UI.toast(big, 2.2, small); $('toast').style.zIndex = 9; await wait(1.5); } ir.classList.remove('shut'); await wait(.6); ir.classList.remove('move'); $('toast').style.zIndex = ''; }
async function until(f, step = .1) { const S = G.S; while (!f()) await wait(step); return S; }
/* 目標指引：條件成立時在地點上方浮出小牌子 */
const guide = (S, txt, x, z, on, y = 1.7) => { const l = label('mark', txt, () => [x, S.yAt(x, z) + y, z]); l.hide = true; S.upd.push(() => l.hide = !(on() && canMove())); return l; };
const freeWalk = S => { G.cut = false; UI.hide(); C.focus = null; C.wantZoom = S.zoom || 1; };
const flash = async () => { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = 1; f.offsetWidth; f.style.transition = ''; f.style.opacity = 0; };
const deco = (b, sd, seed, n, w, h, no, cols = ['#ff7f92', '#fff', '#ffcb3d'], off = -3.6) => { const r = seeded(seed); for (let i = 0; i < n; i++) { const x = (r() - .5) * w, z = (r() - .5) * h; if (sd(x, z) > off || no(x, z)) continue; i % 4 ? P3.tuft(b, x, z, .75 + r() * .5) : P3.flower(b, x, z, cols[i % cols.length], 1.1); } };
