// 道具賽：三支手機連線，道具同步、扣道具、金幣、天梯不算、餵貓、同步帳本
const L = require('./lib');(async()=>{await L.serve();await L.broker();const b=await L.browser();let bad=0;const ok=(c,t,x='')=>{console.log((c?'✓ ':'✗ ')+t,x);if(!c)bad++};
const mk=async(n,a,o)=>{const p=await L.page(b,o);await p.goto('http://localhost:8099/');await p.evaluate(([n,a])=>{S.profs[0].name=n;S.profs[0].av=a;saveProfs();disk.set('fam',TESTFAM);Snd.voxOn=Snd.sfxOn=false},[n,a]);return p};
const until=(p,f,a=null,ms=40000)=>p.waitForFunction(f,a,{timeout:ms,polling:50});
const h=await mk('小甲',1),j=await mk('小乙',2);
await h.evaluate(()=>{Shop.gift(me());Shop.earn(me(),2000);['ball','melon','pad','shoe','cat1','fr4','bk4'].forEach(k=>Shop.buy(me(),k));S.game='du';vHome()});
await j.evaluate(()=>{Shop.gift(me());Shop.earn(me(),1000);['cat2','fr2','bk1'].forEach(k=>Shop.buy(me(),k))});
await h.click('[data-a=host]');await h.waitForSelector('.code');const code=await h.textContent('.code');await j.click('[data-a=join]');await j.fill('#jcode',code);await j.click('#jok');await until(h,()=>S.R.seats.length===2);
await h.click('[data-a=ditm]');ok(await h.evaluate(()=>S.R.opt.it===1),'開道具賽');await h.screenshot({path:'i_lobby.png',fullPage:true});
for(const [k,it] of [['tk','ball'],['er','melon'],['hk','pad'],['pz','shoe']]){
 await h.evaluate(k=>{closeDlg();if(S.R.status!=='lobby')A.tolobby();A.dk(k);if(S.R.opt.dn!==1)A.dn()},k);await h.click('[data-a=start]');await until(j,k=>S.R.g?.k===k&&S.R.g.ph==='intro',k);await h.waitForSelector('[data-a=duit]');
 const n0=await h.evaluate(i=>Shop.have(me(),i),it),c0=await j.evaluate(()=>Shop.coins(me()));await h.click('[data-a=duit]');
 if(k==='tk'){await j.click('[data-a=duit]');ok(await j.evaluate(()=>Shop.coins(me()))===c0-30,'沒有道具可以當場買');await h.waitForTimeout(300);await j.click('[data-a=duit]')}
 await until(j,()=>duIts().join()==='1,0'||duIts().join()==='0,1');await j.waitForTimeout(200);if(k==='tk'||k==='er')await Promise.all([h.screenshot({path:`i_${k}_in.png`}),j.screenshot({path:`i_${k}_in2.png`})]);
 await h.click('[data-a=durdy]');await j.click('[data-a=durdy]');await until(j,()=>S.R.g.ph==='play');await h.waitForTimeout(300);
 ok(await h.evaluate(i=>Shop.have(me(),i),it)===n0-1,k+' 用掉一個');ok(await h.evaluate(()=>JSON.stringify(S.R.g.m))===await j.evaluate(()=>JSON.stringify(S.R.g.m)),k+' 牌局一致',await h.evaluate(()=>S.R.g.m.it.join()));
 const hi=await h.evaluate(()=>duMi());
 if(k==='tk'){await until(h,()=>DV.v.on);await h.evaluate(()=>{const v=DV.v;v.ap=1});await j.evaluate(()=>{DV.v.ap=1});await until(j,i=>DV.v.B.some(b=>b.s===i),hi,20000);ok(await j.evaluate(i=>DV.v.B.filter(b=>b.s===i&&!b.bn).every(b=>b.n===2)&&DV.v.B.filter(b=>b.s!==i).every(b=>b.n<=1),hi),'對手手機上的彈力球也會多彈一次');await h.waitForTimeout(1500)}
 if(k==='er'){ok(await j.evaluate(i=>S.R.g.m.p[4+i*5][3]===27&&S.R.g.m.p[4+(1-i)*5][3]===23,hi),'只有自己那顆變大');await j.waitForTimeout(500)}
 if(k==='hk'||k==='pz')await h.waitForTimeout(3200);
 if(k==='pz'){await h.evaluate(()=>{const i=duMi();for(let n=0;n<8;n++)DV.v.tap(i)});await h.waitForTimeout(400);ok(await h.evaluate(()=>{const a=DV.v.A[duMi()];return a.sv===1&&!a.stun}),'止滑鞋救一次');ok(await j.evaluate(i=>DV.v.A[i].sv===1,hi),'對手也看到站穩了');await h.screenshot({path:'i_pz2.png'});await h.evaluate(()=>{const i=duMi();for(let n=0;n<12;n++)DV.v.tap(i)});ok(await h.evaluate(()=>DV.v.A[duMi()].stun>0),'第二次照樣跌倒')}
 await h.waitForTimeout(700);await Promise.all([h.screenshot({path:`i_${k}_h.png`}),j.screenshot({path:`i_${k}_j.png`})]);
 const cc=await h.evaluate(()=>Shop.coins(me()));await h.evaluate(()=>{const R=clone(S.R);R.t0-=61e3;R.g.t=R.g.t;commit(R)}).catch(()=>{});await j.evaluate(()=>{});await h.waitForTimeout(200);
 await j.evaluate(()=>{A.dugu();A.dugu2()});await until(h,()=>S.R.g.over);await h.waitForSelector('#dlg [data-a=again]',{timeout:15000});ok(await h.evaluate(()=>Shop.coins(me()))===cc+30+(k==='tk'?50:0),k+' 贏家金幣',await h.evaluate(()=>S.pay.l.map(x=>[x.n,x.first]).join())+' '+(await j.evaluate(()=>JSON.stringify(S.pay))));if(k==='tk'){await h.screenshot({path:'i_end.png'});await j.waitForTimeout(300);await j.screenshot({path:'i_end2.png'})}
}
ok(await h.evaluate(()=>S.rec.length)===0,'道具賽沒有記到天梯');
// 大老二看貓和牌背
await h.evaluate(()=>{closeDlg();A.tolobby();A.game('b2')});await h.waitForTimeout(300);await h.click('[data-a=start]');await until(j,()=>S.R.g?.t==='b2');await j.waitForTimeout(500);await j.screenshot({path:'i_b2.png'});
await h.click('.seat[data-s] .kt');await h.waitForSelector('[data-a=feed2]');await h.click('[data-a=feed2]');await until(j,()=>document.querySelector('.bb'));await j.screenshot({path:'i_b2f.png'});ok(true,'餵貓對手看得到');await h.evaluate(()=>closeDlg());
await until(j,()=>Shop.all().some(s=>s.n==='小甲'),null,15000);ok(await j.evaluate(()=>Shop.coins({id:'x',name:'小甲'}))>0,'帳本同步到對方手機',await j.evaluate(()=>Shop.coins({id:'x',name:'小甲'}))+' / '+await h.evaluate(()=>Shop.coins(me())));
// 換手機：同名進房拿回來
const w=await mk('小甲',1);await h.evaluate(()=>leave());await w.click('[data-a=join]');await w.fill('#jcode',code);await w.click('#jok');await until(w,()=>S.R);await until(w,()=>Shop.coins(me())>300,null,20000);ok(true,'換手機用同名進房，金幣回來了',await w.evaluate(()=>[Shop.coins(me()),Shop.gift(me()),JSON.stringify(Shop.eq(me()))].join()));
const errs=[h,j,w].flatMap(p=>p.errs);ok(!errs.length,'沒有程式錯誤',errs.join());await b.close();process.exit(bad?1:0)})().catch(e=>{console.log(e);process.exit(1)});
