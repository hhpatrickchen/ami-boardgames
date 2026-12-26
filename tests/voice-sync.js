const L=require('./lib');(async()=>{const s=await L.serve(),B=await L.broker(),b=await L.browser(['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+process.cwd()+'/v.wav']);const topics=[];B.a.on('publish',p=>{if(/^wk[gv]/.test(p.topic))topics.push([p.topic,p.payload.length,p.payload.toString('latin1').includes('奶')||/seats|name/.test(p.payload.toString('latin1'))])});
const h=await L.page(b),j=await L.page(b);
for(const [p,n,a] of [[h,'爸爸',4],[j,'奶奶',6]]){await p.goto('http://localhost:8099/');await p.evaluate(([n,a])=>{S.profs[0].name=n;S.profs[0].av=a;saveProfs();disk.set('fam',TESTFAM);vHome()},[n,a]);}
console.log('codec SNR dB',await h.evaluate(()=>{const f=new Float32Array(16000).map((_,i)=>.6*Math.sin(i*.09)*Math.sin(i*.0007)+.1*Math.sin(i*.5));const d=Snd.decode(Snd.encode(f));let a=0,e=0;f.forEach((x,i)=>{a+=x*x;e+=(x-d[i])**2});return (10*Math.log10(a/e)).toFixed(1)}));
// 匯入
await h.click('[data-a=voices]');await h.screenshot({path:'v1.png'});await h.click('[data-r]');await h.setInputFiles('#rfile',process.cwd()+'/v.wav');await h.waitForSelector('#cok');console.log('匯入切出',await h.textContent('#cn'));await h.screenshot({path:'v2.png'});await h.click('#cok');await h.waitForTimeout(200);await h.click('[data-a=close]');
console.log('語音包大小KB',await h.evaluate(()=>JSON.stringify(Snd.packs[me().id]).length/1024|0),'存檔',await h.evaluate(()=>!!localStorage.getItem('wkg.v.'+me().id)));
// 麥克風自動切
await j.click('[data-a=voices]');await j.click('[data-r]');await j.click('#rgo');await j.waitForTimeout(9000);await j.screenshot({path:'v3.png'});console.log('麥克風9秒錄到',await j.evaluate(()=>voiceCount(me().id)));await j.waitForTimeout(3000);await j.click('[data-a=close]');const jn=await j.evaluate(()=>voiceCount(me().id));
await h.click('[data-a=host]');await h.waitForSelector('.code');const code=await h.textContent('.code');await j.click('[data-a=join]');await j.fill('#jcode',code);await j.click('#jok');await j.waitForTimeout(2500);await j.waitForFunction(()=>voiceCount(S.R.seats[0].id)>0,null,{timeout:12000}).catch(()=>console.log('語音同步 false'));
console.log('同步:奶奶手機上有爸爸聲音',await j.evaluate(()=>voiceCount(S.R.seats[0].id)),'爸爸手機上有奶奶聲音',await h.evaluate(()=>voiceCount(S.R.seats[1].id)),'/',jn);
await h.click('[data-a=game][data-v=b2]');await h.click('[data-a=start]');await h.waitForTimeout(300);
const said=await j.evaluate(async()=>{const o=[];const pp=Snd.play.bind(Snd),tt=Snd.tts.bind(Snd);Snd.play=b=>{o.push('真人'+b.map(x=>x.duration.toFixed(2)));return pp(b)};Snd.tts=(t)=>{o.push('內建:'+t);return Promise.resolve()};window.SAID=o;window.AU=setInterval(()=>{if(myTurn())play(B2.ai(S.R.g,S.R.g.turn,1))},300);return 1});await h.evaluate(()=>{window.AU=setInterval(()=>{if(myTurn())play(B2.ai(S.R.g,S.R.g.turn,1))},300)});
await j.waitForTimeout(14000);console.log(await j.evaluate(()=>SAID.slice(0,12).join(' | ')));
console.log('中繼站：主題',topics[0][0],'可讀到明文?',topics.some(t=>t[2]),'最大封包KB',Math.max(...topics.map(t=>t[1]))/1024|0);
console.log('errs',[...h.errs,...j.errs]);await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)})
