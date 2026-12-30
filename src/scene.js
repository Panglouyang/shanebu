// three.js 场景：案馆背景、案台、香烛、当事人
// （此文件由发布版打包代码还原，注释为重写）
import * as THREE from 'three';
import { drawSoulTexture } from './portrait.js';

// 当事人站在案前，露出大半身（下半身被书案挡住）
const SOUL_SCALE = 2.55, SOUL_Z = -1.7, SOUL_Y = -0.1;

export class Hall {
  constructor(container) {
    this.container = container;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    // 背景画（hall）在后处理里垫到画布后面，雾色取其雾气的青灰
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 2.35, 2.6);
    camera.lookAt(0, 1.25, -4);
    this.camera = camera;

    scene.add(new THREE.HemisphereLight('#7f97a3', '#140c08', 0.55));
    const moon = new THREE.DirectionalLight('#8fb3c4', 0.5); moon.position.set(-3, 6, -2); scene.add(moon);

    this._buildDesk();
    this._buildSoul();
    this.mist = [];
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
    const pr = this.renderer.getPixelRatio(), lw = Math.ceil(w * pr), lh = Math.ceil(h * pr);
    this.rt.setSize(lw, lh);
    this.post.uniforms.uAspect.value = w / h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** 3D 案台（现由 CSS 案台和 props.js 的道具代替，整组隐藏；香烛对象保留给动画用） */
  _buildDesk() {
    const s = new THREE.Group(); s.visible = false; this.scene.add(s);
    const woodTex = new THREE.TextureLoader().load('./assets/scene/desk.webp');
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
    this.soulCanvas.width = 1024; this.soulCanvas.height = 2048;
    this.soulTex = new THREE.CanvasTexture(this.soulCanvas);
    this.soulTex.colorSpace = THREE.SRGBColorSpace;
    this.soulTex.anisotropy = 8;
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
    this.soulGlow = new THREE.PointLight('#ffd9a0', 0, 3, 2);
    this.scene.add(this.soulGlow);
    // 粒子池（离场时用）
    const soft = this._softTexture();
    this.parts = [];
    for (let i = 0; i < 90; i++) {
      const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      p.visible = false; this.scene.add(p); this.parts.push(p);
    }
    // 身后的影子：只有罗刹鸟投得出兽形
    this.shadowSoft = this._softTexture();
    this.shadowBeast = this._birdShadow();
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshBasicMaterial({ map: this.shadowSoft, color: '#000000', transparent: true, opacity: 0, depthWrite: false }));
    this.scene.add(this.shadow);
    // 远处排队的来者剪影
    const shadeMat = new THREE.MeshBasicMaterial({ map: this.soulTex, color: '#1c2a30', transparent: true, opacity: 0.35, depthWrite: false });
    this.queue = [];
    for (let i = 0; i < 4; i++) {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), shadeMat.clone());
      q.position.set(i % 2 ? 0.6 : -0.5, 1.2, -9 - i * 1.8); this.scene.add(q); this.queue.push(q);
    }
  }

  /** 罗刹鸟的影子：人站着，影子却是一只长喙大鸟 */
  _birdShadow() {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d'); x.filter = 'blur(1.6px)'; x.lineCap = 'round'; x.lineJoin = 'round';
    x.fill(new Path2D('M150 300 C170 250 235 232 292 246 C316 214 308 186 296 160 C284 128 300 96 336 92 C352 90 366 96 374 106 L446 132 C454 140 452 150 446 158 C438 144 410 136 372 136 C352 138 346 150 352 172 C364 214 362 262 334 300 C306 338 250 352 206 340 L120 372 L160 334 L84 344 L146 312 Z'));
    x.fill(new Path2D('M262 262 C220 214 150 176 60 170 L104 194 L44 204 L100 220 L56 240 L118 246 L88 270 L150 264 L134 290 L210 300 Z'));      // 扬起的翅膀
    x.lineWidth = 8; x.stroke(new Path2D('M326 96 C312 66 288 50 256 46 M334 92 C328 58 312 36 288 22 M344 92 C346 62 338 38 322 20'));   // 冠羽
    x.lineWidth = 10; x.stroke(new Path2D('M246 336 L262 410 L240 480 M284 326 L304 402 L290 480'));
    x.lineWidth = 7; x.stroke(new Path2D('M240 480 L208 490 M240 480 L262 494 M290 480 L262 488 M290 480 L322 492'));
    return new THREE.CanvasTexture(c);
  }

  setQueueSize() { this.queue.forEach((q) => { q.visible = false; }); }

  /** 画出来者。opts: { job, tell, variant, reveal: null | 'huapi' | 'jingguai' | 'luosha' } */
  paintSoul(face, opts = {}) {
    drawSoulTexture(this.soulCanvas, face, opts);
    this.soulTex.needsUpdate = true;
    const beast = opts.tell === 'shadow';
    this.shadow.material.map = beast ? this.shadowBeast : this.shadowSoft;
    this.shadow.material.color.set('#000000');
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

  /** 从来者身上迸出一批粒子。o: { n, color, vel, spread, life, size, gravity, from, stagger } */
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
    this.soulGlow.color.set('#ffd9a0');
  }

  /** 当事人从右侧走到案前 */
  soulEnter() {
    const m = this.soul;
    this._resetSoul();
    m.position.set(2.6, SOUL_Y, SOUL_Z);
    return this._anim(1.3, (k) => {
      const e = 1 - Math.pow(1 - k, 2.4);
      m.position.x = 2.6 * (1 - e);
      m.position.y = SOUL_Y + Math.abs(Math.sin(k * Math.PI * 4)) * 0.05 * (1 - k * 0.6);
      m.rotation.z = Math.sin(k * Math.PI * 4) * 0.012 * (1 - k);
      m.material.opacity = Math.min(1, k * 4);
    });
  }

  /** 归卷后离场：人走出去，妖物现形散去；纸屑颜色按归入的卷 */
  soulExit(verdict) {
    const m = this.soul, y0 = m.position.y, d = this.dissolve;
    const ease = (k) => k * k * (3 - 2 * k);
    const walk = (dir, dist = 2.8, bob = 0.05) => (k) => {
      m.position.x = dir * ease(k) * dist;
      m.position.y = y0 + Math.abs(Math.sin(k * Math.PI * 4)) * bob;
      m.material.opacity = 1 - Math.max(0, (k - 0.75) / 0.25);
    };
    const paper = (color, n = 26) => ({ n, color, vel: [0, 0.7, 0], spread: 1.4, life: 1.3, size: 0.045, gravity: -0.9 });
    const P = {
      旌善卷: { dur: 1.6, parts: paper('#e9c46a', 50), fx: walk(1) },
      善卷: { dur: 1.6, parts: paper('#9db892', 34), fx: walk(1) },
      平卷: { dur: 1.6, parts: paper('#d9cba8'), fx: walk(1) },
      过卷: { dur: 1.7, parts: paper('#b98a5a'), fx: walk(1, 2.8, 0.03) },
      恶卷: { dur: 1.8, parts: paper('#a5524a'), fx: walk(1, 2.8, 0.02) },
      重恶卷: { dur: 1.9, parts: paper('#8a2f33', 44), fx: walk(1, 2.8, 0.01) },
      暂缓归卷: { dur: 1.6, fx: walk(-1) },            // 领去后院厢房
      放行归家: { dur: 1.7, parts: paper('#f2e6c8', 40), fx: walk(1, 3, 0.09) },
      扣留异客: { dur: 1.8, dissolve: true, parts: { n: 60, color: '#b0413e', vel: [0, 0.5, 0], spread: 1.6, life: 1.2, size: 0.06 },
        fx: (k) => { m.position.x = Math.sin(k * 70) * 0.06 * Math.max(0, 1 - k / 0.45); m.material.color.setRGB(1, 1 - k * 0.5, 1 - k * 0.5); } },
    }[verdict] || { dur: 1.2, fx: walk(1) };
    d.uEdge.value.set('#c8453a'); d.uDir.value = 0;
    if (P.parts) this.burst(P.parts);
    if (verdict === '扣留异客') this.shake();
    return this._anim(P.dur, (k) => {
      P.fx(k);
      if (P.dissolve) d.uDissolve.value = Math.max(0, (k - 0.2) / 0.8);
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

  /** 「观其形貌」按钮的屏幕位置（来者头侧） */
  soulScreenPos() {
    const v = new THREE.Vector3(this.soul.position.x + 0.62 * SOUL_SCALE, this.soul.position.y + 0.95 * SOUL_SCALE, this.soul.position.z).project(this.camera);
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * r.width + r.left, y: (-v.y * 0.5 + 0.5) * r.height + r.top, visible: this.soul.material.opacity > 0.5 };
  }

  /** 来者的脸的屏幕位置（比对连线用） */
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
    // 来者呼吸
    if (this.soul.material.opacity > 0) {
      this.soul.scale.y = 1 + Math.sin(t * 1.6) * 0.0025;   // 站着的人，只有呼吸起伏
      this.soulGlow.position.set(this.soul.position.x, this.soul.position.y, this.soul.position.z + 0.6);
      if (!this.dissolve.uDissolve.value) this.soulGlow.intensity = this.soul.material.opacity * 1.5;
    } else this.soulGlow.intensity = 0;
    this.shadow.position.set(this.soul.position.x + 1.55, 0.3, this.soul.position.z - 0.3);   // 投在身后的板壁和地上
    this.shadow.material.opacity = this.soul.material.opacity * (this.shadow.userData.beast ? 0.72 : 0);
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
    this.post.uniforms.uT.value = t;
    this.mist.forEach((m) => { m.position.x += m.userData.v * dt; if (m.position.x > 7) m.position.x = -7; });
    this.renderer.setRenderTarget(this.rt);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCam);
  }

  /** 后处理：把案馆背景画垫在人物后面，加一层纸粒和暗角 */
  _buildPost() {
    this.rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4 });
    const bg = new THREE.TextureLoader().load('./assets/scene/hall.webp', (t) => { this.post.uniforms.uBgAspect.value = t.image.width / t.image.height; });
    this.post = new THREE.ShaderMaterial({
      uniforms: { tScene: { value: this.rt.texture }, tBg: { value: bg }, uAspect: { value: 1 }, uBgAspect: { value: 2.4 }, uT: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `
        uniform sampler2D tScene, tBg; uniform float uAspect, uBgAspect, uT; varying vec2 vUv;
        void main(){
          vec4 s = texture2D(tScene, vUv);
          vec2 b = vUv;
          if (uAspect > uBgAspect) { float f = uBgAspect / uAspect; b.y = uv0(b.y, f); }
          else { float f = uAspect / uBgAspect; b.x = (1. - f) * .5 + vUv.x * f; }
          vec3 bg = texture2D(tBg, b).rgb;
          // 灯火微微明灭，只影响右上灯笼一带
          float fl = .5 + .5 * sin(uT * 7.) * sin(uT * 3.1);
          bg += vec3(.05, .028, .0) * fl * smoothstep(.34, .0, distance(b, vec2(.8, .72)));
          vec3 sc = pow(max(s.rgb, 0.) / max(s.a, .001), vec3(1. / 2.2)) * s.a;   // 先除回透明度再转伽马，边缘才不发白
          vec3 c = sc + bg * (1. - s.a);
          float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - .5;
          c *= 1. + grain * .05;
          gl_FragColor = vec4(c, 1.);
        }`.replace('varying vec2 vUv;', 'varying vec2 vUv;\n        float uv0(float y, float f){ return 1. - ((1. - f) * .35 + (1. - y) * f); }'),
      depthTest: false, depthWrite: false, toneMapped: false,
    });
    this.postScene = new THREE.Scene();
    this.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post));
  }
}
