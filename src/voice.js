/* ===== 連線設定 =====
   放在自己的網址時，靠公用 MQTT 中繼站傳訊息。內容先用「家庭密碼＋房號」加密，中繼站看不到。
   家庭密碼由玩家自己設定，只存在各自的手機和邀請連結裡，不會寫在這個檔案，所以 repo 公開也沒關係。
   想換成自己的中繼站，改 BROKERS 就好（房號第一碼 1~4 用第一個，5~8 用第二個）。 */
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];

/* ===== 聲音：音效、錄音切詞、拼句報牌 ===== */
const WORDS = [
  ['pair', '一對', '大老二'], ['s', '順子', '大老二'], ['f', '葫蘆', '大老二'], ['q', '鐵支', '大老二'], ['x', '同花順', '大老二'],
  ['pass', 'PASS', '大老二'], ['one', '剩一張', '大老二'], ['win', '我贏了', '通用'],
  ['draw', '我抽一張', '拉密'], ['break', '破冰', '拉密'], ['play', '我出牌', '拉密'], ['rummi', '拉密', '拉密'],
  ['jump', '連續跳', '跳棋'], ['home', '到家了', '跳棋'],
  ...['三', '四', '五', '六', '七', '八', '九', '十', 'J', 'Q', 'K', 'A', '老二'].map((w, i) => ['r' + i, w, '點數']),
  ...['梅花', '方塊', '紅心', '黑桃'].map((w, i) => ['u' + i, w, '花色']),
  ...['加油', '快點啦', '好強', '哈哈哈', '等我一下', '再來一局'].map((w, i) => ['e' + i, w, '喊話']),
  ['mc', '吃', '麻將'], ['mp', '碰', '麻將'], ['mk', '槓', '麻將'], ['mh', '胡了', '麻將'], ['mz', '自摸', '麻將'], ['mf', '補花', '麻將'],
  ['m1', '一', '麻將'], ['m2', '二', '麻將'], ['mw', '萬', '麻將'], ['mt', '筒', '麻將'], ['ms', '條', '麻將'],
  ...['東風', '南風', '西風', '北風', '紅中', '發財', '白板'].map((w, i) => ['z' + i, w, '麻將']),
  ...['帥', '士', '象', '車（唸ㄐㄩ）', '馬', '炮', '兵'].map((w, i) => ['q' + (i + 1), w, '象棋']), ['qj', '進', '象棋'], ['qt', '退', '象棋'], ['qp', '平', '象棋'], ['qg', '將軍', '象棋'],
  ['g3', '活三', '五子棋'], ['g4', '衝四', '五子棋'], ['gl', '活四', '五子棋'], ['gk', '擋住', '五子棋'], ['g5', '五子連線', '五子棋'],   // 新的詞一律加在最後面，匯入錄音是照順序切的
];
const WTXT = Object.fromEntries(WORDS.map(w => [w[0], w[1]])), SAYAS = { q4: '居' }, EMO = WORDS.filter(w => w[0][0] === 'e' && w[0].length === 2).map(w => w[1]);
// 口頭禪：文字自己打，聲音自己錄；文字存在語音包的 _q 裡，跟錄音一起傳給同房的人
const QUIPS = [['cw', '贏牌時', '承讓承讓～'], ['cx', '出大招時', '看我的厲害！'], ['cl', '墊底時', '下一局再來'], ['c1', '喊話一', '還在想喔？'], ['c2', '喊話二', '這樣也行？'], ['c3', '喊話三', '先去喝口水']];
const quip = (id, k) => String(Snd.packs[id]?._q?.[k] || '');
const RATE = 16000;
const Snd = {
  ctx: null, sfxOn: true, voxOn: true, packs: {}, cache: {}, tail: Promise.resolve(), waiting: 0,
  ac() { try { this.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); } catch { } return this.ctx; },
  tone(f, t = 0, d = .12, type = 'triangle', v = .12) {
    if (!this.sfxOn || !this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(c.destination); o.start(s); o.stop(s + d);
  },
  fx(k) {
    const T = (...a) => this.tone(...a);
    ({ tap: () => T(660, 0, .06), place: () => { T(300, 0, .08); T(520, .03, .08); }, hop: () => T(500 + Math.random() * 200, 0, .09), draw: () => T(240, 0, .1, 'sine'), turn: () => { T(784, 0, .14); T(1047, .12, .2); },
      cut: () => { T(196, 0, .3, 'sawtooth', .07); T(988, .08, .3); T(1319, .18, .4); }, win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, i * .11, .3)), bad: () => T(170, 0, .16, 'square', .05) })[k]?.();
  },
  // ---- 4-bit ADPCM：各家手機都能播，一個詞大約 6 KB
  STEP: [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767],
  IDX: [-1, -1, -1, -1, 2, 4, 6, 8],
  move(st, n) {
    const s = this.STEP[st.i]; let d = s >> 3; if (n & 4) d += s; if (n & 2) d += s >> 1; if (n & 1) d += s >> 2;
    st.p = Math.max(-32768, Math.min(32767, st.p + (n & 8 ? -d : d))); st.i = Math.max(0, Math.min(88, st.i + this.IDX[n & 7]));
  },
  encode(f) {
    const st = { p: 0, i: 0 }, out = new Uint8Array(f.length >> 1);
    for (let k = 0; k < out.length * 2; k++) {
      let d = Math.round(f[k] * 32767) - st.p, n = 0, s = this.STEP[st.i]; if (d < 0) { n = 8; d = -d; }
      if (d >= s) { n |= 4; d -= s; } s >>= 1; if (d >= s) { n |= 2; d -= s; } s >>= 1; if (d >= s) n |= 1;
      this.move(st, n); out[k >> 1] |= k & 1 ? n << 4 : n;
    }
    let b = ''; for (const x of out) b += String.fromCharCode(x); return btoa(b);
  },
  decode(b64) {
    const b = atob(b64), st = { p: 0, i: 0 }, f = new Float32Array(b.length * 2);
    for (let k = 0; k < f.length; k++) { const x = b.charCodeAt(k >> 1); this.move(st, k & 1 ? x >> 4 : x & 15); f[k] = st.p / 32768; }
    return f;
  },
  resample(f, from) {
    if (from === RATE) return f; const r = from / RATE, out = new Float32Array(f.length / r | 0);
    for (let i = 0; i < out.length; i++) { const a = i * r | 0, b = Math.min(f.length, Math.max(a + 1, (i + 1) * r | 0)); let s = 0; for (let k = a; k < b; k++) s += f[k]; out[i] = s / (b - a); }
    return out;
  },
  polish(f) {   // 音量拉齊、頭尾淡入淡出
    let pk = 0; for (const x of f) pk = Math.max(pk, Math.abs(x)); const g = pk ? Math.min(12, .88 / pk) : 1, n = f.length, e = Math.min(n >> 1, 120), o = new Float32Array(n);
    for (let i = 0; i < n; i++) o[i] = f[i] * g * Math.min(1, i / e, (n - 1 - i) / e); return o;
  },
  // 依安靜的空檔把一長段錄音切成一個個詞
  slice(f, gap = .36) {
    const w = RATE * .02 | 0, n = f.length / w | 0, e = range(n).map(i => { let s = 0; for (let k = i * w; k < i * w + w; k++) s += f[k] * f[k]; return Math.sqrt(s / w); });
    const so = [...e].sort((a, b) => a - b), th = Math.max(.004, so[n * .15 | 0] * 2.6, so[n * .97 | 0] * .09), out = []; let a = -1, last = -1;
    for (let i = 0; i <= n; i++) {
      if (i < n && e[i] > th) { if (a < 0) a = i; last = i; }
      else if (a >= 0 && (i === n || (i - last) * .02 > gap)) { if (last - a >= 5) out.push(this.polish(f.slice(Math.max(0, a - 4) * w, Math.min(n, last + 6) * w))); a = -1; }
    }
    return out;
  },
  // ---- 播放
  buf(id, k) {
    const b = this.packs[id]?.[k]; if (!b || !this.ctx) return null; const key = id + k + b.length + b.slice(40, 60); if (this.cache[key]) return this.cache[key];
    const f = this.decode(b), x = this.ctx.createBuffer(1, f.length, RATE); x.copyToChannel(f, 0); return this.cache[key] = x;
  },
  play(bufs) {
    return new Promise(done => { let t = this.ctx.currentTime + .02, n; bufs.forEach(b => { n = this.ctx.createBufferSource(); n.buffer = b; n.connect(this.ctx.destination); n.start(t); t += b.duration + .02; }); n.onended = done; setTimeout(done, (t - this.ctx.currentTime) * 1000 + 250); });
  },
  TONE: [[1.35, 1.1], [1.05, 1.15], [1.6, 1.1], [1.1, 1], [.7, 1], [.55, .85], [.9, .85], [1.2, 1.15]],
  tts(txt, a, max = 4500, quick = 0) {
    const y = window.speechSynthesis; if (!y || !window.SpeechSynthesisUtterance) return Promise.resolve();
    return new Promise(done => {
      const u = new SpeechSynthesisUtterance(txt), vs = y.getVoices(), v = vs.find(v => /zh[-_]TW/i.test(v.lang)) || vs.find(v => /^zh/i.test(v.lang));
      u.lang = 'zh-TW'; if (v) u.voice = v;[u.pitch, u.rate] = this.TONE[a] || [1, 1]; u.onend = u.onerror = done; setTimeout(done, max); let on = 0; u.onstart = () => on = 1; if (quick) setTimeout(() => on || done(), 1200); try { y.speak(u); } catch { done(); }
    });
  },
  say(seat, keys) {
    keys = keys.filter(k => WTXT[k] || quip(seat.id, k)); if (!this.voxOn || !keys.length || !this.ac() || this.waiting > 3) return;
    this.waiting++;
    this.tail = this.tail.then(() => { const b = keys.map(k => this.buf(seat.id, k)); return b.every(Boolean) ? this.play(b) : this.tts(keys.map(k => SAYAS[k] || WTXT[k] || quip(seat.id, k)).join(''), seat.av); }).catch(() => { }).finally(() => this.waiting--);
    return this.tail;
  },
  // ---- 麥克風：聽到講完就自動切下來
  async listen(onWord, onLevel, gap = .42, max = 3) {
    const c = this.ac(), st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const src = c.createMediaStreamSource(st), pr = c.createScriptProcessor(2048, 1, 1), mute = c.createGain(); mute.gain.value = 0;
    const sec = 2048 / c.sampleRate; let pre = [], rec = null, quiet = 0, floor = .006, hold = .5, dead = false;
    pr.onaudioprocess = e => {
      const f = new Float32Array(e.inputBuffer.getChannelData(0)); let s = 0; for (const x of f) s += x * x; const r = Math.sqrt(s / f.length); onLevel?.(Math.min(1, r * 9), !!rec);
      if (hold > 0) { hold -= sec; pre = []; if (!rec) floor = Math.max(.002, Math.min(.03, r * .5 + floor * .5)); return; }
      const loud = r > Math.max(.012, floor * 3);
      if (!rec) { pre.push(f); if (pre.length > 4) pre.shift(); if (loud) { rec = [...pre]; quiet = 0; } else floor = floor * .95 + Math.min(r, .03) * .05; return; }
      rec.push(f); quiet = loud ? 0 : quiet + sec;
      if (quiet > gap || rec.length * sec > max) {
        const all = new Float32Array(rec.length * 2048); rec.forEach((x, i) => all.set(x, i * 2048)); rec = null; pre = [];
        const w = this.slice(this.resample(all, c.sampleRate), 9); if (w[0]) { hold = .55; onWord(w[0]); }
      }
    };
    src.connect(pr); pr.connect(mute).connect(c.destination);
    return { pause: s => hold = s, stop() { if (dead) return; dead = true; pr.disconnect(); src.disconnect(); st.getTracks().forEach(t => t.stop()); } };
  },
  async fromFile(file) {
    const b = await this.ac().decodeAudioData(await file.arrayBuffer()), f = new Float32Array(b.length);
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < f.length; i++) f[i] += d[i] / b.numberOfChannels; }
    return this.slice(this.resample(f, b.sampleRate));
  },
};
