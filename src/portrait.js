// 人像绘制：卷宗上的画像、3D 场景里的来者立绘
// 有美术资源时用整身图（souls/full），辨认记号和原形按 people.js 的坐标画上去；缺图时退回程序绘制
// （此文件由发布版打包代码还原，注释为重写）

import { PEOPLE, REVEALS } from './people.js';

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

// ---------------- 美术资源：整身图 ----------------
const IMG = {};

export function loadSoulAssets(base = './assets/souls/') {
  const list = Object.keys(PEOPLE).map((k) => [k, `full/${k}.webp`]);
  for (const [k, r] of Object.entries(REVEALS)) list.push([k, `tells/${r.file}.webp`]);
  return Promise.all(list.map(([k, path]) => new Promise((res) => {
    const im = new Image();
    im.onload = () => { IMG[k] = im; res(); };
    im.onerror = () => res();   // 缺图时退回程序绘制
    im.src = base + path;
  })));
}

const IW = 1024, IH = 1536;   // 整身图尺寸
const person = (f) => (f && f.head && IMG[f.head] && PEOPLE[f.head] ? PEOPLE[f.head] : null);

/** 同一张脸的 4 个版本：0 原样；1 颊上一颗痣；2 颊上一道疤；3 见 people.js 的 v3。
 *  冒名顶替者和卷宗画像就差在这里 */
function drawMarks(c, p, v) {
  const [lx, rx, ey] = p.eye, [mx, my] = p.mouth;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (v === 1) {
    c.fillStyle = '#3a2420'; c.beginPath(); c.ellipse(rx + 4, my - 24, 5.4, 5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,235,215,.45)'; c.beginPath(); c.arc(rx + 2.4, my - 25.8, 1.3, 0, Math.PI * 2); c.fill();
  } else if (v === 2) {
    const x = lx - 14, y = ey + 24;
    c.fillStyle = '#a8493f'; c.strokeStyle = '#6d2c28'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 17, y + 16, x + 25, y + 42); c.quadraticCurveTo(x + 9, y + 24, x, y); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); [[7, 5], [13, 14], [18, 25]].forEach(([a, b]) => { c.moveTo(x + a - 4, y + b + 6); c.lineTo(x + a + 6, y + b); }); c.stroke();
  } else if (v === 3 && p.v3 === '须') {
    c.fillStyle = '#2b2022';
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(mx + s * 1.5, my - 15);
      c.quadraticCurveTo(mx + s * 18, my - 19, mx + s * 34, my + 4);
      c.quadraticCurveTo(mx + s * 17, my - 8, mx + s * 1.5, my - 8); c.closePath(); c.fill();
    }
  } else if (v === 3 && p.v3 === '唇痣') {
    c.fillStyle = '#3a2420';
    c.beginPath(); c.arc(mx - 30, my + 12, 4.8, 0, Math.PI * 2); c.fill();
  } else if (v === 3) {
    c.fillStyle = 'rgba(122,52,46,.62)';
    c.beginPath(); c.moveTo(rx - 4, ey + 26); c.bezierCurveTo(rx + 16, ey + 16, rx + 28, ey + 30, rx + 20, ey + 46);
    c.bezierCurveTo(rx + 12, ey + 60, rx - 4, ey + 54, rx - 6, ey + 42); c.bezierCurveTo(rx - 12, ey + 36, rx - 10, ey + 30, rx - 4, ey + 26); c.fill();
  }
  c.restore();
}

/** 画皮妖耳边的缝线 */
function drawSeam(c, p) {
  const [, rx, ey] = p.eye, my = p.mouth[1];
  const a = [rx + 31, ey + 14], b = [rx + 33, my - 26], d = [rx + 6, my + 22];
  c.save(); c.lineCap = 'round'; c.strokeStyle = '#7c1f22'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke();
  c.lineWidth = 2.2; c.beginPath();
  for (let i = 0; i <= 8; i++) {
    const t = i / 8, u = 1 - t;
    const x = u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], y = u * u * a[1] + 2 * u * t * b[1] + t * t * d[1];
    const tx = 2 * u * (b[0] - a[0]) + 2 * t * (d[0] - b[0]), ty = 2 * u * (b[1] - a[1]) + 2 * t * (d[1] - b[1]), L = Math.hypot(tx, ty) || 1;
    c.moveTo(x - (ty / L) * 5.5, y + (tx / L) * 5.5); c.lineTo(x + (ty / L) * 5.5, y - (tx / L) * 5.5);
  }
  c.stroke(); c.restore();
}

/** 从袍后探出来的狐尾 */
function drawTail(c) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#2a1a1c'; c.lineWidth = 5;
  const body = new Path2D('M720 1060 C800 1085 905 1060 938 985 C960 935 948 880 962 800 C968 770 975 755 982 742 C925 752 885 800 872 850 C858 905 850 940 800 950 C770 955 740 950 720 940 Z');
  c.fillStyle = '#c07a45'; c.fill(body);
  c.save(); c.clip(body);
  c.fillStyle = '#93552f'; c.fill(new Path2D('M720 1070 C820 1100 930 1070 965 970 C975 930 960 900 975 850 L1000 850 L1000 1100 L720 1100 Z M720 1030 C800 1040 880 1020 915 950 C925 1000 880 1060 800 1072 Z'));
  c.fillStyle = '#f3e4cb'; c.fill(new Path2D('M860 868 L885 846 L892 872 L912 842 L922 870 L940 838 L952 862 L975 840 L1000 720 L860 720 Z'));
  c.restore(); c.stroke(body);
  c.lineWidth = 2.6; c.stroke(new Path2D('M905 935 C915 905 912 890 918 878 M880 985 C900 970 908 955 912 940 M830 1015 C850 1012 862 1004 872 994 M940 815 C944 795 950 782 958 770'));
  c.restore();
}

/** 袖口伸出来的枯枝手 */
function drawTwigs(c, p) {
  const x = p.mouth[0] + 172, y = 800;   // 右袖内侧，正好在书案上方看得见
  const L = [['M0 -6 C-22 2 -40 10 -58 30', 13], ['M-34 12 C-58 14 -84 22 -106 44 C-112 52 -116 60 -118 70', 9], ['M-44 20 C-62 34 -80 48 -92 72 C-96 82 -97 92 -96 100', 9],
    ['M-44 22 C-54 42 -66 62 -68 88 C-68 98 -66 106 -62 114', 9], ['M-38 20 C-40 44 -44 66 -38 92 C-36 100 -32 106 -28 110', 8], ['M-22 6 C-20 26 -14 42 -4 56', 8],
    ['M-86 28 L-96 18', 5], ['M-80 50 L-96 52', 5], ['M-66 74 L-56 66', 5], ['M-41 62 L-30 56', 5]];
  c.save(); c.translate(x, y); c.scale(1.12, 1.12); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#2a1c1a'; L.forEach(([d, w]) => { c.lineWidth = w + 6; c.stroke(new Path2D(d)); });
  c.strokeStyle = '#b39c74'; L.forEach(([d, w]) => { c.lineWidth = w; c.stroke(new Path2D(d)); });
  c.translate(-1.5, -1.5); c.strokeStyle = '#dccba4'; L.forEach(([d, w]) => { c.lineWidth = w * 0.3; c.stroke(new Path2D(d)); });
  c.restore();
}

/** 只留衣服：把领口以上的头、领口里的脖子去掉 */
function drawRobe(head) {
  const p = PEOPLE[head], [l, r, y, vx, vy] = p.neck;
  const k = scratch('robe', IW, IH), c = k.getContext('2d');
  c.clearRect(0, 0, IW, IH); c.drawImage(IMG[head], 0, 0, IW, IH);
  c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath();
  c.moveTo(0, 0); c.lineTo(0, y + 190);
  c.lineTo(l - 135, y + 88); c.lineTo(l - 85, y + 64); c.lineTo(l - 34, y + 34); c.lineTo(l - 16, y - 2); c.lineTo(l - 5, y + 6);
  c.lineTo(vx, vy);
  c.lineTo(r + 5, y + 6); c.lineTo(r + 16, y - 2); c.lineTo(r + 34, y + 34); c.lineTo(r + 85, y + 64); c.lineTo(r + 135, y + 88);
  c.lineTo(IW, y + 190); c.lineTo(IW, 0); c.closePath(); c.fill(); c.restore();
  return k;
}

const _s = {};
function scratch(name, w, h) {
  const k = _s[name] || (_s[name] = document.createElement('canvas'));
  if (k.width !== w || k.height !== h) { k.width = w; k.height = h; }
  return k;
}

/** 在整身图坐标系里画一个人 */
function drawPerson(c, f, { reveal = null, tell = null } = {}) {
  const p = PEOPLE[f.head];
  if (tell === 'tail' || (reveal === 'jingguai' && tell !== 'hand')) drawTail(c);
  const R = reveal && IMG[reveal] && REVEALS[reveal];
  if (R) {
    const key = p.robe || f.head, [l, r, y, vx, vy] = PEOPLE[key].neck, k = Math.min(R.scale, (vy + 18) / 1024), S = 1024 * k;
    const robe = drawRobe(key);
    // 后领里衬 → 脖颈 → 原形的头 → 衣服
    c.fillStyle = '#6b5548'; c.beginPath(); c.moveTo(l - 6, y + 12); c.quadraticCurveTo(vx, y + 34, r + 6, y + 12); c.lineTo(vx, vy + 6); c.closePath(); c.fill();
    c.fillStyle = R.neck; c.beginPath(); c.moveTo(vx - 50, vy - 34); c.lineTo(vx + 50, vy - 34); c.lineTo(vx + 14, vy + 6); c.lineTo(vx - 14, vy + 6); c.closePath(); c.fill();
    c.drawImage(IMG[reveal], vx - R.x * k, vy - 20 - S, S, S);
    c.drawImage(robe, 0, 0);
  } else {
    c.drawImage(IMG[f.head], 0, 0, IW, IH);
    drawMarks(c, p, f.v || 0);
    if (tell === 'seam') drawSeam(c, p);
  }
  if (tell === 'hand') drawTwigs(c, p);
}

// 取景：以脸为准裁出头肩，w 是原图上的宽
const bust = (f, ratio, w = 430) => { const p = person(f); return { x: (p.eye[0] + p.eye[1]) / 2 - w / 2, y: Math.max(0, Math.min(p.top - 16, 70)), w, h: w * ratio }; };

/** 卷宗画像 */
export function drawDocPortrait(canvas, f) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#efe3c6'; ctx.fillRect(0, 0, W, H);
  if (person(f)) {
    // 做成纸上旧墨画像
    const k = scratch('doc', IW, 820), c = k.getContext('2d'), b = bust(f, H / W);
    c.clearRect(0, 0, IW, 820); drawPerson(c, f);
    ctx.save();
    ctx.filter = 'saturate(0.5) contrast(1.05)';
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(k, b.x, b.y, b.w, b.h, 0, 0, W, H);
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

/** 本人头肩像（观其形貌、典藏馆用），取景和卷宗画像一致，便于比对 */
export function drawBust(canvas, f, opts = {}, bg = '#59608c') {
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  if (person(f)) {
    const k = scratch('doc', IW, 820), c = k.getContext('2d'), up = opts.reveal ? 84 : 0, b = bust(f, H / W, up ? 560 : 430);
    c.clearRect(0, 0, IW, 820); c.save(); c.translate(0, up); drawPerson(c, f, opts); c.restore();
    ctx.drawImage(k, b.x, up ? 0 : b.y, b.w, b.h, 0, 0, W, H);
    return;
  }
  const big = scratch('soul', 1024, 2048);
  drawSoulTexture(big, f, opts);
  ctx.drawImage(big, 212, 0, 600, 600 * H / W, 0, 0, W, H);
}

// 立绘画布 1024×2048：人放大一点，脚下留空（被书案挡住）
const S = 1.06, OX = 512 - 506 * S, OY = 44;

/** 3D 立绘贴图（1024×2048）。opts: { job, reveal, tell } */
export function drawSoulTexture(canvas, f, opts = {}) {
  if (!person(f)) return drawProceduralSoul(canvas, f, { reveal: opts.reveal, tail: opts.tell === 'tail' });
  const c = canvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
  c.imageSmoothingQuality = 'high';
  const k = canvas.width / 1024;
  c.setTransform(S * k, 0, 0, S * k, OX * k, OY * k);
  drawPerson(c, f, opts);
  c.setTransform(1, 0, 0, 1, 0, 0);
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
