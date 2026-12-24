// 產生測試素材到 tests/out/：畫出來的假照片（橫存＋EXIF 旋轉，跟手機直拍一樣）和合成的假錄音，都不是真人
const L = require('./lib'), fs = require('fs');
const wav = () => { const sr = 44100, n = sr * 55.5, b = Buffer.alloc(44 + n * 2); b.write('RIFF'); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) { const t = i / sr, u = t % 1.5, e = u < .7 ? Math.sin(Math.PI * u / .7) ** .5 : 0, f = 150 + 40 * Math.sin(t * 7); let v = 0; for (let h = 1; h < 9; h++) v += Math.sin(2 * Math.PI * f * h * u) / h; b.writeInt16LE((v * e * 7000 + (Math.random() - .5) * 60) | 0, 44 + i * 2); } return b; };
const EXIF = Buffer.from('ffe100224578696600004d4d002a00000008000101120003000000010006000000000000', 'hex');
(async () => {
  fs.writeFileSync('v.wav', wav()); const b = await L.browser();
  for (const [n, skin, hair, bg, smile] of [['pa', '#e8b48c', '#3a2a22', '#7fa58a', 0], ['pb', '#f3cda8', '#bfb8b4', '#b58f6a', 0], ['pc', '#eab890', '#5b3a24', '#6f8fb5', 1]]) {
    const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
    await p.setContent(`<body style="margin:0;overflow:hidden"><svg style="position:absolute;transform-origin:0 0;transform:translateY(900px) rotate(-90deg)" width=900 height=1200><rect width=900 height=1200 fill="${bg}"/><path d="M120 1200C130 960 300 900 450 900S770 960 780 1200Z" fill="#345"/><rect x=370 y=760 width=160 height=200 fill="${skin}"/><ellipse cx=450 cy=560 rx=230 ry=290 fill="${hair}"/><ellipse cx=450 cy=600 rx=195 ry=250 fill="${skin}"/><circle cx=370 cy=572 r=17 fill="#222"/><circle cx=530 cy=572 r=17 fill="#222"/>${smile ? '<ellipse cx=450 cy=750 rx=75 ry=60 fill="#7a1f24"/>' : '<path d="M370 720Q450 790 530 720" stroke="#8a3a34" stroke-width=14 fill=none />'}</svg>`);
    const j = await p.screenshot({ type: 'jpeg', quality: 90 }); fs.writeFileSync(n + '.jpg', Buffer.concat([j.subarray(0, 2), EXIF, j.subarray(2)])); await p.close();
  }
  await b.close();
})().catch(e => { console.log(e); process.exit(1); });
