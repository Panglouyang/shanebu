// 概念图：摆好场面后从真实游戏里截图。用法：npx vite preview --port 4173 & node tools/concept.mjs [编号…]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = new URL('../concept/', import.meta.url).pathname, URL0 = 'http://localhost:4173/';
const b = await chromium.launch(), errs = [];
const open = async (q) => {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 });
  p.on('pageerror', (e) => errs.push(q + ' ' + e.message));
  await p.goto(URL0 + q); await p.waitForSelector('#t-new', { timeout: 30000 }); await p.waitForTimeout(600); return p;
};
const shot = (p, n) => p.screenshot({ path: OUT + n + '.jpg', type: 'jpeg', quality: 92 });
// 开一天，把第一位来客换成指定的人
const cast = async (q, kind, want) => {
  const p = await open(q); await p.click('#t-new'); await p.waitForTimeout(300);
  await p.evaluate(([k, w]) => { const D = dbg.D, day = dbg.G.day; for (let i = 0; i < 4000; i++) { const s = dbg.makeSoul({ day, daily: D.daily }, k); if (Object.entries(w).every(([a, v]) => (typeof v === 'object' ? v.includes(s[a]) : s[a] === v)) && s.docs.transfer && !s.docs.shuifu && !s.docs.shicheng && !s.docs.yaofang) { D.souls[0] = s; break; } } }, [kind, want]);
  return p;
};
const enter = async (p) => { await p.click('#go'); await p.waitForFunction(() => dbg.S && !dbg.S.busy, null, { timeout: 40000 }); };
const typed = (p) => p.evaluate(() => document.querySelector('#transcript').click());
// 结算、归档、典藏共用的存档
const history = (p) => p.evaluate(() => {
  const G = dbg.G, V = { huapi: '扣留异客', jingguai: '扣留异客' };
  const mk = (kind, day, v, w = {}) => { let s; for (let i = 0; i < 3000; i++) { s = dbg.makeSoul({ day, daily: null }, kind); if (Object.entries(w).every(([a, x]) => (Array.isArray(x) ? s[a] >= x[0] && s[a] <= x[1] : s[a] === x)) && !s.tampered) break; } return { day, name: s.regName, from: s.hometown, job: s.job, age: s.age, cause: s.cause, face: s.face, kind: s.kind, points: s.points, deeds: s.deeds, v, ok: true, correct: v, why: '', clues: kind === 'jingguai' ? ['「供称年岁」与「年岁」：年岁前后不一！', '「供称案由」与「案由」：案由前后不一！'] : [], said: s.answers.cause.text }; };
  G.archive = [mk('normal', 7, '善卷', { points: [20, 59] }), mk('normal', 7, '恶卷', { points: [-59, -30] }), mk('huapi', 7, '扣留异客'), mk('normal', 8, '旌善卷', { points: [60, 99] }), mk('normal', 8, '过卷', { points: [-29, -1] }), mk('jingguai', 11, '扣留异客', { job: '绣娘', cause: '山行遇异' })];
});
const J = {
  '01_封面': async () => { const p = await open(''); await shot(p, '01_封面'); },
  '02_核卷问询': async () => { const p = await cast('?day=12&items=1&debug=1', 'maoming', { job: '书生' }); await enter(p); await p.evaluate(() => { const D = dbg.D; dbg.ask('life'); dbg.tryCompare('register.name', 'transfer.name'); }); await p.waitForTimeout(900); await typed(p); await p.waitForTimeout(500); await shot(p, '02_核卷问询'); },
  '03_开馆来信': async () => { const p = await open('?day=10&debug=1'); await p.click('#t-new'); await p.waitForTimeout(700); await shot(p, '03_开馆来信'); },
  '04_观其形貌': async () => { const p = await cast('?day=5&debug=1', 'maoming', { job: ['医者', '匠人'] }); await enter(p); await p.click('#look-btn'); await p.waitForTimeout(600); await shot(p, '04_观其形貌'); },
  '05_人妖奇案_狐女现形': async () => { const p = await cast('?day=14&items=1&debug=1', 'jingguai', { job: '绣娘', tell: 'tail' }); await enter(p); await p.evaluate(() => { dbg.ask('age'); }); await p.waitForTimeout(500); await typed(p); await p.evaluate(() => dbg.tryCompare('answer.age', 'register.age')); await p.evaluate(() => { dbg.useArtifact('zhaoyao'); }); await p.waitForTimeout(1200); await typed(p); await p.waitForTimeout(300); await shot(p, '05_人妖奇案_狐女现形'); },
  '06_特殊支线_沈墨归来': async () => { const p = await open('?day=33&items=1&debug=1&story=pages=2,goldInk'); await p.click('#t-new'); await p.waitForTimeout(300); await p.evaluate(() => { const D = dbg.D; const i = D.souls.findIndex((s) => s.story); D.souls.unshift(D.souls.splice(i, 1)[0]); }); await enter(p); await p.evaluate(() => dbg.ask('past')); await p.waitForTimeout(600); await typed(p); await p.waitForTimeout(700); await shot(p, '06_特殊支线_沈墨归来'); },
  '07_特殊支线_崔司簿夜访': async () => { const p = await open('?day=40&debug=1&story=pages=2,witnesses=4'); await p.click('#t-new'); await p.waitForTimeout(300); await p.evaluate(() => dbg.nightEvent(dbg.events[40], () => {})); await p.waitForTimeout(700); await shot(p, '07_特殊支线_崔司簿夜访'); },
  '08_归卷': async () => { const p = await cast('?day=12&items=1&debug=1', 'normal', { sex: 'f' }); await enter(p); await p.keyboard.press('j'); await p.waitForTimeout(400); await p.click('[data-v="善卷"]'); await p.waitForTimeout(300); await shot(p, '08_归卷'); },
  '09_今日结算': async () => { const p = await open('?day=8&debug=1'); await p.click('#t-new'); await p.waitForTimeout(300); await p.evaluate(() => { const D = dbg.D; const W = [['旌善卷', 1], ['善卷', 1], ['善卷', 1], ['恶卷', 1], ['扣留异客', 1], ['过卷', 1], ['平卷', 0]]; const pick = (v) => { for (;;) { const s = dbg.makeSoul({ day: 8, daily: null }, v === '扣留异客' ? 'huapi' : null); if (v === '扣留异客') return s; const r = { 旌善卷: [60, 99], 善卷: [20, 59], 恶卷: [-59, -30], 过卷: [-29, -1], 平卷: [0, 19] }[v]; if (s.kind === 'normal' && s.points >= r[0] && s.points <= r[1]) return s; } }; D.results = W.map(([v, ok]) => ({ soul: pick(v), verdict: ok ? v : '过卷', correct: v, ok: !!ok })); D.souls.length = 8; dbg.G.totalCorrect = 14; dbg.G.codex.kinds.huapi = { n: 1 }; dbg.endShift(); }); await p.waitForTimeout(700); await shot(p, '09_今日结算'); },
  '10_归档查阅': async () => { const p = await open('?day=12&debug=1'); await p.click('#t-new'); await p.waitForTimeout(300); await history(p); await p.evaluate(() => dbg.openArchive(() => {})); await p.waitForTimeout(700); await shot(p, '10_归档查阅'); },
  '11_案具铺': async () => { const p = await open('?day=26&debug=1'); await p.click('#t-new'); await p.waitForTimeout(300); await p.evaluate(() => { dbg.G.items = { mingjing: 1, huisu: 2 }; dbg.shop('zhaoyao'); }); await p.waitForTimeout(800); await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())); await shot(p, '11_案具铺'); },
  '12_志怪典藏馆': async () => { const p = await open('?day=20&debug=1'); await p.click('#t-new'); await p.waitForTimeout(300); await p.evaluate(() => { dbg.closeModal(); ['huapi', 'nie', 'yingning', 'cuzhi', 'laoshan', 'qingfeng', 'liji', 'ganjiang', 'hanping'].forEach((id, i) => { dbg.G.codex.books[id] = { name: id, day: 5 + i }; }); dbg.openCodex('古籍', 'huapi'); }); await p.waitForTimeout(800); await shot(p, '12_志怪典藏馆'); },
  '13_结局_拨云见日': async () => { const p = await open('?day=50&debug=1&story=momMet,truth,shenmoHeld,ownReg'); await p.click('#t-new'); await p.waitForTimeout(300); await p.evaluate(() => { dbg.G.totalJudged = 612; dbg.G.totalCorrect = 566; dbg.showEnding('dawn_return'); }); await p.waitForTimeout(700); await shot(p, '13_结局_拨云见日'); },
};
const want = process.argv.slice(2), list = Object.keys(J).filter((k) => !want.length || want.some((w) => k.startsWith(w)));
await Promise.all([0, 1, 2, 3].map(async (n) => { for (const k of list.filter((_, i) => i % 4 === n)) await J[k]().catch((e) => errs.push(k + ': ' + e.message.slice(0, 200))); }));
console.log(errs.join('\n') || '无报错'); await b.close();
