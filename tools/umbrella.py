"""把「傘下留情」的主版網頁轉成公開網頁版：python3 tools/umbrella.py 主版的index.html
主版在 Claude 裡，連線用的是 Claude 的房間；公開版改用 brawl/net.js（用房號連線），其他內容一樣。"""
import os, re, sys
s = open(sys.argv[1], encoding='utf8').read(); out = os.path.join(os.path.dirname(__file__), '..', 'umbrella')
def R(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
s = re.sub(r'<meta name="claude:search"[^>]*>', '', s, count=1)
URL = 'https://hhpatrickchen.github.io/ami-boardgames/umbrella/'
R('<title>傘下留情</title>', f'''<title>傘下留情</title>
<meta name="description" content="雨夜巷口的雨傘一對一，輸的人去做家事。用網頁就能玩。">
<meta property="og:title" content="傘下留情"><meta property="og:description" content="砍怕傘、傘怕勾、勾怕砍。連打六位家人、兩人同一台、線上一對一都可以。">
<meta property="og:image" content="{URL}share.jpg"><meta property="og:url" content="{URL}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-title" content="傘下留情"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#35566e">''')
R('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '''<script src="../fog/three.min.js"></script>
<script>window.ROOM_CFG={id:'amiumbrella',title:'傘下留情',text:'帶傘來單挑！',mqtt:'../brawl/mqtt.min.js'}</script>
<script src="../brawl/net.js?v=2"></script>''')
R('  <claude-share id="share"></claude-share>\n', '')
R('<div class="chips"><button class="chip" data-lv></button>', '<div class="chips"><a class="chip" id="bBackHome" href="../">回桌遊社</a><button class="chip" data-lv></button>')
R('.two{display:grid;', '#bBackHome{display:inline-grid;place-items:center;text-decoration:none}@media (max-width:400px){#menu .chips{gap:5px}#menu .chip{padding:4px 10px;font-size:14px}}.two{display:grid;')
R('<p>把這一頁分享給家人，兩個人都登入 Claude、打開、按連線，就會配在一起。</p>', '<p>兩個人輸入一樣的房號，按連線就會配在一起。最快的方法：按「傳邀請連結」給對手。</p><label for="room"><b>房號</b></label><input id="room" maxlength="5" inputmode="numeric" autocomplete="off"><button class="big b" id="bInv">傳邀請連結</button>')
R('連不上。請確認已登入 Claude，並且是從分享給你的連結打開。其他玩法不受影響。', '連不上，請確認房號是 5 個數字，或換個網路再試。其他玩法不受影響。')
R('<p>另一個人也按下連線，就會馬上開打。</p>', '<p>房號 <b id="wcode"></b>。另一個人輸入一樣的房號、按下連線，就會馬上開打。</p>')
R("$('pWait').hidden=false}catch", "$('wcode').textContent=Net.room?Net.room.code:'';$('pWait').hidden=false}catch")
R("$('nick').value=store.get('name','');", "Brawl.ui();$('nick').value=store.get('name','');")
assert 'Claude' not in s, re.findall('.{30}Claude.{30}', s)
os.makedirs(out, exist_ok=True); open(os.path.join(out, 'index.html'), 'w', encoding='utf8').write(s); print('umbrella/index.html', len(s) // 1024, 'KB')
