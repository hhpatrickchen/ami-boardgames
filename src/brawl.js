/* ===== 客廳大亂鬥：最多六人的 3D 對戰 =====
   遊戲本體是獨立的網頁 brawl/，這裡只放首頁的入口。它有自己的房號和連線，不走桌遊社的房間 */
const brawlHTML = () => inClaude ? '' : `<h2 class="shh">大家一起打</h2><button class="game g-brawl" style="--c:#a9dcf0" data-a="brawl"><svg viewBox="0 0 400 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="brawl/banner.webp" width="400" height="124" preserveAspectRatio="xMidYMid slice"/></svg><span class="br">客廳大亂鬥<small>1～6 人，3D 對戰，可以線上連線</small></span></button>`;
const BRA = { brawl() { location.href = 'brawl/'; } };
