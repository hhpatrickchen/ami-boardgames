'use strict';
/* 昨日島郵差：引擎。時間、鏡頭、彎曲的地平線、地面與海、操作、聲音、存檔 */
const T = window.THREE, $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

const G = {
  t: 0, speed: 1, paused: false, busy: false, cut: false, S: null, P: null,
  uSat: { value: 1 }, uCz: { value: 0 }, uBend: { value: .0115 }, uT: { value: 0 },
  waits: [], tweens: [], sky: null
};

/* ---------- 存檔：只留在這台裝置的瀏覽器。從桌遊社點進來時網址有 ?p=玩家id，每個人分開存 ---------- */
const PID = (/[?&]p=([a-z0-9]{1,20})(&|$)/.exec(location.search) || [])[1] || '';
const KEY = 'yesterday-isle-v1' + (PID ? '.' + PID : '');
/* 完成的事記在 wkg.yday：{ 玩家id: { c1: 1 過關、2 回信一次寫對；a1: 3 明信片（二林的叫 pc1～pc3）；f: 4 寫給未來的信 } }，回到桌遊社首頁才換成金幣（換算在 src/yday.js）。回傳這次能拿幾枚，拿過就是 0 */
const COIN = { 1: 80, 2: 100, 3: 10, 4: 50 };
const bank = (k, v) => { if (!PID) return 0; try { const o = JSON.parse(localStorage.getItem('wkg.yday')) || {}, m = o[PID] = o[PID] || {}; if (m[k]) return 0; m[k] = v; localStorage.setItem('wkg.yday', JSON.stringify(o)); return COIN[v]; } catch (e) { return 0; } };
/* 獎賞寫在畫面上：哪一站拿過了、完成幾站；十二站都完成再送 300（發錢在 src/yday.js） */
const paid = k => { try { return (JSON.parse(localStorage.getItem('wkg.yday')) || {})[PID]?.[k] || 0; } catch (e) { return 0; } }, stations = () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(i => { const v = paid('c' + i); return v === 1 || v === 2; }).length;
const prize = n => !PID ? '' : paid('c' + n) ? '<p class="note" style="text-align:center">這一站的獎賞已經拿過了</p>' : '<p class="coin">獎賞 <b>80</b> 金幣，一次寫對 <b>100</b></p>';
const prizeAll = () => { if (!PID) return ''; const n = stations(); return `<p class="coin">${n > 11 ? '十二站都完成，獎賞全部拿到！' : `十二站都完成，再送 <b>300</b> 金幣`}</p>`; };
const siteName = () => { try { return (JSON.parse(localStorage.getItem('wkg.profs')) || []).find(p => p.id === PID)?.name || ''; } catch (e) { return ''; } };
const SAVE = { name: '', hair: 'short', hc: '#4a3428', cloth: '#f4694b', done: {}, cards: {}, think: {}, future: '', met: false, all: false, mute: false, music: true };
const mergeSave = o => { if (o && typeof o === 'object') for (const k in SAVE) if (k in o && typeof o[k] === typeof SAVE[k]) SAVE[k] = o[k]; };
try { mergeSave(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { } };
try { window.claude?.hot?.snapshot(() => ({ save: SAVE })); mergeSave(window.claude?.hot?.data?.save); } catch (e) { }

/* ---------- 畫布 ---------- */
const cv = $('cv');
let ren; try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { window.NO3D = 1; $('load').textContent = '這個瀏覽器不能顯示 3D，換一支手機，或用 Safari、Chrome 打開看看'; if (PID || /\.github\.io$/.test(location.hostname)) $('back').hidden = false; throw e; }
ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.setClearColor(0, 0);
const scene = new T.Scene(); scene.fog = new T.Fog(0xcdeef0, 30, 80);
const cam = new T.PerspectiveCamera(34, 1, .5, 170);
const hemi = new T.HemisphereLight(0xffffff, 0xffffff, .8), sun = new T.DirectionalLight(0xffffff, .8);
sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0012; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 17, bottom: -15, near: 1, far: 70 });
scene.add(hemi, sun, sun.target);
let W = 1, H = 1, dprCap = 2;
const C = { x: 0, y: 0, z: 0, d: 20, zoom: 1, pitch: .7, off: 0, focus: null, base: 20, span: 8.2, shake: 0, wantZoom: 1, wantPitch: .7 };
function resize() {
  W = innerWidth || 1; H = innerHeight || 1;
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap)); ren.setSize(W, H, false);
  cam.aspect = W / H; cam.updateProjectionMatrix();
  C.base = clamp(C.span / (2 * Math.tan(17 * Math.PI / 180) * cam.aspect), 17, 31);
}
addEventListener('resize', resize);

/* ---------- 材質：把世界往前後彎下去，像走在一顆小圓筒上 ---------- */
const bendV = s => {
  s.uniforms.uCz = G.uCz; s.uniforms.uBend = G.uBend; s.uniforms.uSat = G.uSat;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uCz,uBend;')
    .replace('#include <project_vertex>', `vec4 wp_=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp_=instanceMatrix*wp_;
#endif
wp_=modelMatrix*wp_;float dz_=wp_.z-uCz;wp_.y-=uBend*dz_*dz_;vec4 mvPosition=viewMatrix*wp_;gl_Position=projectionMatrix*mvPosition;`)
    .replace('#include <lights_lambert_vertex>', `#include <lights_lambert_vertex>
float rim_=1.-max(dot(normalize(transformedNormal),normalize(-mvPosition.xyz)),0.);vLightFront+=vec3(.3,.27,.2)*rim_*rim_*rim_;`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSat;')
    .replace('#include <dithering_fragment>', 'float lu_=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(vec3(lu_*.92+.03),gl_FragColor.rgb,uSat);');
};
const bend = m => { m.onBeforeCompile = bendV; return m; };
const MAT = bend(new T.MeshLambertMaterial({ vertexColors: true }));
const MAT2 = bend(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
const GLOW = bend(new T.MeshBasicMaterial({ vertexColors: true }));
const texMat = (tex, o = {}) => { tex.encoding = T.sRGBEncoding; tex.anisotropy = 4; return bend(new T.MeshLambertMaterial(Object.assign({ map: tex }, o))); };
const waterU = { uCz: G.uCz, uBend: G.uBend, uT: G.uT, uSat: G.uSat };
const waterMat = (o = {}) => new T.ShaderMaterial({
  transparent: !!o.alpha, depthWrite: !o.alpha,
  uniforms: Object.assign({ uDeep: { value: new T.Color(o.deep || '#2fa9c4') }, uShal: { value: new T.Color(o.shal || '#7fe0dc') }, uFog: { value: scene.fog.color }, uNF: { value: new T.Vector2(scene.fog.near, scene.fog.far) }, uFlow: { value: new T.Vector2(...(o.flow || [0, 0])) }, uA: { value: o.alpha || 1 } }, waterU),
  vertexShader: `attribute float sd;uniform float uCz,uBend;varying float vS,vD;varying vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xz;vS=sd;float d=w.z-uCz;w.y-=uBend*d*d;vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}`,
  fragmentShader: `uniform vec3 uDeep,uShal,uFog;uniform vec2 uNF,uFlow;uniform float uT,uA,uSat;varying float vS,vD;varying vec2 vP;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){vec2 q=vP-uFlow*uT;float s=vS+.16*sin(q.x*1.3+uT*.9)+.14*sin(q.y*1.7-uT*.7);
vec3 c=mix(uShal,uDeep,smoothstep(.2,7.,s));
float w=sin(s*2.1-uT*1.15+.7*sin(q.x*.55)+.6*sin(q.y*.6));
c=mix(c,vec3(1.),smoothstep(.9,.985,w)*smoothstep(3.6,.6,s)*.75);
c=mix(c,vec3(1.),(1.-smoothstep(.1,.42,s))*.95);
vec2 g=floor(q*vec2(.9,2.2));float tw=h(g);vec2 f=fract(q*vec2(.9,2.2))-.5;
c+=smoothstep(.16,.02,abs(f.y))*smoothstep(.45,.2,abs(f.x))*step(.86,tw)*(.5+.5*sin(uT*2.+tw*40.))*.22;
c=mix(c,uFog,smoothstep(uNF.x,uNF.y,vD));float l=dot(c,vec3(.3,.59,.11));gl_FragColor=vec4(mix(vec3(l),c,uSat),uA);}`
});

/* ---------- 每一站都是一座漂在時間之海上的小島 ---------- */
function island(root, o) {
  const R = o.R, ex = o.ex || 1, ez = o.ez || 1, sd0 = o.seed || 1;
  const rad = a => R * (1 + .045 * Math.sin(3 * a + sd0) + .035 * Math.sin(5 * a + sd0 * 2.3) + .018 * Math.sin(9 * a + sd0 * 1.7));
  const sq = 3.2, poly = o.poly;
  /* poly：[多邊形…]，用來做臺灣的形狀 */
  const pd = (q, x, z) => { let d = 1e9, c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [ax, az] = q[j], [bx, bz] = q[i], ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez), 0, 1), dx = x - ax - ex * t, dz = z - az - ez * t; d = Math.min(d, dx * dx + dz * dz); if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } return Math.sqrt(d) * (c ? -1 : 1); };
  const sd = poly ? (x, z) => Math.min(...poly.map(q => pd(q, x, z))) : (x, z) => { const u = Math.abs(x / ex), v = Math.abs(z / ez), r = Math.pow(Math.pow(u, sq) + Math.pow(v, sq), 1 / sq); return (r - rad(Math.atan2(z / ez, x / ex))); };
  const L = poly ? R : R * Math.max(ex, ez) * 1.12 + 3, N = o.tex || 2048, k = N / (2 * L);
  const can = document.createElement('canvas'); can.width = can.height = N; const g = can.getContext('2d');
  const P = (x, z) => [(x + L) * k, (z + L) * k];
  const ring = off => {
    g.beginPath(); if (poly) { for (const q of poly) { q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(...p))); g.closePath(); } return; }
    for (let i = 0; i <= 200; i++) {
      const a = i / 200 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = (rad(a) + off) / Math.pow(Math.pow(Math.abs(c), sq) + Math.pow(Math.abs(s), sq), 1 / sq);
      g[i ? 'lineTo' : 'moveTo'](...P(c * r * ex, s * r * ez));
    }
    g.closePath();
  };
  const sand = o.sand || ['#f6e3b0', '#eacb8c'], grass = o.grass || ['#7fc957', '#74bd4f', '#92d667'];
  g.fillStyle = sand[1]; g.fillRect(0, 0, N, N); g.fillStyle = sand[0]; ring(-.75); g.fill();
  const r0 = seeded(7 + sd0 * 13 | 0);
  g.fillStyle = sand[1]; for (let i = 0; i < 900; i++) { g.globalAlpha = .5; g.fillRect(r0() * N, r0() * N, 3, 3); } g.globalAlpha = 1;
  const edge = o.edge === undefined ? -3.1 : o.edge;
  g.fillStyle = '#0000001c'; ring(edge + .16); g.fill();
  g.fillStyle = grass[0]; ring(edge); g.fill(); g.save(); ring(edge); g.clip();
  for (let i = 0; i < 130; i++) { g.globalAlpha = .28; g.fillStyle = grass[i % 2 + 1]; g.beginPath(); g.ellipse(r0() * N, r0() * N, (1 + r0() * 2) * k, (.6 + r0() * 1.2) * k, r0() * 3, 0, 7); g.fill(); }
  g.globalAlpha = .5; g.lineCap = 'round'; g.lineWidth = k * .06;
  for (let i = 0; i < (o.tufts === undefined ? 2600 : o.tufts); i++) { const x = r0() * N, y = r0() * N, s = k * .13; g.strokeStyle = grass[1 + (i % 3 ? 0 : 1)]; g.beginPath(); g.moveTo(x - s, y - s * .7); g.lineTo(x, y + s * .5); g.lineTo(x + s, y - s * .7); g.stroke(); }
  g.globalAlpha = 1; g.restore();
  if (poly) for (const q of [...poly].reverse()) { g.save(); g.lineJoin = 'round'; g.beginPath(); q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(...p))); g.closePath(); g.clip(); g.fillStyle = grass[0]; g.fill(); g.lineWidth = -edge * 2 * k; g.strokeStyle = sand[0]; g.stroke(); g.lineWidth = 1.1 * k; g.strokeStyle = sand[1]; g.stroke(); g.restore(); }
  const api = {
    g, P, k, sd, ring,
    path(pts, w, col = '#e9cd92', rim = '#d3b074') {
      const line = () => { g.beginPath(); g.moveTo(...P(...pts[0])); for (let i = 1; i < pts.length - 1; i++) { const a = P(...pts[i]), b = P(...pts[i + 1]); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.lineTo(...P(...pts[pts.length - 1])); };
      g.lineCap = g.lineJoin = 'round'; line(); g.lineWidth = (w + .22) * k; g.strokeStyle = rim; g.stroke(); line(); g.lineWidth = w * k; g.strokeStyle = col; g.stroke();
    },
    rect(x, z, w, d, r, col, rim) { const p = P(x - w / 2, z - d / 2), a = r * k, ww = w * k, dd = d * k; g.beginPath(); g.moveTo(p[0] + a, p[1]); g.arcTo(p[0] + ww, p[1], p[0] + ww, p[1] + dd, a); g.arcTo(p[0] + ww, p[1] + dd, p[0], p[1] + dd, a); g.arcTo(p[0], p[1] + dd, p[0], p[1], a); g.arcTo(p[0], p[1], p[0] + ww, p[1], a); g.closePath(); if (rim) { g.lineWidth = .2 * k; g.strokeStyle = rim; g.stroke(); } g.fillStyle = col; g.fill(); },
    dot(x, z, rx, rz, col, al = 1) { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.ellipse(...P(x, z), rx * k, rz * k, 0, 0, 7); g.fill(); g.globalAlpha = 1; },
    bricks(x, z, w, d, s, cols) { for (let i = 0; i * s < d; i++) for (let j = -1; j * s * 2 < w; j++) { const xx = x - w / 2 + j * s * 2 + (i % 2 ? s : 0), zz = z - d / 2 + i * s, a = Math.max(xx, x - w / 2), b = Math.min(xx + s * 2, x + w / 2); if (b - a < .06) continue; g.fillStyle = cols[(i * 7 + j * 3 + 30) % cols.length]; const p = P(a + .03, zz + .03); g.fillRect(p[0], p[1], (b - a - .06) * k, (s - .06) * k); } }
  };
  o.paint && o.paint(api);
  const tex = new T.CanvasTexture(can);
  const hy = o.h || (() => 0);
  const yAt = (x, z) => { const s = sd(x, z); return s > -2.4 ? -smooth(-2.4, 1.2, s) * 1.25 : hy(x, z); };
  const n = o.seg || 90, geo = new T.PlaneGeometry(2 * L, 2 * L, n, n); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, yAt(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
  const m = new T.Mesh(geo, texMat(tex)); m.receiveShadow = true; root.add(m);
  const sg = new T.PlaneGeometry(150, 150, 130, 130); sg.rotateX(-Math.PI / 2); const q = sg.attributes.position, a = new Float32Array(q.count);
  for (let i = 0; i < q.count; i++) a[i] = sd(q.getX(i), q.getZ(i)) + .55; sg.setAttribute('sd', new T.BufferAttribute(a, 1));
  const sea = new T.Mesh(sg, waterMat(o.sea)); sea.position.y = -.5; sea.renderOrder = -1; root.add(sea);
  return { sd, yAt, api, tex, mesh: m, sea, inside: (x, z) => sd(x, z) < -1 };
}

/* ---------- 時間 ---------- */
const wait = s => new Promise(r => G.waits.push({ t: G.t + s, r }));
const tween = (d, f, ease = x => x * x * (3 - 2 * x)) => new Promise(r => G.tweens.push({ a: G.t, d, f, r, ease }));

/* ---------- 投影與標籤 ---------- */
const _v = new T.Vector3();
const project = (x, y, z) => { const d = z - G.uCz.value; _v.set(x, y - G.uBend.value * d * d, z).project(cam); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H, _v.z]; };
const LB = [];
function label(cls, html, at) { const e = document.createElement('div'); e.className = 'lb ' + cls; e.innerHTML = '<span></span>'; e.firstChild.innerHTML = html; $('labels').append(e); const l = { e, at, off: false, guide: /^(mark|price)/.test(cls), set(h) { if (h !== l.h) e.firstChild.innerHTML = l.h = h; }, del() { e.remove(); const i = LB.indexOf(l); i >= 0 && LB.splice(i, 1); } }; LB.push(l); return l; }

/* ---------- 操作 ---------- */
const IN = { x: 0, y: 0, keys: {}, id: null, sx: 0, sy: 0, moved: false, t0: 0, act: false, act2: false };
const stick = $('stick'), knob = stick.firstElementChild;
cv.addEventListener('pointerdown', e => { if (IN.id !== null) return; IN.id = e.pointerId; IN.sx = e.clientX; IN.sy = e.clientY; IN.moved = false; IN.t0 = performance.now(); try { cv.setPointerCapture(e.pointerId); } catch (_) { } });
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== IN.id) return; let dx = e.clientX - IN.sx, dy = e.clientY - IN.sy, d = Math.hypot(dx, dy);
  if (!IN.moved && d > 9) { IN.moved = true; if (canMove()) { stick.hidden = false; stick.style.left = IN.sx + 'px'; stick.style.top = IN.sy + 'px'; } }
  if (IN.moved) { const m = 46; if (d > m) { dx *= m / d; dy *= m / d; } IN.x = dx / m; IN.y = dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`; }
});
const up = e => { if (e.pointerId !== IN.id) return; IN.id = null; IN.x = IN.y = 0; stick.hidden = true; if (!IN.moved && e.type === 'pointerup' && performance.now() - IN.t0 < 500) tapAt(e.clientX, e.clientY); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
const keyMap = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (keyMap[e.key]) { IN.keys[keyMap[e.key]] = 1; e.preventDefault(); }
  if ((e.key === ' ' || e.key === 'Enter' || e.key === 'e') && !e.repeat) { if (!$('dlg').hidden && $('opts').hidden) { UI.next(); e.preventDefault(); } else if ($('modal').hidden && $('opts').hidden && !$('act').hidden) { IN.act = true; doAct(); e.preventDefault(); } }
});
addEventListener('keyup', e => { if (keyMap[e.key]) IN.keys[keyMap[e.key]] = 0; if (e.key === ' ' || e.key === 'Enter' || e.key === 'e') IN.act = false; });
addEventListener('keydown', e => { const n = +e.key; if (n && !$('opts').hidden && $('opts').children[n - 1]) $('opts').children[n - 1].click(); });
addEventListener('pointerdown', () => { if (AU.ctx && AU.ctx.state !== 'running') AU.ctx.resume().catch(() => { }); }, true);
cv.addEventListener('webglcontextlost', e => e.preventDefault());
addEventListener('blur', () => { IN.keys = {}; IN.act = false; });
$('act').addEventListener('pointerdown', e => { e.preventDefault(); try { $('act').setPointerCapture(e.pointerId); } catch (_) { } IN.act = true; doAct(); });
for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('act').addEventListener(n, () => IN.act = false);
$('act2').addEventListener('click', () => { G.S && G.S.act2 && !G.busy && G.S.act2.on(); });
const canMove = () => !!(G.P && G.S && !G.busy && !G.cut && !G.S.frozen);
const inputVec = () => { let x = IN.x + (IN.keys.r ? 1 : 0) - (IN.keys.l ? 1 : 0), y = IN.y + (IN.keys.d ? 1 : 0) - (IN.keys.u ? 1 : 0); const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y]; };

/* ---------- 場景裡可以互動的東西 ---------- */
function newScene(o) {
  const S = { o, root: new T.Group(), ents: [], things: [], solids: [], upd: [], inside: () => true, yAt: () => 0, act2: null, frozen: false };
  S.thing = t => { t.r = t.r || 1.7; S.things.push(t); return t; };
  S.solid = (x, z, r) => { const s = { x, z, r }; S.solids.push(s); return s; };
  S.box = (x, z, w, d, ry = 0) => { const s = { x, z, w: w / 2, d: d / 2, c: Math.cos(ry), s: Math.sin(ry) }; S.solids.push(s); return s; };
  return S;
}
function collide(S, e, x, z) {
  const rr = e.rad || .36;
  for (const s of S.solids) {
    if (s.off) continue;
    if (s.r !== undefined) { const dx = x - s.x, dz = z - s.z, m = s.r + rr, d = dx * dx + dz * dz; if (d < m * m && d > 1e-6) { const q = Math.sqrt(d); x = s.x + dx / q * m; z = s.z + dz / q * m; } }
    else { const dx = x - s.x, dz = z - s.z; let lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c; const w = s.w + rr, d = s.d + rr; if (Math.abs(lx) < w && Math.abs(lz) < d) { if (w - Math.abs(lx) < d - Math.abs(lz)) lx = Math.sign(lx || 1) * w; else lz = Math.sign(lz || 1) * d; x = s.x + lx * s.c + lz * s.s; z = s.z - lx * s.s + lz * s.c; } }
  }
  if (e === G.P || e.block) for (const n of S.ents) if (n !== e && n.solid && !n.gone) { const dx = x - n.x, dz = z - n.z, m = .62, d = dx * dx + dz * dz; if (d < m * m && d > 1e-6) { const q = Math.sqrt(d); x = n.x + dx / q * m; z = n.z + dz / q * m; } }
  return [x, z];
}
function tryMove(S, e, nx, nz) {
  let [x, z] = collide(S, e, nx, nz);
  if (S.inside(x, z)) { e.x = x; e.z = z; return true; }
  [x, z] = collide(S, e, nx, e.z); if (S.inside(x, z)) { e.x = x; e.z = z; return true; }
  [x, z] = collide(S, e, e.x, nz); if (S.inside(x, z)) { e.x = x; e.z = z; return true; }
  return false;
}
let near = null, hudB = 120, hudN = 0;
function findNear() {
  const S = G.S, P = G.P; let b = null, bd = 1e9; if (!S || !P || G.busy || G.cut) return null;
  const f = [Math.sin(P.ry), Math.cos(P.ry)];
  const test = (o, x, z, r) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d > r) return; const sc = d - .5 * (dx * f[0] + dz * f[1]) / (d + .01); if (sc < bd) { bd = sc; b = o; } };
  for (const e of S.ents) if (e !== P && e.on && !e.gone) test(e, e.x, e.z, 1.9);
  for (const t of S.things) if (t.on && (!t.show || t.show())) test(t, t.x, t.z, t.r);
  return b;
}
async function interact(o) {
  if (!o || !o.on || G.busy) return; const P = G.P;
  if (o.quick) { o.on(o); return; }
  G.busy = true; IN.x = IN.y = 0; stick.hidden = true;
  const S = G.S; if (o.talk) { o.look(P.x, P.z); await beside(S, P, o); if (G.S !== S) return; o.face(P); P.face(o); }
  try { await o.on(o); } finally { if (G.S === S) { G.busy = false; UI.shut(); } }
}
/* 說話時站到對方旁邊，才不會擋住臉 */
async function beside(S, P, o) {
  const s0 = P.x >= o.x ? 1 : -1; for (const s of [s0, -s0]) { const x = o.x + s * 1.2, z = o.z + .35, c = collide(S, P, x, z); if (Math.hypot(c[0] - x, c[1] - z) < .12 && S.inside(x, z) && Math.abs(S.yAt(x, z) - o.y) < .5) { if (Math.hypot(P.x - x, P.z - z) > .25) await P.go(x, z, 4.6, .7); return; } }
}
function doAct() { if (G.S && G.S.onAct && canMove() && G.S.onAct()) return; near && canMove() && interact(near); }
let auto = null;
function tapAt(x, y) {
  if (!canMove()) return; let b = null, bd = 74; const S = G.S;
  const t = (o, X, Y, Z) => { const p = project(X, Y, Z), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = o; } };
  for (const e of S.ents) if (e !== G.P && e.on && !e.gone) t(e, e.x, e.y + .8, e.z);
  for (const o of S.things) if (o.on && (!o.show || o.show())) t(o, o.x, (o.y || 0) + .6, o.z);
  if (b) auto = { o: b, t: G.t + 5 };
}

/* ---------- 每一格 ---------- */
function tick(dt) {
  G.t += dt; G.uT.value = G.t;
  if (G.waits.length) { const d = G.waits.filter(w => w.t <= G.t); if (d.length) { G.waits = G.waits.filter(w => w.t > G.t); d.forEach(w => w.r()); } }
  if (G.tweens.length) { const l = G.tweens; G.tweens = []; for (const w of l) { const k = w.d ? clamp((G.t - w.a) / w.d, 0, 1) : 1; w.f(w.ease(k), k); k < 1 ? G.tweens.push(w) : w.r(); } }
  UI.tick(dt);
  const S = G.S; if (!S) return;
  const P = G.P;
  if (P && !P.ctl) {
    let [ix, iy] = canMove() ? inputVec() : [0, 0], m = Math.hypot(ix, iy); if (S.flip) { ix = -ix; iy = -iy; }
    if (m > .12) { auto = null; const sp = (P.spd || 4.9) * Math.min(1, m * 1.15); P.goal = null; const a = Math.atan2(ix, iy); P.ry += angDiff(P.ry, a) * Math.min(1, dt * 13); const ox = P.x, oz = P.z; tryMove(S, P, P.x + ix / m * sp * dt, P.z + iy / m * sp * dt); P.v = Math.hypot(P.x - ox, P.z - oz) / dt; P.want = a; }
    else if (auto && canMove()) { const o = auto.o, dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz); if (d < Math.min(1.45, (o.r || 1.7) - .1)) { auto = null; interact(o); } else if (G.t > auto.t) auto = null; else { const a = Math.atan2(dx, dz); P.ry += angDiff(P.ry, a) * Math.min(1, dt * 12); const ox = P.x, oz = P.z; tryMove(S, P, P.x + dx / d * 4.9 * dt, P.z + dz / d * 4.9 * dt); P.v = Math.hypot(P.x - ox, P.z - oz) / dt; P.want = a; } }
    else if (!P.goal) P.v = 0;
  }
  for (const f of S.upd) f(dt);
  for (const e of S.ents) e.tick(dt);
  camTick(dt);
  near = findNear(); UI.near(near);
  if (!(++hudN % 12)) hudB = $('hud').hidden ? 60 : $('hud').getBoundingClientRect().bottom;
  for (const l of LB) {
    if (l.off || l.hide) { l.e.style.display = 'none'; continue; } const a = l.at(); let p = project(a[0], a[1], a[2]); const out = p[2] > 1 || p[0] < 20 || p[0] > W - 20 || p[1] < (l.guide ? hudB + 44 : 30) || p[1] > H - 10;
    if (l.guide) { if (out && !UI.talking && !G.cut) { const cx = W / 2, cy = H * .48, dx = (p[0] - cx) * (p[2] > 1 ? -1 : 1), dy = (p[1] - cy) * (p[2] > 1 ? -1 : 1), k = Math.min((W / 2 - 40) / (Math.abs(dx) + .01), (dy < 0 ? Math.max(20, cy - hudB - 36) : H * .52 - 150) / (Math.abs(dy) + .01)); p = [cx + dx * k, cy + dy * k + 24, 0]; if (!l.edge) l.e.classList.add('edge'); l.edge = 1; l.e.style.setProperty('--a', Math.atan2(dy, dx) + 'rad'); } else if (l.edge) { l.edge = 0; l.e.classList.remove('edge'); } }
    else if (p[2] > 1 || p[0] < -90 || p[0] > W + 90 || p[1] < -60 || p[1] > H + 90) { l.e.style.display = 'none'; continue; }
    l.e.style.display = ''; l.e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
  }
}
function camTick(dt, snap) {
  const P = G.P, f = C.focus, k = snap ? 1 : 1 - Math.exp(-dt * 5.5); if (!P && !f) return;
  const tx = f ? f.x : P.x, tz = f ? f.z : P.z + (cam.aspect < .8 ? G.S && G.S.oz !== undefined ? G.S.oz : -1.1 : (G.S && G.S.oz || 0) * .5), ty = f ? (f.y || 0) : P.y;
  C.x = lerp(C.x, tx, k); C.z = lerp(C.z, tz, k); C.y = lerp(C.y, ty, k * .7);
  C.zoom = lerp(C.zoom, C.wantZoom, k * .8); C.pitch = lerp(C.pitch, C.wantPitch, k * .8); C.off = lerp(C.off, UI.talking ? 1 : 0, k * .8);
  const d = C.base * C.zoom, sh = C.shake > 0 ? (C.shake -= dt, Math.sin(G.t * 70) * .12 * C.shake) : 0, oz = C.off * d * .115 + (cam.aspect < .8 ? .4 : 0);
  G.uCz.value = C.z;
  cam.position.set(C.x + sh, C.y + 1 + Math.sin(C.pitch) * d, C.z + oz + Math.cos(C.pitch) * d); cam.lookAt(C.x + sh, C.y + .7, C.z + oz); cam.updateMatrixWorld();
  const s = G.S && G.S.sun || [-.5, 1, .45]; sun.target.position.set(C.x, 0, C.z - 1); sun.position.set(C.x + s[0] * 26, s[1] * 26, C.z - 1 + s[2] * 26); sun.target.updateMatrixWorld();
}
let last = 0, slow = 0, frames = 0;
function loop(now) {
  requestAnimationFrame(loop); if (G.paused) return;
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  if (++frames > 60 && dcheck(dt)) resize();
  tick(dt * G.speed); if (G.S) ren.render(scene, cam);
}
const dcheck = dt => { slow = slow * .97 + dt * .03; if (slow > .03 && dprCap > 1) { dprCap = Math.max(1, dprCap - .35); slow = .016; if (dprCap < 1.4) sun.shadow.mapSize.set(1024, 1024), sun.shadow.map && (sun.shadow.map.dispose(), sun.shadow.map = null); return true; } };

/* ---------- 換場 ---------- */
function dispose(root) { root.traverse(o => { o.geometry && !o.geometry.keep && o.geometry.dispose(); const m = o.material; if (m && m !== MAT && m !== MAT2 && m !== GLOW) { m.map && m.map.dispose(); m.dispose(); } }); scene.remove(root); }
function look(o) {
  const c = o || {}; document.body.style.background = `linear-gradient(${c.sky || '#6fcbe9 0%,#bdeef0 42%,#e9fbf0 60%'})`;
  scene.fog.color.set(c.fog || '#c4eef0'); scene.fog.near = c.near || 34; scene.fog.far = c.far || 78;
  hemi.color.set(c.hs || '#fdfbff'); hemi.groundColor.set(c.hg || '#b9c58f'); hemi.intensity = c.hi || .82; sun.color.set(c.sc || '#fff0cf'); sun.intensity = c.si === undefined ? .78 : c.si;
}
async function load(build, o = {}) {
  const ir = $('iris'); ir.classList.add('move'); ir.offsetWidth; ir.classList.add('shut'); AU.sfx('whoosh'); G.busy = true; await wait(o.fast ? 0 : .75);
  G.waits = []; G.tweens = []; LB.slice().forEach(l => l.del()); UI.clear(); if (G.S) dispose(G.S.root);
  Object.assign(C, { focus: null, wantZoom: 1, wantPitch: .7, off: 0, shake: 0, span: 8.2 }); G.P = null; G.S = null; G.cutFocus = null; auto = null; G.cut = false; G.uSat.value = 1; G.uBend.value = .0115;
  const S = newScene(); G.S = S; look(null); const run = build(S); scene.add(S.root); resize();
  C.zoom = C.wantZoom; C.pitch = C.wantPitch; camTick(.1, true); ren.compile(scene, cam); G.busy = false;
  setTimeout(() => { ir.classList.remove('shut'); setTimeout(() => ir.classList.remove('move'), 700); }, o.fast ? 0 : 120);
  if (typeof run === 'function') { G.cut = true; await wait(.55); try { await run(); } finally { if (G.S === S) G.cut = false; } }
}

/* ---------- 聲音：全部現場合成 ---------- */
const AU = {
  ctx: null, song: null, i: 0, next: 0,
  init() { if (this.ctx) { this.ctx.state === 'suspended' && this.ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { const c = this.ctx = new A(); this.out = c.createGain(); this.out.gain.value = SAVE.mute ? 0 : .9; const k = c.createDynamicsCompressor(); this.out.connect(k); k.connect(c.destination); this.mus = c.createGain(); this.mus.gain.value = SAVE.music ? .5 : 0; const d = c.createDelay(1), f = c.createGain(), w = c.createGain(); d.delayTime.value = .27; f.gain.value = .28; w.gain.value = .3; this.mus.connect(this.out); this.mus.connect(d); d.connect(f); f.connect(d); d.connect(w); w.connect(this.out); setInterval(() => this.seq(), 60); } catch (e) { this.ctx = null; } },
  set() { if (this.ctx) { this.out.gain.value = SAVE.mute ? 0 : .9; this.mus.gain.value = SAVE.music ? .5 : 0; } },
  note(f, t, d, v, type = 'triangle', to) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(to || this.out); o.start(t); o.stop(t + d + .02); return o; },
  noise(t, d, v, f, q = 1) { const c = this.ctx, n = c.sampleRate * d | 0, b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(); s.buffer = b; const l = c.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; const g = c.createGain(); g.gain.value = v; s.connect(l); l.connect(g); g.connect(this.out); s.start(t); },
  sfx(n) {
    if (!this.ctx || SAVE.mute) return; const t = this.ctx.currentTime + .005, N = (f, a, d, v, ty) => this.note(f, t + a, d, v, ty);
    ({
      pop: () => { const o = N(420, 0, .12, .16, 'sine'); o.frequency.exponentialRampToValueAtTime(880, t + .09); },
      tap: () => N(660, 0, .07, .1, 'sine'), step: () => this.noise(t, .05, .09, 500 + rnd(200), .8), get: () => [784, 988, 1319].forEach((f, i) => N(f, i * .07, .28, .15)),
      yes: () => [523, 659, 784, 1047].forEach((f, i) => N(f, i * .08, .35, .15)), no: () => { N(220, 0, .2, .16, 'square'); N(175, .13, .28, .13, 'square'); },
      whoosh: () => this.noise(t, .55, .22, 900, .5), chop: () => { this.noise(t, .08, .35, 2400, .7); N(190, 0, .07, .12, 'square'); }, dig: () => { this.noise(t, .16, .4, 420, .8); N(110, 0, .1, .18, 'sine'); },
      splash: () => { this.noise(t, .5, .4, 1100, .5); this.noise(t + .1, .5, .25, 2200, .6); }, coin: () => { N(1319, 0, .09, .12, 'square'); N(1760, .07, .24, .1, 'square'); },
      stamp: () => { this.noise(t, .12, .7, 220, .6); N(82, 0, .22, .5, 'sine'); }, paper: () => this.noise(t, .22, .22, 3600, .5), bell: () => [1568, 2093].forEach((f, i) => N(f, i * .02, 1.3, .1, 'sine')),
      fan: () => [[523, 0], [659, .12], [784, .24], [1047, .36], [784, .5], [1047, .62], [1319, .74]].forEach(a => { N(a[0], a[1], .5, .15); N(a[0] / 2, a[1], .5, .08, 'square'); }), hop: () => { const o = N(300, 0, .13, .13, 'sine'); o.frequency.exponentialRampToValueAtTime(620, t + .1); }
    })[n]?.();
  },
  voice(ch, base) { if (!this.ctx || SAVE.mute) return; const k = ch.codePointAt(0), f = base * (1 + (k % 9) / 16), t = this.ctx.currentTime + .004; const o = this.note(f, t, .075, .09, 'triangle'); o.frequency.linearRampToValueAtTime(f * (k % 2 ? 1.12 : .9), t + .07); this.note(f * 2.02, t, .05, .025, 'square'); },
  play(name) { if (this.song === SONGS[name]) return; this.song = SONGS[name]; this.i = 0; this.next = 0; },
  seq() { const c = this.ctx, s = this.song; if (!s || c.state !== 'running' || document.hidden) return; if (this.next < c.currentTime) this.next = c.currentTime + .06; while (this.next < c.currentTime + .2) { const i = this.i++, t = this.next, st = 60 / s.bpm / 2; this.next += st; const m = s.mel[i % s.mel.length], b = s.ch[(i >> 3) % s.ch.length], q = i % 8; if (m) this.note(s.key * 2 ** (m / 12), t, st * 3.2, .15, s.lead || 'triangle', this.mus), this.note(s.key * 2 ** (m / 12 + 1), t, st * 1.2, .035, 'sine', this.mus); if (s.solo) continue; if (q === 0 || (q === 5 && !s.calm)) this.note(s.key / 2 * 2 ** (b / 12), t, st * 4, .2, 'sine', this.mus); if (q === 2 || q === 4 || q === 6) for (const x of [0, 7]) this.note(s.key * 2 ** ((b + x + (q === 4 ? 4 * !s.minor + 3 * !!s.minor - 0 : 0)) / 12), t, st * 1.6, .035, 'triangle', this.mus); } }
};
/* 簡譜：1-7 唱名，' 高八度，, 低八度，- 延長，0 休止（八分音符為一格） */
const DEG = [0, 0, 2, 4, 5, 7, 9, 11];
const mel = s => { const o = []; for (const m of s.replace(/[\s|]/g, '').matchAll(/([0-7-])([',]*)/g)) o.push(/[1-7]/.test(m[1]) ? DEG[+m[1]] + 12 * ((m[2].match(/'/g) || []).length - (m[2].match(/,/g) || []).length) || .0001 : 0); return o; };
const SONGS = {
  hub: { key: 392, bpm: 96, ch: [0, 5, 7, 0, 9 - 12, 5, 7, 0], mel: mel("5-3-5-6- 5-3-2--0 | 3-5-1'-6- 5---0-0- | 6-1'-6-5- 3-5-2--0 | 1-2-3-5- 1---0-0- | 3-5-6-1'- 2'-1'-6--0 | 5-6-3-2- 3---0-0- | 6-5-3-5- 2-3-1--0 | 2-3-5-2- 1---0-0-") },
  ch1: { key: 330, bpm: 104, ch: [0, 0, 5, 0, 7, 5, 0, 0], mel: mel("1-1235-- 6-5-3--0 | 5-6 1'--6- 5---0-0- | 3-3561'-- 6-5-2--0 | 3-2-1-2- 6,---1-0- ") },
  ch2: { key: 349, bpm: 92, ch: [0, 7, 9 - 12, 5, 0, 7, 0, 0], mel: mel("3---5-6- 5-3-2-1- | 2---3-5- 6,---0-0- | 1-2-3-5- 6-5-3--0 | 2-3-2-6,- 1---0-0-") },
  ch3: { key: 294, bpm: 100, minor: 1, ch: [-3, -3, 2, 4, -3, 0, 4, -3], mel: mel("6-6-1'-6- 5-6-3--0 | 3-5-6-5- 3-2-3--0 | 2-3-5-6- 1'-6-5-3- | 2-5-3-2- 6,---0-0-") },
  ch4: { key: 370, bpm: 126, ch: [0, 5, 7, 0, 2, 7, 0, 0], mel: mel("5-353-1- 2-3-5-0- | 6-5-3-1- 2---0-0- | 5-353-1- 2-3-5-6- | 1'-6-5-2- 1---0-0-") },
  quiet: { key: 294, bpm: 62, calm: 1, minor: 1, ch: [-3, 2, 0, -3], mel: mel("6,---1--- 2---3--- | 5---3--- 2--1 6,--- | 3---2--- 1---6,--- | 5,---6,--- 0-------") },
  ch5: { key: 392, bpm: 112, ch: [0, 7, 9 - 12, 5, 0, 5, 7, 0], mel: mel("3-5-1'-7- 6-5-3--0 | 6-1'-2'-1'- 6-5-5--0 | 3-5-6-5- 3-2-1-2- | 3-2-5-2- 1---0-0- | 1'-1'-2'-1'- 6-5-3--0 | 5-6-1'-6- 5---0-0- | 6-5-3-5- 6-1'-2'--0 | 1'-6-5-2- 1---0-0-") },
  ch6: { key: 330, bpm: 122, ch: [0, 5, 0, 7, 0, 5, 7, 0], mel: mel("1-355-3- 6-5-3--0 | 1-355-6- 5---0-0- | 6-6-5-3- 2-3-5--0 | 3-2-1-6,- 1---0-0-") },
  ch7: { key: 349, bpm: 130, ch: [0, 9 - 12, 5, 7, 0, 9 - 12, 5, 0], mel: mel("1-5-3-5- 1'-5-3-5- | 6-1'-6-5- 3---0-0- | 2-5-3-5- 6-5-3-2- | 1-3-5-3- 1---0-0-") },
  ch8: { key: 392, bpm: 108, ch: [0, 5, 7, 0, 5, 0, 7, 0], mel: mel("3-3-5-6- 5-3-1--0 | 2-3-5-3- 2---0-0- | 3-3-5-6- 1'-6-5--0 | 6-5-3-2- 1---0-0-") },
  /* 垃圾車：貝多芬〈給愛麗絲〉開頭（1810 年） */
  elise: { key: 880, bpm: 132, solo: 1, ch: [0], mel: [7, 6, 7, 6, 7, 2, 5, 3, 1e-4, 0, 0, -9, -5, 1e-4, 2, 0, 0, -5, -1, 2, 3, 0, 0, -5, 7, 6, 7, 6, 7, 2, 5, 3, 1e-4, 0, 0, -9, -5, 1e-4, 2, 0, 0, -5, 3, 2, 1e-4, 0, 0, 0] },
  ch9: { key: 370, bpm: 116, ch: [0, 5, 0, 7, 9 - 12, 5, 7, 0], mel: mel("1-3-5-1'- 5-3-5--0 | 6-5-6-1'- 5---0-0- | 4-6-5-3- 2-5-3--0 | 2-3-4-2- 1---0-0-") },
  ch10: { key: 415, bpm: 128, ch: [0, 7, 5, 0, 0, 7, 5, 0], mel: mel("5-5-6-5- 3-1-2--0 | 3-3-5-3- 6---0-0- | 5-5-6-1'- 2'-1'-6--0 | 5-3-2-3- 1---0-0-") },
  ch11: { key: 349, bpm: 98, ch: [0, 9 - 12, 5, 7, 0, 5, 7, 0], mel: mel("3-2-1-5,- 1-2-3--0 | 5-3-2-1- 2---0-0- | 3-5-6-5- 3-2-1--0 | 6,-1-2-3- 1---0-0-") },
  ch12: { key: 330, bpm: 136, ch: [0, 0, 5, 7, 0, 9 - 12, 7, 0], mel: mel("5-6-1'-6- 5-5-3-0- | 5-3-2-3- 5---0-0- | 6-1'-2'-1'- 6-5-3-0- | 2-3-5-3- 1---0-0- | 1'-1'-6-5- 6-6-5-3- | 2-5-3-2- 1---0-0-") },
  run: { key: 392, bpm: 158, ch: [0, 0, 5, 7], mel: mel("1-3-5-3- 6-5-3-5- | 1'-6-5-3- 2-3-5--0 | 6-6-5-3- 5-6-1'-6- | 5-3-2-3- 1-1-1--0") }
};
