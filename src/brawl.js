/* ===== 客廳大亂鬥、傘下留情與大亂鬥塔羅：獨立網頁入口 =====
   遊戲本體各自為獨立網頁（brawl/、umbrella/ 與獨立 repo livingroom-tarot），這裡放首頁入口 */
const brawlHTML = () => inClaude ? '' : `<h2 class="shh">大家一起打</h2><button class="game g-brawl" style="--c:#a9dcf0" data-a="brawl"><svg viewBox="0 0 400 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="brawl/banner.webp" width="400" height="124" preserveAspectRatio="xMidYMid slice"/></svg><span class="br">客廳大亂鬥<small>1～6 人，3D 對戰，可以線上連線</small></span></button><button class="game g-brawl" style="--c:#b9d3e0" data-a="umbrella"><svg viewBox="0 0 400 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="umbrella/banner.webp" width="400" height="124" preserveAspectRatio="xMidYMid slice"/></svg><span class="br">傘下留情<small>雨傘一對一，輸的人去做家事</small></span></button><h2 class="shh">客廳秘儀</h2><button class="game g-brawl" style="--c:#d7cbf5" data-a="tarot"><svg viewBox="0 0 400 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="tarot-banner.webp" width="400" height="124" preserveAspectRatio="xMidYMid slice"/></svg><span class="br">大亂鬥塔羅<small>華麗新藝術燙金占卜，獨立 PWA 網站</small></span></button>`;
const BRA = {
  brawl() { location.href = 'brawl/'; },
  umbrella() { location.href = 'umbrella/'; },
  tarot() { location.href = 'https://hhpatrickchen.github.io/livingroom-tarot/'; },
};
