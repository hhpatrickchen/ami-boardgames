const L=require('./lib');(async()=>{const s=await L.serve(),B=await L.broker(),b=await L.browser();const h=await L.page(b),j=await L.page(b),k=await L.page(b);
const prep=async(p,n,a)=>{await p.goto('http://localhost:8099/');await p.evaluate(([n,a])=>{S.profs[0].name=n;S.profs[0].av=a;saveProfs();disk.set('fam',TESTFAM);Snd.sfxOn=false;Snd.voxOn=false;vHome()},[n,a])};
await prep(h,'爸爸',4);await prep(j,'奶奶',6);await prep(k,'小寶<b>',1);
await h.click('[data-a=host]');await h.waitForSelector('.code');const code=await h.textContent('.code');console.log('code',code);
for(const p of [j,k]){await p.click('[data-a=join]');await p.fill('#jcode',code);}
await Promise.all([j.click('#jok'),k.click('#jok')]);await h.waitForTimeout(1200);
const seats=p=>p.evaluate(()=>S.R.seats.map(x=>x.name).join());console.log('同時加入',await seats(h),'|',await seats(j),'|',await seats(k));
await h.screenshot({path:'o1.png'});
const auto=async()=>{for(const p of [h,j,k])await p.evaluate(()=>{window.AU=setInterval(()=>{if(myTurn()&&!$('#dlg [data-a=reveal]'))play(GAMES[S.R.game].ai(S.R.g,S.R.g.turn,1))},120)})};
await auto();
for(const g of ['b2','rk','cc']){await h.click(`[data-a=game][data-v=${g}]`);await h.click('[data-a=start]');
 let t=0;while(t++<900){await h.waitForTimeout(150);if(await h.evaluate(()=>S.R.g?.over))break}
 await j.waitForTimeout(700);const st=p=>p.evaluate(()=>JSON.stringify([S.R.seq,S.R.g.over,S.R.g.pts,S.R.sc]));const a=await st(h),c=await st(j),d=await st(k);console.log(g,'同步',a===c&&c===d,a);
 await h.waitForTimeout(2300);await j.screenshot({path:`o_${g}.png`});await h.click('[data-a=tolobby]');await h.waitForTimeout(300)}
// 中途斷線、離開、回來
await h.evaluate(()=>clearInterval(AU));await h.click('[data-a=game][data-v=b2]');await h.click('[data-a=start]');await h.waitForTimeout(800);
await j.evaluate(()=>{clearInterval(AU);leave()});await h.waitForTimeout(500);console.log('奶奶離開→',await h.evaluate(()=>$('#strip').textContent));
await j.click('[data-a=join]');await j.fill('#jcode',code);await j.click('#jok');await j.waitForTimeout(900);console.log('回來→',await h.evaluate(()=>$('#strip').textContent),'view',await j.evaluate(()=>S.view));
await k.context().close();await h.waitForTimeout(1500);console.log('小寶斷線→',await h.evaluate(()=>$('#strip').textContent));
await h.evaluate(()=>{emoteTest=1});await j.click('[data-a=emo]');await j.click('[data-a=shout][data-v="1"]');await h.waitForTimeout(300);console.log('喊話→',await h.evaluate(()=>$('#bub').textContent));await h.screenshot({path:'o2.png'});

console.log('errs',[...h.errs,...j.errs]);await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)})
