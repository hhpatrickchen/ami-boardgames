// 首頁收納：常玩的四個在外面、其他在盒子裡都找得到、玩過會換位置
const L = require('./lib'), ok = (v, t) => console.log(t, '一致', !!v);
(async () => {
  const s = await L.serve(), b = await L.browser(), p = await L.page(b); await p.goto('http://localhost:8099/');
  const favs = () => p.$$eval('.home .favs .game', l => l.map(x => x.dataset.v)); ok((await favs()).join() === 'cc,rk,b2,mj', '第一次打開用預設四個');
  const seen = []; for (const i of [0, 1, 2]) { await p.click(`[data-a=box][data-v="${i}"]`); seen.push(...await p.$$eval('#dlg .game', l => l.map(x => x.dataset.v))); await p.screenshot({ path: `shelf-${i}.png` }); await p.click('#dlg [data-a=close]'); }
  ok(await p.evaluate(l => Object.keys(GAMES).every(g => l.includes(g)), seen), '九種遊戲都找得到');
  await p.click('[data-a=box][data-v="0"]'); await p.click('[data-a=boxpick][data-v=xq]'); ok(await p.evaluate(() => S.game === 'xq' && $('[data-a=host]').textContent.includes('象棋')), '從盒子裡選象棋');
  await p.evaluate(() => { S.profs[0].name = '小寶'; saveProfs(); for (const g of ['xq', 'dr']) for (const k of [1, 2]) shelfLog({ status: 'play', game: g, t0: Date.now() + k + (g === 'dr' ? 9 : 0) }); shelfLog({ status: 'play', game: 'dr', t0: S.dupT = 17e11 }); shelfLog({ status: 'play', game: 'dr', t0: 17e11 }); vHome(); });
  ok((await favs()).includes('xq') && (await favs()).includes('dr') && (await favs()).length === 4, '玩過的換到外面'); ok(await p.evaluate(() => disk.get('plays').length) === 5, '同一局只算一次'); await p.screenshot({ path: 'shelf-home.png', fullPage: true });
  await p.evaluate(() => { S.game = 'gm'; local('solo'); startGame(); }); ok(await p.evaluate(() => disk.get('plays').at(-1)[0]) === 'gm', '真的開局會記錄'); ok(!p.errs.length, '沒有程式錯誤'); await b.close(); s.close();
})().catch(e => { console.log('PAGEERR', e); process.exit(1); });
