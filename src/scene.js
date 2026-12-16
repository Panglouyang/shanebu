// three.js 场景：判官殿、案台、香烛、亡魂
// （此文件由发布版打包代码还原，注释为重写）
import * as THREE from 'three';
import { drawSoulTexture } from './portrait.js';
import { PALETTE } from './palette.js';

/** 殿上牌匾（金边黑漆，字由程序写） */
function plaqueTexture(text) {
  const W = 1024, H = 320;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const gold = (y0, y1) => {
    const g = x.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#fbe7a6'); g.addColorStop(0.45, '#c9963e'); g.addColorStop(0.55, '#8a5a1c'); g.addColorStop(1, '#e8c26a');
    return g;
  };
  x.fillStyle = gold(0, H); x.fillRect(0, 0, W, H);
  x.fillStyle = '#3a1408'; x.fillRect(14, 14, W - 28, H - 28);
  x.fillStyle = gold(22, H - 22); x.fillRect(22, 22, W - 44, H - 44);
  const lac = x.createLinearGradient(0, 34, 0, H - 34);
  lac.addColorStop(0, '#2b0d07'); lac.addColorStop(0.5, '#160604'); lac.addColorStop(1, '#250a05');
  x.fillStyle = lac; x.fillRect(34, 34, W - 68, H - 68);
  const sheen = x.createLinearGradient(0, 34, 0, 120);
  sheen.addColorStop(0, 'rgba(255,220,180,0.10)'); sheen.addColorStop(1, 'rgba(255,220,180,0)');
  x.fillStyle = sheen; x.fillRect(34, 34, W - 68, 86);
  x.strokeStyle = '#b8873a'; x.lineWidth = 2; x.strokeRect(50, 50, W - 100, H - 100);
  // 四角回纹
  x.lineWidth = 3;
  [[50, 50, 1, 1], [974, 50, -1, 1], [50, 270, 1, -1], [974, 270, -1, -1]].forEach(([cx, cy, sx, sy]) => {
    x.beginPath();
    x.moveTo(cx + sx * 46, cy + sy * 10); x.lineTo(cx + sx * 10, cy + sy * 10); x.lineTo(cx + sx * 10, cy + sy * 46);
    x.moveTo(cx + sx * 34, cy + sy * 22); x.lineTo(cx + sx * 22, cy + sy * 22); x.lineTo(cx + sx * 22, cy + sy * 34);
    x.stroke();
  });
  x.font = '700 150px "Noto Serif SC", "Songti SC", serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const chars = [...text], step = 804 / chars.length;
  chars.forEach((ch, i) => {
    const px = 110 + step * (i + 0.5), py = H / 2 + 6;
    x.fillStyle = '#000'; x.globalAlpha = 0.6; x.fillText(ch, px + 4, py + 5); x.globalAlpha = 1;
    x.fillStyle = gold(py - 75, py + 75); x.fillText(ch, px, py);
    x.strokeStyle = 'rgba(255,240,200,0.35)'; x.lineWidth = 1.5; x.strokeText(ch, px - 1, py - 1);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// 像素风：亡魂凑到窗前，露出大半身（脚在窗沿以下）
const SOUL_SCALE = 1.8, SOUL_Z = -1.7, SOUL_Y = 0.82;
const PIXEL = 1;   // 一个像素块 = 1 个 CSS 像素（2 太糊，1 只留抖动颗粒）

export class Hall {
  constructor(container) {
    this.container = container;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    // 背景画（hall_far）在后处理里垫到画布后面，雾色取其雾气的青灰
    scene.fog = new THREE.FogExp2('#26302f', 0.045);
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 2.35, 2.6);
    camera.lookAt(0, 1.25, -4);
    this.camera = camera;

    scene.add(new THREE.HemisphereLight('#7f97a3', '#140c08', 0.55));
    const moon = new THREE.DirectionalLight('#8fb3c4', 0.5); moon.position.set(-3, 6, -2); scene.add(moon);

    this._buildHall();
    this._buildDesk();
    this._buildSoul();
    this._buildMist();
    this._buildPost();
    this.clock = new THREE.Clock();
    this.anims = [];
    this.onResize();
    window.addEventListener('resize', () => this.onResize());
    renderer.setAnimationLoop(() => this._tick());
  }

  onResize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    // 像素化：场景先画到 1/PIXEL 大小的缓冲，再量化放大
    const lw = Math.ceil(w / PIXEL), lh = Math.ceil(h / PIXEL);
    this.rt.setSize(lw, lh);
    this.post.uniforms.uRes.value.set(lw, lh);
    this.post.uniforms.uAspect.value = w / h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  _buildHall() {
    const s = this.scene;
    // 近处石地，往远处渐隐进背景画的地面
    const fc = document.createElement('canvas'); fc.width = 4; fc.height = 256;
    const fx = fc.getContext('2d'); const g = fx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,1)');
    fx.fillStyle = g; fx.fillRect(0, 0, 4, 256);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), new THREE.MeshStandardMaterial({ color: '#1d2224', roughness: 0.85, metalness: 0.1, transparent: true, opacity: 0.35, alphaMap: new THREE.CanvasTexture(fc), depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; floor.position.z = -6; s.add(floor);
    // 两侧灯笼的暖光
    for (let i = 0; i < 3; i++) [-1, 1].forEach((side) => {
      const l = new THREE.PointLight('#ff5a2a', 2, 6, 2); l.position.set(side * 2.6, 3, -2.5 - i * 3.2); s.add(l);
    });
    // 牌匾（像素风版本里暂时隐藏）
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.84), new THREE.MeshBasicMaterial({ map: plaqueTexture('善恶分明'), fog: false, toneMapped: false, transparent: true }));
    plaque.position.set(0, 4.15, -8.5); s.add(plaque); plaque.visible = false;
    // 字体加载后重画一次牌匾
    if (document.fonts) document.fonts.load('700 150px "Noto Serif SC"', '善恶分明').then(() => { plaque.material.map.dispose(); plaque.material.map = plaqueTexture('善恶分明'); plaque.material.needsUpdate = true; }).catch(() => {});
    const rope = new THREE.MeshBasicMaterial({ color: '#2a1a10', fog: false });
    [-0.9, 0.9].forEach((x) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 1.2), rope); r.position.set(x, 5.15, -8.51); r.visible = false; s.add(r); });
    this.plaque = plaque;
  }

  /** 3D 案台（现由 CSS 案台和 props.js 的道具代替，整组隐藏；香烛对象保留给动画用） */
  _buildDesk() {
    const s = new THREE.Group(); s.visible = false; this.scene.add(s);
    const woodTex = new THREE.TextureLoader().load('./assets/scene/desk_top.webp');
    woodTex.colorSpace = THREE.SRGBColorSpace;
    const wood = new THREE.MeshBasicMaterial({ map: woodTex, color: '#e0d4cc' });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(9, 0.12, 1.7), wood);
    desk.position.set(0, 1.0, 1.0); s.add(desk);
    const front = new THREE.Mesh(new THREE.BoxGeometry(9, 1.2, 0.08), new THREE.MeshBasicMaterial({ map: woodTex, color: '#b8aaa2' }));
    front.position.set(0, 0.4, 0.17); s.add(front);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(9, 0.05, 0.1), new THREE.MeshBasicMaterial({ color: '#3a2216' }));
    edge.position.set(0, 1.06, 0.24); s.add(edge);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1), new THREE.MeshBasicMaterial({ color: '#6a1410', side: THREE.DoubleSide }));
    cloth.position.set(0, 0.45, 0.26); s.add(cloth);
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.5), new THREE.MeshStandardMaterial({ color: '#1d2a33' }));
    book.position.set(1.6, 1.09, 0.7); book.rotation.y = -0.3; s.add(book);
    const ink = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.2), new THREE.MeshStandardMaterial({ color: '#0d0d0d', roughness: 0.3 }));
    ink.position.set(-1.7, 1.09, 0.75); s.add(ink);
    const brush = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6, 8), new THREE.MeshStandardMaterial({ color: '#6a4a2a' }));
    brush.rotation.z = Math.PI / 2; brush.rotation.y = 0.4; brush.position.set(-1.4, 1.1, 0.62); s.add(brush);
    // 香炉与香
    const censer = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.14, 16), new THREE.MeshStandardMaterial({ color: '#6b5a2c', metalness: 0.7, roughness: 0.35 }));
    censer.position.set(-2.1, 1.13, 0.45); s.add(censer);
    this.incenseH = 0.7;
    const inc = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), new THREE.MeshStandardMaterial({ color: '#8a3a20' }));
    inc.geometry.translate(0, 0.5, 0);
    inc.position.set(-2.1, 1.2, 0.45); inc.scale.y = this.incenseH; s.add(inc);
    this.incense = inc;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), new THREE.MeshBasicMaterial({ color: '#ff6a20' }));
    s.add(tip); this.incenseTip = tip;
    this.smoke = [];
    const soft = this._softTexture();
    for (let i = 0; i < 24; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#a9b4b8', transparent: true, opacity: 0, depthWrite: false }));
      sp.userData.t = Math.random(); s.add(sp); this.smoke.push(sp);
    }
    // 蜡烛
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 12), new THREE.MeshStandardMaterial({ color: '#d9cbb0' }));
    candle.position.set(2.2, 1.21, 0.45); s.add(candle);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffcf70' }));
    flame.scale.y = 1.8; flame.position.set(2.2, 1.41, 0.45); s.add(flame);
    this.candleLight = new THREE.PointLight('#ffb050', 3, 5, 2); this.candleLight.position.set(2.2, 1.5, 0.45); s.add(this.candleLight);
    this.incLight = new THREE.PointLight('#ff7a3a', 0.6, 2, 2); s.add(this.incLight);
  }

  _softTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  _buildSoul() {
    this.soulCanvas = document.createElement('canvas');
    this.soulCanvas.width = 512; this.soulCanvas.height = 1024;
    this.soulTex = new THREE.CanvasTexture(this.soulCanvas);
    this.soulTex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: this.soulTex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    // 溶解着色：uDissolve 0→1 逐渐消散，uDir 1 自下而上、-1 自上而下、0 随机
    this.dissolve = {
      uDissolve: { value: 0 }, uEdge: { value: new THREE.Color('#ffd27a') }, uDir: { value: 0 }, uNoise: { value: this._noiseTexture() },
    };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.dissolve);
      sh.fragmentShader = 'uniform float uDissolve; uniform vec3 uEdge; uniform float uDir; uniform sampler2D uNoise;\n' + sh.fragmentShader.replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
        if (uDissolve > 0.0) {
          float n = texture2D(uNoise, vMapUv * vec2(1.5, 3.0)).r;
          float g = uDir > 0.5 ? vMapUv.y : (uDir < -0.5 ? 1.0 - vMapUv.y : n);
          float v = mix(n, g, abs(uDir) * 0.6);
          float d = uDissolve * 1.12 - 0.04;
          if (v < d) discard;
          float e = 1.0 - smoothstep(d, d + 0.07, v);
          diffuseColor.rgb = mix(diffuseColor.rgb, uEdge * 1.6, e);
        }`);
    };
    this.soul = new THREE.Mesh(new THREE.PlaneGeometry(1.25 * SOUL_SCALE, 2.5 * SOUL_SCALE), mat);
    this.soul.position.set(0, SOUL_Y, -14);
    this.scene.add(this.soul);
    this.soulGlow = new THREE.PointLight('#9fd4e0', 0, 3, 2);
    this.scene.add(this.soulGlow);
    // 粒子池（判决离场时用）
    const soft = this._softTexture();
    this.parts = [];
    for (let i = 0; i < 90; i++) {
      const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      p.visible = false; this.scene.add(p); this.parts.push(p);
    }
    // 地上的影子：平常是一团软影，罗刹鸟是兽形
    this.shadowSoft = this._softTexture();
    this.shadowBeast = new THREE.TextureLoader().load('./assets/souls/tells/shadow_beast.webp');
    this.shadowBeast.colorSpace = THREE.SRGBColorSpace;
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: this.shadowSoft, color: '#000000', transparent: true, opacity: 0, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.shadow);
    // 远处排队的亡魂剪影
    const shadeMat = new THREE.MeshBasicMaterial({ map: this.soulTex, color: '#1c2a30', transparent: true, opacity: 0.35, depthWrite: false });
    this.queue = [];
    for (let i = 0; i < 4; i++) {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), shadeMat.clone());
      q.position.set(i % 2 ? 0.6 : -0.5, 1.2, -9 - i * 1.8); this.scene.add(q); this.queue.push(q);
    }
  }

  _buildMist() {
    const soft = this._softTexture();
    this.mist = [];
    for (let i = 0; i < 40; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#7f9aa2', transparent: true, opacity: 0.045, depthWrite: false }));
      m.scale.set(4, 2, 1);
      m.position.set((Math.random() - 0.5) * 12, Math.random() * 1.2, -2 - Math.random() * 16);
      m.userData.v = 0.1 + Math.random() * 0.2;
      this.scene.add(m); this.mist.push(m);
    }
  }

  setQueueSize(n) { this.queue.forEach((q, i) => { q.visible = i < n; }); }

  /** 画出亡魂。opts: { job, tell, variant, reveal: null | 'huapi' | 'jingguai' | 'luosha' } */
  paintSoul(face, opts = {}) {
    drawSoulTexture(this.soulCanvas, face, opts);
    this.soulTex.needsUpdate = true;
    const beast = opts.tell === 'shadow';
    this.shadow.material.map = beast ? this.shadowBeast : this.shadowSoft;
    this.shadow.material.color.set(beast ? '#ffffff' : '#000000');
    this.shadow.userData.beast = beast;
    this.shadow.material.needsUpdate = true;
  }

  /** 溶解用的多层噪声图 */
  _noiseTexture() {
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, N, N);
    const tmp = document.createElement('canvas');
    [[8, 0.5], [16, 0.3], [32, 0.2], [64, 0.12]].forEach(([n, a]) => {
      tmp.width = tmp.height = n;
      const tx = tmp.getContext('2d'), im = tx.createImageData(n, n);
      for (let i = 0; i < n * n; i++) { const v = Math.random() * 255; im.data.set([v, v, v, 255], i * 4); }
      tx.putImageData(im, 0, 0);
      x.globalAlpha = a; x.imageSmoothingEnabled = true; x.drawImage(tmp, 0, 0, N, N);
    });
    // 拉伸到满幅
    const d = x.getImageData(0, 0, N, N);
    let lo = 255, hi = 0;
    for (let i = 0; i < d.data.length; i += 4) { lo = Math.min(lo, d.data[i]); hi = Math.max(hi, d.data[i]); }
    for (let i = 0; i < d.data.length; i += 4) { const v = ((d.data[i] - lo) / (hi - lo)) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; }
    x.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  /** 从亡魂身上迸出一批粒子。o: { n, color, vel, spread, life, size, gravity, from, stagger } */
  burst(o) {
    const p = this.soul.position, H = 2.5 * SOUL_SCALE, W = 1.0 * SOUL_SCALE;
    this.parts.filter((s) => !s.visible).slice(0, o.n || 30).forEach((s) => {
      s.visible = true; s.material.color.set(o.color);
      const y = o.from === 'feet' ? p.y - H * 0.4 + Math.random() * 0.3 : p.y - H * 0.35 + Math.random() * H * 0.8;
      s.position.set(p.x + (Math.random() - 0.5) * W, y, p.z + (Math.random() - 0.5) * 0.3);
      const [vx, vy, vz] = o.vel || [0, 1, 0], sp = o.spread ?? 0.5;
      s.userData = {
        vx: vx + (Math.random() - 0.5) * sp, vy: vy * (0.5 + Math.random()), vz: vz + (Math.random() - 0.5) * sp * 0.3,
        g: o.gravity || 0, life: (o.life || 1.4) * (0.6 + Math.random() * 0.6), age: -Math.random() * (o.stagger ?? 0.5),
        size: (o.size || 0.08) * (0.6 + Math.random() * 0.8),
      };
      s.material.opacity = 0; s.scale.setScalar(0.001);
    });
  }

  _tickParts(dt) {
    this.parts.forEach((s) => {
      if (!s.visible) return;
      const u = s.userData;
      u.age += dt;
      if (u.age < 0) return;
      const k = u.age / u.life;
      if (k >= 1) { s.visible = false; s.material.opacity = 0; return; }
      u.vy += u.g * dt;
      s.position.x += u.vx * dt; s.position.y += u.vy * dt; s.position.z += u.vz * dt;
      s.material.opacity = Math.sin(Math.PI * Math.min(1, k * 1.3)) * 0.9;
      s.scale.setScalar(u.size * (1 + k * 0.6));
    });
  }

  _resetSoul() {
    const m = this.soul;
    m.material.opacity = 0; m.material.color.set('#ffffff');
    m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
    m.position.set(0, SOUL_Y, -14);
    this.dissolve.uDissolve.value = 0; this.dissolve.uDir.value = 0;
    this.soulGlow.color.set('#9fd4e0');
  }

  /** 亡魂从雾里飘上前，自下而上凝聚成形 */
  soulEnter() {
    const m = this.soul;
    this._resetSoul();
    m.position.set(0, SOUL_Y, -9);
    this.dissolve.uEdge.value.set('#9fe4f0');
    this.dissolve.uDir.value = -1;
    this.dissolve.uDissolve.value = 1;
    return this._anim(1.8, (k) => {
      const e = 1 - Math.pow(1 - k, 3);
      m.position.z = -9 + e * (SOUL_Z + 9);
      m.material.opacity = Math.min(1, k * 2) * 0.96;
      this.dissolve.uDissolve.value = Math.max(0, 1 - k * 1.25);
    }).then(() => { this.dissolve.uDissolve.value = 0; });
  }

  /** 判决后离场：每种去向一套颜色、方向、粒子和动作 */
  soulExit(verdict) {
    const m = this.soul, z0 = m.position.z, y0 = m.position.y, d = this.dissolve;
    const ease = (k) => k * k * (3 - 2 * k), acc = (k) => k * k;
    const P = {
      天道: { edge: '#ffe7a0', dir: 1, glow: '#ffd27a', dur: 2.0,
        parts: { n: 70, color: '#ffd98a', vel: [0, 1.1, 0], spread: 0.4, life: 1.8, size: 0.09 },
        fx: (k) => { m.position.y = y0 + ease(k) * 0.9; m.material.color.setRGB(1, 1, 0.9 + k * 0.1); } },
      人道: { edge: '#d8f0ff', dir: 0, glow: '#cfe8ff', dur: 1.8,
        parts: { n: 40, color: '#dfefff', vel: [0, 0.3, -0.8], spread: 0.6, life: 1.6, size: 0.07 },
        fx: (k) => { m.position.z = z0 - ease(k) * 2.5; } },
      修罗道: { edge: '#ff8a4a', dir: 0, glow: '#ff7040', dur: 1.5,
        parts: { n: 55, color: '#ff8040', vel: [2.2, 0.4, 0], spread: 0.8, life: 1.0, size: 0.06 },
        fx: (k) => { m.position.x = acc(k) * 2.6; m.rotation.z = -acc(k) * 0.25; m.material.color.setRGB(1, 0.7, 0.6); } },
      畜生道: { edge: '#c9a66a', dir: -1, glow: '#b8905a', dur: 1.7,
        parts: { n: 40, color: '#c8a070', vel: [0, -0.2, 0], spread: 0.9, life: 1.4, size: 0.07, gravity: -0.6 },
        fx: (k) => { m.scale.set(1 + ease(k) * 0.15, 1 - ease(k) * 0.45, 1); m.position.y = y0 - ease(k) * 0.7; } },
      饿鬼道: { edge: '#a6d07a', dir: 0, glow: '#8ab060', dur: 1.8,
        parts: { n: 45, color: '#9ac070', vel: [0, 0.6, 0], spread: 0.7, life: 1.8, size: 0.08 },
        fx: (k) => { m.scale.x = 1 - ease(k) * 0.4; m.material.color.setRGB(0.75, 0.85, 0.65); } },
      地狱道: { edge: '#ff5a2a', dir: -1, glow: '#ff4020', dur: 1.9,
        parts: { n: 80, color: '#ff6a30', vel: [0, 1.4, 0], spread: 0.6, life: 1.3, size: 0.06, from: 'feet' },
        fx: (k) => { m.position.y = y0 - acc(k) * 1.6; m.material.color.setRGB(1, 0.55 - k * 0.3, 0.45 - k * 0.3); } },
      // 留府待审：不消散，被押到一边
      留府待审: { edge: '#9fb4c8', dir: 0, glow: '#8aa0b8', dur: 1.5, dissolve: false,
        fx: (k) => { m.position.x = -ease(k) * 2.4; m.position.z = z0 - ease(k) * 2.0; m.material.opacity = 0.96 * (1 - acc(k)); } },
      放行还阳: { edge: '#ffffff', dir: 1, glow: '#ffffff', dur: 1.8,
        parts: { n: 60, color: '#ffffff', vel: [0, 0.8, 0.5], spread: 0.8, life: 1.5, size: 0.08 },
        fx: (k) => { m.position.z = z0 + ease(k) * 0.6; m.material.color.setRGB(1, 1, 1); } },
      收押伪人: { edge: '#ff2a1a', dir: 0, glow: '#ff2010', dur: 1.8,
        parts: { n: 60, color: '#ff3020', vel: [0, -0.4, 0], spread: 1.4, life: 1.0, size: 0.07 },
        fx: (k) => {
          const shake = k < 0.45 ? 1 - k / 0.45 : 0;
          m.position.x = Math.sin(k * 70) * 0.06 * shake;
          m.position.y = y0 - acc(Math.max(0, (k - 0.35) / 0.65)) * 1.4;
          m.material.color.setRGB(1, 0.35, 0.3);
        } },
    }[verdict] || { edge: '#ffffff', dir: 0, dur: 1.2, fx: () => {} };
    d.uEdge.value.set(P.edge);
    d.uDir.value = P.dir;
    this.soulGlow.color.set(P.glow || '#ffffff');
    if (P.parts) this.burst(P.parts);
    if (verdict === '收押伪人') this.shake();
    return this._anim(P.dur, (k) => {
      P.fx(k);
      if (P.dissolve !== false) {
        d.uDissolve.value = Math.max(0, (k - 0.15) / 0.85);
        this.soulGlow.intensity = 1.5 + Math.sin(Math.min(1, k * 3) * Math.PI) * 4;
      }
    }).then(() => this._resetSoul());
  }

  shake() {
    const c = this.camera, p = c.position.clone();
    return this._anim(0.35, (k) => {
      c.position.set(p.x + (Math.random() - 0.5) * 0.06 * (1 - k), p.y + (Math.random() - 0.5) * 0.06 * (1 - k), p.z);
    }).then(() => c.position.copy(p));
  }

  setIncense(frac) {
    const h = Math.max(0.02, this.incenseH * frac);
    this.incense.scale.y = h;
    this.incenseTip.position.set(-2.1, 1.2 + h, 0.45);
    this.incLight.position.copy(this.incenseTip.position);
  }

  /** 「观其形貌」按钮的屏幕位置（亡魂头侧） */
  soulScreenPos() {
    const v = new THREE.Vector3(this.soul.position.x + 0.62 * SOUL_SCALE, this.soul.position.y + 0.95 * SOUL_SCALE, this.soul.position.z).project(this.camera);
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * r.width + r.left, y: (-v.y * 0.5 + 0.5) * r.height + r.top, visible: this.soul.material.opacity > 0.5 };
  }

  /** 亡魂脸的屏幕位置（比对连线用） */
  soulHeadPos() {
    const v = new THREE.Vector3(this.soul.position.x, this.soul.position.y + 1.04 * SOUL_SCALE, this.soul.position.z).project(this.camera);
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * r.width + r.left, y: (-v.y * 0.5 + 0.5) * r.height + r.top };
  }

  _anim(dur, fn) { return new Promise((res) => this.anims.push({ t: 0, dur, fn, res })); }

  _tick() {
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;
    this.anims = this.anims.filter((a) => {
      a.t += dt; const k = Math.min(1, a.t / a.dur); a.fn(k);
      if (k >= 1) { a.res(); return false; } return true;
    });
    // 亡魂漂浮
    if (this.soul.material.opacity > 0) {
      this.soul.position.y += Math.sin(t * 1.6) * 0.0015;
      this.soulGlow.position.set(this.soul.position.x, this.soul.position.y, this.soul.position.z + 0.6);
      if (!this.dissolve.uDissolve.value) this.soulGlow.intensity = this.soul.material.opacity * 1.5;
    } else this.soulGlow.intensity = 0;
    this.shadow.position.set(this.soul.position.x + (this.shadow.userData.beast ? 0.5 : 0), 0.02, this.soul.position.z + 0.5);
    this.shadow.material.opacity = this.soul.material.opacity * (this.shadow.userData.beast ? 0.75 : 0.5);
    this.queue.forEach((q, i) => { q.position.y = 1.2 + Math.sin(t * 1.2 + i) * 0.05; });
    // 烛火
    this.candleLight.intensity = 2.6 + Math.sin(t * 13) * 0.25 + Math.sin(t * 7.3) * 0.2;
    // 香烟
    this.smoke.forEach((sp) => {
      sp.userData.t += dt * 0.25;
      if (sp.userData.t > 1) sp.userData.t = 0;
      const k = sp.userData.t, p = this.incenseTip.position;
      sp.position.set(p.x + Math.sin(k * 6 + t) * 0.06 * k, p.y + k * 1.2, p.z - k * 0.2);
      sp.scale.setScalar(0.05 + k * 0.35);
      sp.material.opacity = (1 - k) * 0.25;
    });
    this._tickParts(dt);
    this.mist.forEach((m) => { m.position.x += m.userData.v * dt; if (m.position.x > 7) m.position.x = -7; });
    this.renderer.setRenderTarget(this.rt);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCam);
  }

  /** 后处理：叠上背景画 → 像素网格 → 15 色调色板 + Bayer 抖动 */
  _buildPost() {
    this.rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const bg = new THREE.TextureLoader().load('./assets/scene/hall_far_src.webp', (t) => { this.post.uniforms.uBgAspect.value = t.image.width / t.image.height; });
    this.post = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: this.rt.texture }, tBg: { value: bg },
        uRes: { value: new THREE.Vector2(4, 4) }, uAspect: { value: 1 }, uBgAspect: { value: 16 / 9 },
        uPal: { value: PALETTE.map((h) => new THREE.Color(h).convertLinearToSRGB()) },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `
        uniform sampler2D tScene, tBg; uniform vec2 uRes; uniform float uAspect, uBgAspect; uniform vec3 uPal[${PALETTE.length}];
        varying vec2 vUv;
        const float B[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
        void main(){
          vec2 px = floor(vUv * uRes);
          vec2 uv = (px + .5) / uRes;
          vec4 s = texture2D(tScene, uv);
          vec2 b = uv;
          if (uAspect > uBgAspect) { float f = uBgAspect / uAspect; b.y = 1. - ((1. - f) * .3 + (1. - uv.y) * f); }
          else { float f = uAspect / uBgAspect; b.x = (1. - f) * .5 + uv.x * f; }
          vec3 bgc = pow(texture2D(tBg, b).rgb, vec3(1.9)) * .9;           // 背景压暗
          vec3 sc = pow(max(s.rgb, 0.), vec3(1. / 2.2));
          vec3 c = sc + bgc * (1. - sqrt(s.a));
          // 暗角
          vec2 q = uv - vec2(.5, .58); c *= 1. - dot(q, q) * .9;
          // 刻本网点：45° 旋转的圆点网 + 纸纹颗粒，压到调色板后再掺回一点原色，保住细节
          vec2 rp = mat2(.7071, -.7071, .7071, .7071) * gl_FragCoord.xy / 3.2;
          float dotv = length(fract(rp) - .5);
          float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
          c += (dotv - .36) * .16 + grain * .05;
          float bd = 1e9; vec3 o = uPal[0];
          for (int i = 0; i < ${PALETTE.length}; i++) { vec3 d = c - uPal[i]; float e = dot(d, d); if (e < bd) { bd = e; o = uPal[i]; } }
          gl_FragColor = vec4(mix(o, clamp(c, 0., 1.), .28), 1.);
        }`,
      depthTest: false, depthWrite: false, toneMapped: false,
    });
    this.postScene = new THREE.Scene();
    this.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post));
  }
}
