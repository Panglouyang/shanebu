// 人像绘制：卷宗上的画像、3D 场景里的来者立绘
// 有美术资源时用 头像 + 身体 两层拼装；缺图时退回程序绘制
// （此文件由发布版打包代码还原，注释为重写）

const ROBES = ['#5b6b73', '#6e5a4e', '#4f5d4a', '#6a6276', '#7a6a4a', '#4a5466'];

/** 程序绘制的一张脸。o: { ink, skin, lw, reveal } */
function face(ctx, cx, cy, r, f, o) {
  const ink = o.ink, skin = o.skin;
  const w = [0.82, 0.9, 0.76][f.shape] * r, h = r * 1.05;
  ctx.lineWidth = o.lw; ctx.strokeStyle = ink; ctx.lineCap = 'round';
  // 发髻
  if (f.hat === 'bun') {
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.ellipse(cx, cy - h * 1.05, w * 0.45, h * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy - h * 0.35, w * 1.08, h * 0.85, 0, Math.PI, 0); ctx.fill();
  }
  // 狐耳
  if (o.reveal === 'jingguai') {
    ctx.fillStyle = '#c98a4b';
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(cx + s * w * 0.3, cy - h * 0.8); ctx.lineTo(cx + s * w * 0.95, cy - h * 1.55); ctx.lineTo(cx + s * w * 0.95, cy - h * 0.55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  }
  // 脸
  ctx.fillStyle = o.reveal === 'huapi' ? '#7d9a7a' : o.reveal === 'jingguai' ? '#d9a066' : skin;
  ctx.beginPath(); ctx.ellipse(cx, cy, w, h, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // 帽子
  ctx.fillStyle = ink;
  if (f.hat === 'scholar') {
    ctx.fillRect(cx - w * 0.95, cy - h * 1.25, w * 1.9, h * 0.55);
    ctx.fillRect(cx - w * 1.5, cy - h * 0.95, w * 0.6, h * 0.12);
    ctx.fillRect(cx + w * 0.9, cy - h * 0.95, w * 0.6, h * 0.12);
  } else if (f.hat === 'kerchief') {
    ctx.beginPath(); ctx.ellipse(cx, cy - h * 0.62, w * 1.02, h * 0.5, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(cx + w * 0.7, cy - h * 0.7, w * 0.5, h * 0.18);
  } else if (f.hat === 'merchant') {
    ctx.beginPath(); ctx.ellipse(cx, cy - h * 0.7, w * 0.98, h * 0.55, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8a3b2e'; ctx.beginPath(); ctx.arc(cx, cy - h * 1.15, w * 0.12, 0, Math.PI * 2); ctx.fill();
  } else if (f.hat === 'taoist') {
    ctx.beginPath(); ctx.ellipse(cx, cy - h * 0.72, w * 0.95, h * 0.4, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy - h * 1.15, w * 0.28, h * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b0874a'; ctx.fillRect(cx - w * 0.45, cy - h * 1.2, w * 0.9, h * 0.06);
  } else if (f.hat === 'monk') {
    // 戒疤
    ctx.fillStyle = ink;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      ctx.beginPath(); ctx.arc(cx - w * 0.3 + i * w * 0.3, cy - h * 0.75 + j * h * 0.15, r * 0.03, 0, Math.PI * 2); ctx.fill();
    }
  }
  // 眉
  const ey = cy - h * 0.12, ex = w * 0.38;
  ctx.lineWidth = o.lw * 1.3;
  [-1, 1].forEach((s) => {
    ctx.beginPath();
    if (f.brow === 0) { ctx.moveTo(cx + s * ex - w * 0.18, ey - h * 0.2); ctx.lineTo(cx + s * ex + w * 0.18, ey - h * 0.2); }
    else if (f.brow === 1) { ctx.moveTo(cx + s * ex - w * 0.2, ey - h * 0.15); ctx.quadraticCurveTo(cx + s * ex, ey - h * 0.32, cx + s * ex + w * 0.2, ey - h * 0.15); }
    else { ctx.moveTo(cx + s * (ex - w * 0.2), ey - h * 0.12); ctx.lineTo(cx + s * (ex + w * 0.2), ey - h * 0.3); }
    ctx.stroke();
  });
  // 眼
  ctx.lineWidth = o.lw;
  [-1, 1].forEach((s) => {
    const x = cx + s * ex;
    if (o.reveal === 'huapi') { ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(x, ey, r * 0.09, 0, Math.PI * 2); ctx.fill(); return; }
    if (o.reveal === 'jingguai') {
      ctx.fillStyle = '#e0b020'; ctx.beginPath(); ctx.ellipse(x, ey, r * 0.1, r * 0.05, s * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ink; ctx.fillRect(x - r * 0.01, ey - r * 0.05, r * 0.02, r * 0.1); return;
    }
    ctx.fillStyle = ink; ctx.beginPath();
    if (f.eye === 0) { ctx.arc(x, ey, r * 0.05, 0, Math.PI * 2); ctx.fill(); }
    else if (f.eye === 1) { ctx.moveTo(x - w * 0.14, ey); ctx.lineTo(x + w * 0.14, ey); ctx.stroke(); }
    else {
      ctx.ellipse(x, ey, w * 0.14, h * 0.06, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, ey, r * 0.03, 0, Math.PI * 2); ctx.fill();
    }
  });
  // 鼻、嘴
  ctx.beginPath(); ctx.moveTo(cx, ey + h * 0.08); ctx.lineTo(cx - w * 0.06, cy + h * 0.25); ctx.lineTo(cx + w * 0.04, cy + h * 0.27); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - w * 0.22, cy + h * 0.5); ctx.quadraticCurveTo(cx, cy + h * 0.55, cx + w * 0.22, cy + h * 0.5); ctx.stroke();
  // 画皮妖獠牙
  if (o.reveal === 'huapi') {
    ctx.fillStyle = '#f2efe6';
    [-1, 1].forEach((s) => {
      ctx.beginPath(); ctx.moveTo(cx + s * w * 0.12, cy + h * 0.5); ctx.lineTo(cx + s * w * 0.18, cy + h * 0.75); ctx.lineTo(cx + s * w * 0.06, cy + h * 0.52); ctx.fill();
    });
  }
  // 胡须
  if (f.beard === 1) {
    ctx.lineWidth = o.lw * 1.5;
    [-1, 1].forEach((s) => {
      ctx.beginPath(); ctx.moveTo(cx, cy + h * 0.38); ctx.quadraticCurveTo(cx + s * w * 0.3, cy + h * 0.36, cx + s * w * 0.4, cy + h * 0.5); ctx.stroke();
    });
  }
  if (f.beard === 2) {
    ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(cx - w * 0.3, cy + h * 0.58); ctx.quadraticCurveTo(cx, cy + h * 1.7, cx + w * 0.3, cy + h * 0.58); ctx.fill();
  }
  // 痣
  if (f.mole) { ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(cx + (f.mole === 1 ? -1 : 1) * w * 0.45, cy + h * 0.25, r * 0.045, 0, Math.PI * 2); ctx.fill(); }
  // 抬头纹
  if (f.old) {
    ctx.lineWidth = o.lw * 0.6; ctx.beginPath();
    ctx.moveTo(cx - w * 0.3, cy - h * 0.55); ctx.lineTo(cx + w * 0.3, cy - h * 0.55);
    ctx.moveTo(cx - w * 0.25, cy - h * 0.47); ctx.lineTo(cx + w * 0.25, cy - h * 0.47);
    ctx.stroke();
  }
  // 画皮妖耳后缝线
  if (o.reveal === 'huapi') {
    ctx.strokeStyle = '#8a1c1c'; ctx.lineWidth = o.lw; ctx.setLineDash([r * 0.06, r * 0.04]);
    ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.98, h * 1, 0, -0.4, 1.2); ctx.stroke(); ctx.setLineDash([]);
  }
}

// 卷宗画像
export function drawDocPortrait(canvas, f) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#efe3c6'; ctx.fillRect(0, 0, W, H);
  const head = headImg(f);
  if (head) {
    // 头像资源：做成纸上旧墨画像。脸部在 512 图中约占 y 128~475
    ctx.save();
    ctx.filter = 'saturate(0.55) contrast(1.02)';
    ctx.globalCompositeOperation = 'multiply';
    const s = (H * 0.92) / 360, w = 512 * s;
    ctx.drawImage(head, W / 2 - w / 2, H * 0.04 - 120 * s, w, w);
    ctx.restore();
    ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 2; ctx.strokeRect(3, 3, W - 6, H - 6);
    return;
  }
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 2; ctx.strokeRect(3, 3, W - 6, H - 6);
  // 肩
  ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W * 0.1, H); ctx.quadraticCurveTo(W * 0.15, H * 0.72, W * 0.5, H * 0.7); ctx.quadraticCurveTo(W * 0.85, H * 0.72, W * 0.9, H); ctx.stroke();
  face(ctx, W / 2, H * 0.45, W * 0.27, f, { ink: '#2a2420', skin: '#efe3c6', lw: 2 });
}

// ---------------- 美术资源 ----------------
const JOB_KEYS = { 书生: 'scholar', 农夫: 'farmer', 商贾: 'merchant', 渔夫: 'fisher', 匠人: 'artisan', 医者: 'doctor', 道士: 'taoist', 僧人: 'monk', 织妇: 'weaver', 绣娘: 'embroider' };
const IMG = {};
const NECK = {};   // 每张头像的脖子下缘（512 图里的 y），拼身体时对齐用

/** 量出头像脖子下缘：从下往上找第一行足够宽的不透明像素 */
function measureNeck(im) {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, 256, 256);
    const d = x.getImageData(0, 0, 256, 256).data;
    for (let y = 255; y > 150; y--) {
      let lo = -1, hi = -1;
      for (let i = 0; i < 256; i++) if (d[(y * 256 + i) * 4 + 3] > 100) { if (lo < 0) lo = i; hi = i; }
      if (lo >= 0 && hi - lo >= 45) return y * 2;
    }
  } catch (e) { /* 跨域等情况下量不了，用默认值 */ }
  return 465;
}
/** 取脖子的肤色和半宽（512 图坐标），用来把脖子接进领口 */
function neckColor(ctx, y) {
  try {
    const row = ctx.getImageData(0, y, 512, 1).data; let l = -1, r = -1;
    for (let i = 0; i < 512; i++) if (row[i * 4 + 3] > 200) { if (l < 0) l = i; r = i; }
    // 肤色从下半张脸取较亮的一档，避开胡须和下巴的阴影
    const d = ctx.getImageData(200, 330, 112, 60).data, px = [];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) px.push([d[i], d[i + 1], d[i + 2]]);
    px.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
    const m = px[Math.floor(px.length * 0.6)];
    if (m) return { color: `rgb(${m})`, w: Math.min(80, Math.max(40, (r - l) / 2)) };
  } catch (e) { /* 取不到就用默认肤色 */ }
  return { color: '#d9b59b', w: 55 };
}
const headKey = (f) => (f && f.head ? `head_${f.head}_${f.v || 0}` : null);
const headImg = (f) => (f && f.head ? IMG[`head_${f.head}_${f.v || 0}`] : null);

export function loadSoulAssets(base = './assets/souls/') {
  const list = Object.values(JOB_KEYS).map((k) => ['body_' + k, `bodies/${k}.webp`]);
  for (const k of Object.values(JOB_KEYS)) for (const n of [1, 2]) for (let v = 0; v < 4; v++) {
    list.push([`head_${k}_0${n}_${v}`, `heads/${k}_0${n}_${v}.webp`]);
  }
  list.push(['tail', 'tells/fox_tail.webp'], ['hand', 'tells/broom_hand.webp'], ['seam', 'tells/ear_seam.webp'],
    ['jingguai1', 'tells/reveal_fox_01.webp'], ['jingguai2', 'tells/reveal_fox_02.webp'],
    ['huapi1', 'tells/reveal_huapi_01.webp'], ['huapi2', 'tells/reveal_huapi_02.webp'],
    ['luosha1', 'tells/reveal_luosha_01.webp'], ['luosha2', 'tells/reveal_luosha_02.webp']);
  return Promise.all(list.map(([k, path]) => new Promise((res) => {
    const im = new Image();
    im.onload = () => { IMG[k] = im; if (k.startsWith('head_') || /^(huapi|jingguai|luosha)\d$/.test(k)) NECK[k] = measureNeck(im); res(); };
    im.onerror = () => res();   // 缺图时退回程序绘制
    im.src = base + path;
  })));
}

// 立绘坐标（512×1024 画布）：颈部中心约在 (256, 140)
const NECK_Y = 140;
const HEAD_SCALE = 0.47;
const HEADROOM = 16;

/** 3D 立绘贴图（512×1024）。opts: { job, reveal, tell, variant } */
export function drawSoulTexture(canvas, f, { job = null, reveal = null, tell = null, variant = 0 } = {}) {
  const body = job && IMG['body_' + JOB_KEYS[job]];
  if (!body) return drawProceduralSoul(canvas, f, { reveal, tail: tell === 'tail' });
  const W = canvas.width, H = canvas.height;
  const off = soulScratch(W, H), o = off.getContext('2d');
  o.clearRect(0, 0, W, H);
  o.save(); o.translate(0, HEADROOM);   // 整个人下移一点，给高帽子留出位置
  // 罗刹鸟原形图未到位时，先借画皮妖原形顶上
  const sfx = variant % 2 ? '2' : '1';
  const rKey = reveal && (IMG[reveal + sfx] ? reveal : reveal === 'luosha' ? 'huapi' : reveal);
  const revealImg = reveal && IMG[rKey + sfx];
  const head = revealImg || headImg(f);
  if (head) {
    // 叠放次序：领子里衬 → 脖颈 → 头 → 衣服。衣服图的领口是挖空的，脖子从领口里露出来
    const sc = HEAD_SCALE;
    const neckBottom = NECK[revealImg ? rKey + sfx : headKey(f)] || 465;  // 512 图里脖子下缘
    const x = 256 - 256 * sc, y = NECK_Y + 16 - neckBottom * sc;
    const cut = neckBottom - 9;                      // 切掉脖子下缘那圈描边
    const hc = soulScratch2(512, 512), h = hc.getContext('2d', { willReadFrequently: true });
    h.clearRect(0, 0, 512, 512);
    h.drawImage(head, 0, 0, 512, 512);
    const skin = neckColor(h, cut - 8);
    h.clearRect(0, cut, 512, 512 - cut);
    // 下缘渐隐到脖颈的肤色里，胡须、双下巴不会齐齐切断
    h.globalCompositeOperation = 'destination-out';
    const fade = h.createLinearGradient(0, cut - 20, 0, cut);
    fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
    h.fillStyle = fade; h.fillRect(0, cut - 20, 512, 20);
    h.globalCompositeOperation = 'source-over';
    const poly = (pts, fill) => { o.fillStyle = fill; o.beginPath(); pts.forEach(([a, b], i) => (i ? o.lineTo(a, b) : o.moveTo(a, b))); o.closePath(); o.fill(); };
    poly([[226, 138], [288, 138], [284, 158], [264, 178], [252, 178], [230, 158]], '#3a2830');
    const top = y + (cut - 20) * sc;
    poly([[256 - skin.w * sc, top], [256 + skin.w * sc, top], [290, 178], [222, 178]], skin.color);
    o.drawImage(hc, x, y, 512 * sc, 512 * sc);
    // 下巴投在脖子上的影子，越往领口里越暗
    o.save(); o.globalCompositeOperation = 'source-atop';
    const sh = o.createLinearGradient(0, top - 14, 0, 176);
    sh.addColorStop(0, 'rgba(120,60,50,0)'); sh.addColorStop(1, 'rgba(90,40,40,0.34)');
    o.fillStyle = sh; o.fillRect(222, top - 14, 70, 60); o.restore();
    o.drawImage(body, 0, 0, W, H);
    if (!revealImg && tell === 'seam' && IMG.seam) {
      o.globalAlpha = 0.85; o.drawImage(IMG.seam, 256 + 105 * sc, y + 175 * sc, 120 * sc, 120 * sc); o.globalAlpha = 1;
    }
  } else {
    o.drawImage(body, 0, 0, W, H);
    const r = 50;
    face(o, 256, NECK_Y - r * 1.05 + 6, r, f, { ink: '#1f1c19', skin: '#cfd4cd', lw: 3, reveal });
    if (tell === 'seam' && IMG.seam) { o.globalAlpha = 0.85; o.drawImage(IMG.seam, 256 + r * 0.55, NECK_Y - r * 1.3, 56, 56); o.globalAlpha = 1; }
  }
  // 3) 精怪的破绽（未现原形时淡淡可见）
  const tellAlpha = reveal ? 1 : 0.7;
  if (tell === 'tail' && IMG.tail) { o.globalAlpha = tellAlpha; o.drawImage(IMG.tail, 250, 700, 190, 190); o.globalAlpha = 1; }
  if (tell === 'hand' && IMG.hand) { o.globalAlpha = tellAlpha; o.drawImage(IMG.hand, 300, 250, 120, 120); o.globalAlpha = 1; }
  if (reveal) {   // 现原形时罩一层赭红
    o.save(); o.globalCompositeOperation = 'source-atop'; o.fillStyle = 'rgba(150,40,40,0.14)'; o.fillRect(0, -HEADROOM, W, H); o.restore();
  }

  o.restore();

  // 4) 画到正式画布上
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(off, 0, 0);
}
let _scratch2 = null;
function soulScratch2(w, h) {
  if (!_scratch2) { _scratch2 = document.createElement('canvas'); _scratch2.width = w; _scratch2.height = h; }
  return _scratch2;
}
let _scratch = null;
function soulScratch(w, h) {
  if (!_scratch) _scratch = document.createElement('canvas');
  if (_scratch.width !== w || _scratch.height !== h) { _scratch.width = w; _scratch.height = h; }
  return _scratch;
}

/** 没有美术资源时的程序立绘 */
function drawProceduralSoul(canvas, f, { reveal = null, tail = false } = {}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const robe = ROBES[f.robe % ROBES.length];
  // 袍
  ctx.save();
  ctx.shadowColor = reveal ? 'rgba(200,60,40,0.9)' : 'rgba(170,220,230,0.9)'; ctx.shadowBlur = 40;
  const g = ctx.createLinearGradient(0, H * 0.3, 0, H);
  g.addColorStop(0, robe); g.addColorStop(0.7, robe + 'cc'); g.addColorStop(1, robe + '00');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(W * 0.32, H * 0.33); ctx.quadraticCurveTo(W * 0.5, H * 0.3, W * 0.68, H * 0.33);
  ctx.lineTo(W * 0.86, H * 0.62); ctx.lineTo(W * 0.78, H * 0.98); ctx.lineTo(W * 0.22, H * 0.98); ctx.lineTo(W * 0.14, H * 0.62);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // 衣襟、腰带、袖
  ctx.strokeStyle = 'rgba(20,18,16,0.8)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(W * 0.42, H * 0.33); ctx.lineTo(W * 0.56, H * 0.55); ctx.stroke();
  ctx.fillStyle = 'rgba(230,225,210,0.85)';
  ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.58, W * 0.14, H * 0.035, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,18,16,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W * 0.2, H * 0.6); ctx.quadraticCurveTo(W * 0.35, H * 0.62, W * 0.4, H * 0.58);
  ctx.moveTo(W * 0.8, H * 0.6); ctx.quadraticCurveTo(W * 0.65, H * 0.62, W * 0.6, H * 0.58);
  ctx.stroke();
  // 狐尾
  if (tail || reveal === 'jingguai') {
    ctx.globalAlpha = reveal ? 1 : 0.35;
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.moveTo(W * 0.7, H * 0.85); ctx.quadraticCurveTo(W * 0.98, H * 0.82, W * 0.9, H * 0.66); ctx.quadraticCurveTo(W * 0.85, H * 0.8, W * 0.66, H * 0.8);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.shadowColor = 'rgba(170,220,230,0.7)'; ctx.shadowBlur = 25;
  face(ctx, W * 0.5, H * 0.2, W * 0.15, f, { ink: '#1a1714', skin: '#dfe6e2', lw: 4, reveal });
  ctx.restore();
}
