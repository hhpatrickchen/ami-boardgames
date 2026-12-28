'use strict';
/* 第二站：八堡圳。石笱攔水、照地勢挖圳、跑在水前面 */
THINK[2] = { q: '挖水圳會經過別人的地方時，最重要的是什麼？', a: ['先問過住在那裡的人', '繞路，就算比較辛苦', '讓最多人有水可以用'] };
const DIG = { H: [[6, 6, 6, 5, 6, 6, 6], [5, 5, 5, 5, 4, 5, 6], [4, 5, 6, 6, 4, 4, 5], [4, 4, 6, 5, 5, 3, 3], [3, 5, 5, 2, 4, 4, 3], [3, 3, 4, 2, 3, 5, 2], [4, 2, 2, 2, 3, 4, 2], [3, 3, 1, 1, 1, 1, 1]], rock: { '3,6': 1, '6,6': 1 }, hunt: (r, c) => r >= 3 && r <= 5 && c <= 1, goal: (r, c) => r === 7 && c >= 2 && c <= 4, budget: 18 };
const CH2 = { way: 'detour' };
function ch2(S) {
  S.ch = 2; AU.play('ch2'); UI.era('1719 年', '濁水溪邊・八堡圳'); look({ sky: '#7ecbe8 0%,#c5ecea 44%,#f6f3da 62%', hg: '#c8bd86' });
  const Q = 1.7, ST = .36, X0 = -5.1, Z0 = -6, HR = 6 * ST, { H, rock, hunt } = DIG, cx = c => X0 + c * Q, cz = r => Z0 + r * Q, dug = {}, wet = {};
  const base = (x, z) => { let h = HR * .86 * (1 - smooth(-7, 7, z)); const rv = smooth(2.1, 1.5, Math.abs(z + 10.6)); return h - rv * .55; };
  const cell = (x, z) => { const c = Math.round((x - X0) / Q), r = Math.round((z - Z0) / Q); return r >= 0 && r < 8 && c >= 0 && c < 7 ? [r, c] : null; };
  const isl = island(S.root, { R: 16, ex: 1, ez: 1, seed: 8, h: base, seg: 120, grass: ['#b5cf62', '#a5c054', '#c8dc78'], paint: a => {
    a.path([[-16, -10.8], [-6, -10.4], [6, -10.8], [16, -10.4]], 4.4, '#cdb68c', '#b79d6f'); a.path([[8.2, -7], [8.6, 0], [8, 8], [0, 10]], 1.5); a.path([[-8.2, -7], [-8.6, 0], [-8, 8], [0, 10]], 1.5); a.rect(0, 9.6, 9.4, 3.6, .3, '#a98253', '#8a6840'); for (let i = 0; i < 46; i++) { const r = seeded(i + 5), x = -4.4 + r() * 8.8, z = 8.1 + r() * 3; a.path([[x, z], [x + r() - .5, z + .3], [x + (r() - .5) * 1.6, z + .7]], .02, '#7c5c36', '#7c5c36'); }
  } });
  S.yAt = (x, z) => { const q = cell(x, z); if (q) return H[q[0]][q[1]] * ST - (dug[q] ? .3 : 0); return isl.yAt(x, z) + (Math.abs(x) < 4.8 && Math.abs(z - 9.6) < 1.9 ? .02 : 0); };
  S.inside = (x, z) => isl.inside(x, z) && Math.abs(z + 10.6) > 1.75 && z > -14;
  const b = new B(), g = new B();
  /* 溪水 */
  const rv = new T.PlaneGeometry(27.5, 3.9, 60, 12); rv.rotateX(-Math.PI / 2); { const p = rv.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = 1.95 - Math.abs(p.getZ(i)) + .15; rv.setAttribute('sd', new T.BufferAttribute(a, 1)); } const river = new T.Mesh(rv, waterMat({ deep: '#5fb0b5', shal: '#a3dccb', flow: [-1.6, 0] })); river.position.set(0, base(0, -10.6) + .2, -10.6); S.root.add(river);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) P3.rock(b, s * (13.6 + (i % 2) * .5), -12.2 + i * .8, 1.1, 1.2);
  /* 階梯地 */
  const TC = [null, '#7fc46a', '#93cc66', '#abd362', '#c4d85f', '#dcd368', '#e6c06a'], tiles = {};
  for (let r = 0; r < 8; r++) for (let c = 0; c < 7; c++) { const h = H[r][c], y = h * ST; b.a(box(Q - .02, y + .5, Q - .02, .07), [hunt(r, c) ? '#d9a08a' : TC[h], '#a9804f'], [cx(c), y / 2 - .25, cz(r)]); }
  for (const k in rock) { const [r, c] = k.split(',').map(Number); tiles[k] = one(b => { P3.rock(b, 0, -.1, 1.5); }); tiles[k].position.set(cx(c), H[r][c] * ST, cz(r)); S.root.add(tiles[k]); }
  for (const [r, c] of [[3, 0], [3, 1], [5, 0], [5, 1]]) { const x = cx(c) + (c ? .7 : -.7), z = cz(r) + (r > 3 ? .7 : -.7), y = H[r][c] * ST; b.a(cyl(1, 1, 6), '#8a5a34', [x, y + .6, z], [.045, 1.2, .045]); b.a(box(.44, .3, .03, .01), '#e5533d', [x + .22, y + 1, z]); b.a(sph(6, 5), '#fff', [x, y + 1.24, z], .07); }
  P3.banyan(b, -11.4, -3.6, .95, isl.yAt(-11.4, -3.6)); S.solid(-11.4, -3.6, .6);
  P3.thatch(b, -11.6, 3.4, .7, .85); S.solid(-11.6, 3.4, 1.6); P3.brick(b, 11.4, 5.4, -.5, .95); S.box(11.4, 5.4, 3.3, 2, -.5); P3.brick(b, 11.8, 10, -.3, .8); S.box(11.8, 10, 2.8, 1.8, -.3);
  for (const [x, z, s] of [[12.4, -5.4, 1.1], [10.6, 1.2, .95], [-13.4, 8.6, 1], [-10.4, 11.8, .95]]) { P3.tree(b, x, z, s, 1, isl.yAt(x, z)); S.solid(x, z, .34); } for (const [x, z] of [[-13.4, -8], [12.8, -8.2], [-12.8, -1], [13.6, 2.4], [-7.6, -13.9], [6.6, -14.2]]) { P3.bamboo(b, x, z, 1, isl.yAt(x, z)); S.solid(x, z, .4); }
  { const r = seeded(31); for (let i = 0; i < 120; i++) { const x = (r() - .5) * 30, z = (r() - .5) * 30; if (isl.sd(x, z) > -3.7 || Math.abs(x) < 6.6 && z > -7.4 && z < 12 || Math.abs(z + 10.6) < 2.6) continue; P3.tuft(b, x, z, .8 + r() * .5, ['#d3dd7c', '#8fae4a'], isl.yAt(x, z)); } }
  /* 竹籠堆、石頭堆 */
  const py = isl.yAt(4.6, -7.9), sy = isl.yAt(-4.4, -7.9); basketCone(b, 4.4, -8.1, .62, py, 1); basketCone(b, 5.2, -7.8, .62, py, 1); basketCone(b, 4.9, -8.4, .62, py, 1); for (let i = 0; i < 9; i++) P3.rock(b, -4.9 + (i % 3) * .5, -8.4 + (i / 3 | 0) * .45, .6, sy + (i % 2) * .1); S.solid(4.8, -8.1, .7); S.solid(-4.4, -8, .8);
  S.root.add(b.mesh(), g.mesh(GLOW, false, false)); clouds(S, 7); hidden(S, 'b1', 13, -6.4, isl.yAt(13, -6.4)); hidden(S, 'b2', -9.4, 9.6); hidden(S, 'b3', -13.6, 1, isl.yAt(-13.6, 1));
  const P = G.P = new Ent(S, kid({ x: 7.6, z: 8.6, ry: Math.PI, hat: 'li', cloth: '#e9e0c9', trim: SAVE.cloth, sash: SAVE.cloth, pants: '#6b7f98' }));
  const mud = new Ent(S, { kind: 'rabbit', name: '阿泥', col: '#a9804f', x: 5.8, z: 8.9, ry: .8, cloth: '#e0b070', trim: '#8a5a34', hat: 'li', voice: 460, s: .88 });
  const boss = new Ent(S, { kind: 'buffalo', name: '工頭 大水牛', col: '#5f6b75', x: 1.8, z: -7.7, ry: .4, cloth: '#5f8fb8', trim: '#fff', sash: '#e5533d', hat: 'li', voice: 170, s: 1.1 });
  const lin = new Ent(S, { kind: 'goat', name: '林先生', col: '#7a6a5a', x: -9.6, z: -7.4, ry: 1, cloth: '#f4efe2', trim: '#8a745c', btn: '#8a745c', voice: 210 });
  const eld = new Ent(S, { kind: 'deer', name: '東螺社的阿姆', col: '#b5502f', x: -7.4, z: .6, ry: 1.4, cloth: '#c9402f', trim: '#fff1d6', sash: '#2f5b43', hat: 'band', hatC: '#fff1d6', voice: 330, lash: 1 });
  for (const e of [mud, boss, lin, eld]) e.talk = 1; lin.g.visible = false; lin.solid = false; let part = 0, carry = null, set = 0, tried = 0, work = DIG.budget, deal = 0;
  /* 圳頭：已經挖好的入口 */
  S.root.add(one(b => { b.a(box(1.3, .5, 1.6, .05), '#8a6840', [0, HR * .8, -7.6]); })); const canal = new T.Group(); S.root.add(canal);
  const pour = (x, y, z, w = 1.34, d = 1.72) => { const p = new T.PlaneGeometry(w, d, 2, 2); p.rotateX(-Math.PI / 2); p.setAttribute('sd', new T.BufferAttribute(new Float32Array(9).fill(1.5), 1)); const m = new T.Mesh(p, waterMat({ flow: [0, 1.2] })); m.position.set(x, y, z); canal.add(m); return m; };
  mud.on = async () => { if (!part) { await say(mud, '你來了！你看我們的田，裂得像烏龜殼。'); await say(mud, '濁水溪那麼多水，偏偏就是*不進來*。大人在北邊挖圳，挖了好幾年。'); part = 1; mud.mark(); boss.mark('!'); UI.quest('去北邊溪頭，找工頭大水牛'); } else await say(mud, part < 5 ? '我每天都跑來看，田裡有沒有濕一點點。' : '水什麼時候會來？我想要第一個踩下去！'); };
  boss.on = async () => {
    if (part < 1) return say(boss, '小心腳邊，石頭滑！'); if (part === 1) { await say(boss, '唉！入口挖好了，溪水卻從旁邊直直流走，理都不理我們。'); await say(boss, '我想把溪水*擋高一點*，它就會轉進來。東邊有竹籠，西邊有石頭，你去試試，放進溪裡！'); part = 2; boss.mark(); UI.quest('拿東西放進溪裡，把水擋高'); S.act2 = null; }
    else if (part < 5) await say(boss, '光是竹籠太輕，光是石頭會滾。嗯……'); else await say(boss, '記住，水*只會往低處或平的地方走*。挖錯了可以填回去，不扣工。'); };
  /* 攔水 */ const sx0 = [-1.6, -2.9, -4.2];
  const slots = [-2.1, -3.5, -4.9].map((x, i) => S.thing({ x, z: -8.5, r: 1.2, label: '放進溪裡', show: () => part === 2 && carry && !slots[i].full, on: async () => put(i) })), sx = [-1.6, -2.9, -4.2], wy = river.position.y;
  const model = k => one(b => { if (k === 'b') basketCone(b, 0, 0, .8, 0, 1); if (k === 's') for (let i = 0; i < 4; i++) P3.rock(b, (i - 1.5) * .2, (i % 2) * .2, .55, (i % 2) * .15); if (k === 'g') basketCone(b, 0, 0, .8); });
  const take = k => { carry = k; P.hold(model(k), k === 's' ? 1.62 : 1.6); P.spd = k === 'g' ? 3.2 : 4.4; AU.sfx(k === 'b' ? 'pop' : 'dig'); };
  S.thing({ x: 4.6, z: -7.4, r: 1.7, label: '拿竹籠', show: () => part === 2 && carry !== 'g' && carry !== 'b', quick: 1, on: () => take('b') });
  S.thing({ x: -4.4, z: -7.2, r: 1.7, label: '搬石頭', show: () => part === 2 && !carry, quick: 1, on: () => take('s') });
  S.thing({ x: -4.4, z: -7.2, r: 1.7, label: '裝石頭', show: () => part === 2 && carry === 'b' && tried >= 1, quick: 1, on: () => { take('g'); UI.toast('做成石笱了！', 1); AU.sfx('yes'); } });
  guide(S, '籠', 4.9, -8, () => part === 2 && !carry && set < 3, 1.9); guide(S, '石', -4.4, -8, () => part === 2 && (carry === 'b' && tried >= 1), 1.7); slots.forEach((t, i) => guide(S, '放', sx0[i], -9.6, () => part === 2 && !t.full && (carry === 'g' || carry && !tried) && !slots.slice(0, i).some(q => !q.full), 1.2));
  async function put(i) {
    const k = carry, m = model(k); P.hold(null); carry = null; P.spd = 0; const x = sx[i]; S.root.add(m); AU.sfx('splash'); puff(S, x, wy + .4, -10.2, { c: '#dff6f4', n: 12, sp: 1.2 }); const z = -10.1; await tween(.35, t => m.position.set(lerp(P.x, x, t), wy + 1.6 - t * 2 + .2, lerp(P.z, z, t)));
    if (k !== 'g') { tried++; C.focus = { x: x - 2, z: -9 }; await tween(1.6, t => { m.position.set(x - t * 9, wy - .35 - (k === 's' ? t * .6 : -Math.sin(t * 9) * .12), z); m.rotation.z = t * (k === 's' ? 9 : 4); }, t => t * t); S.root.remove(m); m.geometry.dispose(); C.focus = null; await say(boss, k === 'b' ? '啊！竹籠太輕，被沖走了……' : '啊！石頭一顆一顆滾走了……', { nocam: 1 }); if (tried === 1) await linCome(); return; }
    m.position.y = wy - .42; slots[i].full = 1; set++; river.position.y = wy + set * .09; UI.quest(`把石笱排進溪裡（${set} / 3）`); UI.toast(['一個！', '兩個！水變高了！', '三個！'][set - 1], 1); if (set === 3) await digIntro();
  }
  async function linCome() { lin.g.visible = true; lin.solid = true; lin.put(-7.4, -8.2, 1.4); await lin.go(-5.9, -7.2, 2.4); await say(lin, '年輕人，竹籠和石頭吵架了嗎？怎麼不讓它們*在一起*？'); await say(lin, '把石頭裝進竹籠。竹籠抱住石頭，石頭壓住竹籠，大水也推不走。這叫*石笱*。'); await me('（先拿竹籠，再走到石頭堆那裡裝滿！）'); UI.quest('做三個石笱，排進溪裡（0 / 3）'); }
  /* 挖圳 */
  const cur = one(b => { for (const s of [-1, 1]) { b.a(box(Q, .07, .1, .02), '#fff', [0, 0, s * (Q / 2 - .05)]); b.a(box(.1, .07, Q, .02), '#fff', [s * (Q / 2 - .05), 0, 0]); } }, GLOW); cur.castShadow = cur.receiveShadow = false; cur.visible = false; S.root.add(cur); let aim = null;
  const nb = (r, c) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]], linked = (r, c) => r === 0 && c === 3 || nb(r, c).some(q => dug[q]); const cost = (r, c) => rock[r + ',' + c] ? 3 : 1;
  const nums = []; const showNums = () => { for (let r = 0; r < 8; r++) for (let c = 0; c < 7; c++) { const l = label('num', H[r][c], () => [cx(c), H[r][c] * ST + (dug[[r, c]] ? -.1 : .12), cz(r)]); l.r = r; l.c = c; nums.push(l); } };
  S.upd.push(() => { if (part !== 5) { cur.visible = false; return; } nums.forEach(l => l.hide = Math.hypot(cx(l.c) - P.x, cz(l.r) - P.z) > 3.4); aim = null; if (canMove()) { const t = [cell(P.x + Math.sin(P.ry) * 1.15, P.z + Math.cos(P.ry) * 1.15), cell(P.x, P.z)]; for (const q of t) if (q && (dug[q] ? !nb(...q).some(n => dug[n] && dug[n] > dug[q]) : linked(...q))) { aim = q; break; } } cur.visible = !!aim; if (aim) { cur.position.set(cx(aim[1]), H[aim[0]][aim[1]] * ST + .06, cz(aim[0])); cur.scale.setScalar(.93 + Math.sin(G.t * 6) * .035); } });
  const close = o => o && o.talk && Math.hypot(o.x - P.x, o.z - P.z) < 1.1; S.actLabel = o => part === 5 && aim && !close(o) ? dug[aim] ? '填回去' : rock[aim] ? '搬石頭\n3 工' : '挖' : o && (o.label || '說話');
  const trench = {}; let seq = 0;
  S.onAct = () => { if (part !== 5 || !aim || close(near)) return false; const [r, c] = aim, k = r + ',' + c; if (dug[aim]) { S.root.remove(trench[k]); trench[k].geometry.dispose(); delete trench[k]; delete dug[aim]; work += cost(r, c); if (tiles[k]) tiles[k].visible = true; AU.sfx('pop'); mt(); return true; }
    if (work < cost(r, c)) { AU.sfx('no'); UI.toast('工數不夠了！填回一些再試', 1.4); return true; } if (hunt(r, c) && !deal) { interact({ on: async () => huntTalk(), x: P.x, z: P.z }); return true; }
    dug[aim] = ++seq; work -= cost(r, c); if (tiles[k]) tiles[k].visible = false; const y = H[r][c] * ST; trench[k] = one(b => { b.a(box(1.36, .05, 1.36, .02), ['#7a5a36', '#6b4d2c'], [0, .03, 0]); for (let i = 0; i < 4; i++) P3.rock(b, i % 2 ? .72 : -.72, i < 2 ? .5 : -.45, .22, 0, ['#c9a878', '#a58657']); }); trench[k].position.set(cx(c), y, cz(r)); S.root.add(trench[k]); AU.sfx('dig'); P.pose = 'swing'; wait(.25).then(() => { if (P.pose === 'swing') P.pose = ''; }); puff(S, cx(c), y + .2, cz(r), { c: '#b8905a', n: 7 }); mt(); return true; };
  const mt = () => UI.meter(`<span>剩下 <b>${work}</b> 工</span><span>已挖 <b>${Object.keys(dug).length}</b> 格</span>`);
  async function digIntro() {
    AU.sfx('yes'); C.focus = { x: 0, z: -8 }; await say(boss, '水位升高了！溪水轉進圳頭了！', { nocam: 1 }); await say(lin, '還早呢。水進得來，還要*走得到*田裡。', { nocam: 1 }); await say(lin, '你看腳下的地，有高有低。數字越大越高。水只肯往*一樣高或更低*的地方走，絕對不爬坡。', { nocam: 1 }); await say(boss, `從圳頭往南挖，接到最下面的田。大家只剩 *${DIG.budget} 天的工*，大石頭一顆要花 3 工。`, { nocam: 1 });
    await say(lin, '西邊插紅旗的那塊地，是*東螺社的獵場*。要不要從那裡過，你自己想清楚。', { nocam: 1 }); lin.go(-6.8, -5.6, 3).then(() => lin.look(0, 0)); boss.go(7.4, -6, 3).then(() => boss.look(0, 0)); eld.mark('…'); part = 5; showNums(); mt(); UI.quest('從圳頭挖到南邊的田（水不會爬坡）'); S.zoom = 1.08; C.focus = null; S.act2 = { label: '放水試試', on: () => interact({ on: flow, x: P.x, z: P.z }) }; P.put(0, -7.2, 0);
  }
  async function huntTalk() {
    eld.mark(); if (Math.hypot(eld.x - P.x, eld.z - P.z) > 2.6) { eld.jump(); await eld.go(P.x - 1.3, P.z + .5, 6, 3); } if (deal === 1) return say(eld, '說好的，水也分我們一條。我們等著看喔。');
    await say(eld, '等一下。這裡是我們東螺社打獵的地方。'); await say(eld, '這幾年，一塊一塊的草原都變成田。每一次，都沒有人*先來問我們*。');
    const i = await ask(eld, '你想從這裡挖過去嗎？', ['對不起。可以一起商量嗎？', '那我們繞路，不挖這裡', '挖圳對大家都好，我要挖']);
    if (i === 0) { await say(eld, '嗯……你是第一個開口問的。'); await say(eld, '可以過。可是水要*分一條給我們*，獵場也不能再變小。說好了？'); await me('說好了！我會寫在圳頭的石頭上。'); deal = 1; CH2.way = 'deal'; UI.toast('講好了分水的約定', 1.4); }
    if (i === 1) { await say(eld, '謝謝。繞路很累，我知道。'); }
    if (i === 2) { await say(eld, '……「對大家都好」。那個「大家」裡面，有我們嗎？'); eld.pose = 'sad'; deal = 2; CH2.way = 'took'; UI.toast('你可以挖，但她轉過頭去了', 1.6); }
    eld.go(-7.4, .6, 3.4).then(() => { if (part === 5) eld.want = deal === 2 ? -1.6 : 1.4; });
  }
  eld.on = async () => { if (part < 5) await say(eld, '你們在找水。我們的鹿也在找水。'); else if (deal === 2) await say(eld, '……'); else await huntTalk(); };
  lin.on = async () => { await say(lin, part < 5 ? '竹籠抱石頭，石頭壓竹籠。' : '看數字。水從 5 可以到 5，可以到 4，就是*到不了 6*。先用眼睛走一遍，再動鋤頭。'); };
  async function flow() {
    if (!dug['0,3']) { await say(lin, '要從最上面的圳頭開始挖，水才進得來喔。', { nocam: 1 }); return; }
    const q = [[0, 3]], seen = { '0,3': 1 }, stop = []; let win = 0, n = 0; pour(cx(3), HR * .8 + .29, -7.6); AU.sfx('splash'); C.wantZoom = 1.1;
    while (q.length) { const [r, c] = q.shift(); pour(cx(c), H[r][c] * ST + .1, cz(r), 1.36, 1.5); if (nb(r, c).some(([a, d]) => seen[[a, d]] && d !== c)) pour(cx(c), H[r][c] * ST + .098, cz(r), 1.72, 1.36); C.focus = { x: cx(c), z: cz(r), y: H[r][c] * ST }; n++; if (n % 2) AU.sfx('tap'); puff(S, cx(c), H[r][c] * ST + .2, cz(r), { c: '#cdf3f2', n: 4, sp: .7 }); await wait(.16); if (DIG.goal(r, c)) { win = 1; break; } for (const [a, d] of nb(r, c)) if (dug[[a, d]] && !seen[[a, d]]) { if (H[a][d] > H[r][c]) stop.push([r, c, a, d]); else { seen[[a, d]] = 1; q.push([a, d]); } } }
    const passHunt = Object.keys(seen).some(k => hunt(...k.split(',').map(Number)));
    if (win) { if (!passHunt) CH2.way = 'detour'; AU.sfx('fan'); UI.toast('水到田邊了！', 1.6); await wait(1.4); part = 6; nums.forEach(l => l.hide = true); UI.meter(''); S.act2 = null; await say(boss, '通了！圳路通了！十年啊，整整*十年*！'); await say(lin, '這只是試水。真正放水那一天，水會衝得比牛還快。'); await say(boss, '要有人跑在水前面，把水*帶*到田裡。{me}，你腳快，就是你了！'); await me('等等，什麼叫「跑在水前面」？'); load(ch2run); return; }
    const x = stop[stop.length - 1]; await wait(.4); if (x) { AU.sfx('no'); await say(lin, `水停住了。這裡高度 ${H[x[0]][x[1]]}，前面是 ${H[x[2]][x[3]]}。*水不會爬坡*，換一條路吧。`, { nocam: 1 }); } else await say(lin, '水走到這裡，前面沒有路了。再往南邊接下去。', { nocam: 1 }); canal.children.slice().forEach(m => { canal.remove(m); m.geometry.dispose(); m.material.dispose(); }); C.focus = null;
  }
  S.dig = { dug, get part() { return part; }, cx, cz };
  return async () => {
    await UI.role(kid({ hat: 'li', cloth: '#e9e0c9', trim: SAVE.cloth, sash: SAVE.cloth }), '圳工小幫手', '跟著大人一起開水圳', '三百年前的彰化平原，土很肥，卻常常缺水。大家想把濁水溪的水，引到幾十里外的田裡。');
    mud.mark('!'); mud.jump(); await say(mud, '啊！是郵差！這邊這邊！'); UI.quest('跟阿泥說話');
  };
}

/* 跑水：在乾圳道裡，跑給水追 */
function ch2run(S) {
  S.ch = 2; AU.play('run'); UI.era('1719 年', '新圳道・放水日'); look({ sky: '#6cc6ea 0%,#c3eef0 44%,#f8f6dc 62%', hg: '#c8bd86' }); S.zoom = 1.12; C.wantZoom = 1.12; C.wantPitch = .62;
  const LEN = 128, b = new B(), g = new B(), pl = (w, x, y, c1, c2) => { const q = new T.PlaneGeometry(w, LEN + 60, 1, 190); q.rotateX(-Math.PI / 2); b.a(q, c1, [x, y, -LEN / 2]); };
  pl(4.8, 0, -.5, '#a37d4c'); pl(30, 17.6, 0, '#a5cf5c'); pl(30, -17.6, 0, '#a5cf5c'); for (let z = 26; z > -LEN - 26; z -= 1.6) for (const s of [-1, 1]) { b.a(box(.5, .72, 1.64, .1), ['#c9a56c', '#94703f'], [s * 2.55, -.2, z]); if ((z * 10 | 0) % 3) b.a(sph(8, 6), ['#b9b6ab', '#8b877b'], [s * 2.4, -.1 + (z % 2) * .06, z + .4], [.2, .17, .26]); }
  const r = seeded(77); for (let z = 20; z > -LEN - 20; z -= 3.1) for (const s of [-1, 1]) { const x = s * (4.6 + r() * 6.5), k = r(); if (Math.abs(z + LEN + 6) < 9) continue; k < .3 ? P3.tree(b, x, z, .8 + r() * .3, r() * 3 | 0) : k < .5 ? P3.bamboo(b, x, z, .9) : k < .7 ? P3.bush(b, x, z, 1, '#fff') : P3.tuft(b, x, z, 1.3); P3.tuft(b, s * (3.4 + r()), z + 1, 1); }
  for (let i = 0; i < 4; i++) { const z = -18 - i * 30, s = i % 2 ? 1 : -1; P3[i % 2 ? 'brick' : 'thatch'](b, s * 7.4, z, s * -.4, .8); }
  for (const s of [-1, 1]) { b.a(box(5.4, .1, 11, .05), '#8a6a42', [s * 5.8, .04, -LEN - 7]); for (let i = 0; i < 48; i++) P3.rice(b, s * 5.8 - 2.1 + (i % 6) * .84, -LEN - 11.4 + (i / 6 | 0) * 1.25, 1.15, .06); }
  S.root.add(b.mesh()); clouds(S, 8, 30); S.yAt = (x, z) => Math.abs(x) < 2.35 ? -.5 : 0; S.inside = (x, z) => Math.abs(x) < 1.95; const P = G.P = new Ent(S, kid({ x: 0, z: 0, ry: Math.PI, hat: 'li', cloth: '#e9e0c9', trim: SAVE.cloth, sash: SAVE.cloth, pants: '#6b7f98' })); P.ctl = 1;
  const K = ['rabbit', 'bear', 'otter', 'squirrel', 'cat', 'frog', 'goat', 'bird']; for (let i = 0; i < 12; i++) { const e = new Ent(S, { kind: K[i % 8], x: (i % 2 ? 1 : -1) * 3.5, z: -9 - i * 10, ry: (i % 2 ? -1 : 1) * 1.2, cloth: ['#e5533d', '#4d8fd6', '#ffcb3d', '#5fb86a'][i % 4], trim: '#fff', hat: i % 3 ? 'li' : '', s: .95 }); e.pose = 'cheer'; }
  const mud = new Ent(S, { kind: 'rabbit', name: '阿泥', col: '#a9804f', x: 3.3, z: -LEN - 3, ry: -1, cloth: '#e0b070', trim: '#8a5a34', hat: 'li', voice: 460, s: .88 }), boss = new Ent(S, { kind: 'buffalo', name: '工頭 大水牛', col: '#5f6b75', x: -3.4, z: -LEN - 3.4, ry: 1, cloth: '#5f8fb8', trim: '#fff', sash: '#e5533d', hat: 'li', voice: 170, s: 1.1 }), eld = new Ent(S, { kind: 'deer', name: '東螺社的阿姆', col: '#b5502f', x: 3.6, z: -LEN - 5.4, ry: -1, cloth: '#c9402f', trim: '#fff1d6', sash: '#2f5b43', hat: 'band', hatC: '#fff1d6', voice: 330, lash: 1 });
  /* 障礙與稻穗 */
  const obs = [], ear = []; for (let i = 0; i < 25; i++) { const z = -13 - i * 4.5, k = i % 5, x = [-1.2, 1.2, 0, 1.1, -1.1][(i * 3) % 5]; if (k === 4) { const m = one(b => { b.a(cyl(1, 1, 8), ['#b8834a', '#7d5232'], [0, .22, 0], [.2, 4.4, .2], [0, 0, 1.571]); }); m.position.set(0, -.5, z); S.root.add(m); obs.push({ x: 0, z, w: 9, m, h: .35 }); } else { const m = one(b => i % 2 ? P3.rock(b, 0, 0, 1.25) : basketCone(b, 0, 0, .62)); m.position.set(x, -.5, z); S.root.add(m); obs.push({ x, z, w: .62, m, h: i % 2 ? .55 : 1.6 }); } const ex = k === 4 ? 0 : -x || (i % 2 ? 1.2 : -1.2), em = one(b => { for (let j = 0; j < 5; j++) { b.a(sph(7, 5), '#ffd24a', [Math.sin(j) * .06, .5 + j * .09, 0], [.08, .1, .08]); } b.a(cyl(1, 1, 5), '#c9a23a', [0, .3, 0], [.025, .6, .025]); }, GLOW); em.position.set(ex, k === 4 ? .35 : -.4, z + (k === 4 ? 0 : 1.5)); S.root.add(em); ear.push({ x: ex, y: em.position.y, z: em.position.z, m: em }); }
  const wm = new T.Group(), pg = new T.PlaneGeometry(4.7, 60, 8, 40); pg.rotateX(-Math.PI / 2); { const a = new Float32Array(pg.attributes.position.count); for (let i = 0; i < a.length; i++) a[i] = 2.4 - Math.abs(pg.attributes.position.getX(i)) + .1; pg.setAttribute('sd', new T.BufferAttribute(a, 1)); } const wp = new T.Mesh(pg, waterMat({ flow: [0, -4], deep: '#4fb3bd', shal: '#a5e4da' })); wp.position.set(0, -.12, 30); wm.add(wp); const foam = []; for (let i = 0; i < 9; i++) { const m = one(b => b.a(sph(10, 8), ['#ffffff', '#bfeef0'], [0, 0, 0], [.5, .48, .5])); m.position.set(-2 + i * .5, 0, 0); m.castShadow = false; wm.add(m); foam.push(m); } S.root.add(wm);
  let wz = 9, go = false, stun = 0, got = 0, falls = 0, end = false, cp = 0; S.upd.push(dt => {
    wm.position.z = wz; foam.forEach((m, i) => { m.position.y = -.1 + Math.abs(Math.sin(G.t * 9 + i * 1.7)) * .35; m.position.z = Math.sin(G.t * 7 + i) * .22; });
    if (!go) return; const [ix] = inputVec(); stun = Math.max(0, stun - dt); const sp = stun ? 2.1 : 7; P.x = clamp(P.x + ix * dt * (stun ? 1.5 : 4.6), -1.8, 1.8); P.z -= sp * dt; P.v = sp; P.want = Math.PI - ix * .5; wz = Math.min(wz - 6.55 * dt, P.z + 8.5); if (P.z < cp - 32) cp = P.z;
    for (const o of obs) if (!o.hit && Math.abs(o.z - P.z) < .45 && Math.abs(o.x - P.x) < o.w && P.hy < o.h) { o.hit = 1; stun = .75; AU.sfx('no'); C.shake = .4; puff(S, P.x, .1, P.z, { c: '#d9c08f' }); UI.toast(['哎唷！', '小心腳下！', '快站起來！'][falls++ % 3], .7); }
    for (const e of ear) if (!e.off && Math.abs(e.z - P.z) < .6 && Math.abs(e.x - P.x) < .7 && Math.abs(P.y + P.hy + .5 - e.y) < 1.1) { e.off = 1; e.m.visible = false; got++; AU.sfx('coin'); } else if (!e.off) e.m.rotation.y += dt * 3;
    UI.meter(`<span>稻穗 <b>${got}</b></span><span class="bar"><i style="width:${clamp(-P.z / LEN * 100, 0, 100)}%"></i></span><span>水離你 <b>${Math.max(0, wz - P.z | 0)}</b> 步</span>`);
    if (wz - P.z < .7) { go = false; splashBack(); } else if (P.z < -LEN) { go = false; end = true; }
  });
  S.frozen = false; S.actLabel = () => go ? '跳' : ''; S.onAct = () => { if (go && P.hy <= 0 && !stun) P.jump(5.6); return true; };
  async function splashBack() { AU.sfx('splash'); puff(S, P.x, .2, P.z, { c: '#d6f5f4', n: 26, sp: 2.4, sz: .3, d: .9 }); UI.toast('全身濕透！從前面一點再來', 1.4); P.v = 0; await wait(1.3); P.z = Math.min(0, cp + 2); wz = P.z + 8.5; stun = 0; obs.forEach(o => o.hit = o.z > P.z); await wait(.4); go = true; }
  S.run = { obs, get go() { return go; } };
  return async () => {
    C.focus = null; await say('工頭 大水牛', '大家準備好了嗎？放水囉——！', { nocam: 1 }); await nar('左右移動閃開障礙，按「跳」可以跳過木頭和石頭。別被水追上！'); UI.hide(); for (const t of ['三', '二', '一']) { UI.toast(t, .5); AU.sfx('tap'); await wait(.6); } UI.toast('跑！', .8); AU.sfx('bell'); G.cut = false; go = true; await until(() => end, .05);
    G.cut = true; UI.meter(''); P.v = 0; AU.play('ch2'); P.want = Math.PI; P.go(0, -LEN - 4.4, 5); tween(2.2, t => { wz = lerp(P.z + 6, -LEN - 24, t); }); await wait(1.1); AU.sfx('splash'); P.jump(5); await wait(1); P.ctl = 0; G.P.want = 0; confetti(S, 0, -LEN - 4, .6); C.focus = { x: 0, z: -LEN - 4.4 }; C.wantZoom = .95; await wait(.9);
    mud.pose = 'cheer'; await say(mud, `水！真的是水！它自己走過來了！你還帶了 ${got} 把稻穗！`); mud.pose = ''; await say(boss, '以後這裡能種出好多好多*稻米*。一百多個莊，都喝得到這條水。'); await say(boss, '咦，林先生呢？東家要送他一大箱謝禮，他卻*連名字都沒留*，就走了。');
    if (CH2.way === 'deal') { await say(eld, '你說話算話，水真的分過來了。'); await say(eld, '可是東邊的圳，沒有人來問過我們。田越來越多，我們的獵場越來越小。'); } else if (CH2.way === 'detour') { await say(eld, '你們繞了遠路，我看到了，謝謝。'); await say(eld, '可是別條圳不會繞。有了水，草原都變成田，我們要到哪裡打獵呢？'); } else { await say(eld, '水來了。獵場沒了。'); await say(eld, '我們有些人，已經開始收拾東西，準備搬到更遠的地方。'); await me('……我那時候應該先問的。'); }
    await say(mud, '原來，同一條水，有人笑，也有人笑不出來。'); await me('我會把兩邊都寫進信裡。'); UI.hide();
    await finish(2, {
      reply: { parts: ['阿泥：\n你問我，水會不會自己走路。\n會！可是它只往', { o: ['一樣高或更低的地方', '比較高的地方', '人多的地方'], h: '林先生說，水從 5 到不了 6。' }, '走。\n濁水溪的水太急，我們用', { o: ['裝滿石頭的竹籠（石笱）', '一整排的水牛', '很大的水泥牆'], h: '竹籠太輕，石頭會滾，所以把它們……？' }, '把水擋高。\n大家挖了', { o: ['大約十年', '三天', '一百年'], h: '圳通的時候，工頭激動地喊了幾年？' }, '，彰化平原終於有水，\n種出好多好多稻米。\n可是，東螺社的阿姆說，', { o: ['打獵的草原越來越少', '她最喜歡田變多', '水太多，沒地方放'], h: '想想最後那位戴頭帶的阿姆說的話。' }, '。\n這件事也要記得。'] },
      thanks: '郵差：\n昨天我第一次在田裡踩到軟軟的泥巴。\n我把你的信唸給阿姆聽。\n她說，下次有人要挖圳，換她來當翻譯。\n　　　　　　　　　　　阿泥',
      truth: { h: '真實的歷史', tl: [['1709', '施世榜出錢，開始在今天的彰化二水一帶挖圳，引濁水溪的水。'], ['傳說', '水一直引不進來，後來一位自稱「林先生」的人教大家做石笱。他不收謝禮，也沒留下真名。'], ['1719', '水圳完工，灌溉八個堡、一百零三個莊，是清代臺灣規模最大的水利工程。'], ['今天', '二水有林先生廟，每年也有跑水節。這條圳到現在還在用。']], also: '清代有大批漢人移民來臺灣開墾。有些人跟原住民租地、換地，也有人用騙的或直接占走。許多平埔族群因此失去土地，被迫搬遷。', fic: '阿泥、工頭、東螺社的阿姆都是虛構角色；田地的高低和工數是為了解謎設計的。「林先生」的故事是地方流傳的傳說，沒有人知道他到底是誰。' },
      think: THINK[2]
    });
  };
}
