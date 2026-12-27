// 运行：node tests/souls.test.mjs
// 检查：正常当事人无任何疑点；每个异客至少有 2 条可比对出的疑点（或可由法宝识破）
import { makeSoul, correctVerdict, compareFields } from '../src/souls.js';
import { DAILY_RULES } from '../src/data.js';

function allFields(s) {
  const list = [];
  Object.values(s.docs).forEach((d) => d.fields.forEach((f) => list.push(f)));
  Object.values(s.answers).forEach((a) => (a.fields || (a.field ? [a.field] : [])).forEach((f) => list.push(f)));
  list.push({ key: 'register.portrait', topic: 'face', cmp: s.regFace });
  list.push({ key: 'soul.face', topic: 'face', cmp: s.face });
  return list;
}
function clues(s) {
  const f = allFields(s), out = [];
  for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) if (compareFields(f[i], f[j]).ok) out.push(f[i].key + '|' + f[j].key);
  return out;
}

let fails = 0, counts = {};
for (let day = 1; day <= 60; day++) {
  for (let n = 0; n < 300; n++) {
    const daily = day >= 7 ? DAILY_RULES[n % DAILY_RULES.length] : null;
    const s = makeSoul({ day, daily });
    counts[s.kind] = (counts[s.kind] || 0) + 1;
    const c = clues(s);
    const v = correctVerdict(s, { day, daily, dailyValid: true });
    if (s.tampered) {
      counts.tampered = (counts.tampered || 0) + 1;
      if (c.length < 2 || c.some((k) => !k.includes('ledger'))) { fails++; if (fails < 5) console.log('改簿疑点异常', day, c); }
      if (v !== '暂缓归卷') fails++;
      continue;
    }
    if (s.kind === 'normal' && c.length) { fails++; if (fails < 5) console.log('正常当事人出现疑点', day, s.name, c); }
    if (s.kind !== 'normal' && c.length < (s.kind === 'luosha' ? 1 : 2)) { fails++; if (fails < 5) console.log('异客疑点不足', day, s.kind, c); }
    if (s.kind !== 'normal' && v !== '扣留异客') fails++;
    if (s.kind === 'normal' && v === '扣留异客') fails++;
  }
}
console.log('样本分布', counts);
console.log(fails ? `失败 ${fails} 例` : '全部通过');
// 剧情当事人：皆为寻常当事人；改簿者有疑点且应留府
import { STORY_SOULS } from '../src/story.js';
let sf = 0;
for (const [day, st] of Object.entries(STORY_SOULS)) {
  const s = st.make(+day);
  const c = clues(s), v = correctVerdict(s, { day: +day, daily: null, dailyValid: true });
  const ok = s.kind === 'normal' && (s.tampered ? c.length >= 2 && v === '暂缓归卷' : c.length === 0 && v !== '扣留异客');
  console.log('剧情', day, s.name, s.tampered || '', v, c.length, ok ? 'ok' : 'FAIL');
  if (!ok) sf++;
}
if (sf) { console.log('剧情当事人失败', sf); process.exit(1); }
process.exit(fails ? 1 : 0);
