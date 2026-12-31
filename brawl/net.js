/* ===== 客廳大亂鬥和傘下留情的連線（公開網頁版） =====
   遊戲本體只認得一個「房間」物件：connected()、peers()、presence()、onPeers()。這裡用自己的方法做一個。
   1. 用房號在公開的 MQTT 中繼站找到彼此（訊息用房號加密）
   2. 手機之間直接對連（WebRTC），動作不繞路，比較不會延遲
   3. 有人的網路不能對連時，那個人改走中繼站，更新會慢一點但還是能玩 */
(() => {
  // 兩款遊戲共用：房間代號和邀請文字由網頁先設好 window.ROOM_CFG，沒設就是大亂鬥
  const C = Object.assign({ id: 'amibrawl', title: '客廳大亂鬥', text: '來打客廳大亂鬥！', mqtt: 'mqtt.min.js' }, window.ROOM_CFG);
  const BROKERS = window.TEST_BROKERS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];
  const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const E = new TextEncoder(), D = new TextDecoder(), sha = s => crypto.subtle.digest('SHA-256', E.encode(s));
  const codeOf = s => String(s || '').normalize('NFKC').replace(/\D/g, '').slice(0, 5);

  async function openRoom(code) {
    if (!window.mqtt) await script(C.mqtt);
    const key = await crypto.subtle.importKey('raw', await sha(C.id + '/key/' + code), 'AES-GCM', false, ['encrypt', 'decrypt']);
    const topic = C.id + '/' + [...new Uint8Array(await sha(C.id + '/room/' + code))].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
    const seal = async o => { const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, E.encode(JSON.stringify(o)))), r = new Uint8Array(12 + d.length); r.set(iv); r.set(d, 12); return r; };
    const open = async b => JSON.parse(D.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
    const me = rid(10), P = new Map(), seen = new Set(), subs = [];
    let mine = {}, n = 0, shut = false, slowT = 0, lostAt = 0, onErr = null;
    const say = async (k, d, t) => { const m = { i: rid(8), f: me, k, d, t }, b = await seal(m); for (const c of subs) if (c.connected) c.publish(topic, b, { qos: k === 'st' ? 0 : 1 }); };
    // ---------- 對連 ----------
    const link = p => p.dc && p.dc.readyState === 'open';
    function hang(p) { clearTimeout(p.to); try { p.pc && p.pc.close(); } catch { } p.pc = p.dc = null; }
    function fresh(p) {
      hang(p); const pc = p.pc = new RTCPeerConnection({ iceServers: ICE });
      pc.onconnectionstatechange = () => { if (p.pc === pc && /failed|closed/.test(pc.connectionState)) again(p); };
      pc.ondatachannel = e => wire(p, e.channel); return pc;
    }
    function wire(p, dc) { p.dc = dc; dc.onopen = () => { p.tries = 0; clearTimeout(p.to); push(p); }; dc.onmessage = e => { try { got(p.id, JSON.parse(e.data)); } catch { } }; dc.onclose = () => { if (p.dc === dc) again(p); }; }
    // 不一個一個送路線，等找齊了（最多 1.5 秒）一次送完
    const full = pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 1500); pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && (clearTimeout(t), ok())); });
    async function call(p) {   // 編號小的那邊負責打過去
      if (shut || !window.RTCPeerConnection || me > p.id) return;
      try { const pc = fresh(p); wire(p, pc.createDataChannel('g', { ordered: false, maxRetransmits: 0 })); await pc.setLocalDescription(await pc.createOffer()); await full(pc); if (p.pc !== pc) return; say('offer', pc.localDescription.sdp, p.id); clearTimeout(p.to); p.to = setTimeout(() => p.pc === pc && !link(p) && again(p), 9000); } catch { again(p); }
    }
    function again(p) { hang(p); if (shut || !P.has(p.id) || me > p.id || ++p.tries > 4) return; p.to = setTimeout(() => call(p), 1500 * p.tries); }
    async function onSig(p, k, sdp) {
      if (!window.RTCPeerConnection || typeof sdp !== 'string') return;
      try {
        if (k === 'offer') { const pc = fresh(p); await pc.setRemoteDescription({ type: 'offer', sdp }); await pc.setLocalDescription(await pc.createAnswer()); await full(pc); if (p.pc === pc) say('answer', pc.localDescription.sdp, p.id); }
        else if (p.pc && p.pc.signalingState === 'have-local-offer') await p.pc.setRemoteDescription({ type: 'answer', sdp });
      } catch { }
    }
    // ---------- 狀態 ----------
    function got(id, m) { const p = P.get(id); if (!p || !m || typeof m !== 'object') return; p.at = performance.now(); if (m.n <= p.n) return; p.n = m.n; p.presence = m.s; }
    const pack = () => ({ n, s: mine });
    const push = p => { try { if (p.dc.bufferedAmount < 65536) p.dc.send(JSON.stringify(pack())); } catch { } };
    function meet(id) { let p = P.get(id); if (!p) { P.set(id, p = { id, n: -1, at: performance.now(), presence: null, tries: 0 }); say('hi', 1, id); call(p); } return p; }
    async function hear(b) {
      let m; try { m = await open(new Uint8Array(b)); } catch { return; }
      if (shut || !m || m.f === me || typeof m.f !== 'string' || m.f.length > 20 || (m.t && m.t !== me) || seen.has(m.i)) return;
      seen.add(m.i); if (seen.size > 600) for (const x of [...seen].slice(0, 300)) seen.delete(x);   // 兩個中繼站都會送到，只收一次
      if (m.k === 'bye') { const p = P.get(m.f); if (p) { hang(p); P.delete(m.f); } return; }
      if (P.size > 11 && !P.has(m.f)) return; const p = meet(m.f); p.at = performance.now();
      if (m.k === 'st') got(m.f, m.d); else if (m.k === 'offer' || m.k === 'answer') onSig(p, m.k, m.d);
    }
    const dial = url => { const c = mqtt.connect(url, { keepalive: 20, reconnectPeriod: 2000, connectTimeout: 7000, clientId: 'amb' + rid(12) }); c.on('error', () => { }); c.on('message', (t, b) => hear(b)); c.on('connect', () => c.subscribe(topic, { qos: 1 }, e => { if (!e) { c.ok = 1; say('hi', 1); } })); c.on('close', () => c.ok = 0); subs.push(c); };
    BROKERS.forEach(dial);
    const up = () => subs.some(c => c.ok);
    const beat = setInterval(() => {
      const t = performance.now(); say('hi', 1); for (const p of P.values()) if (t - p.at > 9000) { hang(p); P.delete(p.id); }
      if (up() || [...P.values()].some(link)) lostAt = 0; else if (!lostAt) lostAt = t; else if (t - lostAt > 15000 && onErr) { const f = onErr; onErr = null; f({ code: 'lost' }); }
    }, 2500);
    const bye = () => say('bye', 1); addEventListener('pagehide', bye);
    return {
      code, connected: up,
      peers: () => [{ peer: me, sameTab: true, presence: mine }, ...[...P.values()].filter(p => p.presence).map(p => ({ peer: p.id, presence: p.presence }))],
      onPeers(f, err) { onErr = err; return () => { onErr = null; }; },
      async presence(patch) {
        mine = Object.fromEntries(Object.entries({ ...mine, ...patch }).filter(([, v]) => v !== null)); n++; let slow = false;
        for (const p of P.values()) link(p) ? push(p) : slow = true;
        const t = performance.now(); if (slow && t - slowT > 110) { slowT = t; say('st', pack()); }
      },
      links: () => [...P.values()].map(p => link(p) ? '直連' : '中繼'),
      async close() { if (shut) return; removeEventListener('pagehide', bye); clearInterval(beat); await bye(); shut = true; for (const p of P.values()) hang(p); P.clear(); setTimeout(() => subs.forEach(c => c.end(true)), 400); }
    };
  }

  // ---------- 房號和邀請連結 ----------
  const $ = i => document.getElementById(i), fromUrl = codeOf(new URLSearchParams(location.search).get('r'));
  const inv = () => location.origin + location.pathname + '?r=' + codeOf($('room').value);
  const Brawl = window.Brawl = {
    ui() {
      $('room').value = fromUrl || String(10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000);
      $('bInv').onclick = async () => {
        const u = inv(); if (codeOf($('room').value).length < 5) { $('netmsg').textContent = '房號要 5 個數字。'; return; }
        try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: C.title, text: C.text + '房號 ' + codeOf($('room').value), url: u }); else { await navigator.clipboard.writeText(u); $('netmsg').textContent = '邀請連結複製好了，貼給朋友就行。'; } }
        catch (e) { if (e && e.name === 'AbortError') return; $('netmsg').textContent = u; }
      };
      if (fromUrl) $('pNet').hidden = false;   // 從邀請連結進來：直接打開連線畫面
    }
  };
  window.claude = {
    async use(k) { if (k !== 'room') return null; const c = codeOf($('room').value); if (c.length < 5) throw 0; const r = Brawl.room = await openRoom(c); return r; }
  };
})();
