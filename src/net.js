/* ===== 連線：同一套介面，兩種做法 =====
   put(kind, id, obj)：kind 是 s(牌局) / p(玩家) / v(語音和照片) / r(戰績) / a(小關卡結果) / b(我還在，看到第幾步) / z(即時對打的位置，掉了也沒關係)；對方收到時呼叫 on(kind, id, obj) */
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

/* 牌局和語音走兩條不同的連線：語音很大，擠在同一條會讓出牌卡好幾秒。
   每 2 秒送一次「我還在」，自己也會收到回音；太久沒回音就當作斷了，直接開新連線，不等舊的 */
const HAVE = {};   // 已經收齊的語音包：{ 玩家id: 版本 }，重新連線不用再傳一次
async function mqttNet(code, me, on, onLink) {
  if (!window.crypto?.subtle) throw new Oops('連線要用 https 開頭的網址');
  if (!window.mqtt) await loadScript('https://cdn.jsdelivr.net/npm/mqtt@5.10.4/dist/mqtt.min.js').catch(() => { throw new Oops('連線元件載入失敗，請檢查網路'); });
  const [raw, name] = await famKeys(code), top = 'wkg/' + name + '/', topV = 'wkv/' + name + '/';
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const seal = async o => { const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(o)))), r = new Uint8Array(12 + d.length); r.set(iv); r.set(d, 12); return r; };
  const open = async b => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
  const url = (window.TEST_BROKERS || BROKERS)[+code[0] <= 4 ? 0 : 1], life = { messageExpiryInterval: 86400 }, cid = 'wkg' + Math.random().toString(36).slice(2, 12), will = { topic: top + 'p/' + me.id, payload: await seal({ ...me, off: 1 }), qos: 1 };
  let c = null, gen = 0, up = false, shut = false, tries = 0, dialT = 0, downAt = Date.now(), heard = 0, asked = 0, rtt = 0;
  let inq = Promise.resolve(), outq = Promise.resolve();
  // 公用中繼站不一定會幫忙保存訊息，所以新來的人（或重新連上的人）會問一聲「q」，房裡的人把牌局和自己的資料直接傳給他
  let state = null, stateAt = 0, keep = true; const mine = {};
  const send = (kind, id, o, retain = keep) => outq = outq.then(async () => { const b = await seal(o); if (up) c.publish(top + kind + '/' + id, b, retain ? { qos: 1, retain: true, properties: life } : { qos: 1 }); }).catch(() => { });
  const ask = lite => send('q', me.id, { t: Date.now(), l: lite ? 1 : 0 }, false);   // lite：只要牌局，不用重傳戰績
  const newer = (a, b) => a.seq > b.seq || (a.seq === b.seq && String(a.by) >= String(b.by));
  const answer = lite => { const t0 = performance.now(); setTimeout(() => { if (!shut && state && stateAt < t0) { stateAt = performance.now(); send('s', '0', state); } }, state?.by === me.id ? 0 : 150 + Math.random() * 400); for (const k in mine) if (k[0] !== 'r' || !lite) send(k[0], k.slice(2), mine[k]); };
  function got(t, b) {
    heard = Date.now(); const [kind, id] = t.slice(top.length).split('/'); inq = inq.then(async () => {
      if (b.length <= 12 || shut || (kind === 'z' && id === me.id)) return; const o = await open(new Uint8Array(b)); if (kind === 'q') return id !== me.id && answer(o.l); if (kind === 'b' && id === me.id) { if (o.k) rtt = Date.now() - o.k; return; }
      if (kind === 'i') return id !== me.id && index(o); if (kind === 'w') { if (id !== me.id) wanted(o); return; } if (kind === 'v') return;   // wanted 要傳好幾秒，不能等它，不然後面的出牌都會卡住
      if (kind === 's') { stateAt = performance.now(); if (!state || newer(o, state)) state = o; } on(kind, id, o);
    }).catch(() => { });
  }
  const lost = () => { if (shut) return; if (up) { up = false; downAt = Date.now(); onLink(false); } clearTimeout(dialT); dialT = setTimeout(dial, [100, 500, 1200, 2500, 4000][Math.min(4, tries)]); };
  function dial() {
    if (shut) return; clearTimeout(dialT); const g = ++gen, old = c; if (up) { up = false; downAt = Date.now(); onLink(false); } tries++;
    if (old) { old.removeAllListeners(); old.on('error', () => { }); try { old.end(true); } catch { } }   // 舊的丟掉就好，不等它回報關閉（換網路時可能要等一分鐘以上）
    const k = c = mqtt.connect(url, { protocolVersion: 5, keepalive: 15, reconnectPeriod: 0, connectTimeout: 6000, clientId: cid, will }); k.on('error', () => { }); k.on('message', (t, b) => g === gen && got(t, b)); k.on('close', () => g === gen && lost()); dialT = setTimeout(() => g === gen && !up && dial(), 6500);
    k.on('connect', a => { if (g !== gen) return; keep = a?.properties?.retainAvailable !== false; k.subscribe(top + '#', { qos: 1 }, e => { if (g !== gen || shut) return; if (e) return lost(); clearTimeout(dialT); const again = first === null; up = true; tries = 0; heard = asked = Date.now(); if (again) { if (state) send('s', '0', state); for (const x in mine) if (x[0] === 'a' || x[0] === 'i') send(x[0], x.slice(2), mine[x]); onLink(true); ask(1); } else { const f = first; first = null; f(); } }); });
  }
  /* 語音：先公布「我有這一包」，缺的人才來要，再走另一條連線慢慢傳 */
  const packs = {}, busy = {}, part = {}; let V = null, vEnd = 0;
  const vNet = () => { clearTimeout(vEnd); vEnd = setTimeout(() => { V?.then(k => k.end(true), () => { }); V = null; }, 45e3); return V ||= new Promise((ok, no) => { const k = mqtt.connect(url, { protocolVersion: 5, keepalive: 20, reconnectPeriod: 0, connectTimeout: 8000, clientId: cid + 'v' + Math.random().toString(36).slice(2, 5) }), die = () => { V = null; no(new Error('語音連線斷了')); }; k.on('error', () => { }); k.on('close', die); k.on('connect', () => ok(k)); k.on('message', async (t, b) => { try { const [sid, i] = t.slice(topV.length).split('/'), id = sid + '_' + i, o = await open(new Uint8Array(b)); if (packs[sid]) return; const p = part[sid]?.h === o.h ? part[sid] : part[sid] = { h: o.h, got: new Set() }; p.at = Date.now(); p.got.add(o.i); if (p.got.size === o.n) { HAVE[sid] = o.h; k.unsubscribe(topV + sid + '/#'); } on('v', id, o); } catch { } }); }); };
  const want = {}; function index(o) { for (const [sid, h] of Object.entries(o || {})) if (!packs[sid] && HAVE[sid] !== h && typeof h === 'string') { want[sid] = { h, n: 0, at: 0 }; } wantGo(); }
  function wantGo() { for (const sid in want) { const w = want[sid], t = Date.now(); if (HAVE[sid] === w.h || w.n > 5) { delete want[sid]; continue; } if (t - Math.max(w.at, part[sid]?.at || 0) < 12e3) continue; w.at = t; w.n++; vNet().then(k => new Promise((ok, no) => k.subscribe(topV + sid + '/#', { qos: 1 }, e => e ? no(e) : ok()))).then(() => { const g = part[sid]?.h === w.h ? [...part[sid].got] : []; send('w', me.id, { v: sid, h: w.h, g }, false); }, () => { w.at = 0; }); } }
  async function wanted(o) {
    const p = packs[o?.v]; if (!p || p.h !== o.h) return; const g = new Set(o.g || []); p.q ||= new Set(); p.a.forEach((_, i) => g.has(i) || p.q.add(i)); if (busy[o.v]) return; busy[o.v] = 1;
    try { const k = await vNet(); while (p.q.size && !shut) { const i = p.q.values().next().value; p.q.delete(i); vNet(); await new Promise(async (ok, no) => { const t = setTimeout(no, 15e3); k.publish(topV + o.v + '/' + i, await seal(p.a[i]), { qos: 1 }, e => { clearTimeout(t); e ? no(e) : ok(); }); }); await new Promise(r => setTimeout(r, 150)); } } catch { p.q.clear(); } busy[o.v] = 0;
  }
  function putV(id, o) { const sid = id.replace(/_\d+$/, ''), p = packs[sid]?.h === o.h ? packs[sid] : packs[sid] = { h: o.h, a: [] }; p.a[o.i] = o; if (p.a.filter(Boolean).length === o.n) { mine['i/' + me.id] = Object.fromEntries(Object.entries(packs).map(([k, v]) => [k, v.h])); send('i', me.id, mine['i/' + me.id]); } }
  let first = null; await new Promise((ok, no) => { const t = setTimeout(() => { shut = true; clearTimeout(dialT); c?.end(true); no(new Oops('連不上中繼站，請換個網路再試')); }, 12000); first = () => { clearTimeout(t); ok(); }; dial(); });
  ask(); const probe = ms => { if (shut || !up) return tries > 1 && !shut ? void (tries = 0, dial()) : undefined; const t = Date.now(), g = gen; ask(1); setTimeout(() => { if (g === gen && up && heard < t) dial(); }, ms); };
  const moved = () => probe(1800); navigator.connection?.addEventListener?.('change', moved);
  return {
    ok: () => up || Date.now() - downAt < 20e3, up: () => up, get rtt() { return up ? rtt : -1; }, ask, wake: () => probe(2200),
    beat(o) { if (!up) return; const t = Date.now(); if (asked > heard && t - asked > 3500) return dial(); if (asked <= heard) asked = t; send('b', me.id, { ...o, k: t }, false); wantGo(); },
    live(o) { if (up) seal(o).then(b => up && c.publish(top + 'z/' + me.id, b, { qos: 0 })).catch(() => { }); },
    put(kind, id, o) { if (kind === 'v') return putV(id, o); if (kind === 's') { state = o; stateAt = performance.now(); } else mine[kind + '/' + id] = o; return send(kind, id, o); },
    close() { shut = true; clearTimeout(dialT); clearTimeout(vEnd); navigator.connection?.removeEventListener?.('change', moved); V?.then(k => k.end(true), () => { }); outq = outq.finally(() => setTimeout(() => c.end(), 300)); }
  };
}

async function dbNet(code, me, on, onLink) {
  const db = await claude.use('db'); if (!db) throw new Oops('這裡不能連線，請先登入 Claude 再打開');
  const user = await claude.use('user'); if (user && await user.can('data.write').catch(() => null) === false) throw new Oops('請房主在「分享」把你設成可以編輯，才能一起玩');
  const room = db.doc('rooms/' + code), last = {}, q = {}; const subs = [];
  const first = await room.get(); if (first.exists) on('s', '0', first.data());
  subs.push(room.onSnapshot(d => d.exists && on('s', '0', d.data()), () => onLink(false)));
  for (const k of ['p', 'v', 'r', 'a', 'z']) subs.push(room.collection(k).onSnapshot(s => s.docChanges().forEach(c => c.type !== 'removed' && on(k, c.doc.id, c.doc.data())), () => { }));
  const bye = () => put('p', me.id, { ...me, off: document.hidden ? 1 : 0 });
  function put(kind, id, o) { const ref = kind === 's' ? room : room.collection(kind).doc(id), k = kind + id; last[k] = o; return q[k] = (q[k] || Promise.resolve()).then(async () => { if (last[k] !== o) return; await ref.set(o); }).catch(e => { if (kind === 's') toast(e.code === 'invalid_argument' ? '你目前只能看，請房主把你設成可以編輯' : '沒送出去，請再試一次'); }); }
  document.addEventListener('visibilitychange', bye);
  let zt = 0, zo = null; const live = o => { zo = o; zt ||= setTimeout(() => { zt = 0; put('z', me.id, zo); }, 160); };   // Claude 版沒有即時通道，用資料庫慢慢送
  return { ok: () => true, put, live, close() { clearTimeout(zt); subs.forEach(u => u()); document.removeEventListener('visibilitychange', bye); } };
}
async function sweepRooms() {   // 清掉三天前的舊房間
  const db = await claude.use('db'); if (!db) return;
  const old = await db.collection('rooms').where('at', '<', Date.now() - 2592e5).limit(10).get();
  for (const d of old.docs) { const r = db.doc('rooms/' + d.id); for (const k of ['p', 'v', 'r', 'a', 'z']) for (const x of (await r.collection(k).get()).docs) await r.collection(k).doc(x.id).delete(); await r.delete(); }
}
const openNet = (...a) => inClaude ? dbNet(...a) : mqttNet(...a);
