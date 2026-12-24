/* ===== 連線：同一套介面，兩種做法 =====
   put(kind, id, obj)：kind 是 s(牌局) / p(玩家) / v(語音和照片) / r(戰績) / a(小關卡結果) / b(我還在，看到第幾步)；對方收到時呼叫 on(kind, id, obj) */
const inClaude = !!window.claude?.use;
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('載入失敗')); document.head.append(s); });
const hexOf = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
// 家庭密碼：忽略大小寫、空白和連字號，手動輸入比較不會錯
const famNorm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[\s-]/g, '');
const famNew = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789', out = []; while (out.length < 12) for (const x of crypto.getRandomValues(new Uint8Array(24))) if (x < 248 && out.length < 12) out.push(a[x % 31]); return out.join('').replace(/(.{4})(?=.)/g, '$1-'); };
// 刻意算慢一點，讓別人很難用猜的；前 32 bytes 當加密金鑰，後面當頻道名稱
async function famKeys(code) {
  const enc = new TextEncoder(), base = await crypto.subtle.importKey('raw', enc.encode(famNorm(disk.get('fam', ''))), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('weekend-boardgame/' + code), iterations: 250000 }, base, 384);
  return [b.slice(0, 32), hexOf(b.slice(32))];
}

async function mqttNet(code, me, on, onLink) {
  if (!window.crypto?.subtle) throw new Oops('連線要用 https 開頭的網址');
  if (!window.mqtt) await loadScript('https://cdn.jsdelivr.net/npm/mqtt@5.10.4/dist/mqtt.min.js').catch(() => { throw new Oops('連線元件載入失敗，請檢查網路'); });
  const [raw, name] = await famKeys(code), top = 'wkg/' + name + '/';
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const seal = async o => { const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(o)))), r = new Uint8Array(12 + d.length); r.set(iv); r.set(d, 12); return r; };
  const open = async b => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
  const url = (window.TEST_BROKERS || BROKERS)[+code[0] <= 4 ? 0 : 1], life = { messageExpiryInterval: 86400 };
  const c = mqtt.connect(url, { protocolVersion: 5, keepalive: 15, reconnectPeriod: 1500, connectTimeout: 7000, clientId: 'wkg' + Math.random().toString(36).slice(2, 12), will: { topic: top + 'p/' + me.id, payload: await seal({ ...me, off: 1 }), qos: 1 } });
  let inq = Promise.resolve(), outq = Promise.resolve(), up = false, shut = false;
  // 公用中繼站不一定會幫忙保存訊息，所以新來的人（或重新連上的人）會問一聲「q」，房裡的人把牌局、自己的資料和語音直接傳給他
  let state = null, stateAt = 0, keep = true, voiceAt = -1e6, voiceT = 0, heard = 0; const mine = {};
  const send = (kind, id, o, retain = keep) => outq = outq.then(async () => c.publish(top + kind + '/' + id, await seal(o), retain ? { qos: 1, retain: true, properties: life } : { qos: 1 })).catch(() => { });
  const ask = lite => send('q', me.id, { t: Date.now(), l: lite ? 1 : 0 }, false);   // lite：只要牌局，不用重傳語音
  const newer = (a, b) => a.seq > b.seq || (a.seq === b.seq && String(a.by) >= String(b.by));
  const answer = lite => {
    const t0 = performance.now(); setTimeout(() => { if (!shut && state && stateAt < t0) { stateAt = performance.now(); send('s', '0', state); } }, state?.by === me.id ? 0 : 200 + Math.random() * 500);
    for (const k in mine) if (k[0] === 'p') send('p', k.slice(2), mine[k]); if (!lite) voiceT ||= setTimeout(() => { voiceT = 0; voiceAt = performance.now(); if (!shut) for (const k in mine) if (k[0] !== 'p') send(k[0], k.slice(2), mine[k]); }, Math.max(100, voiceAt + 8000 - performance.now()));
  };
  c.on('message', (t, b) => { heard = Date.now();
    const [kind, id] = t.slice(top.length).split('/'); inq = inq.then(async () => {
      if (b.length <= 12 || shut) return; const o = await open(new Uint8Array(b)); if (kind === 'q') return id !== me.id && answer(o.l);
      if (kind === 's') { stateAt = performance.now(); if (!state || newer(o, state)) state = o; } on(kind, id, o);
    }).catch(() => { });
  });
  await new Promise((ok, no) => {
    const t = setTimeout(() => { c.end(true); no(new Oops('連不上中繼站，請換個網路再試')); }, 9000);
    c.once('connect', k => { keep = k?.properties?.retainAvailable !== false; c.subscribe(top + '#', { qos: 1 }, e => { clearTimeout(t); e ? no(new Oops('連線失敗')) : ok(); }); });
  });
  up = true; ask(); c.on('connect', () => { up = true; onLink(true); ask(); }); c.on('close', () => { if (up) { up = false; if (!shut) onLink(false); } });
  return { ok: () => up, ask, beat: o => { if (up) send('b', me.id, o, false); }, wake() { const t = Date.now(); ask(1); setTimeout(() => { if (!shut && up && heard < t) c.stream?.destroy?.(); }, 4000); }, put(kind, id, o) { if (kind === 's') { state = o; stateAt = performance.now(); } else mine[kind + '/' + id] = o; return send(kind, id, o); }, close() { shut = true; outq.finally(() => setTimeout(() => c.end(), 300)); } };
}

async function dbNet(code, me, on, onLink) {
  const db = await claude.use('db'); if (!db) throw new Oops('這裡不能連線，請先登入 Claude 再打開');
  const user = await claude.use('user'); if (user && await user.can('data.write').catch(() => null) === false) throw new Oops('請房主在「分享」把你設成可以編輯，才能一起玩');
  const room = db.doc('rooms/' + code), last = {}, q = {}; const subs = [];
  const first = await room.get(); if (first.exists) on('s', '0', first.data());
  subs.push(room.onSnapshot(d => d.exists && on('s', '0', d.data()), () => onLink(false)));
  for (const k of ['p', 'v', 'r', 'a']) subs.push(room.collection(k).onSnapshot(s => s.docChanges().forEach(c => c.type !== 'removed' && on(k, c.doc.id, c.doc.data())), () => { }));
  const bye = () => put('p', me.id, { ...me, off: document.hidden ? 1 : 0 });
  function put(kind, id, o) { const ref = kind === 's' ? room : room.collection(kind).doc(id), k = kind + id; last[k] = o; return q[k] = (q[k] || Promise.resolve()).then(async () => { if (last[k] !== o) return; await ref.set(o); }).catch(e => { if (kind === 's') toast(e.code === 'invalid_argument' ? '你目前只能看，請房主把你設成可以編輯' : '沒送出去，請再試一次'); }); }
  document.addEventListener('visibilitychange', bye);
  return { ok: () => true, put, close() { subs.forEach(u => u()); document.removeEventListener('visibilitychange', bye); } };
}
async function sweepRooms() {   // 清掉三天前的舊房間
  const db = await claude.use('db'); if (!db) return;
  const old = await db.collection('rooms').where('at', '<', Date.now() - 2592e5).limit(10).get();
  for (const d of old.docs) { const r = db.doc('rooms/' + d.id); for (const k of ['p', 'v', 'r', 'a']) for (const x of (await r.collection(k).get()).docs) await r.collection(k).doc(x.id).delete(); await r.delete(); }
}
const openNet = (...a) => inClaude ? dbNet(...a) : mqttNet(...a);
