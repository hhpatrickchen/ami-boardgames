// 看牌有沒有乖乖待在自己的位置：以前樣式撞名，拉密的橘色牌全部疊到左下角，規則測試抓不到
const L = require('./lib');
(async () => {
  await L.serve(); const b = await L.browser(); let bad = 0; const no = (t, x) => { bad++; console.log('✗', t, x ?? ''); };
  for (const [w, h, big] of [[390, 760, false], [340, 640, true], [1100, 760, false]]) {
    const p = await L.page(b, { viewport: { width: w, height: h } }); await p.goto('http://localhost:8099/');
    await p.evaluate(big => { S.profs[0].name = '小寶'; saveProfs(); Snd.voxOn = Snd.sfxOn = false; S.big = big; document.body.classList.toggle('big', big); }, big);
    for (const g of ['rk', 'b2', 'mj', 'cc', 'xq', 'hf', 'gm']) {
      await p.evaluate(g => { S.game = g === 'hf' ? 'xq' : g; disk.set('hf', g === 'hf' ? 1 : 0); S.R = null; vHome(); document.querySelector('[data-a="solo"]').click(); }, g); await p.waitForTimeout(250);
      if (g === 'cc' || g === 'hf') { const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) no('準備室超出畫面', o); }
      await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /開始/.test(x.textContent)).click()); await p.waitForTimeout(500);
      const r = await p.evaluate(g => {
        const R = e => e.getBoundingClientRect(), out = [];
        if (g === 'rk') { const me = S.R.seats.findIndex(s => !s.ai), G = clone(S.R.g); G.hands[me] = [0, 26, 52, 78, 1, 27, 53, 79, 104, 2, 28, 54, 80]; G.turn = me; clearTimeout(S.aiT); S.R = { ...S.R, g: G }; S.d = null; vGame(); const k = document.querySelector('.rack'), q = R(k); const t = [...k.querySelectorAll('.tile')]; if (t.length < 13) out.push('手牌張數 ' + t.length); t.forEach(e => { const a = R(e); if (a.left < q.left || a.right > q.right || (k.scrollHeight <= k.clientHeight + 1 && (a.top < q.top - 8 || a.bottom > q.bottom))) out.push(e.className + ' 跑出架子'); if (getComputedStyle(e).position !== 'relative') out.push(e.className + ' 定位不對'); }); }
        if (g === 'b2') document.querySelectorAll('.hand .card').forEach(e => { const a = R(e); if (a.left < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) out.push('大老二手牌超出畫面'); });
        if (g === 'mj') document.querySelectorAll('.mjh .mjt').forEach(e => { const a = R(e); if (a.left < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) out.push('麻將手牌超出畫面'); });
        if (g === 'cc') { const G = clone(S.R.g), me = S.R.seats.findIndex(s => !s.ai); G.turn = me; clearTimeout(S.aiT); S.R = { ...S.R, g: G }; S.sel.clear(); vGame(); const from = G.p[me].find(c => CC.moves(G, me, c).size), n = CC.moves(G, me, from).size, [x, y] = XY(from, S.ccView), q = new DOMPoint(x, y).matrixTransform($('#cc').getScreenCTM()); tapCC({ clientX: q.x, clientY: q.y }); const d = document.querySelectorAll('#ccd circle').length; if (d !== n + 1) out.push(`跳棋點了棋子，應該亮 ${n} 個落點，實際 ${d - 1}`); }
        if (g === 'xq') { const q = R(document.querySelector('#xqb')); if (q.left < 0 || q.right > innerWidth || q.bottom > innerHeight || Math.abs(q.width / q.height - .9) > .02) out.push('棋盤超出畫面或變形'); if (q.width < Math.min(innerWidth, innerHeight * .9) * .62) out.push('棋盤太小 ' + (q.width | 0)); if (document.querySelectorAll('#xqp .xz').length !== 32) out.push('棋子不是 32 顆'); const s = R(document.querySelector('.say')), a = R(document.querySelector('.acts')); if (a.bottom > innerHeight + 1 || q.bottom > s.top + 1) out.push('棋盤蓋到按鈕'); }
        if (g === 'hf') { const q = R(document.querySelector('#xqb')), z = document.querySelectorAll('#xqp .xz'), c = R(z[0]); if (q.left < 0 || q.right > innerWidth || q.bottom > innerHeight || Math.abs(c.width / c.height - 1) > .03) out.push('半盤超出畫面或變形'); if (c.width < 42) out.push('格子太小，不好點 ' + c.width); if (z.length !== 32) out.push('棋子不是 32 顆'); if (q.bottom > R(document.querySelector('.say')).top + 1 || R(document.querySelector('.acts')).bottom > innerHeight + 1) out.push('棋盤蓋到按鈕'); }
        if (g === 'gm') { const q = R(document.querySelector('#xqb')); if (q.left < 0 || q.right > innerWidth || q.bottom > innerHeight || Math.abs(q.width / q.height - 1) > .02) out.push('五子棋棋盤超出畫面或變形'); if (q.width / 13 < 24) out.push('五子棋格子太小 ' + (q.width / 13)); if (R(document.querySelector('.acts')).bottom > innerHeight + 1) out.push('按鈕超出畫面'); }
        if (['cc', 'xq', 'hf', 'gm'].includes(g)) { if (!document.querySelector('[data-a=resign]')) out.push('沒有認輸按鈕'); document.querySelectorAll('.acts .btn').forEach(e => { if (e.scrollWidth > e.clientWidth + 1 || R(e).right > innerWidth + 1) out.push('按鈕字被切掉 ' + e.textContent); }); }
        if (document.documentElement.scrollWidth > innerWidth) out.push('整頁超出寬度'); return out;
      }, g); r.forEach(x => no(`${w}px ${g}`, x));
    }
    // 成績標題不能套到別的小遊戲的外框
    const h2 = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'dc rs'; d.innerHTML = '<h2 class="gd">過關</h2>'; document.body.append(d); const c = getComputedStyle(d.firstChild); const r = [c.display, c.backgroundColor]; d.remove(); return r; }); if (h2[0] !== 'block' || !/, 0\)/.test(h2[1])) no('過關標題樣式', h2);
    if (p.errs.length) no('頁面錯誤', p.errs); await p.close();
  }
  console.log(bad ? `有 ${bad} 個問題` : '版面都正常'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
