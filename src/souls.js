// 当事人生成与“真相”判定
import {
  SURNAMES, GIVEN, LOOKALIKE, COUNTIES, CAUSES, JOBS, GOOD_DEEDS, BAD_DEEDS,
  HOLD, RELEASE, DETAIN, pathByPoints, dateWord, dateNum, cn,
} from './data.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
let uid = 0;

// 女子取名用字
const GIVEN_F = '兰芳秀英华玉春云若娘翠莲月珍凤梅婉淑'.split('');
function makeName(sex = 'm') {
  const P = sex === 'f' ? GIVEN_F : GIVEN;
  const g = chance(0.5) ? pick(P) : pick(P) + pick(P);
  return pick(SURNAMES) + g;
}
function alterName(name) {
  // 改一个字为近形/近音字
  const chars = name.split('');
  for (let i = chars.length - 1; i >= 1; i--) {
    if (LOOKALIKE[chars[i]]) { chars[i] = LOOKALIKE[chars[i]]; return chars.join(''); }
  }
  chars[chars.length - 1] = pick(GIVEN.filter((c) => c !== chars[chars.length - 1]));
  return chars.join('');
}
function otherCounty(c) { return pick(COUNTIES.filter((x) => x !== c)); }
function addDays(dt, n) {
  // 一年按 12 个月 × 30 日计，钳制在同一年内
  const k = Math.max(1, Math.min(360, (dt.m - 1) * 30 + dt.d + n));
  return { m: Math.floor((k - 1) / 30) + 1, d: ((k - 1) % 30) + 1 };
}

export function makeFace(job, age, n) {
  return {
    head: `${job.key}_0${n}`, v: rnd(0, 3),   // 头像资源 {head}_{v}.webp
    shape: rnd(0, 2), brow: rnd(0, 2), eye: rnd(0, 2),
    beard: job.sex === 'm' && age > 22 ? rnd(0, 2) : 0,
    mole: rnd(0, 2), hat: job.hat, robe: rnd(0, 5), old: age > 55,
  };
}
function alterFace(f, day) {
  const g = { ...f };
  // 头像：前几日换成同职业的另一人（易辨），之后只换一处细节的改动版（难辨）
  if (day <= 6) g.head = g.head.replace(/_0(\d)$/, (m, n) => '_0' + (n === '1' ? 2 : 1));
  else g.v = (g.v + rnd(1, 3)) % 4;
  const keys = ['brow', 'mole', 'eye', 'shape'];
  if (f.beard !== undefined && f.hat !== 'bun') keys.push('beard');
  const k1 = pick(keys);
  g[k1] = (g[k1] + rnd(1, 2)) % 3;
  const k2 = pick(keys.filter((k) => k !== k1));
  g[k2] = (g[k2] + rnd(1, 2)) % 3;
  return g;
}

function pointsForPath() {
  const r = Math.random();
  if (r < 0.1) return rnd(60, 95);
  if (r < 0.45) return rnd(20, 59);
  if (r < 0.6) return rnd(0, 19);
  if (r < 0.75) return rnd(-29, -1);
  if (r < 0.88) return rnd(-59, -30);
  return rnd(-95, -60);
}
function deedsFor(p) {
  const g = [...GOOD_DEEDS].sort(() => Math.random() - 0.5);
  const b = [...BAD_DEEDS].sort(() => Math.random() - 0.5);
  // 善恶点 ≥20 两条皆善，<0 两条皆恶，其间一善一恶——这样“善恶点与事迹相悖”才能作为改簿的破绽
  if (p >= 20) return [g[0], g[1]];
  if (p >= 0) return chance(0.5) ? [g[0], b[0]] : [b[0], g[0]];
  return [b[0], b[1]];
}

const CAUSE_TALK = {
  到期核卷: '约期到了，照例来馆里核一次卷。',
  旧事申说: '有桩旧事压在心里多年，想来馆里说个明白。',
  迁籍立卷: '举家搬了地方，来馆里重新立个卷。',
  落水遇异: '过河时船翻了，水底下有东西托着小人的脚，把小人送上了岸。',
  山行遇异: '夜里赶山路，听见有人喊小人的名字，回头却只见一双绿眼睛。',
  兵乱失籍: '乱兵过境，家里的文书都烧了，只逃出一个人来。',
  宅中失火: '夜里宅子走了水，救火时分明看见梁上坐着个穿红衣的。',
};

// 字段：{ key, label, text, topic, cmp }
const F = (key, label, text, topic = null, cmp = null) => ({ key, label, text, topic, cmp });

const meritOfPoints = (p) => (p >= 20 ? 'good' : p < 0 ? 'bad' : 'mid');
const meritOfDeed = (d) => (GOOD_DEEDS.includes(d) ? 'good' : 'bad');

export function buildDocs(s, opt) {
  const docs = {};
  docs.register = {
    title: '身份卷宗', fields: [
      F('register.name', '姓名', s.regName, 'name', s.regName),
      F('register.sex', '性别', s.sex === 'm' ? '男' : '女'),
      F('register.hometown', '籍贯', s.hometown + '县', 'hometown', s.hometown),
      F('register.job', '营生', s.job, 'job', s.job),
      F('register.age', '年岁', cn(s.age), 'age', s.age),
      F('register.yangshou', '约期', cn(s.yangshou)),
      F('register.cause', '案由', s.cause, 'cause', s.cause),
      F('register.death', '立案', dateWord(s.deathDate), 'date', { n: dateNum(s.deathDate), role: 'death' }),
    ],
    portrait: s.regFace,
  };
  docs.ledger = {
    title: '善恶簿摘页', fields: [
      F('ledger.name', '姓名', s.ledgerName, 'name', s.ledgerName),
      F('ledger.points', '善恶点', (s.points > 0 ? '+' : '') + s.points, 'merit', { role: 'points', m: meritOfPoints(s.points) }),
      F('ledger.deed1', '事迹', s.deeds[0], 'merit', { role: 'deed', m: meritOfDeed(s.deeds[0]) }),
      F('ledger.deed2', '事迹', s.deeds[1], 'merit', { role: 'deed', m: meritOfDeed(s.deeds[1]) }),
    ],
    tampered: !!s.tampered,
  };
  if (opt.transfer) {
    docs.transfer = {
      title: '移案文牒', fields: [
        F('transfer.name', '姓名', s.transferName, 'name', s.transferName),
        F('transfer.hometown', '籍贯', s.hometown + '县', 'hometown', s.hometown),
        F('transfer.date', '移案', dateWord(s.transferDate), 'date', { n: dateNum(s.transferDate), role: 'transfer' }),
        F('transfer.seal', '印', s.sealCounty + '县之印', 'hometown', s.sealCounty),
      ],
      seal: s.sealCounty + '县\n之印',
    };
  }
  if (opt.shuifu) docs.shuifu = { title: '水驿文书', fields: [F('shuifu.name', '落水者', s.regName, 'name', s.regName), F('shuifu.water', '水域', s.hometown + '江段'), F('shuifu.seal', '印', '江段水驿印')], seal: '水驿\n之印' };
  if (opt.shicheng) docs.shicheng = { title: '师承路引', fields: [F('shicheng.name', '修行者', s.regName, 'name', s.regName), F('shicheng.sect', '宗门', s.job === '僧人' ? '临济宗' : '正一道'), F('shicheng.master', '师承', pick(SURNAMES) + (s.job === '僧人' ? '慧明禅师' : '玄真道长'))], seal: '宗门\n印信' };
  if (opt.yaofang) docs.yaofang = { title: '药方存根', fields: [F('yaofang.name', '医者', s.regName, 'name', s.regName), F('yaofang.patient', '病患', makeName()), F('yaofang.recipe', '药方', pick(['麻黄汤', '小柴胡汤', '四君子汤', '六味地黄丸']))], seal: '药铺\n存根' };
  return docs;
}

export function buildAnswers(s) {
  const a = {};
  const me = s.sex === 'f' ? (s.age >= 25 ? '民妇' : '小女子') : '小人';
  const home = s.kind === 'huapi' && s.wrong.includes('hometown') ? otherCounty(s.hometown) : s.hometown;
  a.hometown = { q: '问籍贯', text: `${me}${home}县人氏。`, field: F('answer.hometown', '供称籍贯', home + '县', 'hometown', home) };
  let age = s.age;
  if (s.kind === 'huapi' && s.wrong.includes('age')) age = Math.max(12, s.age + pick([-1, 1]) * rnd(7, 18));
  if (s.kind === 'jingguai') age = rnd(280, 520);
  const ageText = s.kind === 'jingguai' ? `${me[0]}……${me}活了${cn(age)}来岁……不，是${cn(s.age)}！` : `${me}今年${cn(age)}。`;
  a.age = { q: '问年岁', text: ageText, field: F('answer.age', '供称年岁', cn(age), 'age', age) };
  let cause = s.cause;
  if ((s.kind === 'huapi' && s.wrong.includes('cause')) || s.kind === 'jingguai') cause = pick(Object.keys(CAUSE_TALK).filter((c) => c !== s.cause));
  a.cause = { q: '问案由', text: CAUSE_TALK[cause].replaceAll('小人', me), field: F('answer.cause', '供称案由', cause, 'cause', cause) };
  // 问生平：说出生前营生和一件事迹，都能拿去比对
  // ——营生对身份卷宗「营生」；事迹对善恶簿的善恶点（改簿的人会老实说出真事迹，与改过的善恶点相悖）
  const job = (s.kind === 'huapi' && s.wrong.includes('job')) || (s.kind === 'jingguai' && s.wrong.includes('job'))
    ? pick(JOBS.filter((j) => j.name !== s.job && j.sex === s.sex)).name : s.job;
  const deed = s.deeds[0];
  const rp = s.realPoints ?? s.points;
  const tone = rp >= 20 ? '问心无愧' : rp >= 0 ? '好事坏事都做过些' : '……也是一时糊涂';
  const lead = s.kind === 'huapi' ? `${job}……对，${me}是个${job}。` : `${me}是个${job}。`;
  a.life = {
    q: '问生平', text: `${lead}平日${deed}，${tone}。`,
    fields: [
      F('answer.job', '供称营生', job, 'job', job),
      F('answer.deed', '供称事迹', deed, 'merit', { role: 'deed', m: meritOfDeed(deed) }),
    ],
  };
  return a;
}

/** 按天数生成一个当事人。ctx: { day, daily }；forceKind 为 'normal' 时必为寻常当事人（剧情人物用） */
export function makeSoul(ctx, forceKind = null) {
  const plain = forceKind === 'normal';
  if (plain) forceKind = null;
  const { day, daily } = ctx;
  const job = pick(JOBS);
  const headN = rnd(1, 2);
  const age = Math.max(16, job.heads[headN - 1] + rnd(-4, 4));
  const causeObj = chance(0.08) ? CAUSES[3] : pick(CAUSES);
  const s = {
    id: ++uid, kind: 'normal', job: job.name, sex: job.sex, hometown: pick(COUNTIES), age,
    cause: causeObj.name, urgent: causeObj.urgent, wrong: [],
  };
  s.name = makeName(job.sex);
  s.yangshou = s.urgent ? age + rnd(3, 30) : age;
  // 误传之人
  if (day >= 6 && !forceKind && !plain && chance(0.1)) {
    const c = pick(CAUSES.filter((x) => !x.urgent));
    s.cause = c.name; s.urgent = false; s.yangshou = age + rnd(6, 30);
  }
  s.deathDate = { m: rnd(1, 12), d: rnd(1, 28) };
  s.transferDate = addDays(s.deathDate, rnd(1, 7));
  s.points = pointsForPath();
  s.deeds = deedsFor(s.points);
  s.face = makeFace(job, age, headN);
  s.regFace = s.face; s.regName = s.name; s.ledgerName = s.name; s.transferName = s.name; s.sealCounty = s.hometown;

  // 异客
  let kind = forceKind;
  if (!kind && !plain) {
    const p = day <= 1 ? 0 : day <= 6 ? 0.2 : day <= 20 ? 0.26 : 0.32;
    if (chance(p)) {
      const kinds = ['maoming'];
      if (day >= 4) kinds.push('huapi', 'weizao');
      if (day >= 10) kinds.push('jingguai');
      if (day >= 30) kinds.push('luosha');
      kind = pick(kinds);
    }
  }
  const hasTransferRule = day >= 3;
  let transfer = hasTransferRule && !chance(0.12);
  if (kind) {
    s.kind = kind;
    // 外观破绽：画皮妖耳后缝线；精怪为狐尾、枯枝手或兽形影子之一
    if (kind === 'huapi') s.tell = 'seam';
    if (kind === 'jingguai') s.tell = pick(['tail', 'hand']);
    // 罗刹鸟：文书与供词几乎无懈可击，只有善恶簿上名字差一字，地上的影子是鸟兽形
    if (kind === 'luosha') { s.tell = 'shadow'; s.ledgerName = alterName(s.name); }
    if (kind === 'maoming') {
      s.regFace = alterFace(s.face, day);
      if (hasTransferRule) { transfer = true; s.transferName = alterName(s.name); }
      else s.ledgerName = alterName(s.name);
    } else if (kind === 'huapi') {
      s.wrong = ['hometown', 'age', 'cause', 'job'].sort(() => Math.random() - 0.5).slice(0, 2);
    } else if (kind === 'weizao') {
      transfer = true;
      s.sealCounty = otherCounty(s.hometown);
      if (day >= 5) {
        if (s.deathDate.m === 1) s.deathDate.m = rnd(2, 12);
        s.transferDate = addDays(s.deathDate, -rnd(2, 9));
      }
      else s.transferName = alterName(s.name);
    }
    // 异客自称的约期与年岁一致，避免与误传混淆
    s.yangshou = s.urgent ? s.age + rnd(3, 30) : s.age;
  }

  const opt = { transfer };
  // 水驿文书、师承路引、药方存根只在第七日有日规之后出现，免得新手以为要核对它们
  const needDoc = (cond) => cond && day >= 7 && chance(0.68);
  opt.shuifu = needDoc(s.cause === '落水遇异');
  opt.shicheng = needDoc(s.job === '道士' || s.job === '僧人');
  opt.yaofang = needDoc(s.job === '医者');
  // 若当天日规要求某文书，确保有一部分人缺失
  if (daily && daily.kind === 'require' && daily.applies(s) && !kind) opt[daily.doc] = chance(0.6);

  // 改簿：第十六日起，少数寻常当事人的善恶点被人改过，与所载事迹正相反
  if (day >= 16 && !kind && !plain && chance(0.12)) tamper(s);

  s.opt = opt;
  s.docs = buildDocs(s, opt);
  s.answers = buildAnswers(s);
  if (day >= 12 && (s.points < 20 || kind) && chance(0.22)) s.bribe = rnd(3, 10) * 10;
  if (s.tampered === 'raised' && chance(0.5)) s.bribe = rnd(8, 15) * 10;
  return s;
}

/** 把一个当事人的善恶簿改掉：raised = 恶人被改成善，lowered = 善人被改成恶 */
export function tamper(s, dir = chance(0.75) ? 'raised' : 'lowered', real = null, fake = null) {
  s.tampered = dir;
  s.realPoints = real ?? (dir === 'raised' ? rnd(-95, -30) : rnd(30, 90));
  s.points = fake ?? (dir === 'raised' ? rnd(60, 95) : rnd(-95, -60));
  s.deeds = deedsFor(s.realPoints);
  return s;
}

/** 改了字段之后重建文书与供词 */
export function rebuild(s) {
  s.docs = buildDocs(s, s.opt || { transfer: true });
  s.answers = buildAnswers(s);
  return s;
}

/** 规则上“正确”的裁决 */
export function correctVerdict(s, ctx) {
  if (s.kind !== 'normal') return DETAIN;
  const { day, daily, dailyValid } = ctx;
  if (s.tampered) return HOLD;
  if (day >= 3 && !s.docs.transfer) return HOLD;
  if (daily && dailyValid && daily.kind === 'require' && daily.applies(s) && !s.docs[daily.doc]) return HOLD;
  if (day >= 6 && s.age < s.yangshou && !s.urgent) return RELEASE;
  let p = pathByPoints(s.points);
  if (daily && dailyValid && daily.kind === 'remap' && daily.remap[p]) p = daily.remap[p];
  return p;
}

/** 两个字段比对：返回 { ok: 是否构成疑点, msg } */
export function compareFields(a, b) {
  if (!a.topic || !b.topic || a.topic !== b.topic) return { ok: false, msg: '二者无从比对。' };
  if (a.topic === 'date') {
    if (a.cmp.role === b.cmp.role) return { ok: false, msg: '二者无从比对。' };
    const death = a.cmp.role === 'death' ? a.cmp : b.cmp;
    const tr = a.cmp.role === 'transfer' ? a.cmp : b.cmp;
    return tr.n < death.n ? { ok: true, msg: '移案日竟早于立案日！' } : { ok: false, msg: '日期并无矛盾。' };
  }
  if (a.topic === 'merit') {
    if (a.cmp.role === b.cmp.role) return { ok: false, msg: '二者无从比对。' };
    const pt = a.cmp.role === 'points' ? a.cmp.m : b.cmp.m;
    const dd = a.cmp.role === 'deed' ? a.cmp.m : b.cmp.m;
    return pt !== 'mid' && pt !== dd ? { ok: true, msg: '善恶点与事迹相悖！' } : { ok: false, msg: '善恶点与事迹相合。' };
  }
  if (a.topic === 'face') {
    return JSON.stringify(a.cmp) !== JSON.stringify(b.cmp) ? { ok: true, msg: '画像与本人形貌不符！' } : { ok: false, msg: '画像与本人相符。' };
  }
  if (a.cmp !== b.cmp) {
    const m = { name: '姓名', hometown: '籍贯', age: '年岁', cause: '案由', job: '营生' }[a.topic];
    return { ok: true, msg: `${m}前后不一！` };
  }
  return { ok: false, msg: '二者相符，并无矛盾。' };
}