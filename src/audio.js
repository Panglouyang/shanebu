// 音效与配乐：全部用 WebAudio 实时合成
// 以后有正式音频文件，放进 public/assets/audio/ 并登记到 PROVIDED，就会优先播放文件
// （此文件由发布版打包代码还原，注释为重写）

// 已提供的音频文件：{ 名字: 文件名 }，例如 { stamp: 'stamp.ogg', music_day: 'music_day.ogg' }
const PROVIDED = {};
const BASE = './assets/audio/';
// 古琴随机旋律用的五声音阶（D 宫）
const SCALE = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66, 349.23, 392.0, 440.0];

class Sound {
  constructor() {
    this.ctx = null;
    this.buffers = {};
    this.loops = {};
    let m = 0;
    try { m = +(localStorage.getItem('shanebu.sound') || 0); } catch (e) { /* 忽略 */ }
    this.mode = m;   // 0 全开 / 1 仅音效 / 2 静音
  }

  /** 第一次点击后再建 AudioContext（浏览器要求） */
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10; comp.ratio.value = 6;
    this.master.connect(comp); comp.connect(ctx.destination);
    this.sfxBus = ctx.createGain(); this.sfxBus.connect(this.master);
    this.musicBus = ctx.createGain(); this.musicBus.connect(this.master);
    this.ambBus = ctx.createGain(); this.ambBus.connect(this.master);
    // 大殿混响
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this._impulse(3.2, 2.2);
    this.wet = ctx.createGain(); this.wet.gain.value = 0.35;
    this.reverb.connect(this.wet); this.wet.connect(this.master);
    this.noise = this._noiseBuffer();
    this._applyMode();
    for (const [k, file] of Object.entries(PROVIDED)) {
      fetch(BASE + file).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((b) => ctx.decodeAudioData(b)).then((buf) => { this.buffers[k] = buf; }).catch(() => {});
    }
  }

  cycleMode() {
    this.mode = (this.mode + 1) % 3;
    try { localStorage.setItem('shanebu.sound', this.mode); } catch (e) { /* 忽略 */ }
    this._applyMode();
    return this.mode;
  }
  get modeLabel() { return ['声 · 全开', '声 · 仅音效', '声 · 静音'][this.mode]; }
  _applyMode() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.mode === 2 ? 0 : 0.9, t, 0.05);
    this.musicBus.gain.setTargetAtTime(this.mode === 0 ? 0.55 : 0, t, 0.3);
    this.ambBus.gain.setTargetAtTime(0.8, t, 0.3);
  }

  /** 播放一个音效：有文件放文件，没有就调用同名的合成方法 _name */
  play(name, opts = {}) {
    if (!this.ctx || this.mode === 2) return;
    const buf = this.buffers[name];
    if (buf) {
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const g = this.ctx.createGain(); g.gain.value = opts.vol ?? 1;
      src.connect(g); g.connect(this.sfxBus); src.start();
      return;
    }
    const fn = this['_' + name];
    if (fn) fn.call(this, opts);
  }

  /** 环境声：低沉的风，偶尔几下远处木鱼 */
  startAmbient() {
    if (!this.ctx || this.loops.ambient) return;
    if (this.buffers.ambient) { this.loops.ambient = this._loopBuffer('ambient', this.ambBus); return; }
    const ctx = this.ctx;
    const src = ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.Q.value = 0.8;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.06;
    const depth = ctx.createGain(); depth.gain.value = 220;
    lfo.connect(depth); depth.connect(lp.frequency);
    const g = ctx.createGain(); g.gain.value = 0.07;
    src.connect(lp); lp.connect(g); g.connect(this.ambBus);
    src.start(); lfo.start();
    const knock = () => {
      if (!this.loops.ambient) return;
      const n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) this._wood(ctx.currentTime + i * 0.55, 0.05, 420, true);
      this.loops.ambient.timer = setTimeout(knock, 9000 + Math.random() * 9000);
    };
    this.loops.ambient = { stop: () => { src.stop(); lfo.stop(); } };
    this.loops.ambient.timer = setTimeout(knock, 4000);
  }

  /** 审案配乐：随机游走的古琴单音 */
  startMusic() {
    if (!this.ctx || this.loops.music) return;
    if (this.buffers.music_day) { this.loops.music = this._loopBuffer('music_day', this.musicBus); return; }
    const st = { on: true, last: 4 };
    const step = () => {
      if (!st.on) return;
      const t = this.ctx.currentTime + 0.05;
      st.last = Math.max(0, Math.min(SCALE.length - 1, st.last + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]));
      this._qin(t, SCALE[st.last], 0.22);
      if (Math.random() < 0.3) this._qin(t + 0.02, SCALE[Math.max(0, st.last - 3)] / 2, 0.14);
      if (Math.random() < 0.25) this._qin(t + 0.45, SCALE[Math.min(SCALE.length - 1, st.last + 1)], 0.12);
      st.timer = setTimeout(step, 1400 + Math.random() * 2600);
    };
    step();
    this.loops.music = { stop: () => { st.on = false; clearTimeout(st.timer); } };
  }
  stopMusic() { if (this.loops.music) { this.loops.music.stop(); this.loops.music = null; } }

  _loopBuffer(name, bus) {
    const src = this.ctx.createBufferSource(); src.buffer = this.buffers[name]; src.loop = true;
    src.connect(bus); src.start();
    return { stop: () => src.stop() };
  }

  // ---------------- 合成积木 ----------------
  _noiseBuffer() {
    const ctx = this.ctx, b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  _impulse(sec, decay) {
    const ctx = this.ctx, n = ctx.sampleRate * sec, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  /** 接到音效总线；wet > 0 时另送一份进混响 */
  _out(node, wet = 0) {
    node.connect(this.sfxBus);
    if (wet) { const g = this.ctx.createGain(); g.gain.value = wet; node.connect(g); g.connect(this.reverb); }
  }
  _env(g, t, attack, peak, release) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  }
  /** 滤波噪声。返回滤波器，方便调用方再做扫频 */
  _noise(t, dur, type, freq, q, vol, attack = 0.005, wet = 0) {
    const ctx = this.ctx, src = ctx.createBufferSource(); src.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); this._env(g, t, attack, vol, dur);
    src.connect(f); f.connect(g); this._out(g, wet);
    src.start(t, Math.random()); src.stop(t + attack + dur + 0.05);
    return f;
  }
  /** 单音。bend > 0 时从高一点滑下来。返回振荡器 */
  _tone(t, freq, dur, vol, type = 'sine', wet = 0, attack = 0.004, bend = 0) {
    const ctx = this.ctx, o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(freq * (1 + bend), t);
    if (bend) o.frequency.exponentialRampToValueAtTime(freq, t + 0.12);
    const g = ctx.createGain(); this._env(g, t, attack, vol, dur);
    o.connect(g); this._out(g, wet);
    o.start(t); o.stop(t + attack + dur + 0.05);
    return o;
  }
  _wood(t, vol, freq = 650, far = false) {
    this._tone(t, freq, 0.12, vol, 'sine', far ? 0.9 : 0.2);
    this._tone(t, freq * 2.4, 0.05, vol * 0.5, 'sine', far ? 0.9 : 0.2);
  }
  /** 古琴一声：几个泛音，起音略高再落回 */
  _qin(t, freq, vol) {
    [[1, 1], [2, 0.35], [3, 0.12], [4.02, 0.05]].forEach(([h, a]) => {
      const o = this.ctx.createOscillator(); o.type = h === 1 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(freq * h * 1.012, t);
      o.frequency.exponentialRampToValueAtTime(freq * h, t + 0.15);
      const g = this.ctx.createGain(); this._env(g, t, 0.006, vol * a, 3.2 / Math.sqrt(h));
      o.connect(g); g.connect(this.musicBus);
      const w = this.ctx.createGain(); w.gain.value = 0.5; g.connect(w); w.connect(this.reverb);
      o.start(t); o.stop(t + 4);
    });
  }

  // ---------------- 各个音效 ----------------
  /** 盖印 */
  _stamp() {
    const t = this.ctx.currentTime;
    this._noise(t, 0.22, 'lowpass', 700, 0.7, 1.8, 0.002, 0.25);
    this._tone(t, 90, 0.3, 1.6, 'sine', 0.2, 0.002).frequency.exponentialRampToValueAtTime(38, t + 0.25);
    this._noise(t, 0.05, 'highpass', 2500, 0.5, 0.15, 0.001);
  }
  /** 翻纸、拖纸 */
  _paper({ vol = 0.35 } = {}) {
    const t = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) this._noise(t + i * 0.05 + Math.random() * 0.03, 0.07 + Math.random() * 0.06, 'bandpass', 2200 + Math.random() * 2500, 0.8, vol * (1 - i * 0.25), 0.01);
  }
  _click() { this._wood(this.ctx.currentTime, 0.08, 900); }
  /** 香快燃尽的铃 */
  _bell() {
    const t = this.ctx.currentTime;
    [[1, 0.25, 2.6], [2.76, 0.12, 1.6], [5.4, 0.06, 1.0], [8.93, 0.03, 0.6]].forEach(([h, v, d]) => this._tone(t, 880 * h, d, v, 'sine', 0.6, 0.002));
  }
  /** 法宝照过，并无异样 */
  _chime() {
    const t = this.ctx.currentTime;
    this._tone(t, 1318.5, 0.9, 0.08, 'sine', 0.7);
    this._tone(t + 0.09, 1760, 1.1, 0.06, 'sine', 0.7);
  }
  /** 开堂、退堂的锣 */
  _gong() {
    const t = this.ctx.currentTime;
    [[1, 0.3, 5], [1.48, 0.15, 4], [2.03, 0.12, 3.5], [2.74, 0.07, 2.5], [3.9, 0.04, 2]].forEach(([h, v, d]) => {
      const o = this._tone(t, 98 * h, d, v, 'sine', 0.5, 0.01);
      o.detune.setValueAtTime(-20, t); o.detune.linearRampToValueAtTime(10, t + d);
    });
    this._noise(t, 0.5, 'bandpass', 600, 1, 0.12, 0.003, 0.5);
  }
  /** 亡魂飘入飘出；dark 时加一声低鸣（地狱道、收押） */
  _whoosh({ dark = false } = {}) {
    const t = this.ctx.currentTime;
    const f = this._noise(t, 1.0, 'bandpass', 400, 1.6, 0.6, 0.45, 0.6);
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(1400, t + 0.5);
    f.frequency.exponentialRampToValueAtTime(250, t + 1.4);
    if (dark) this._tone(t, 55, 1.6, 0.35, 'sine', 0.5, 0.3).frequency.exponentialRampToValueAtTime(30, t + 1.8);
  }
  /** 法宝照出原形 */
  _reveal() {
    const t = this.ctx.currentTime, ctx = this.ctx;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(200, t); lp.frequency.exponentialRampToValueAtTime(3200, t + 0.9);
    const g = ctx.createGain(); this._env(g, t, 0.6, 0.18, 1.6);
    lp.connect(g); this._out(g, 0.7);
    [110, 116.5, 155.6, 164.8].forEach((fq) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fq; o.connect(lp); o.start(t); o.stop(t + 2.4); });
    this._noise(t + 0.55, 0.9, 'highpass', 1800, 0.7, 0.12, 0.05, 0.8);
    this._stamp();
  }
  /** 记下疑点 */
  _clue() {
    const t = this.ctx.currentTime;
    this._noise(t, 0.08, 'bandpass', 3000, 1, 0.2, 0.01);
    this._tone(t + 0.04, 1174.7, 0.6, 0.09, 'sine', 0.5);
    this._tone(t + 0.14, 1568, 0.8, 0.07, 'sine', 0.5);
  }
  /** 误判警示 */
  _wrong() {
    const t = this.ctx.currentTime;
    this._tone(t, 98, 0.9, 0.3, 'triangle', 0.4, 0.01);
    this._tone(t, 104, 0.9, 0.25, 'triangle', 0.4, 0.01);
    this._noise(t, 0.15, 'lowpass', 300, 0.7, 0.4, 0.002);
  }
  /** 冥币 */
  _coin() {
    const t = this.ctx.currentTime;
    [0, 0.09].forEach((dt) => [[2093, 0.08], [3150, 0.05], [4850, 0.03]].forEach(([fq, v]) => this._tone(t + dt, fq, 0.35, v, 'sine', 0.3, 0.001)));
  }
}

export const sound = new Sound();
