const L=require('./lib');(async()=>{const s=await L.serve(),B=await L.broker(),b=await L.browser();const topics=[];B.a.on('publish',p=>{if(p.topic.startsWith('wkg'))topics.push([p.topic,p.payload.toString('latin1')])});
const mk=async(n,a)=>{const p=await L.page(b);await p.goto('http://localhost:8099/');await p.evaluate(([n,a])=>{S.profs[0].name=n;S.profs[0].av=a;saveProfs();Snd.voxOn=Snd.sfxOn=false;vHome()},[n,a]);return p};
const h=await mk('Dad',4);await h.screenshot({path:'f0.png'});await h.click('[data-a=host]');await h.waitForSelector('#fkey');const gen=await h.inputValue('#fkey');console.log('產生的密碼格式',/^[a-z2-9]{4}-[a-z2-9]{4}-[a-z2-9]{4}$/.test(gen));await h.screenshot({path:'f1.png'});
await h.fill('#fkey','abc');await h.click('#fok');console.log('太短→',await h.textContent('#toast'));await h.fill('#fkey',gen);await h.click('#fok');await h.waitForSelector('.code');await h.waitForTimeout(300);await h.screenshot({path:'f2.png'});
const code=await h.textContent('.code'),txt=await h.getAttribute('[data-a=copy]','data-v'),link=txt.split('\n')[1];console.log(txt.split('\n')[0],'|',link.replace(/\..*$/,'.***'));
// 沒密碼的手機：手動輸入（先錯再對，大寫也行）
const j=await mk('Mom',3);await j.click('[data-a=join]');await j.fill('#jcode',code);await j.click('#jok');console.log('沒填密碼→',await j.textContent('#toast'));
await j.fill('#jfam','wrong-wrong-1');await j.click('#jok');await j.waitForFunction(()=>/找不到/.test($('#toast').textContent),null,{timeout:12000});console.log('密碼錯→',await j.textContent('#toast'));await j.waitForSelector('#jfam');await j.screenshot({path:'f3.png'});
await j.fill('#jfam',gen.toUpperCase());await j.click('#jok');await j.waitForSelector('.code');await j.waitForTimeout(600);console.log('密碼對→',await j.evaluate(()=>S.R.seats.map(s=>s.name).join()));
// 第三支：直接點連結
const k=await L.page(b);await k.goto(link);await k.waitForSelector('#pname');console.log('網址列清掉密碼',await k.evaluate(()=>location.href));await k.fill('#pname','Kid');await k.click('#pok');await k.waitForSelector('#jok');console.log('點連結要再輸密碼?',!!(await k.$('#jfam')),'房號已帶入',await k.inputValue('#jcode')===code);await k.click('#jok');await k.waitForSelector('.code');await h.waitForTimeout(900);console.log('房主看到',await h.evaluate(()=>S.R.seats.map(s=>s.name).join()));
const g=gen.replace(/-/g,'');console.log('中繼站看得到名字/密碼?',topics.some(t=>/Dad|Mom|Kid|seats/.test(t[1])||t[1].includes(g)||t[0].includes(g)),'不同密碼不同頻道',new Set(topics.map(t=>t[0].split('/')[1])).size);
console.log('errs',[h,j,k].flatMap(x=>x.errs));await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)})
