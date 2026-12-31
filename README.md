# 阿米桌遊社

跟家人一起玩的網頁桌遊：跳棋、拉密、大老二、台灣 16 張麻將、象棋（全盤和半盤暗棋）、五子棋，9 種原創小對決輪流單挑的「一對一」，全家一起演短劇、抓內鬼的「狗血劇場」，幫霸道總裁寫劇本的「AI短劇」，還有三款一個人玩的冒險：六年級數學「霧島守燈人」、六年級社會「昨日島郵差」和六年級國語「橙魚島戲院」。

**開始玩：https://hhpatrickchen.github.io/ami-boardgames/**

一個人開房，把邀請連結傳給家人，點進來就能玩。也可以同一台手機輪流玩，或跟電腦練習。

## 檔案

| 檔案 | 內容 |
|---|---|
| `index.html` | 上線的網頁，由 `build.js` 產生，**不要直接改** |
| `src/head.html` | 樣式和頁首 |
| `src/engine.js` | 跳棋、拉密、大老二的規則和電腦對手 |
| `src/mahjong.js` | 麻將的規則、算台和電腦對手 |
| `src/mjui.js` | 麻將的牌面、牌桌和操作 |
| `src/xiangqi.js` | 象棋的規則、棋譜和電腦對手（限時 0.4 秒思考） |
| `src/banqi.js` | 半盤（暗棋）的規則和電腦對手。蓋著的棋翻開那一刻才抽，牌局資料裡沒有答案，誰都偷看不到 |
| `src/rkui.js` | 拉密的排牌畫面和拖曳 |
| `src/gomoku.js`、`src/gmui.js` | 五子棋的規則和電腦對手；會做表情的棋子和落子動畫。棋盤和特效跟象棋共用 |
| `src/duel.js` | 一對一的擂台規則、九種小對決的規則和電腦對手 |
| `src/shop.js` | 金幣帳本、商店、頭像框、牌背、貓咪。每支手機只改自己那一格帳，連線時互相補齊 |
| `src/wearpics.js` | 大亂鬥衣服的商品照 |
| `fog/index.html` | 霧島守燈人，獨立的 3D 網頁，直接改這個檔，不經過 `build.js` |
| `src/fog.js` | 霧島守燈人的首頁入口，把過關紀錄換成金幣 |
| `yesterday/` | 昨日島郵差，獨立的 3D 網頁，直接改裡面的檔，不經過 `build.js`。改完把 `yesterday/index.html` 裡的 `?v=` 加一，手機才會抓到新版 |
| `yesterday/engine.js`、`art.js`、`ui.js` | 引擎和操作；角色和物件的造型；對話、信件、郵票冊 |
| `yesterday/hub.js`、`ch1.js`～`ch12.js` | 主島；十二站的關卡、台詞和史實說明。1、2、3 是五年級複習，4、5、9、10、11、12、6、7、8 照六年級上學期（康軒版 115 學年度）的單元，對照表在 `ui.js` 的 `UNIT`、`KW`、`BOOKMAP` |
| `src/yday.js` | 昨日島郵差的首頁入口（兩款冒險並排），把過關、明信片換成金幣 |
| `idiom/` | 橙魚島戲院，獨立的 2D 網頁，直接改裡面的檔，不經過 `build.js`。改完把 `idiom/index.html` 裡的 `?v=` 加一，手機才會抓到新版 |
| `idiom/films1.js`～`films3.js` | 十八部成語短片：分鏡、台詞、意思、記法、造句和測驗題庫。分三場，照課本頁碼（46、55、66 頁） |
| `idiom/art1.js`～`art4.js` | 四種畫風的角色和場景：童話歌舞、墨咒戰鬥、花生小隊、甜點樂園，都是原創角色 |
| `idiom/minis.js`、`quiz.js`、`sound.js`、`lib.js`、`main.js` | 十八段動手玩、四選一測驗、合成音效、畫圖工具、大廳和放映 |
| `src/idiom.js` | 橙魚島戲院的首頁入口，把看完的片和測驗換成金幣 |
| `brawl/` | 客廳大亂鬥，獨立的最多六人的 3D 對戰網頁：https://hhpatrickchen.github.io/ami-boardgames/brawl/ 。`index.html` 和 `real/` 由 `tools/brawl.py` 從 Claude 裡的主版轉出來，**不要直接改** |
| `umbrella/` | 傘下留情，獨立的 3D 雨傘一對一：https://hhpatrickchen.github.io/ami-boardgames/umbrella/ 。`index.html` 由 `tools/umbrella.py` 從 Claude 裡的主版轉出來，**不要直接改**。靈感來自 AsobiLab Works 的《雨天決行》，角色、場景、招式和程式都是自己做的 |
| `src/brawl.js` | 客廳大亂鬥、傘下留情與獨立網站「[大亂鬥塔羅](https://hhpatrickchen.github.io/livingroom-tarot/)」（封面圖 `tarot-banner.webp`）的首頁入口 |
| `brawl/net.js` | 大亂鬥和傘下留情公開版的連線（房間代號不同，不會混在一起）：用房號在中繼站找到彼此，再讓手機直接對連（WebRTC）；不能對連的人自動改走中繼站 |
| `src/shelf.js` | 首頁的收納：常玩的四個放外面，其他收進棋盒、牌盒、全家鬧 |
| `src/duelui.js` | 一對一的畫面和即時對打。冰球的瓶蓋在誰那半邊就由誰的手機算，守便當各自計時，所以網路慢也不吃虧 |
| `src/xqart.js`、`src/xqui.js` | 象棋的棋子和七種「本尊」、棋盤操作、每種棋子的出棋和翻棋動畫 |
| `src/drama.js` | 狗血劇場的劇本、角色和規則 |
| `src/dramaui.js` | 演出畫面、收卷流程（兩個劇場共用）和十八種小關卡 |
| `src/arcade.js` | 捲軸關卡（跑酷、飛行）和 3D 關卡（衝刺、丟雪球） |
| `src/minis2.js` | 修仙和末日的八種關卡（斬擊、挑水、法陣、拆招、摸黑、躲探照燈、收納、接電路） |
| `src/aidrama.js`、`src/aiui.js` | AI短劇的劇本、規則和畫面；劇情是寫好的分支，不會呼叫 AI |
| `src/ladder.js` | 天梯計分 |
| `src/island.js` | 小島風：八個動物角色、首頁大圖、海報、柔和色票。首頁、房間、商店和所有牌桌都用這套 |
| `src/ink.js` | 兩個劇場用的昭和漫畫風畫具：毛筆線、網點、集中線、表情零件；`inkify()` 會把等寬描邊換成毛筆線 |
| `src/art.js`、`src/foes.js`、`src/scenes.js` | 角色設定、劇場的反派和配角、場景，全部是程式畫的原創圖 |
| `src/brush.woff2`、`src/brush.txt` | 標題字型和它收的字。加了新標題要重跑 `tools/brushfont.py`，沒收的字會自動改用一般字 |
| `src/voice.js` | 家人語音、口頭禪、照片；中繼站網址也在這裡 |
| `src/net.js` | 連線和加密 |
| `src/app.js` | 主畫面、房間和牌桌 |
| `tests/` | 自動測試 |
| `fog/three.min.js` | three.js r128，霧島守燈人和昨日島郵差共用的 3D 引擎（MIT 授權） |
| `licenses/` | 標題字型 Reggae One 的授權（SIL OFL 1.1）；「桌」等缺字是用它的筆畫拼的，改名為 AmiBrush |

## 修改和上線

需要 Node.js。改完 `src/` 後執行：

```
node build.js
```

把變更（包含 `index.html`）推到 `main`，GitHub Pages 會自動更新。

## 測試

```
npm install
npx playwright install chromium
npm test                       # 建置後跑全部，約 45 分鐘
node tests/run.js drama        # 只跑檔名有 drama 的
```

- 已經有 Chrome 的話，可以設定環境變數 `CHROME` 指向它，不用另外下載 Chromium。
- `six-phones` 模擬六支手機在不同網路下連線，需要先安裝 [mosquitto](https://mosquitto.org/)。
- 測試用的照片和錄音都是程式產生的，不是真人。

## 連線和隱私

- 牌局和語音走兩條不同的連線，語音只傳給缺的人，不會擋到出牌。
- 每支手機每 2 秒報一次「我還在」，收到出牌也會馬上回覆。約 1 秒沒人回就重送；約 5 秒聽不到自己的回音就直接開新連線。
- 25 秒沒消息由電腦代打。「設定」裡看得到每個人的連線狀態。
- `node tests/net-lab.js` 會模擬慢網路、斷線和掉訊息，量每一步多久送到。

- 沒有自己的伺服器。訊息經過公開的 MQTT 中繼站（EMQX、HiveMQ），送出前先用「家庭密碼＋房號」加密。
- 家庭密碼、錄音和照片只存在玩家的裝置裡，並加密傳給同房的人，不在這個 repo 裡。
