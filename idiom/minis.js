/* ===== 十八段動手的戲。K 是舞台：draw 畫圖、ask 提示、tap 等點擊、btn 等按鈕、loop 每一格 =====
   離開影片時 K.dead 會變真，等待就永遠不會往下走 */
const MINI = {
  /* 按住嘴巴：按越久臉越歪 */
  async mouth(K) {
    let k = 0, on = 0; K.ask('按住她的嘴巴，千萬別叫出聲！'); K.down(() => { on = 1; sfx('squeak'); }, () => on = 0);
    await K.loop(dt => { k = clamp(k + (on ? dt / 3.200 : -dt / 2.500), 0, 1); const q = Math.round(k * 24) / 24; K.draw(ibg('red') + focus(200, 235, 170 - q * 40, 46) + G(200 + (on ? (Math.random() - .5) * 14 * q : 0), 250, 1.550 + q * .2, moHead(q > .1 ? 'ow' : 'shock', q)) + (on ? G(200, 300 + q * 14, 1, E(-24, 0, 34, 24, PA, io(6)) + E(26, 4, 34, 24, PA, io(6)) + L('M-42 -4h30M-40 8h26M10 0h30M12 12h26', IK, 4)) : '') + K.bar(q) + (on ? BIG(200, 104, ['嗚……', '嗚嗚嗚……', '嗚嗚嗚嗚嗚！'][Math.min(2, q * 3 | 0)], 40 + q * 26, '#fff', IK, (Math.random() - .5) * 6 * q, '') : BIG(200, 100, '快按住！', 46, '#fff', IK, -4, ''))); return k >= 1; });
    sfx('ding'); await K.say('忍住了！這張臉，就叫「齜牙咧嘴」。');
  },
  /* 掀開招牌看真相 */
  async signs(K) {
    const S = [['海景房', '一張海報'], ['大泳池', '一個臉盆'], ['五顆星', '老闆自己畫的'], ['空中花園', '一根蔥']], open = [0, 0, 0, 0];
    const pic = [R(-60, -44, 120, 74, 4, '#5ab8e0', bo(4)) + L('M-56 0q14 -10 28 0t28 0t28 0t28 0', '#fff', 5) + C(34, -24, 10, '#ffd35c') + R(-68, -52, 24, 12, 2, '#fff0b0', 'transform="rotate(-30 -56 -46)"') + R(44, -52, 24, 12, 2, '#fff0b0', 'transform="rotate(30 56 -46)"'), P('M-52 -14H52L40 24H-40Z', '#ff9ab0', bo(4)) + E(0, -14, 52, 13, '#9adcff', bo(4)) + G(8, -12, .28, taro({ m: 'full' })), N(5, i => G(-48 + i * 24, -8 + (i % 2) * 8, .85, L('M0 -14L9 12L-13 -4H13L-9 12Z', '#d23a5a', 4), '', i * 17)), G(0, 26, 1, P('M-22 0L-28 -30H28L22 0Z', '#c98f5a', bo(4)) + L('M0 -30V-74M0 -50Q14 -70 18 -78M0 -50Q-14 -70 -18 -78', '#5fb06a', 7))];
    const pos = [[104, 190], [296, 190], [104, 340], [296, 340]], draw = () => K.draw(pbg('sky', 'ging') + BIG(200, 66, '是這樣嗎？', 46, '#ff5a7a', '#fff', -3, '') + pos.map(([x, y], i) => `<g data-k="${i}" style="cursor:pointer">${R(x - 84, y - 64, 168, 132, 14, '#fff6ea', bo(5))}${open[i] ? G(x, y - 4, 1, pic[i], open[i] === 2 ? 'pop' : '') + T(x, y + 56, S[i][1], 18, BR) : R(x - 84, y - 64, 168, 132, 14, '#ffd35c', bo(5)) + G(x, y, 1, T(0, 10, S[i][0], 34, '#d23a5a') + T(0, 42, '宇宙第一', 17, BR), 'sway')}</g>`).join('') + G(200, 494, .85, taro({ m: open.every(x => x) ? 'cry' : 'wow' }), 'bob'));
    K.ask('把四塊招牌都掀開，看看真相！'); draw();
    while (open.some(x => !x)) { const t = await K.tap(); if (t.k === null || open[t.k]) continue; for (const i in open) if (open[i]) open[i] = 1; open[t.k] = 2; sfx('flip'); draw(); }
    await K.say('名字好聽，實際卻差十萬八千里。');
  },
  /* 飲料訂單塞進腦袋 */
  async orders(K) {
    const O = ['珍奶半糖少冰', '綠茶去冰加珍珠', '珍奶不要珍珠', '紅茶拿鐵不要紅茶', '冰沙去冰', '跟他一樣，但不一樣', '我要兩杯，不對，三杯', '隨便']; let n = 0;
    const cap = ['r', 'b', 'g', 'w'], draw = (go) => K.draw(gbg('hot') + G(200, 480, 1.500, nut({ c: 'y', m: n > 5 ? 'dizzy' : n > 2 ? 'wow' : 'happy', puff: n * .125 }), go ? 'pop' : n > 4 ? 'shake' : '') + (n < 8 ? `<g data-k="1" style="cursor:pointer">${G(n % 2 ? 330 : 70, 300, .95, nut({ c: cap[n % 4], m: 'happy', arm: 'up' }), 'bob')}${say(200, 96, O[n], n === 6 ? 24 : 30, '#fff', '#22140a', n % 2 ? 1 : -1)}</g>` : '') + BIG(334, 476, `${n}／8`, 32, '#fff', '#b5723a', 0, ''));
    K.ask('點一下訂單，塞進隊長的腦袋！'); draw();
    while (n < 8) { await K.tap(); n++; sfx(n > 7 ? 'boing' : 'pop'); draw(1); if (n === 8) break; }
    await K.say('「隨便」這兩個字，成了最後一根稻草。');
  },
  /* 狂點爬樓梯 */
  async stairs(K) {
    let n = 0, v = 0, last = -1; K.ask('一直點、一直點！幫騎士爬完 999 階！'); K.down(() => { v = Math.min(v + 34, 170); sfx('step'); });
    await K.loop(dt => { n = Math.min(999, n + v * dt * 1.350); v = Math.max(0, v - v * dt * 1.500); const f = n * .9, k = n > 700 ? 2 : n > 350 ? 1 : 0;
      K.draw(R(0, 0, 400, 500, 0, SKY.dusk) + spark(12) + N(12, i => { const y = 470 - i * 56 + (f % 56), x = 40 + i * 34; return R(x - 60, y, 400, 60, 0, i % 2 ? '#8a6ad0' : '#7a5ac0') + R(x - 60, y, 400, 9, 0, '#c9a6f0'); }) + `<g transform="translate(130 ${352 + Math.abs(Math.sin(n * .4)) * -14 * Math.min(1, v / 40)}) rotate(${k * 5})">${G(0, 0, 1.150, knight({ k, m: k > 1 ? 'tired' : k ? 'sad' : 'happy', arm: k > 1 ? 'limp' : 'down' }))}</g>` + BIG(270, 84, `${n | 0} 階`, 54, '#fff', '#5a3fa8', -4, '') + K.bar(1 - n / 999, '體力', n > 700 ? '#ff5a5a' : '#8fe07a')); return n >= 999; });
    sfx('crash'); await K.say('到了！體力：０。');
  },
  /* 三件好事點亮星星 */
  async deeds(K) {
    const A = [['螞蟻被雨淋濕了', '撐傘'], ['小狐狸肚子餓', '分餅乾'], ['蝸牛爬不上坡', '推一把']], d = [0, 0, 0], pos = [[80, 440], [200, 452], [320, 440]];
    const draw = (fin) => { const n = d.filter(x => x).length, st = fin ? 10 : n * 3; K.draw(R(0, 0, 400, 500, 0, '#8a7ad0') + R(0, 0, 400, 500, 0, 'url(#pdot)') + P('M0 330Q100 312 200 326T400 322V500H0Z', '#bfeede') + (fin ? `<g class="pop">${L(elestar.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y + 40}`).join('') + 'M276 130L300 150M126 170L120 110', '#fff', 3, 'stroke-dasharray="2 8"')}${G(196, 272, 1.300, `<g opacity=".35">${ele({ chute: 0 })}</g>`)}</g>` : '') + elestar.slice(0, st).map(([x, y], i) => star(x, y + 40, .7)).join('') +
      pos.map(([x, y], i) => `<g data-k="${i}" style="cursor:pointer">${R(x - 58, y - 122, 116, 160, 16, d[i] ? '#fff0b0' : '#fff', bo(4))}${[G(x, y - 20, 1.250, ant(d[0])) + (d[0] ? '' : L(`M${x - 34} ${y - 104}l-5 16M${x} ${y - 108}l-5 16M${x + 34} ${y - 104}l-5 16`, '#5ab8e0', 5)), G(x, y, .75, fox({ m: d[1] ? 'happy' : 'cry', arm: 'hold' })) + (d[1] ? C(x, y - 24, 13, '#d99a5a', bo(3)) + C(x - 4, y - 28, 2, BR) + C(x + 4, y - 20, 2, BR) : ''), G(x, y - 24, .62, snail(), d[2] ? 'bob' : '', d[2] ? 0 : -18)][i]}${T(x, y + 26, d[i] ? '謝謝你！' : A[i][1], 19, BR)}</g>`).join('')); };
    K.ask('幫圓圓做三件好事，看看天上會怎樣。'); draw();
    while (d.some(x => !x)) { const t = await K.tap(); if (t.k === null || d[t.k]) continue; d[t.k] = 1; sfx('magic'); draw(); K.ask(A[t.k][0] + '……圓圓幫了忙，天上多了星星。'); }
    await K.wait(900); draw(1); sfx('ding'); await K.say('星星連起來，好像……一隻大象？');
  },
  /* 再唱一首，還是回家織網 */
  async sing(K) {
    let y = 1, w = 0; const ly = ['♪ 魚啊～你好圓～', '♪ 我想你～想到流口水～', '♪ 為什麼～你不自己跳上來～', '♪ 第一百首～還是沒有魚～', '♪ 肚子～咕嚕嚕嚕～'];
    const draw = (net) => K.draw(pond() + (net ? '' : notes(230, 130)) + G(130, 410, 1.150, cat({ m: net ? 'ok' : 'sing', arm: net ? 'eat' : 'sing' }), net ? '' : 'sway') + N(Math.min(5, y), i => G(236 + (i % 3) * 58, 440 + (i / 3 | 0) * 30, .32, fish({ hat: 0, m: i % 2 ? 'happy' : 'blank' }), 'float', 0, -i * .3)) + (net ? G(270, 250, 1, E(0, -86, 80, 16, 'none', 'stroke="#e8c98a" stroke-width="9"') + N(w, i => L(i % 2 ? `M${-66 + i * 12} -76Q${-40 + i * 8} 20 0 60` : `M-76 ${-66 + i * 14}Q0 ${-40 + i * 14} 76 ${-66 + i * 14}`, '#fff', 4)), 'pop') : '') + BIG(200, 60, `第 ${y} 年`, 44, '#ffd75e', '#3a3080', -3, ''));
    draw(); K.ask('貓國王好想吃魚。接下來要做什麼？'); sfx('sing');
    for (;;) { const c = await K.btn(['再唱一首', '回家織網']); if (c) break; y++; sfx('sing'); draw(); K.ask(`${ly[(y - 2) % 5]}（${y > 4 ? '魚聽得很開心，可是一條也沒上岸' : '池裡的魚拍拍手'}）`); }
    K.ask('對！點一點，把網子織起來！'); draw(1); while (w < 9) { await K.tap(); w++; sfx('tick'); draw(1); } sfx('ding'); await K.say(`唱了 ${y} 年，織網只花了幾分鐘。`);
  },
  /* 扛磚鋪路：把磚拖到路上 */
  async bricks(K) {
    const W = ['早起', '練習', '失敗', '再試一次', '請教別人', '不放棄']; let n = 0, p = null;
    const draw = () => K.draw(mud() + road(n) + (n < 6 ? `<g opacity=".9" class="flick">${L(`M${46 + n * 24} ${500 - n * 27}H${354 - n * 24}L${330 - n * 24} ${473 - n * 27}H${70 + n * 24}Z`, '#fff', 4, 'stroke-dasharray="9 9"')}</g>` : '') + G(330, 230, .62, girl({ m: 'happy', arm: 'up', acc: 'helmet', dress: 'brick', boots: 1 }), 'bob') + (n < 6 ? `<g data-k="b" style="cursor:grab">${brick(p ? p.x : 110, p ? p.y + 26 : 170, 1.700, W[n])}</g>` : '') + BIG(110, 66, `${n}／6`, 38, '#fff', '#d4552e', -3, ''));
    K.ask('把磚塊拖到虛線框裡，一塊一塊鋪上去！'); draw();
    while (n < 6) { await K.drag((q, end) => { p = q; if (end) { const ok = q.y > 300; p = null; if (ok) { n++; sfx('stone'); } draw(); return true; } draw(); }); }
    sfx('magic'); await K.say('每一塊努力，都變成了路。');
  },
  /* 把憋住的話全部喊出來 */
  async speak(K) {
    const W = ['我不喜歡香菜！', '掃地要輪流啦！', '那個笑話不好笑！', '布丁是我的！', '其實我怕黑！', '不要再捏我的臉！', '我也想當隊長！', '我肚子好餓！'], P0 = [[120, 80], [290, 124], [104, 176], [300, 214], [94, 268], [306, 304], [92, 350], [292, 60]]; let n = 0;
    const draw = () => K.draw(pbg('mint') + G(200, 470, 1.250, hut(), n ? 'boom' : '') + W.slice(0, n).map((t, i) => say(P0[i][0], P0[i][1], t, 17, ['#fff', '#ffe0e8', '#fff0b0', '#e0d0ff'][i % 4], BR, i % 2 ? -1 : 1, i === n - 1 ? 'pop' : 'float')).join('') + K.bar(1 - n / 8, '憋住的話', '#ff7a8f'));
    K.ask('連續點小屋，把心裡的話全部說出來！'); draw(); while (n < 8) { await K.tap(); n++; sfx('pop'); draw(); } sfx('ding'); await K.say('一句都不剩，好暢快！');
  },
  /* 謠言一直轉傳 */
  async rumor(K) {
    const W = ['阿墨的布丁少了一口', '阿墨的布丁被偷了', '阿墨被布丁偷了？', '會偷人的布丁！快逃！', '布丁吃掉了整間教室！', '布丁大軍攻進市政府！']; let n = 0;
    const draw = () => K.draw(ibg('paper') + R(0, 0, 400, 500, 0, 'url(#dotv)', 'opacity=".18"') + city(470) + wave(60 + n * 56) + G(200, 200 - n * 14, 1, R(-172, -66, 344, 128, 14, '#fff', io(6)) + R(-172, -66, 344, 34, 14, IK) + T(-104, -42, '全校群組', 19, '#fff') + T(0, 12, W[n], n === 0 || n === 1 ? 28 : 27, n > 3 ? RE : IK) + `<g data-k="1" style="cursor:pointer">${R(-70, 28, 140, 44, 22, RE, io(5)) + T(0, 58, '轉傳', 25, '#fff')}</g>`, 'pop', (n % 2 ? 2 : -2)));
    K.ask('你收到一則訊息。按「轉傳」看看會怎樣？'); draw(); while (n < 5) { const t = await K.tap(); if (!t.k) continue; n++; sfx(n > 3 ? 'crash' : 'pop'); draw(); K.ask(['', '傳出去，多了一點點。', '再傳出去，好像怪怪的……', '越傳越誇張了！', '浪越來越高了！！', '完了，停不下來了！'][n]); if (n < 5) await K.wait(250); }
    await K.wait(1100); await K.say('沒查證就轉傳，小事變大浪。');
  },
  /* 用手指撥動時間 */
  async time(K) {
    let t = 0, x0 = null, t0 = 0, seen = -1; const draw = () => { const i = Math.round(t); if (i !== seen) { seen = i; sfx('flip'); } K.draw(`<g class="fade" data-e="${i}">${ERA[i]()}</g>` + G(90, 484, 1.050, nut({ old: 1, c: 'g', m: i > 2 ? 'wow' : 'happy' })) + BIG(200, 60, ['五百年前', '兩百年前', '一百年前', '三十年前', '現在'][i], 42, '#fff', '#22140a', -3, '') + R(140, 440, 230, 14, 7, '#00000055') + C(147 + t / 4 * 216, 447, 17, '#ffe04a', 'stroke="#fff" stroke-width="5"')); K.ask(['時間轉盤：往右慢慢滑！', '海水退了，變成沙灘。', '沙灘種滿桑樹，變成桑田。', '桑田蓋起了飲料店……', '飲料店又變成夾娃娃機店！'][i]); };
    draw(); K.move(p => { if (x0 === null) { x0 = p.x; t0 = t; } t = clamp(t0 + (p.x - x0) / 62, 0, 4); draw(); }, () => x0 = null);
    await K.until(() => t > 3.900); sfx('ding'); await K.say('爺爺：「等一下……我的海呢？！」');
  },
  /* 看過前人的教訓，換你回答 */
  async mirror(K) {
    const O = ['等一下再寫', '明天再寫', '我已經寫完了', '寒假最後一天再寫'], out = [0, 0, 0, 0];
    const draw = m => K.draw(ibg(m ? 'red' : 'dark') + (m ? focus(200, 220, 100, 60) : aura(200, 470, 2, VI)) + G(200, m ? 520 : 470, m ? 2.300 : 1.550, hw(), m ? 'boom' : 'bob') + (m ? BIG(200, 90, '啊嗚！', 84, '#fff', IK, -5, 'boom') : G(200, 80, 1, R(-150, -40, 300, 66, 12, '#fff', io(6)) + T(0, 6, '作業寫了沒？', 36, RE), 'shake')));
    for (;;) { draw(0); K.ask('換你了！前面兩個人怎麼被吃的，還記得嗎？'); const c = await K.btn(O, out); if (c === 2) break; out[c] = 1; draw(1); sfx('crash'); K.ask(c < 2 ? '你也被吃掉了！剛剛鏡子裡不是才演過嗎？' : '拖到最後一天，下場也一樣！'); await K.wait(1700); }
    sfx('ding'); await K.say('你有記取前人的教訓！');
  },
  /* 抓包 */
  async clues(K) {
    const S = [[206, 298, '巧克力？這是我的鬍子。'], [118, 336, '糖果紙？這是我的皮膚。'], [312, 430, '罐子自己跟我回家的。'], [206, 456, '腳印？對，是我。所以呢？']], f = [0, 0, 0, 0]; let last = -1;
    const draw = () => K.draw(pbg('lem') + G(200, 440, 2.050, tempura({ arm: 'down' }), last < 0 ? 'bob' : '') + G(312, 460, .8, jar(0)) + [[96, 350, 20], [118, 336, -16], [136, 356, 50]].map(([x, y, r], i) => G(x, y, .9, P('M-20 -9L-8 -5V5L-20 9ZM20 -9L8 -5V5L20 9Z', ['#ff9ab0', '#9adcff', '#ffd35c'][i], bo(3)) + E(0, 0, 11, 8, ['#ff9ab0', '#9adcff', '#ffd35c'][i], bo(3)), '', r)).join('') + N(4, i => E(150 + i * 34, 476 - (i % 2) * 10, 9, 6, '#8a4a2e', 'opacity=".7"')) + S.map(([x, y], i) => `<g data-k="${i}" style="cursor:pointer">${C(x, y, 46, '#fff', 'opacity="0"')}${f[i] ? G(x, y, 1, C(0, 0, 34, '#fff', 'opacity=".88" stroke="#ff3a5a" stroke-width="6"') + T(0, 9, '抓包', 25, '#ff3a5a'), i === last ? 'pop' : '', -10) : C(x, y, 30, 'none', `stroke="${BR}" stroke-width="3" stroke-dasharray="5 7" class="flick"`)}</g>`).join('') + (last < 0 ? '' : say(200, 80, S[last][2], 20)));
    K.ask('阿甜說不是他。把四個證據找出來！'); draw(); while (f.some(x => !x)) { const t = await K.tap(); if (t.k === null || f[t.k]) continue; f[t.k] = 1; last = +t.k; sfx('hit'); draw(); K.ask(['證據一：嘴巴上的巧克力！', '證據二：口袋裡的糖果紙！', '證據三：空罐子！', '證據四：巧克力腳印！'][last]); }
    await K.wait(700); await K.say('證據全在，他還一臉沒事的樣子。');
  },
  /* 保衛巧克力 */
  async guard(K) {
    let left = 12, ch = 6, arms = [], nx = .3, id = 0, hit = 0; const pos = N0(6).map(i => [130 + (i % 3) * 70, 250 + (i / 3 | 0) * 70]); K.ask('點掉伸過來的爪子！撐住十二秒！');
    K.down(p => { const a = arms.find(a => !a.z && Math.hypot(a.x + (a.tx - a.x) * a.t - p.x, a.y + (a.ty - a.y) * a.t - p.y) < 62); if (a) { a.z = 1; hit++; sfx('hit'); } });
    await K.loop(dt => { left -= dt; nx -= dt; if (nx < 0) { nx = .95 - (12 - left) * .04; const e = Math.random() * 4 | 0, tg = pos[Math.random() * 6 | 0]; arms.push({ id: id++, x: [-30, 430, 60 + Math.random() * 280, 60 + Math.random() * 280][e], y: [120 + Math.random() * 300, 120 + Math.random() * 300, 60, 530][e], tx: tg[0], ty: tg[1], t: 0, z: 0 }); }
      for (const a of arms) { a.t += a.z ? -dt * 2.600 : dt * (.42 + (12 - left) * .022); if (a.t >= 1 && !a.z) { a.z = 2; if (ch > 1) ch--; sfx('boing'); } } arms = arms.filter(a => a.t > -.1);
      K.draw(gbg('dusk') + pos.map(([x, y], i) => i < ch ? choco(x, y + 20, 1.150) : '').join('') + G(60, 474, 1, nut({ c: 'r', m: 'wow', arm: 'up' }), 'shake') + G(344, 474, 1, nut({ c: 'b', m: 'mad', arm: 'up' }), 'shake') + arms.map(a => { const x = a.x + (a.tx - a.x) * a.t, y = a.y + (a.ty - a.y) * a.t; return L(`M${a.x} ${a.y}L${x} ${y}`, '#22103e', 30) + L(`M${a.x} ${a.y}L${x} ${y}`, a.z ? '#c9a2f2' : '#6a3ab8', 17) + `<g transform="translate(${x} ${y}) rotate(${Math.atan2(a.ty - a.y, a.tx - a.x) * 57.300})">${L('M0 0L30 -18M0 0L36 0M0 0L30 18', '#22103e', 12)}${C(0, 0, 18, a.z ? '#ff5a5a' : '#6a3ab8', 'stroke="#22103e" stroke-width="5"')}</g>` + (a.z === 1 && a.t > .2 ? BIG(x, y - 26, '啪！', 32, '#ffe04a', '#22103e', -8, '') : ''); }).join('') + BIG(200, 62, `${Math.max(0, Math.ceil(left))} 秒`, 46, '#fff', '#6a3ab8', 0, '')); return left <= 0; });
    sfx('ding'); await K.say(ch === 6 ? '一塊都沒被搶走！太厲害了！' : `擋下 ${hit} 隻爪子，還剩 ${ch} 塊！`);
  },
  /* 看火候 */
  async grill(K) {
    let n = 0, burn = 0; while (n < 3) { let t = 0, stop = 0; const sp = .55 + n * .22; K.ask(['香腸變成金黃色的時候，點一下！', '好香！第二根，火比較大喔。', '最後一根！看準了再點！'][n]); K.down(() => stop = 1);
      await K.loop(dt => { t += dt * sp; const k = t > 1.240 ? 2 : t > .860 ? 1 : 0; K.draw(fbg('dusk', spark(8), 0) + R(0, 400, 400, 100, 0, '#5a3444') + G(120, 440, 1.250, dragon({ m: 'blow', fire: 1 })) + G(300, 300, 1.550, saus(0, 0, 1, k), k === 1 ? 'shake' : '') + N(3, i => saus(70 + i * 120, 478, .7, i < n ? 1 : 0)).replace(/^/, '') + R(60, 60, 280, 30, 15, '#fff') + R(64, 64, 129, 22, 11, '#ffb4b4') + R(193, 64, 57, 22, 0, '#ffd23a') + R(250, 64, 86, 22, 11, '#4a3a4a') + P(`M${64 + Math.min(1.800, t) / 1.800 * 272} 98l-11 18h22Z`, '#fff') + T(221, 81, '剛好', 17, '#7a3a1a')); return stop || t > 1.800; });
      K.off(); const ok = t > .860 && t <= 1.240; if (ok) { n++; sfx('ding'); K.ask(['', '外脆內嫩！', '完美！', '龍火等級！'][n]); } else { burn++; sfx('boing'); K.ask(t < .860 ? '還是生的！再烤一次。' : '焦掉了……爺爺說沒關係，再來。'); } await K.wait(900); }
    await K.say(burn ? `烤壞 ${burn} 根，烤好三根。這手藝快失傳了！` : '三根都完美！你可以當接班人了。');
  },
  /* 切蛋糕：手指劃過去 */
  async slice(K) {
    let n = 0, cuts = []; const A = [[-1, 0], [0, -1], [.7, -.7], [.7, .7]], face = ['shock', 'cry', 'ow', 'dead', 'dead'];
    const hp = (c) => G(330, 90, 1.900, P('M0 14Q-22 -2 -18 -14Q-10 -26 0 -13Q10 -26 18 -14Q22 -2 0 14Z', RE, io(3)) + N(c, i => L(['M-12 -14l6 8l-4 6l6 6', 'M10 -16l-4 8l5 5l-6 8', 'M0 -12l-3 8l5 6l-2 8', 'M-16 -4h32'][i], '#fff', 3)), c ? 'shake' : 'bob');
    const draw = (fl) => K.draw(ibg(fl ? 'red' : 'vio') + focus(200, 220, 150, 46) + G(140, 170, .95 + n * .05, moHead(face[n], .8), 'shake') + hp(n) + G(200, 440, 1.550, hcake()) + cuts.map(([a, b]) => L(`M${200 - a * 170} ${360 - b * 76}L${200 + a * 170} ${360 + b * 76}`, IK, 8)).join('') + (fl ? L(`M${200 - cuts.at(-1)[0] * 260} ${360 - cuts.at(-1)[1] * 180}L${200 + cuts.at(-1)[0] * 260} ${360 + cuts.at(-1)[1] * 180}`, '#fff', 20, 'class="boom"') : ''));
    K.ask('要切成八塊。用手指從蛋糕上劃過去！'); draw(); while (n < 4) { const s = await K.swipe(); if (s < 70) continue; cuts.push(A[n]); n++; sfx('slash'); draw(1); await K.wait(260); draw(); K.ask(['', '第一刀。阿墨：「啊！」', '第二刀。阿墨：「我的草莓……」', '第三刀。阿墨：「不要管我了……」', '第四刀。阿墨：「……」'][n]); await K.wait(450); }
    await K.wait(500); await K.say('蛋糕八塊，心也八塊。');
  },
  /* 縫禮服：沿著亮點走一圈 */
  async stitch(K) {
    const p = [[148, 110], [172, 170], [130, 236], [96, 310], [70, 392], [140, 420], [214, 428], [288, 418], [348, 392], [322, 310], [286, 236], [246, 170], [268, 110]]; let n = 0;
    const draw = () => K.draw(sew() + G(208, 440, 1.750, `<g opacity="${.25 + n / 13 * .75}">${''}</g>`) + form(208, 440, 1.750, n > 12 ? 1 : 0) + (n > 1 ? L(p.slice(0, n).map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(''), '#ff5a8f', 7, 'stroke-dasharray="13 9"') : '') + p.map(([x, y], i) => i < n ? C(x, y, 7, '#ffd75e') : i === n ? C(x, y, 24, '#ffd75e', 'opacity=".5" class="flick"') + C(x, y, 12, '#fff') : C(x, y, 6, '#c9a2f2')).join('') + (n && n < 13 ? G(p[n - 1][0], p[n - 1][1], 1, L('M0 0L26 -38', '#e8eef8', 5) + C(24, -35, 3, '#7a4fd0')) : '') + BIG(66, 60, ['晚上十點', '半夜一點', '凌晨四點', '天亮了'][Math.min(3, n / 4 | 0)], 26, '#fff', '#5a3fa8', 0, ''));
    K.ask('順著亮點，一針一針縫過去（可以直接滑）。'); draw(); const near = q => { let c = 0; while (n < 13 && Math.hypot(p[n][0] - q.x, p[n][1] - q.y) < 40) { n++; c = 1; } if (c) { sfx('tick'); draw(); } }; K.move(near); await K.until(() => n >= 13);
    sfx('magic'); await K.say('縫了一整夜，禮服完成了！明天……誰要穿呢？');
  },
  /* 硬湊線索：任選兩個，名偵探都能扯 */
  async link(K) {
    const ks = Object.keys(CLUE), pos = { sock: [90, 150], nana: [310, 150], test: [200, 226], rain: [90, 312], hair: [310, 312] }, X = { 'nana+sock': '襪子加香蕉……兇手的腳是香蕉做的！', 'sock+test': '五十九分，差一分及格；襪子，差一隻成雙。同一人！', 'rain+sock': '下雨、襪子濕，所以兇手住在海底！', 'hair+sock': '一撮毛……兇手的腳毛長到穿不下兩隻襪子！', 'nana+test': '香蕉吃一半，考試也對一半。這是暗號！', 'nana+rain': '香蕉是彎的，彩虹也是彎的。兇手踩彩虹逃走了！', 'hair+nana': '有毛又愛吃香蕉……是一隻猴子星的外星人！', 'rain+test': '老天在哭，因為牠考五十九分。兇手是老天爺！', 'hair+test': '考太差，頭髮都抓掉了。兇手快要禿頭了！', 'hair+rain': '毛沒有淋濕，所以兇手會穿雨衣飛！' };
    let sel = null, lines = [], n = 0, msg = ''; const draw = () => K.draw(ibg('acid') + R(16, 60, 368, 340, 6, '#c98f5a', io(7)) + lines.map(([a, b], i) => L(`M${pos[a][0]} ${pos[a][1]}L${pos[b][0]} ${pos[b][1]}`, RE, 7, i === lines.length - 1 ? 'class="pop"' : '')).join('') + ks.map(k => `<g data-k="${k}" style="cursor:pointer">${G(pos[k][0], pos[k][1], 1, R(-48, -50, 96, 108, 3, sel === k ? '#ffe04a' : PA, io(sel === k ? 7 : 4)) + G(0, -8, .95, CLUE[k][1]) + T(0, 50, CLUE[k][0], 16, IK) + C(0, -48, 8, RE, io(3)), sel === k ? 'shake' : '')}</g>`).join('') + G(346, 516, .66, detect({ m: n ? 'gleam' : 'ok' }), n ? 'pop' : '') + BIG(120, 464, `亂連 ${n}／3 次`, 34, '#fff', IK, -3, ''));
    K.ask('隨便點兩個線索連起來，聽名偵探怎麼解釋！'); draw();
    while (n < 3) { const t = await K.tap(); if (!t.k) continue; if (!sel) { sel = t.k; sfx('tick'); draw(); continue; } if (sel === t.k) { sel = null; draw(); continue; } const q = [sel, t.k].sort(), key = q.join('+'); sel = null; if (lines.some(l => l.join('+') === key)) { draw(); K.ask('這兩個扯過了，換別的！'); continue; } lines.push(q); n++; sfx('hit'); draw(); K.ask('名偵探：「' + X[key] + '」'); }
    await K.wait(2600); await K.say('每一條都很有自信，每一條都沒關係。');
  },
  /* 先硬拔（拔不動），再學會等 */
  async pull(K) {
    let k = 0, n = 0; const sc = (x, rp, m, day = 'day', w = 0) => gbg(day) + vine() + stem(200, 200 + x, rp > .9) + G(200, 340 + x, 1.250, melon({ m, ripe: rp }), w ? 'shake' : '') + L(`M200 ${330 + x}L146 424M200 ${330 + x}L254 424`, '#fff', 5) + G(84, 474, -1.050, nut({ c: 'r', m: 'mad', arm: 'pull' }), w ? 'shake' : '', 0) + G(316, 474, 1.050, nut({ c: 'y', m: 'mad', arm: 'pull' }), w ? 'shake' : '');
    K.ask('快點快點！用力拔！'); K.down(() => { k = Math.min(1, k + .16); n++; sfx('squeak'); });
    await K.loop(dt => { k = Math.max(0, k - dt * .55); K.draw(sc(k * 40, .1, 'hold', 'day', k > .3) + K.bar(k * .82, '拔拔拔', '#ff8a5a') + (n > 8 ? BIG(200, 480, '不要拉我啦！', 36, '#fff', '#1f6a34', 0, '') : '')); return n > 15; }); K.off(); sfx('boing');
    K.draw(gbg('day') + vine() + stem(200, 200) + G(200, 340, 1.250, melon({ m: 'ok', ripe: .1 }), 'sway') + G(70, 474, 1, nut({ c: 'r', m: 'dizzy' }), '', -70) + G(330, 474, 1, nut({ c: 'y', m: 'dizzy' }), '', 70)); await K.say('拔不動！因為還沒熟。瓜叔說：「換個方法吧。」');
    let t = 0, oops = 0; K.down(() => { if (t > .3) { t = Math.max(0, t - 2.500); oops++; sfx('boing'); K.ask('喂！叫你不要碰！它又嚇到了！'); } }); K.ask('這次，什麼都不要按。真的，手拿開。');
    await K.loop(dt => { t += dt; const r = clamp(t / 7, 0, 1), dy = (t % 1.750) / 1.750; K.draw(gbg(dy > .6 ? 'dusk' : 'day') + C(-20 + dy * 440, 130 - Math.sin(dy * 3.140) * 90, 26, '#fff2a0') + vine() + stem(200, 200, r > .8) + G(200, 340, 1.250 + r * .12, melon({ m: r > .85 ? 'wow' : 'happy', ripe: r }), 'sway') + G(80, 474, 1, nut({ c: 'r', m: 'sleep' }), '') + G(320, 474, 1, nut({ c: 'y', m: 'sleep' }), '') + BIG(200, 478, r > .85 ? '要熟了……' : 'zzZ', 32, '#fff', '#1f6a34', 0, '') + K.bar(r, '成熟度', '#ff5a5a')); return r >= 1; });
    K.off(); sfx('ding'); await K.say(oops ? '忍住不碰，終於熟了！' : '一次都沒碰！你很懂得等待。');
  },
};
const N0 = n => Array.from({ length: n }, (_, i) => i);
