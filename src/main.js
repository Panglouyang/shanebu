import { Hall } from './scene.js';
import { makeSoul, correctVerdict, compareFields, buildDocs } from './souls.js';
import { newCodex, codexView, KINDS } from './codex.js';
import { newStory, letterFor, STORY_SOULS, NIGHT_EVENTS, finaleOptions, STORY_ENDINGS } from './story.js';
import { drawDocPortrait, loadSoulAssets } from './portrait.js';
import { sound } from './audio.js';
import { DeskProps } from './props.js';
const soulLook = (s) => ({ job: s.job, tell: s.tell || null, variant: s.id });
import {
  STANDING_RULES, DAILY_RULES, EDICT_SEAL, FAKE_SEALS, ARTIFACTS, PATHS, VERDICTS, cn,
} from './data.js';

// ---------------- 配置 ----------------
const CFG = {
  shiftSeconds: 360,      // 一炷香 = 现实 6 分钟
  questionCost: 5,        // 每次审问消耗香时（秒）
  artifactCost: 5,
  maxQuestions: 3,
  holdCap: 3,             // 候审监名额
  freeErrors: 2,
  lastDay: 50,
};
const SAVE_KEY = 'shanebu-save-v2';
// 调试参数：?day=12 从第 12 天开局；?shift=30 一炷香 30 秒；?force=huapi 首个亡魂为指定伪人
const QS = new URLSearchParams(location.search);
if (QS.get('shift')) CFG.shiftSeconds = +QS.get('shift');
const $ = (s) => document.querySelector(s);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

const hall = new Hall($('#three'));
const props = new DeskProps($('#app'), { onLedger: () => handbook(), onInk: () => openVerdict() });

// ---------------- 状态 ----------------
let G = null;   // 长期状态（存档）
let D = null;   // 当日状态
let S = null;   // 当前亡魂状态

function newGame() {
  return {
    day: 1, life: 60, money: 100, faith: 500,
    items: {}, bribes: [], bribeCount: 0, consecutiveRelease: 0, debtDays: 0,
    totalJudged: 0, totalCorrect: 0, balanceSum: 0, balanceDays: 0,
    story: newStory(),
    codex: newCodex(),
  };
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) { /* 忽略 */ } }
function load() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }

// ---------------- HUD ----------------
function hud() {
  $('#hud-day').textContent = `第${cn(G.day)}日`;
  $('#hud-life').textContent = G.life; $('#hud-life').classList.toggle('low', G.life <= 20);
  $('#hud-money').textContent = G.money; $('#hud-money').classList.toggle('low', G.money < 0);
  $('#hud-faith').textContent = G.faith; $('#hud-faith').classList.toggle('low', G.faith < 300);
  if (D) {
    const t = Math.max(0, Math.ceil(D.timeLeft));
    $('#hud-time').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    $('#hud-time').classList.toggle('low', t < 45);
    $('#hud-queue').textContent = Math.max(0, D.souls.length - D.idx - (S ? 1 : 0));
  }
}
function toast(msg, cls = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + cls; el.innerHTML = msg;
  $('#toast').appendChild(el);
  setTimeout(() => el.remove(), cls === 'warn' ? 6000 : 3300);
  if (cls === 'warn') el.style.animationDuration = '6s';
}

// ---------------- 模态 ----------------
function modal(html, onMount, skin = '') {
  $('#modal').dataset.skin = skin;
  $('#modal-card').className = 'modal-card paper' + (skin === 'verdict' ? ' verdict-card' : '');
  $('#modal-card').innerHTML = html;
  $('#modal').classList.remove('hidden');
  onMount && onMount($('#modal-card'));
}
function closeModal() { $('#modal').classList.add('hidden'); }
const isModalOpen = () => !$('#modal').classList.contains('hidden');

// ---------------- 标题 ----------------
function titleScreen() {
  const saved = load();
  modal(`
    <div class="title-screen">
      <div class="sub">国风志怪 · 身份辨识 · 地府经营</div>
      <div class="big">善恶簿</div>
      <p class="sub">执判官笔，查善恶簿，五十日轮回审亡魂</p>
      <div class="actions">
        <button class="btn primary" id="t-new">新的五十日</button>
        ${saved ? `<button class="btn" id="t-cont">继续 · 第${cn(saved.day)}日</button>` : ''}
      </div>
      <p class="title-help">操作：拖动文书 · 空格进入比对，点两处对不上的字段记为疑点 · J 下判 · H 判官手册</p>
    </div>`, (el) => {
    el.querySelector('#t-new').onclick = () => { sound.init(); sound.startAmbient(); G = newGame(); const q = new URLSearchParams(location.search).get('day'); if (q) { G.day = +q; G.money = 400; } if (QS.get('items')) G.items = Object.fromEntries(ARTIFACTS.map((a) => [a.id, a.consumable ? 3 : 1])); debugStory(); startDay(); };
    const c = el.querySelector('#t-cont'); if (c) c.onclick = () => { sound.init(); sound.startAmbient(); G = saved; G.story = { ...newStory(), ...(G.story || {}) }; G.codex = { ...newCodex(), ...(G.codex || {}) }; startDay(); };
  }, 'title');
}

// 调试：?story=pages=2,goldInk,truth 预设剧情标记
function debugStory() {
  if (!QS.get('story')) return;
  QS.get('story').split(',').forEach((kv) => {
    const [k, v] = kv.split('=');
    G.story[k] = v === undefined ? true : isNaN(+v) ? v === 'true' : +v;
  });
}

// ---------------- 志怪典藏馆：收录 ----------------
function collect(book, id, rec = true) {
  const cx = G.codex || (G.codex = newCodex());
  const first = !cx[book][id];
  if (book === 'kinds') { const old = cx.kinds[id]; cx.kinds[id] = { ...rec, n: (old?.n || 0) + 1 }; }
  else if (first) cx[book][id] = rec;
  if (first) toast(`志怪典藏馆新收录：${{ kinds: KINDS[id]?.name, souls: rec.name || '亡魂', items: rec.name || '法宝', npcs: rec.name || '人物' }[book]}`, 'good');
}

function openCodex(tab = '伪人', sel = null) {
  if (isModalOpen() && !codexOpen && !codexReturn) return;
  const wasRunning = D?.running;
  if (D) D.running = false;
  const v = codexView(G, tab, sel);
  modal(v.html, (el) => {
    v.mount(el, { artIcon, portrait });
    el.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => openCodex(b.dataset.tab));
    el.querySelectorAll('.codex-thumb:not(.locked)').forEach((b) => b.onclick = () => openCodex(tab, b.dataset.id));
    const close = document.createElement('div'); close.className = 'actions';
    close.innerHTML = '<button class="btn primary">合上 <kbd>K</kbd></button>';
    close.querySelector('button').onclick = () => { closeModal(); codexOpen = false; if (codexReturn) { const r = codexReturn; codexReturn = null; r(); return; } if (D && wasRunning) D.running = true; };
    el.appendChild(close);
  });
  codexOpen = true;
}
let codexOpen = false;

// ---------------- 一天 ----------------
function soulsForDay(day) {
  if (day === 1) return 4;
  if (day === 2) return 6;
  return Math.min(18, 6 + Math.floor(day / 4));
}

function startDay() {
  save();
  const day = G.day;
  let daily = null, fake = false, standingToday = STANDING_RULES.filter((r) => r.day === day);
  if (day >= 7) {
    daily = pick(DAILY_RULES);
    fake = day >= 9 && Math.random() < 0.3;
  }
  D = {
    day, daily, dailyValid: !fake, fake, refuted: false, refuteUsed: false,
    seal: fake ? pick(FAKE_SEALS) : EDICT_SEAL,
    souls: [], idx: 0, results: [], timeLeft: CFG.shiftSeconds, running: false, holds: 0,
    usesLeft: Object.fromEntries(Object.entries(G.items).map(([id, lv]) => {
      const a = ARTIFACTS.find((x) => x.id === id);
      return [id, a.consumable ? lv : a.uses + (lv - 1)];
    })),
  };
  const ctx = { day, daily };
  const n = soulsForDay(day);
  for (let i = 0; i < n; i++) D.souls.push(makeSoul(ctx, i === 0 && QS.get('force') ? QS.get('force') : day === 2 && i === 2 ? 'maoming' : null));
  const st = STORY_SOULS[day];
  if (st) D.souls.splice(Math.min(st.at, D.souls.length), 0, Object.assign(st.make(day), { onJudge: st.onJudge }));
  hall.setQueueSize(Math.min(4, D.souls.length));
  props.set(1, CFG.shiftSeconds);
  renderEdict();
  hud();

  const letter = letterFor(G, day);
  if (letter && letter.includes('崔珏</span>')) collect('npcs', 'cui', { name: '崔珏' });
  const ruleHtml = daily
    ? `<p><b>阎王日规：</b>${daily.text}</p><p style="font-size:13px">诏书印信：<b style="color:#a8261b">${D.seal}</b></p>`
    : standingToday.length ? standingToday.map((r) => `<p><b>新增规程：</b>${r.text}</p>`).join('') : '';
  const newItems = ARTIFACTS.filter((a) => a.unlock === day);
  modal(`
    <h2>第${cn(day)}日 · 开堂</h2>
    ${letter ? `<div class="letter-wrap">${letter.includes('崔珏</span>') ? portrait('cui', '崔珏') : ''}<div class="letter${letter.includes('沈墨</span>') ? ' letter-shen' : ''}">${letter}</div></div>` : ''}
    ${ruleHtml}
    ${newItems.length ? `<p>法宝阁新进：${newItems.map((a) => a.name).join('、')}（退堂后可购）</p>` : ''}
    <p style="font-size:13px;color:#6c5638">今日候审亡魂 ${cn(D.souls.length)} 名，一炷香为限。</p>
    <div class="actions"><button class="btn primary" id="go">开堂</button></div>`,
  (el) => { el.querySelector('#go').onclick = () => { sound.play('gong'); sound.startMusic(); D.bells = 0; closeModal(); D.running = true; nextSoul(); }; });
}

function renderEdict() {
  const el = $('#edict');
  const standing = STANDING_RULES.filter((r) => r.day === D.day);
  let text, canRefute = false;
  if (D.daily) { text = D.daily.text; canRefute = !D.refuteUsed; }
  else if (standing.length) text = '新增规程：' + standing.map((r) => r.short).join('；') + '<small class="edict-more">全文见判官手册（H）</small>';
  else text = '依常规审案。';
  el.className = 'paper' + (D.refuted ? ' refuted' : '');
  el.innerHTML = `
    <div class="edict-title">阎王日规 · 第${cn(D.day)}日</div>
    <div class="edict-text">${text}</div>
    <div class="edict-seal">${D.daily ? D.seal : EDICT_SEAL}</div>
    ${canRefute ? '<div class="edict-actions"><button class="btn" id="refute">奏驳此诏</button></div>' : ''}`;
  const r = el.querySelector('#refute');
  if (r) r.onclick = refute;
}

function refute() {
  if (!D.running) return;
  D.refuteUsed = true;
  if (D.fake) {
    D.refuted = true; G.faith += 10;
    toast('奏驳得当：此诏印信有误，乃是伪诏，今日作废。信仰 +10', 'good'); sound.play('clue');
  } else {
    G.life -= 5;
    toast('妄驳真诏！阎王震怒，阴寿 −5', 'bad'); sound.play('wrong');
  }
  renderEdict(); hud();
}

// ---------------- 亡魂 ----------------
async function nextSoul() {
  if (D.timeLeft <= 0 || D.idx >= D.souls.length) return endShift();
  const soul = D.souls[D.idx];
  S = {
    soul, clues: [], clueKeys: new Set(), qLeft: CFG.maxQuestions, asked: new Set(),
    evidence: null, sel: null, bribeOffered: false, bribeTaken: false, busy: true, revealed: null,
  };
  hall.paintSoul(soul.face, soulLook(soul));
  renderDocs(); renderSide();
  finishTyping(); $('#transcript').innerHTML = '';
  say('sys', '一名亡魂飘至案前，递上文书。');
  hud();
  sound.play('whoosh');
  setTimeout(() => sound.play('paper'), 900);
  await hall.soulEnter();
  setBubble(`${soul.kind === 'luosha' ? '' : '我……'}我叫${soul.regName}。`);
  S.busy = false;
}

const fieldsIndex = () => {
  const map = {};
  Object.values(S.soul.docs).forEach((d) => d.fields.forEach((f) => { map[f.key] = f; }));
  Object.values(S.soul.answers).forEach((a) => { (a.fields || (a.field ? [a.field] : [])).forEach((f) => { map[f.key] = f; }); });
  map['register.portrait'] = { key: 'register.portrait', label: '冥籍画像', topic: 'face', cmp: S.soul.regFace };
  map['soul.face'] = { key: 'soul.face', label: '本人形貌', topic: 'face', cmp: S.soul.face };
  return map;
};

function renderDocs() {
  const desk = $('#desk');
  desk.innerHTML = '';
  const docs = Object.entries(S.soul.docs);
  const W = desk.clientWidth, H = desk.clientHeight;
  docs.forEach(([id, d], i) => {
    const el = document.createElement('div');
    el.className = 'doc paper';
    el.dataset.paper = id === 'register' ? 'register' : id === 'ledger' ? 'ledger' : 'transfer';
    const usable = W - 250;   // 右边一列留给香炉、笔砚、善恶簿
    const x = 16 + i * Math.min(272, (usable - 280) / Math.max(1, docs.length - 1 || 1));
    el.style.left = Math.min(x, usable - 264) + 'px';
    el.style.top = (26 + (i % 2) * 18) + 'px';
    
    el.innerHTML = `<h4>${d.title}</h4>` +
      (d.portrait ? '<canvas class="portrait" width="168" height="210" data-key="register.portrait"></canvas>' : '') +
      d.fields.map((f) => `<div class="row"><span class="lab">${f.label}</span><span class="field${d.tampered && G.story.goldInk && f.key === 'ledger.points' ? ' goldink' : ''}" data-key="${f.key}">${f.text}</span></div>`).join('') +
      (d.seal ? `<div class="seal">${d.seal}</div>` : '');
    desk.appendChild(el);
    if (d.portrait) drawDocPortrait(el.querySelector('canvas'), d.portrait);
    makeDraggable(el, desk);
  });
  if (H < 200) desk.style.height = '46%';
}

let zTop = 10;
function makeDraggable(el, bounds) {
  let sx, sy, ox, oy, moved;
  el.addEventListener('pointerdown', (e) => {
    el.style.zIndex = ++zTop;
    if (document.body.classList.contains('comparing') && e.target.closest('[data-key]')) return;
    sx = e.clientX; sy = e.clientY; ox = el.offsetLeft; oy = el.offsetTop; moved = false;
    sound.play('paper', { vol: 0.18 });
    el.setPointerCapture(e.pointerId); el.classList.add('dragging');
    const move = (ev) => {
      moved = true;
      const nx = Math.max(-100, Math.min(bounds.clientWidth - 120, ox + ev.clientX - sx));
      const ny = Math.max(-bounds.offsetTop + 60, Math.min(bounds.clientHeight - 60, oy + ev.clientY - sy));
      el.style.left = nx + 'px'; el.style.top = ny + 'px';
    };
    const up = () => { el.classList.remove('dragging'); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up);
  });
}

function renderSide() {
  // 审问
  const qs = $('#questions'); qs.innerHTML = '';
  $('#q-left').innerHTML = Array.from({ length: CFG.maxQuestions }, (_, i) => `<i class="pip${i < S.qLeft ? ' on' : ''}"></i>`).join('') + `<span>剩 ${S.qLeft} 问</span>`;
  Object.entries(S.soul.answers).forEach(([k, a]) => {
    const b = document.createElement('button');
    b.className = 'qbtn' + (S.asked.has(k) ? ' asked' : ''); b.innerHTML = a.q + (S.asked.has(k) ? '<small>已问</small>' : '');
    if (a.free) b.classList.add('story');
    b.disabled = (!a.free && S.qLeft <= 0) || S.asked.has(k);
    b.onclick = () => ask(k);
    qs.appendChild(b);
  });
  // 疑点
  const ul = $('#clues');
  ul.innerHTML = S.clues.length ? S.clues.map((c) => `<li>${c}</li>`).join('') : '<li class="empty">尚无。比对两处对不上的字段即可记下。</li>';
  $('#clue-count').textContent = S.evidence ? `${S.clues.length} 条 · 已有法宝之证` : `${S.clues.length} 条`;
  // 法宝
  const ar = $('#artifacts'); ar.innerHTML = '';
  const owned = Object.keys(G.items);
  if (!owned.length) ar.innerHTML = '<div class="slot empty">空</div><div class="slot empty">空</div><span class="slot-hint">尚无法宝<br>退堂后可往法宝阁购置</span>';
  owned.forEach((id) => {
    const a = ARTIFACTS.find((x) => x.id === id);
    const b = document.createElement('button');
    b.className = 'slot'; b.title = a.desc; b.innerHTML = `${artIcon(a)}<span class="nm">${a.name}</span><b class="cnt">${D.usesLeft[id] ?? 0}</b>`;
    b.disabled = !(D.usesLeft[id] > 0) || !!S.revealed;
    b.onclick = () => useArtifact(id);
    ar.appendChild(b);
  });
}

// 亡魂说的话，在头边冒一个气泡（只放纯文字，取前 60 字）
function setBubble(html) {
  const b = $('#bubble');
  if (!html) { b.classList.remove('on'); return; }
  const t = document.createElement('div'); t.innerHTML = html;
  const txt = t.textContent.replace(/〔[^〕]*〕/g, '').trim();
  b.textContent = txt.length > 60 ? txt.slice(0, 58) + '……' : txt;
  b.classList.add('on');
}

// 笔录逐字写出：按顺序排队，一行写完再写下一行；点笔录可立即写完
const typeQ = [];
let typing = null;
function say(cls, html) {
  const t = $('#transcript');
  const div = document.createElement('div'); div.className = cls; div.innerHTML = html;
  const nodes = [];
  const w = document.createTreeWalker(div, NodeFilter.SHOW_TEXT);
  // 按钮里的字不逐字写；整行在轮到它之前先隐藏
  for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.parentElement.closest('button')) continue; nodes.push({ n, full: n.textContent }); n.textContent = ''; }
  div.style.visibility = 'hidden';
  t.appendChild(div);
  typeQ.push({ div, nodes, speed: cls === 'q' ? 24 : cls === 'sys' ? 20 : 34 });
  if (!typing) pumpTyping();
  return div;
}
function pumpTyping() {
  const job = typeQ.shift();
  if (!job) { typing = null; return; }
  typing = job;
  job.div.style.visibility = '';
  job.div.classList.add('typing');
  const t = $('#transcript');
  let ni = 0, ci = 0;
  const done = () => { job.div.classList.remove('typing'); typing = null; pumpTyping(); };
  const step = () => {
    if (job.skip || !job.div.isConnected) { job.nodes.forEach((x) => { x.n.textContent = x.full; }); return done(); }
    while (ni < job.nodes.length && ci >= job.nodes[ni].full.length) { ni++; ci = 0; }
    if (ni >= job.nodes.length) return done();
    const x = job.nodes[ni];
    ci++;
    x.n.textContent = x.full.slice(0, ci);
    t.scrollTop = t.scrollHeight;
    const ch = x.full[ci - 1];
    job.timer = setTimeout(step, '，。！？；：…'.includes(ch) ? job.speed * 4 : job.speed);
  };
  step();
}
function finishTyping() {
  [typing, ...typeQ].forEach((j) => { if (j) j.skip = true; });
  if (typing) { clearTimeout(typing.timer); const j = typing; j.nodes.forEach((x) => { x.n.textContent = x.full; }); j.div.classList.remove('typing'); typing = null; }
  while (typeQ.length) { const j = typeQ.shift(); j.div.style.visibility = ''; j.nodes.forEach((x) => { x.n.textContent = x.full; }); }
  const t = $('#transcript'); t.scrollTop = t.scrollHeight;
}
$('#transcript').addEventListener('click', (e) => { if (!e.target.closest('[data-key],button')) finishTyping(); });

function ask(k) {
  if (!S || S.busy) return;
  const a = S.soul.answers[k];
  if (!a.free && S.qLeft <= 0) return;
  if (!a.free) S.qLeft--;
  S.asked.add(k); D.timeLeft -= CFG.questionCost;
  say('q', `判官：${a.say || a.q.replace('问', '') + '？'}`);
  let txt = a.text;
  const fs = a.fields || (a.field ? [a.field] : []);
  fs.forEach((f) => {
    if (txt.includes(f.text)) txt = txt.replace(f.text, `<span class="field" data-key="${f.key}">${f.text}</span>`);
    else txt += ` <span class="field" data-key="${f.key}">〔${f.text}〕</span>`;
  });
  say('a', `亡魂：${txt}`);
  setBubble(a.text);
  if (a.choices) offerChoices(a.choices);
  if (S.soul.bribe && !S.bribeOffered) offerBribe();
  renderSide(); hud();
}

function offerChoices(choices) {
  const list = choices.filter((c) => !c.when || c.when(G));
  if (!list.length) return;
  const div = say('choice', `<div class="q-row">${list.map((c, i) => `<button class="btn" data-c="${i}">${c.label}</button>`).join('')}</div>`);
  div.querySelectorAll('button').forEach((b) => b.onclick = () => {
    const c = list[+b.dataset.c];
    div.remove();
    const m = c.label.match(/^（(.+?)）(.*)$/);
    if (m) { say('sys', `你${m[1]}。`); if (m[2]) say('q', `判官：${m[2]}`); }
    else if (c.label.startsWith('“')) say('q', `判官：${c.label}`);
    else say('sys', `你${c.label}。`);
    c.effect && c.effect(G);
    if (G.story.truth) collect('npcs', 'shenmo', { name: '沈墨' });
    say('sys', c.reply);
    sound.play('chime'); save(); hud();
  });
}

function offerBribe() {
  S.bribeOffered = true;
  const div = say('bribe', `亡魂压低声音：“大人……小人另有冥币 <b>${S.soul.bribe}</b> 贯孝敬，求大人开恩。”
    <div class="q-row" style="margin-top:6px"><button class="btn" data-b="take">收下</button><button class="btn" data-b="no">拒绝</button></div>`);
  div.querySelectorAll('button').forEach((b) => b.onclick = () => {
    if (b.dataset.b === 'take') {
      S.bribeTaken = true; G.money += S.soul.bribe; G.bribeCount++; sound.play('coin');
      if (Math.random() < 0.2) G.bribes.push({ expose: G.day + 1 + Math.floor(Math.random() * 10) });
      say('sys', `你不动声色地收下了冥币。（冥币 +${S.soul.bribe}）`);
    } else say('sys', '你拂袖拒绝。');
    div.querySelector('.q-row').remove(); hud();
  });
}

const REVEAL_TEXT = {
  huapi: '人皮之下，竟是一张青面獠牙的鬼脸！',
  jingguai: '镜中映出一只拖着长尾的狐狸！',
  luosha: '灯影里没有血肉，只有一副弯喙利爪的鸟骨——是罗刹鸟！',
};
const isMonk = (s) => s.job === '道士' || s.job === '僧人';

function useArtifact(id) {
  if (!S || S.busy || !(D.usesLeft[id] > 0)) return;
  const a = ARTIFACTS.find((x) => x.id === id);
  const soul = S.soul, k = soul.kind;
  // 用不上的情形不耗次数
  if (id === 'shicheng' && !isMonk(soul)) { toast('此人并非修行者，师承镜照不出什么。'); return; }
  if (id === 'panguan' && k === 'normal' && !soul.tampered && soul.docs.transfer) { toast('冥籍并无可改之处。'); return; }
  D.usesLeft[id]--; D.timeLeft -= CFG.artifactCost;
  if (a.consumable) { G.items[id]--; if (G.items[id] <= 0) delete G.items[id]; }
  const proof = (msg) => {
    S.evidence = a.name; sound.play('reveal'); hall.shake();
    say('sys', msg); toast(`${a.name}：已得法宝之证`, 'good');
  };
  const nothing = (msg) => { say('sys', msg); sound.play('chime'); };

  if (a.hits && a.hits.includes(k)) {
    if (['huapi', 'jingguai', 'luosha'].includes(k)) {
      S.revealed = k;
      hall.paintSoul(soul.face, { ...soulLook(soul), reveal: k });
      proof(`${a.name}光芒大作——${REVEAL_TEXT[k]}`);
    } else if (id === 'huisu') {
      proof(`香烟缭绕，映出一段记忆：灵堂上供着的牌位，写的正是「${soul.regName}」——他在给自己冒名的那个人上香。`);
    } else if (id === 'huozi') {
      proof('拓本上的火字簿记录与这份移交文书对不上：城隍那天根本没移交过这个人。');
    }
  } else if (id === 'shicheng') {
    if (k !== 'normal') proof('镜中空空如也：此人从未拜过师，所谓修行，全是假借。');
    else if (!soul.docs.shicheng) {
      soul.opt.shicheng = true; rebuildDocs(soul);
      nothing('镜中现出师门谱系，一纸师承路引随之落在案上。');
    } else nothing('镜中师承历历分明，与路引相符。');
  } else if (id === 'tianping') {
    if (soul.tampered) {
      S.weighed = true; sound.play('clue');
      say('sys', `天平沉沉一坠：称得善恶 <b>${soul.realPoints > 0 ? '+' : ''}${soul.realPoints}</b>，簿上却写着 ${soul.points > 0 ? '+' : ''}${soul.points}。此簿被人改过。`);
      toast('善恶天平称出改簿，留府后算两名人证', 'good');
    } else nothing(`天平称得 ${soul.points > 0 ? '+' : ''}${soul.points}，与簿相符。`);
  } else if (id === 'panguan') {
    if (k !== 'normal') {
      soul.opt.transfer = true; rebuildDocs(soul); G.faith -= 15;
      say('sys', '你提笔替他补全了冥籍。笔尖落下时，他嘴角动了一下——你替一个伪人圆了身份。（信仰 −15）'); sound.play('wrong');
    } else if (soul.tampered) {
      soul.points = soul.realPoints; soul.tampered = null; G.story.penFixed = (G.story.penFixed || 0) + 1; rebuildDocs(soul);
      nothing(`你蘸朱砂，把善恶点改回 ${soul.points > 0 ? '+' : ''}${soul.points}。此魂可照常发落了。`);
    } else {
      soul.opt.transfer = true; rebuildDocs(soul);
      nothing('你提笔补录了城隍移交文书。此魂不必再留府了。');
    }
  } else {
    nothing(`${a.name}照过，并无异样。`);
  }
  renderSide(); hud();
}

function rebuildDocs(soul) {
  soul.docs = buildDocs(soul, soul.opt);
  renderDocs();
}

// ---------------- 比对 ----------------
function setCompare(on) {
  document.body.classList.toggle('comparing', on);
  $('#btn-compare').classList.toggle('on', on);
  if (!on && S && S.sel) { document.querySelectorAll('.sel').forEach((e) => e.classList.remove('sel')); S.sel = null; }
}
document.addEventListener('click', (e) => {
  if (!document.body.classList.contains('comparing') || !S || S.busy) return;
  const el = e.target.closest('[data-key]');
  if (!el) return;
  e.preventDefault();
  const key = el.dataset.key;
  if (!S.sel) { S.sel = key; el.classList.add('sel'); return; }
  if (S.sel === key) { el.classList.remove('sel'); S.sel = null; return; }
  tryCompare(S.sel, key);
  document.querySelectorAll('.sel').forEach((x) => x.classList.remove('sel'));
  S.sel = null;
});

/** 比对两处字段，成立就记一条疑点。返回比对结果 */
function tryCompare(ka, kb) {
  const idx = fieldsIndex();
  const a = idx[ka], b = idx[kb];
  const r = compareFields(a, b);
  drawLink(ka, kb, r.ok ? r.msg.replace(/！$/, '') : '相符', r.ok);
  const pair = [a.key, b.key].sort().join('|');
  if (r.ok && !S.clueKeys.has(pair)) {
    S.clueKeys.add(pair);
    const q = (f) => f.label + (f.text != null ? `「${f.text}」` : '');
    S.clues.push(`${q(a)}与${q(b)}：${r.msg}`);
    document.querySelectorAll(`[data-key="${a.key}"],[data-key="${b.key}"]`).forEach((x) => x.classList.add('clue'));
    toast('记下疑点：' + r.msg, 'good'); sound.play('clue');
    say('sys', `【疑点】${r.msg}`);
  } else if (r.ok) toast('此疑点已记下。');
  else toast(r.msg);
  renderSide();
  return r;
}

/** 在两处比对的字段之间拉一条朱线，中间挂一枚结论小匾，几秒后淡去 */
let link = null;   // 当前显示的比对连线：{ ka, kb, bad, sign, tag }

function drawLink(ka, kb, text, bad) {
  clearLink(true);
  const layer = $('#cmp-layer');
  const col = bad ? '#b8361f' : '#6f8f72';
  layer.innerHTML = `<path class="halo"/><path class="ink" stroke="${col}" ${bad ? '' : 'stroke-dasharray="2 7"'}/>
    <g class="ra" fill="none" stroke="${col}" stroke-width="2.2"></g><g class="rb" fill="none" stroke="${col}" stroke-width="2.2"></g>`;
  const tag = document.createElement('div');
  tag.className = 'cmp-tag' + (bad ? '' : ' ok'); tag.textContent = text;
  $('#app').appendChild(tag);
  link = { ka, kb, bad, sign: 0, tag };
  layer.classList.remove('out');
  if (!layoutLink()) return;
  if (bad) {   // 朱笔从一头画到另一头
    const ink = layer.querySelector('.ink'), L = ink.getTotalLength();
    ink.style.strokeDasharray = L; ink.style.strokeDashoffset = L;
    requestAnimationFrame(() => { ink.style.transition = 'stroke-dashoffset .45s ease-out'; ink.style.strokeDashoffset = 0; });
    setTimeout(() => { ink.style.transition = ''; ink.style.strokeDasharray = 'none'; }, 520);
  }
  clearTimeout(drawLink.t);
  drawLink.t = setTimeout(() => clearLink(), 2600);
}

function clearLink(now = false) {
  clearTimeout(drawLink.t);
  if (!link) return;
  const layer = $('#cmp-layer'), old = link;
  link = null;
  old.tag.remove();
  if (now) { layer.innerHTML = ''; return; }
  layer.classList.add('out');
  setTimeout(() => { if (!link) layer.innerHTML = ''; }, 500);
}

/** 按两端当前的位置重画连线（亡魂在漂、文书被拖动时每帧调用）。两端找不到时返回 false */
function layoutLink() {
  if (!link) return false;
  const app = $('#app').getBoundingClientRect();
  // 每一端：亡魂本人的形貌直接指到脸上，其余指到字段边缘，不压住字
  const end = (k) => {
    if (k === 'soul.face') { const h = hall.soulHeadPos(); return { x: h.x - app.left, y: h.y - app.top, r: 34, face: true }; }
    const e = [...document.querySelectorAll(`[data-key="${k}"]`)].find((x) => x.offsetParent);
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2 - app.left, y: r.top + r.height / 2 - app.top, w: r.width / 2, h: r.height / 2 };
  };
  const toEdge = (p, q) => {   // 从 p 的中心朝 q 走到 p 的边框上
    if (p.face) { const d = Math.hypot(q.x - p.x, q.y - p.y) || 1; return [p.x + (q.x - p.x) / d * p.r, p.y + (q.y - p.y) / d * p.r]; }
    const dx = q.x - p.x, dy = q.y - p.y;
    const t = Math.min(p.w / Math.abs(dx || 1e-6), p.h / Math.abs(dy || 1e-6));
    return [p.x + dx * Math.min(1, t), p.y + dy * Math.min(1, t)];
  };
  const A = end(link.ka), Bp = end(link.kb);
  const layer = $('#cmp-layer');
  if (!A || !Bp) { layer.style.visibility = 'hidden'; link.tag.style.visibility = 'hidden'; return false; }
  layer.style.visibility = ''; link.tag.style.visibility = '';
  const [x1, y1] = toEdge(A, Bp), [x2, y2] = toEdge(Bp, A);
  // 弯弧：控制点往法线方向偏出；朝哪边拱只在第一次定下，之后不再翻面
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const bend = Math.min(140, len * 0.22);
  const mid = [(x1 + x2) / 2, (y1 + y2) / 2];
  if (!link.sign) {
    const soul = hall.soulHeadPos(), sx = soul.x - app.left, sy = soul.y - app.top + 160;
    const far = (g) => Math.hypot(mid[0] + g * nx * bend - sx, mid[1] + g * ny * bend - sy);
    link.sign = far(-1) > far(1) ? -1 : 1;
    if (len < 260 && link.sign * ny > 0) link.sign = -link.sign;   // 短线一律往上拱
  }
  const cx = mid[0] + link.sign * nx * bend, cy = mid[1] + link.sign * ny * bend;
  const d = `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`;
  layer.querySelectorAll('path').forEach((pth) => pth.setAttribute('d', d));
  const ring = (p) => (p.face
    ? `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" ${link.bad ? '' : 'stroke-dasharray="4 5"'}/>`
    : `<rect x="${p.x - p.w - 4}" y="${p.y - p.h - 3}" width="${2 * p.w + 8}" height="${2 * p.h + 6}" rx="${p.h + 3}"/>`);
  layer.querySelector('.ra').innerHTML = ring(A);
  layer.querySelector('.rb').innerHTML = ring(Bp);
  // 小匾挂在弧线顶点
  link.tag.style.left = (0.25 * x1 + 0.5 * cx + 0.25 * x2) + 'px';
  link.tag.style.top = (0.25 * y1 + 0.5 * cy + 0.25 * y2) + 'px';
  return true;
}

// ---------------- 观其形貌：把亡魂拉近细看，和冥籍画像并排 ----------------
function openInspect() {
  if (!S || S.busy || isModalOpen()) return;
  const wasRunning = D.running;
  const soul = S.soul;
  modal(`
    <h2>观其形貌</h2>
    <div class="inspect">
      <figure><canvas id="ins-soul" width="300" height="360"></canvas><figcaption>本人</figcaption></figure>
      <figure><canvas id="ins-reg" width="300" height="360"></canvas><figcaption>冥籍画像</figcaption></figure>
    </div>
    <p class="inspect-hint">细看眉眼、胡须、痣、脸型。画皮鬼耳后有缝线；精怪袍底、袖口会露出破绽，罗刹鸟的影子不对。</p>
    <div class="actions">
      <button class="btn" id="ins-close">合上</button>
      <button class="btn primary" id="ins-cmp">比对画像与本人</button>
    </div>`, (el) => {
    // 本人：从立绘贴图里裁出头肩，放大
    const src = hall.soulCanvas;
    const c1 = el.querySelector('#ins-soul').getContext('2d');
    c1.fillStyle = '#16211c'; c1.fillRect(0, 0, 300, 360);
    c1.drawImage(src, 106, 0, 300, 360, 0, 0, 300, 360);
    // 冥籍画像（同一套画法，放大）
    const reg = el.querySelector('#ins-reg');
    drawDocPortrait(reg, soul.regFace);
    el.querySelector('#ins-close').onclick = () => { closeModal(); D.running = wasRunning; };
    el.querySelector('#ins-cmp').onclick = () => { closeModal(); D.running = wasRunning; tryCompare('register.portrait', 'soul.face'); };
  });
  sound.play('paper');
}
$('#look-btn').addEventListener('click', (e) => {
  if (document.body.classList.contains('comparing')) return;   // 比对模式下当字段用
  e.stopPropagation(); openInspect();
});

// ---------------- 下判 ----------------
const VERDICT_HINT = { 天道: '+60 以上', 人道: '+20 ~ +59', 修罗道: '0 ~ +19', 畜生道: '−1 ~ −29', 饿鬼道: '−30 ~ −59', 地狱道: '−60 以下', 留府待审: '', 放行还阳: '', 收押伪人: '' };
function openVerdict() {
  if (!S || S.busy || isModalOpen()) return;
  setCompare(false);
  const canDetain = S.clues.length >= 2 || !!S.evidence;
  let chosen = null;
  modal(`
    <h2>判 书</h2>
    <p style="text-align:center;font-size:13px;color:#6c5638">选定去向，盖印即定案，不可撤回。</p>
    <div class="verdict-grid">
      ${VERDICTS.map((v) => {
        let dis = false, note = VERDICT_HINT[v];
        if (v === '收押伪人') note = canDetain ? '证据已足' : `疑点 ${S.clues.length}/2 · 押错重罚`;
        if (v === '留府待审') { dis = D.holds >= CFG.holdCap; note = `候审监 ${D.holds}/${CFG.holdCap}`; }
        if (v === '放行还阳' && G.day < 6) { dis = true; note = '第六日起'; }
        return `<button data-v="${v}" ${dis ? 'disabled' : ''}>${v}<small>${note}</small></button>`;
      }).join('')}
    </div>
    <div class="actions"><button class="btn" id="v-cancel">再看看</button><button class="btn primary" id="v-ok" disabled>盖 印</button></div>
    <div class="stamp" id="stamp"></div>`, (el) => {
    el.querySelectorAll('.verdict-grid button').forEach((b) => b.onclick = () => {
      el.querySelectorAll('.verdict-grid button').forEach((x) => x.classList.remove('sel'));
      b.classList.add('sel'); chosen = b.dataset.v; el.querySelector('#v-ok').disabled = false;
    });
    el.querySelector('#v-cancel').onclick = closeModal;
    el.querySelector('#v-ok').onclick = () => {
      el.querySelector('#v-ok').disabled = true;
      const st = el.querySelector('#stamp');
      st.textContent = chosen.length > 3 ? chosen.slice(0, 2) + '\n' + chosen.slice(2) : chosen;
      st.style.whiteSpace = 'pre-line';
      st.classList.add('go');
      setTimeout(() => { hall.shake(); sound.play('stamp'); }, 330);
      setTimeout(() => { closeModal(); judge(chosen); }, 800);
    };
  }, 'verdict');
}

function explain(soul, correct) {
  const kindName = { maoming: '冒名顶替者', huapi: '画皮鬼', weizao: '伪造文书者', jingguai: '精怪', luosha: '罗刹鸟' }[soul.kind];
  if (correct === '收押伪人') return `此乃${kindName}，应当收押。`;
  if (correct === '留府待审') {
    if (soul.tampered) return `善恶点 ${soul.points > 0 ? '+' : ''}${soul.points}，事迹却是「${soul.deeds.join('」「')}」，簿或遭篡改，应留府待审。`;
    if (!soul.docs.transfer && G.day >= 3) return '缺城隍移交文书，应留府待审。';
    if (D.daily?.kind === 'remap') return D.daily.text;
    return '按今日日规，缺所需文书，应留府待审。';
  }
  if (correct === '放行还阳') return `享年${cn(soul.age)}未及阳寿${cn(soul.yangshou)}，又非横死，乃误勾之魂，应放行还阳。`;
  let s = `善恶点 ${soul.points > 0 ? '+' : ''}${soul.points}，应入${correct}。`;
  if (D.daily?.kind === 'remap' && D.dailyValid) s += '（已按今日日规改道）';
  return s;
}

async function judge(v) {
  const soul = S.soul;
  S.busy = true;
  const correct = correctVerdict(soul, { day: G.day, daily: D.daily, dailyValid: D.dailyValid });
  const ok = v === correct;
  if (v === '留府待审') D.holds++;
  D.results.push({ soul, verdict: v, correct, ok, bribe: S.bribeTaken });
  if (soul.tampered) { if (v === '留府待审') G.story.witnesses += S.weighed ? 2 : 1; else if (v !== '收押伪人') G.story.tamperPassed++; }
  soul.onJudge && soul.onJudge(G, v);
  if (soul.kind !== 'normal' && v !== '收押伪人') G.consecutiveRelease++;
  else if (soul.kind !== 'normal') G.consecutiveRelease = 0;
  setBubble(null); clearLink(true);
  sound.play('whoosh', { dark: v === '地狱道' || v === '收押伪人' });
  await hall.soulExit(v);
  // 典藏馆
  if (v === '收押伪人' && soul.kind !== 'normal') collect('kinds', soul.kind, { face: soul.face, regFace: soul.regFace, job: soul.job, seal: soul.sealCounty });
  if (soul.story) collect('souls', soul.story, { face: soul.face, name: soul.name });
  if (correct === '放行还阳' && v === '放行还阳') collect('souls', 'wugou', { face: soul.face, name: soul.name });
  if (soul.tampered && v === '留府待审') collect('souls', 'tamper', { face: soul.face, name: soul.name });
  if (!ok) {
    sound.play('wrong');
    const n = D.results.filter((r) => !r.ok).length;
    const pen = n > CFG.freeErrors ? `本日第${cn(n)}次误判，结算时扣罚。` : `本日第${cn(n)}次误判，暂且警示。`;
    let why = explain(soul, correct);
    if (v === '收押伪人' && soul.kind === 'normal') why = '此魂并非伪人，乃是冤押！结算时重罚。 ' + why;
    if (D.fake && !D.refuted && D.daily) why += ' 另：今日诏书印信有误，乃是伪诏，不应遵从。';
    toast(`<b>阴律司警示</b><br>判为「${v}」有误。${why}<br><small>${pen}</small>`, 'warn');
  }
  S = null;
  D.idx++;
  $('#desk').innerHTML = '';
  finishTyping(); $('#transcript').innerHTML = '';
  nextSoul();
}

// ---------------- 退堂结算 ----------------
function endShift() {
  sound.stopMusic(); sound.play('gong');
  D.running = false; S = null; setCompare(false);
  finishTyping(); $('#desk').innerHTML = ''; $('#transcript').innerHTML = ''; $('#clues').innerHTML = ''; $('#questions').innerHTML = ''; $('#artifacts').innerHTML = '';
  hall.setQueueSize(0);
  D.idx = D.souls.length;
  $('#edict .edict-actions')?.remove();
  const R = D.results;
  const correct = R.filter((r) => r.ok);
  const wrong = R.filter((r) => !r.ok);
  const caught = correct.filter((r) => r.verdict === '收押伪人').length;
  const released = R.filter((r) => r.soul.kind !== 'normal' && r.verdict !== '收押伪人').length;
  const lines = [];
  const add = (label, money = 0, life = 0, faith = 0) => { lines.push({ label, money, life, faith }); G.money += money; G.life += life; G.faith += faith; };

  add(`正确裁决 ${correct.length} 件`, (correct.length - caught) * 5 + caught * 15, Math.min(8, correct.length), correct.length * 2);
  if (caught) lines.push({ label: `　其中识破伪人 ${caught} 名（每名 +15 冥币）`, money: 0, life: 0, faith: 0 });
  let warned = 0;
  wrong.forEach((r) => {
    // 把良魂当伪人收押：冤案，不在警示额度内，信仰损失更重
    if (r.verdict === '收押伪人' && r.soul.kind === 'normal') {
      add(`冤押良魂：${r.soul.name}（应${r.correct}）`, -15, -6, -15);
      return;
    }
    const punished = warned++ >= CFG.freeErrors;
    const isRelease = r.soul.kind !== 'normal';
    add(`误判：${r.soul.name}（判${r.verdict}，应${r.correct}）${punished ? '' : ' · 警示'}`,
      punished ? -10 : 0, punished ? (isRelease ? -6 : -4) : 0, -5);
  });
  // 六道平衡
  const cats = VERDICTS;
  const cnt = (arr) => Object.fromEntries(cats.map((c) => [c, arr.filter((x) => x === c).length]));
  let balance = 1;
  if (R.length) {
    const a = cnt(R.map((r) => r.verdict)), t = cnt(R.map((r) => r.correct));
    balance = 1 - 0.5 * cats.reduce((s, c) => s + Math.abs(a[c] - t[c]) / R.length, 0);
  }
  G.balanceSum += balance; G.balanceDays++;
  if (balance < 0.5) add(`六道失衡（${Math.round(balance * 100)}%），天象异变`, 0, -5, -10);
  // 轮回效率
  const eff = D.souls.length ? R.length / D.souls.length : 1;
  if (eff < 0.6) add(`轮回效率低（${Math.round(eff * 100)}%），亡魂积压`, 0, 0, -10);
  // 开销
  add('灵差薪资', -20); add('香火', -10);
  // 受贿揭发
  G.bribes.filter((b) => b.expose === G.day).forEach(() => add('阴律司巡查：受贿事发', 0, 0, -50));
  G.bribes = G.bribes.filter((b) => b.expose > G.day);
  // 欠薪
  if (G.money < 0) { G.debtDays++; if (G.debtDays >= 2) add('欠薪多日，灵差怠工', 0, -5, 0); } else G.debtDays = 0;
  G.life = Math.min(100, G.life); G.faith = Math.max(0, Math.min(1000, G.faith));
  G.totalJudged += R.length; G.totalCorrect += correct.length;
  hud();

  const ending = checkEnding(false);
  // 账簿左页：本日审判；右页：阴寿、信仰、六道去向、开支
  const sign = (n) => (n > 0 ? '+' : '') + n;
  const sum = (k) => lines.reduce((t, l) => t + (l[k] > 0 ? l[k] : 0), 0);
  const costs = lines.filter((l) => l.money < 0 || l.life < 0 || l.faith < 0);
  const wrongN = R.filter((r) => !r.ok).length;
  // 六道去向重心：0 天道 … 5 地狱道
  const idx = (arr) => { const xs = arr.map((v) => PATHS.indexOf(v)).filter((i) => i >= 0); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null; };
  const lean = idx(R.map((r) => r.verdict)), should = idx(R.map((r) => r.correct));
  const mark = (i, hollow) => (i == null ? '' : `<b style="left:${((i + 0.5) / 6) * 100}%;${hollow ? 'background:transparent;box-shadow:0 0 0 2px var(--ink)' : ''}"></b>`);
  const row = (ico, lbl, val, neg) => `<div class="ledger-row"><span class="ico">${ico}</span><span class="lbl">${lbl}</span><span class="val${neg ? ' neg' : ''}">${val}</span></div>`;
  modal(`
    <h2>第${cn(G.day)}日 · 班次结算</h2>
    <div class="ledger">
      <div class="ledger-page">
        ${row('判', '审判准确率', `${R.length ? Math.round(correct.length / R.length * 100) : 100}%`, R.length && correct.length / R.length < 0.8)}
        ${row('过', '过堂亡魂', `${R.length} / ${D.souls.length}`, eff < 0.6)}
        ${row('伪', '识破伪人', `${caught} 名`)}
        ${released ? row('漏', '放走伪人', `${released} 名`, true) : ''}
        ${wrongN ? row('误', '误判', `${wrongN} 件`, true) : ''}
        ${row('币', '冥币所得', `+${sum('money')}`)}
        <div class="ledger-notes">${lines.filter((l) => !costs.includes(l) || l.label.startsWith('误判') || l.label.startsWith('冤押')).map((l) => {
          const m = l.label.match(/^(误判|冤押良魂)：(.+?)（(.+)）(.*)$/);
          const lbl = m ? `<b>${m[1]}</b> ${m[2]}<small>${m[3]}${m[4]}</small>` : l.label;
          const eff = [l.money && `冥币 ${sign(l.money)}`, l.life && `阴寿 ${sign(l.life)}`, l.faith && `信仰 ${sign(l.faith)}`].filter(Boolean).join(' ');
          return `<div class="note"><span class="lbl">${lbl}</span><span class="eff${l.money < 0 || l.life < 0 || l.faith < 0 ? ' neg' : ''}">${eff}</span></div>`;
        }).join('')}</div>
      </div>
      <div class="ledger-page">
        <div class="bar-head">阴寿<small>${G.life} / 100</small></div>
        <div class="bar"><i style="width:${Math.max(0, G.life)}%"></i></div>
        <div class="bar-head">信仰<small>${G.faith} / 1000</small></div>
        <div class="bar"><i style="width:${G.faith / 10}%;background:linear-gradient(#c9a45c,#8a6d3a)"></i></div>
        <div class="bar-head">六道去向<small>平衡 ${Math.round(balance * 100)}%</small></div>
        <div class="bar six"><span></span><span></span><span></span><span></span><span></span><span></span>${mark(should, true)}${mark(lean)}</div>
        <div class="bar-legend"><span>天</span><span>人</span><span>修罗</span><span>畜</span><span>饿鬼</span><span>地狱</span></div>
        ${costs.filter((l) => !l.label.startsWith('误判') && !l.label.startsWith('冤押')).map((l) => `<div class="ledger-row minor"><span class="lbl">${l.label}</span><span class="val neg">${[l.money && `冥币 ${sign(l.money)}`, l.life && `阴寿 ${sign(l.life)}`, l.faith && `信仰 ${sign(l.faith)}`].filter(Boolean).join(' ')}</span></div>`).join('')}
        <div class="ledger-row"><span class="lbl">结余冥币</span><span class="val${G.money < 0 ? ' neg' : ''}">${G.money}</span></div>
      </div>
    </div>
    <div class="actions"><button class="btn primary" id="next">${ending ? '……' : '入夜'}</button></div>`,
  (el) => el.querySelector('#next').onclick = () => (ending === 'finale' ? showFinale() : ending ? showEnding(ending) : night()), 'night');
}

function night() {
  const ev = NIGHT_EVENTS[G.day];
  if (ev && !G.story['night' + G.day]) return nightEvent(ev, () => { G.story['night' + G.day] = true; save(); night(); });
  shop();
}

function nightEvent(ev, done) {
  if (ev.npc) collect('npcs', ev.npc[0], { name: ev.npc[1] });
  const list = ev.choices.filter((c) => !c.when || c.when(G));
  const who = ev.npc ? portrait(ev.npc[0], ev.npc[1]) : '';
  modal(`<h2>夜 · ${ev.title}</h2><div class="letter-wrap">${who}<div class="letter">${ev.text(G)}</div></div>
    <div class="actions">${list.map((c, i) => `<button class="btn${i ? '' : ' primary'}" data-c="${i}">${c.label}</button>`).join('')}</div>`,
  (el) => el.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => {
    const c = list[+b.dataset.c];
    c.effect && c.effect(G); hud(); sound.play('paper');
    modal(`<h2>夜 · ${ev.title}</h2><div class="letter-wrap">${who}<div class="letter">${c.result(G)}</div></div>
      <div class="actions"><button class="btn primary" id="ok">继续</button></div>`, (e2) => { e2.querySelector('#ok').onclick = done; }, 'night');
  }), 'night');
}

const MENGPO_LINES = [
  '判官大人又来了？汤是不卖给你的，法宝倒有几件。',
  '这几件宝贝都有来历，书上写着呢。贵是贵了些，总比判错了强。',
  '夜深了，喝口热的？……哦，你还不能喝。',
  '崔府君前几日也来过，买了一盒朱砂。掺金的那种。',
];
function shop(selId = null) {
  collect('npcs', 'mengpo', { name: '孟婆' });
  const avail = ARTIFACTS.filter((a) => a.unlock <= G.day);
  const soon = ARTIFACTS.filter((a) => a.unlock > G.day).slice(0, 2);
  const line = G.day >= 26 && G.story.goldInk ? MENGPO_LINES[3] : MENGPO_LINES[G.day % 3];
  const priceOf = (a) => {
    const lv = G.items[a.id] || 0;
    if (a.consumable) return { lv, price: a.price, label: `买一根 · ${a.price}`, dis: G.money < a.price, info: lv ? `余 ${lv} 根` : '未购' };
    const price = lv === 0 ? a.price : a.price * lv;
    return { lv, price, label: lv === 0 ? `购置 · ${price}` : lv >= 3 ? '已满级' : `升级 · ${price}`, dis: lv >= 3 || G.money < price,
      info: lv ? `${lv} 级 · 每日 ${a.uses + lv - 1} 次` : `每日 ${a.uses} 次` };
  };
  const sel = avail.find((a) => a.id === selId) || avail[0];
  let detail = '<p style="text-align:center">法宝阁尚未开张（第五日起）。</p>';
  if (sel) {
    const p = priceOf(sel);
    detail = `<h3>${sel.name}</h3><div class="pic">${artIcon(sel, 88)}</div>
      <dl><dt>类型</dt><dd>${sel.consumable ? '消耗品' : '法器'} · ${p.info}</dd>
      <dt>效果</dt><dd>${sel.desc}</dd><dt>出处</dt><dd>${sel.src}</dd></dl>
      <div class="buy"><button class="btn primary" data-buy="${sel.id}" data-p="${p.price}" ${p.dis ? 'disabled' : ''}>${p.label}</button></div>`;
  }
  modal(`
    <h2>法宝阁</h2>
    <div class="npc-row">${portrait('mengpo', '孟婆')}<div class="npc-say"><b>孟婆</b>${line}</div></div>
    <p style="text-align:center">冥币 <b>${G.money}</b></p>
    <div class="shop">
      <div class="shop-tags">
        ${avail.map((a) => `<div class="shop-tag${a === sel ? ' sel' : ''}" data-sel="${a.id}">${artIcon(a, 56)}${a.name}<small>${priceOf(a).info}</small></div>`).join('')}
        ${soon.map((a) => `<div class="shop-tag locked"><span class="art-glyph">?</span>${a.name}<small>第${cn(a.unlock)}日进货</small></div>`).join('')}
      </div>
      <div class="frame-paper shop-detail">${detail}</div>
    </div>
    <div class="actions"><button class="btn" id="codex">志怪典藏馆</button><button class="btn primary" id="sleep">就寝 · 进入第${cn(G.day + 1)}日</button></div>`,
  (el) => {
    el.querySelectorAll('[data-sel]').forEach((t) => t.onclick = () => { sound.play('paper'); shop(t.dataset.sel); });
    const b = el.querySelector('[data-buy]');
    if (b) b.onclick = () => {
      G.money -= +b.dataset.p; G.items[b.dataset.buy] = (G.items[b.dataset.buy] || 0) + 1; sound.play('coin');
      collect('items', b.dataset.buy, { name: sel.name }); hud(); shop(sel.id);
    };
    el.querySelector('#codex').onclick = () => { codexReturn = () => shop(sel?.id); openCodex(); };
    el.querySelector('#sleep').onclick = () => { G.day++; startDay(); };
  }, 'night');
}
let codexReturn = null;

// 法宝图标：缺图时退回朱印字
function artIcon(a, size = 0) {
  const st = size ? ` style="width:${size}px;height:${size}px"` : '';
  return `<img class="art-icon" src="./assets/icons/${a.id}.webp" alt=""${st} onerror="this.outerHTML='<span class=&quot;art-glyph&quot;${size ? ` style=&quot;width:${size}px;height:${size}px&quot;` : ''}>${a.name[0]}</span>'">`;
}

// 人物立绘：缺图时退回一枚名字印
function portrait(id, name, cls = '') {
  return `<div class="npc ${cls}"><img src="./assets/characters/${id}.webp" alt="${name}" onerror="this.parentNode.classList.add('missing');this.remove()"><span class="npc-seal">${name}</span></div>`;
}

// ---------------- 结局 ----------------
function checkEnding(final) {
  if (G.life <= 0) return G.bribeCount >= 3 ? 'fall' : 'decline';
  if (G.consecutiveRelease >= 5 && G.faith < 300) return 'infiltrate';
  if (G.day >= CFG.lastDay && !final) return 'finale';
  if (final) {
    const acc = G.totalJudged ? G.totalCorrect / G.totalJudged : 0;
    const bal = G.balanceDays ? G.balanceSum / G.balanceDays : 0;
    if (acc >= 0.95 && bal >= 0.9 && G.faith >= 800) return 'glory';
    if (G.bribeCount === 0) return 'lone';
    return 'clerk';
  }
  return null;
}
const ENDINGS = {
  fall: ['堕入轮回', '阴寿耗尽，受贿之事又被翻出。你被剥去判官之职，打入畜生道。'],
  decline: ['地府衰微', '阴寿耗尽，轮回堵塞。第十殿被裁撤，你的名字从冥籍上悄然消失。'],
  infiltrate: ['伪人渗透', '伪人一个接一个从你案前走过。等你察觉时，连灵差都已换了面孔。'],
  glory: ['地府全盛', '五十日期满，第十殿公正之名远播人间，香火鼎盛。阎王命你转为正式判官。'],
  lone: ['孤胆判官', '五十日里你一文不取。地府未必因你而兴，但你问心无愧。'],
  clerk: ['循吏卸任', '五十日期满，功过相抵。你交还判官笔，等待自己的那一场审判。'],
};
function showFinale() {
  const opts = finaleOptions(G);
  const st = G.story;
  modal(`<h2>终审 · 阎王临殿</h2>
    <div class="letter">第五十日，退堂鼓响过三通。阎王的仪仗停在第十殿外，${st.handed ? '崔珏立在阶下，朝你微微颔首。' : '崔珏立在阎王身侧，面上看不出喜怒。'}阎王问：“周文书，五十日期满，你有何话说？”</div>
    <p style="font-size:13px;color:#6c5638;text-align:center">卷宗：沈墨残页 ${st.pages} · 改簿人证 ${st.witnesses}${st.shenmoHeld ? ' · 沈墨在候审监' : ''}${st.truth ? ' · 沈墨证词' : ''}${st.ticketProof ? ' · 勾魂票金粉' : ''}</p>
    <div class="finale">${opts.map((o) => `<button class="btn${o.ok && o.id === 'expose' ? ' primary' : ''}" data-f="${o.id}" ${o.ok ? '' : 'disabled'}>${o.label}${o.why ? `<small>${o.why}</small>` : ''}</button>`).join('')}</div>`,
  (el) => el.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => {
    const f = b.dataset.f;
    sound.play('gong');
    if (f === 'expose') {
      modal(`<h2>终审 · 阎王临殿</h2><div class="letter">${st.truth ? '沈墨' : '你'}将证物一一呈上。阎王命人取来善恶簿，灯下一照，金粉朱批历历在目。崔珏跪倒在地。<br>阎王转向你：“你的冥籍，本王准你改。还阳，还是留下？”</div>
        <div class="finale"><button class="btn primary" data-g="dawn_return">还阳</button><button class="btn" data-g="dawn_stay">留在第十殿</button></div>`,
      (e2) => e2.querySelectorAll('[data-g]').forEach((x) => x.onclick = () => showEnding(x.dataset.g)), 'night');
    } else if (f === 'return') showEnding('return_quiet');
    else if (f === 'stay') showEnding('accomplice');
    else showEnding(checkEnding(true));
  }), 'night');
}

function showEnding(id) {
  const e = ENDINGS[id] || STORY_ENDINGS[id];
  const t = e[0], txt = typeof e[1] === 'function' ? e[1](G) : e[1];
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* 忽略 */ }
  modal(`<div class="title-screen"><div class="sub">结局</div><div class="big" style="font-size:44px">${t}</div><p>${txt}</p>
    <p style="font-size:13px;color:#6c5638">撑过 ${G.day} 日 · 共审 ${G.totalJudged} 魂 · 准确率 ${G.totalJudged ? Math.round(G.totalCorrect / G.totalJudged * 100) : 0}%</p>
    <div class="actions"><button class="btn primary" id="again">再来一次</button></div></div>`,
  (el) => el.querySelector('#again').onclick = () => titleScreen());
}

// ---------------- 判官手册 ----------------
function handbook() {
  if (isModalOpen()) return;
  const wasRunning = D?.running;
  const tabs = {
    规程: () => STANDING_RULES.filter((r) => r.day <= G.day).map((r, i) => `<p>${cn(i + 1)}、${r.text}</p>`).join(''),
    六道: () => `<table><tr><th>善恶点</th><th>去向</th></tr>${[['+60 以上', '天道'], ['+20 ~ +59', '人道'], ['0 ~ +19', '修罗道'], ['−1 ~ −29', '畜生道'], ['−30 ~ −59', '饿鬼道'], ['−60 以下', '地狱道']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>
      <p style="font-size:13px">横死者：溺水、坠马、刀兵、火厄。寿终、病故、疫病不算横死。</p>`,
    印信: () => `<p>阎王真诏之印：<b style="color:#a8261b;border:2px solid #a8261b;padding:2px 6px">${EDICT_SEAL}</b>（一字不差）</p>
      <p>城隍移交文书之印：<b>某县城隍之印</b>，县名须与冥籍籍贯相同。</p>
      <p>移交日：亡魂卒后数日内由城隍移交，不会早于卒日。</p>`,
    伪人: () => {
      const list = [[2, '冒名顶替者', '冥籍画像与本人形貌不符（眉、眼、须、痣）；名字与别的文书差一个字。']];
      if (G.day >= 4) list.push([4, '画皮鬼', '文书无懈可击，但审问时说错自己的籍贯、年岁或死因；细看耳后有缝线。冥镜可照出原形。'], [4, '伪造文书者', '城隍印的县名与籍贯不符；或移交日早于卒日。']);
      if (G.day >= 10) list.push([10, '精怪', '年岁说得离谱，死因对不上；袍底露出狐尾，或袖口伸出枯枝般的手。照妖镜可照出原形。']);
      if (G.day >= 30) list.push([30, '罗刹鸟', '文书与供词几乎滴水不漏，只有善恶簿上名字差一个字；细看地上，影子是鸟兽形。只有照骨灯照得出原形。']);
      return list.map(([, n, d]) => `<p><b>${n}</b>：${d}</p>`).join('') + '<p style="font-size:13px">比对：按空格进入比对，先后点两处同类的字段（姓名、籍贯、年岁、死因、日期、画像与形貌、善恶点与事迹），对不上即记为疑点。</p>';
    },
    卷宗: () => {
      const st = G.story;
      const rows = [];
      if (st.metZhouWen) rows.push('钱塘老郎中周文：本该去年被勾，被勾走的却是“周文书”。');
      if (st.pages >= 1) rows.push('沈墨残页一：簿房摘页的善恶点与事迹常对不上，他暗记了七人。');
      if (st.goldInk) rows.push('沈墨残页二：改簿之笔，朱砂里掺金粉。只有一个人的笔掺。');
      if (G.day >= 16) rows.push(`候审监中的改簿亡魂：${st.witnesses} 名${st.handed ? '（已交给崔珏）' : ''}；按改过的善恶点放走：${st.tamperPassed} 名。`);
      if (st.qianHeld) rows.push('江宁钱满仓：自称每年给崔府君烧三车冥钞。已留府。');
      if (st.envoy) rows.push(st.envoyTestimony ? '西方使者：崔珏也向西方地狱卖过名额，他愿意作证。' : '西方使者来访过第十殿。');
      if (st.truth) rows.push('沈墨证词：崔珏收钱改簿，改了沈墨的簿；勾魂票上的“书”字是崔珏所添。');
      else if (st.shenmoHeld) rows.push('山阴老道士沈默：似曾坐过这张案。已留府。');
      if (st.momMet) rows.push('母亲周王氏：已相认，去了人道。');
      if (st.ownReg) rows.push(`你自己的冥籍：阳寿六十二，享年二十四。${st.ticketProof ? '勾魂票“书”字的朱砂里有金粉。' : ''}`);
      return rows.length ? rows.map((r) => `<p>· ${r}</p>`).join('') : '<p style="color:#6c5638">尚无可记之事。</p>';
    },
  };
  let cur = '规程';
  const render = () => modal(`<h2>判官手册</h2>
    <div class="tabs">${Object.keys(tabs).map((k) => `<button class="btn ${k === cur ? 'on' : ''}" data-t="${k}">${k}</button>`).join('')}</div>
    ${tabs[cur]()}
    <div class="actions"><button class="btn primary" id="hb-close">合上 <kbd>H</kbd></button></div>`, (el) => {
    el.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { cur = b.dataset.t; render(); });
    el.querySelector('#hb-close').onclick = () => { closeModal(); handbookOpen = false; };
  });
  handbookOpen = true; render();
  return wasRunning;
}
let handbookOpen = false;

// ---------------- 输入 ----------------
$('#btn-compare').onclick = () => setCompare(!document.body.classList.contains('comparing'));
$('#btn-verdict').onclick = openVerdict;
$('#btn-handbook').onclick = handbook;
$('#btn-codex').onclick = () => openCodex();
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') { toggleSound(); return; }
  if (e.code === 'KeyK') { if (codexOpen) { $('#modal-card .actions:last-child button')?.click(); } else if (!isModalOpen()) openCodex(); return; }
  if (e.code === 'KeyH') { if (handbookOpen) { closeModal(); handbookOpen = false; } else handbook(); return; }
  if (isModalOpen()) return;
  if (e.code === 'Space') { e.preventDefault(); setCompare(!document.body.classList.contains('comparing')); }
  if (e.code === 'KeyJ') openVerdict();
  if (e.code === 'Escape') setCompare(false);
});

// ---------------- 主循环（计时、形貌按钮位置） ----------------
let last = performance.now();
function loop(now) {
  const dt = (now - last) / 1000; last = now;
  if (D && D.running) {
    D.timeLeft -= dt;
    hall.setIncense(Math.max(0, D.timeLeft / CFG.shiftSeconds));
    props.set(D.timeLeft / CFG.shiftSeconds, D.timeLeft);
    // 香将尽：剩一分钟、半分钟各摇一次铃
    const bellAt = [60, 30];
    if (D.bells < 2 && D.timeLeft <= bellAt[D.bells]) { D.bells++; sound.play('bell'); }
    if (D.timeLeft <= 0 && S && !S.busy && !isModalOpen()) {
      // 香燃尽：当前亡魂不再受理
      toast('香已燃尽，退堂！', 'bad');
      hall.soulExit('留府待审');
      S = null; endShift();
    } else if (D.timeLeft <= 0 && !S) endShift();
    if (Math.floor(D.timeLeft) !== Math.floor(D.timeLeft + dt)) hud();
  }
  const lb = $('#look-btn');
  if (S && !S.busy) {
    const p = hall.soulScreenPos();
    lb.style.display = p.visible ? 'block' : 'none';
    // 亡魂会上下漂，按钮别跟着抖（抖动的按钮很难点中）：只在挪动超过 12px 时才跟过去
    const ox = parseFloat(lb.style.left) || 0, oy = parseFloat(lb.style.top) || 0;
    if (Math.abs(p.x - ox) > 12 || Math.abs(p.y - oy) > 12) {
      lb.style.left = Math.round(p.x) + 'px'; lb.style.top = Math.round(p.y + 30) + 'px';
      const bb = $('#bubble'); bb.style.left = Math.round(p.x + 8) + 'px'; bb.style.top = Math.round(p.y - 70) + 'px';
    }
  } else lb.style.display = 'none';
  if (link) layoutLink();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

hall.setIncense(1);
loadSoulAssets().then(titleScreen);

// ---------------- 声音 ----------------
function toggleSound() { sound.init(); sound.cycleMode(); $('#btn-sound').textContent = sound.modeLabel; }
$('#btn-sound').textContent = sound.modeLabel;
$('#btn-sound').onclick = (e) => { e.currentTarget.blur(); toggleSound(); };
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('button');
  if (b && !b.disabled && b.id !== 'v-ok') sound.play('click');
});
if (QS.get('debug')) window.sound = sound;
