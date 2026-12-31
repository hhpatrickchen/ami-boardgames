"""把「客廳大亂鬥」的主版網頁轉成公開網頁版：python3 tools/brawl.py 主版資料夾
主版在 Claude 裡，連線用的是 Claude 的房間；公開版改用 brawl/net.js，其他內容完全一樣。"""
import json, os, re, shutil, sys
src, out = sys.argv[1], os.path.join(os.path.dirname(__file__), '..', 'brawl')
s = open(os.path.join(src, 'index.html'), encoding='utf8').read()
def R(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
s = re.sub(r'<meta name="claude:search"[^>]*>', '', s, count=1)
URL = 'https://hhpatrickchen.github.io/ami-boardgames/brawl/'
R('<title>客廳大亂鬥</title>', f'''<title>客廳大亂鬥</title>
<meta name="description" content="最多六人的 3D 派對對戰，用網頁就能玩。">
<meta property="og:title" content="客廳大亂鬥"><meta property="og:description" content="最多六人的 3D 派對對戰，用網頁就能玩。一個人打電腦、同一台一起玩、線上連線都可以。">
<meta property="og:image" content="{URL}share.jpg"><meta property="og:url" content="{URL}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-title" content="客廳大亂鬥"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#a9dcf0">''')
R('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script src="../fog/three.min.js"></script>\n<script src="net.js"></script>')
R('</head>', '''<script>addEventListener('DOMContentLoaded',()=>{const c=document.createElement('canvas');if(c.getContext('webgl2')||c.getContext('webgl'))return;const d=document.createElement('div');d.textContent='這個瀏覽器不能顯示 3D，換一支手機，或用 Safari、Chrome 打開看看。';d.style.cssText='position:fixed;z-index:99;left:16px;right:16px;top:45%;background:#5f4634;color:#fffaeb;border-radius:20px;padding:18px;text-align:center;font-weight:700';document.body.append(d)})</script>
</head>''')
# 首頁左上角：一直看得到的返回鍵（設定裡那顆也留著）
R('  <div id="title"><h1>', '  <a class="chip" id="bBackHome" href="../" aria-label="回阿米桌遊社"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.500L12 4.500L20 11.500V19.500H14.500V14.500H9.500V19.500H4Z" fill="currentColor" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/></svg><span>桌遊社</span></a>\n  <div id="title"><h1>')
R('#title{pointer-events:none;text-align:center}', '#title{pointer-events:none;text-align:center}#menu #bBackHome{position:absolute;z-index:3;left:calc(10px + env(safe-area-inset-left));top:130px;display:inline-flex;align-items:center;gap:5px;min-height:44px;padding:4px 14px 4px 11px;text-decoration:none;font-weight:900;white-space:nowrap;background:var(--cream);color:var(--ink)}#bBackHome svg{width:20px;height:20px}@media (orientation:portrait) and (max-width:699px) and (max-height:760px){#bBackHome span{display:none}#menu #bBackHome{padding:4px 11px;top:94px}}@media (orientation:portrait) and (max-width:699px) and (max-height:660px){#menu #bBackHome{top:80px;left:4px}}@media (max-width:359px){#bBackHome span{display:none}#menu #bBackHome{padding:4px 11px;left:3px;top:14px}}@media (orientation:landscape){#menu #bBackHome{top:12px}}@media (orientation:portrait) and (min-width:700px){#menu #bBackHome{top:128px}#menu #title p{display:table;margin-inline:auto}}@media (orientation:landscape) and (max-height:560px){#menu #bBackHome{top:88px}}')
R('<button class="big b" id="bF"></button>', '<button class="big b" id="bF"></button><button class="big b" onclick="location.href=\'../\'">回阿米桌遊社</button>')
R('  <claude-share id="share"></claude-share>\n', '')
# 公開網頁不寫人的年紀（貓的保留）
for a in ('70 歲，國標舞后', '11 歲，網球', '9 歲，游泳'): R("from:'" + a, "from:'" + a.split('，', 1)[1])
R('<p>把這一頁分享給家人，大家各自登入 Claude、打開、按下連線，就會進到同一個客廳。最多 6 人，不到 4 人時由電腦補滿。</p>',
  '<p>大家輸入一樣的房號就會進到同一個客廳。最快的方法：按「傳邀請連結」給朋友。最多 6 人，不到 4 人時由電腦補滿。</p>\n  <label for="room"><b>房號</b></label><input id="room" maxlength="5" inputmode="numeric" autocomplete="off">\n  <button class="big b" id="bInv">傳邀請連結</button>')
R('這裡連不上線上客廳。請確認已登入 Claude，並且是從分享給你的連結打開。單人和同一台一起玩不受影響。', '連不上，請確認房號是 5 個數字，或換個網路再試。單人和同一台一起玩不受影響。')
R("if(!this.room)this.room=await", "this.room=await")
R(".presence({on:null,ho:null,f:null,e:null,m:null,b:null}).catch(()=>{})}", ".close();this.room=null}")
R("`客廳裡有 ${n} 人，可以先熱身。", "`房號 ${Net.room?Net.room.code:''}・客廳裡有 ${n} 人，可以先熱身。")
R("$('nick').value=store.get('name','');", "Brawl.ui();$('nick').value=store.get('name','');")
R("catch{Net.on=false;$('netmsg')", "catch{Net.on=false;Net.room&&Net.room.close();Net.room=null;$('netmsg')")
assert 'Claude' not in s, re.findall('.{30}Claude.{30}', s)
os.makedirs(os.path.join(out, 'real'), exist_ok=True); open(os.path.join(out, 'index.html'), 'w', encoding='utf8').write(s)
# 只帶用得到的素材
A = json.load(open(os.path.join(src, 'real/anime.json')))
need = {'anime.json', 'people.json', 'p10l.json', 'p11l.json'} | {f'a{k}.json' for k in A} | {v['f'] for c in A.values() for v in c['m'].values()}
for f in os.listdir(os.path.join(out, 'real')):
    if f not in need: os.remove(os.path.join(out, 'real', f))
for f in need: shutil.copy(os.path.join(src, 'real', f), os.path.join(out, 'real', f))
print('brawl/index.html', len(s) // 1024, 'KB；素材', len(need), '個')
