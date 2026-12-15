// 静态数据：姓名、籍贯、死因、事迹、规则、剧情
export const SURNAMES = '张王李赵周吴郑孙陈刘杨黄何林徐高罗宋梁沈韩唐冯许邓萧曹程蔡潘'.split('');
export const GIVEN = '文武德仁义礼智信安平福寿康宁明远志清云山海春秋玉兰芳秀英华贵荣守敬之若'.split('');
// 名字中容易被冒名者改动的近音/近形字
export const LOOKALIKE = {
  文: '闻', 武: '午', 德: '得', 仁: '人', 义: '意', 礼: '理', 智: '志', 信: '心', 安: '庵', 平: '萍',
  福: '富', 寿: '受', 康: '亢', 宁: '凝', 明: '鸣', 远: '元', 志: '智', 清: '青', 云: '芸', 山: '珊',
  海: '亥', 春: '椿', 秋: '湫', 玉: '钰', 兰: '岚', 芳: '方', 秀: '绣', 英: '瑛', 华: '桦', 贵: '桂',
  荣: '容', 守: '首', 敬: '静', 之: '芝', 若: '箬',
};

export const COUNTIES = ['钱塘', '吴', '江宁', '山阴', '历城', '长安', '宛平', '成都', '番禺', '闽', '武昌', '临川'];

export const CAUSES = [
  { name: '寿终正寝', violent: false },
  { name: '病故', violent: false },
  { name: '疫病', violent: false },
  { name: '溺水', violent: true },
  { name: '坠马', violent: true },
  { name: '刀兵', violent: true },
  { name: '火厄', violent: true },
];

export const JOBS = [
  // key 对应美术资源名；heads 为该职业两位亡魂头像（_01/_02）画的年纪
  { name: '书生', hat: 'scholar', sex: 'm', key: 'scholar', heads: [22, 45] },
  { name: '农夫', hat: 'kerchief', sex: 'm', key: 'farmer', heads: [58, 30] },
  { name: '商贾', hat: 'merchant', sex: 'm', key: 'merchant', heads: [50, 35] },
  { name: '渔夫', hat: 'kerchief', sex: 'm', key: 'fisher', heads: [40, 68] },
  { name: '匠人', hat: 'kerchief', sex: 'm', key: 'artisan', heads: [26, 55] },
  { name: '医者', hat: 'scholar', sex: 'm', key: 'doctor', heads: [62, 33] },
  { name: '道士', hat: 'taoist', sex: 'm', key: 'taoist', heads: [48, 75] },
  { name: '僧人', hat: 'monk', sex: 'm', key: 'monk', heads: [25, 70] },
  { name: '织妇', hat: 'bun', sex: 'f', key: 'weaver', heads: [28, 60] },
  { name: '绣娘', hat: 'bun', sex: 'f', key: 'embroider', heads: [18, 40] },
];

export const GOOD_DEEDS = ['修桥补路', '施粥济贫', '奉养双亲', '拾金不昧', '救人于水火', '收养孤儿', '为乡里调解纷争', '开仓赈灾'];
export const BAD_DEEDS = ['欺压佃户', '放贷盘剥', '偷盗邻里', '谋财害命', '不孝父母', '诬告他人', '短斤缺两', '纵火毁屋'];

export const PATHS = ['天道', '人道', '修罗道', '畜生道', '饿鬼道', '地狱道'];
export const VERDICTS = [...PATHS, '留府待审', '放行还阳', '收押伪人'];

// 善恶点 → 六道
export function pathByPoints(p) {
  if (p >= 60) return '天道';
  if (p >= 20) return '人道';
  if (p >= 0) return '修罗道';
  if (p >= -29) return '畜生道';
  if (p >= -59) return '饿鬼道';
  return '地狱道';
}

export const MONTHS = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
export function dayWord(d) {
  const n = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  if (d <= 10) return '初' + n[d];
  if (d < 20) return '十' + n[d - 10];
  if (d === 20) return '二十';
  if (d < 30) return '廿' + n[d - 20];
  return '三十';
}
export const dateWord = (dt) => MONTHS[dt.m - 1] + dayWord(dt.d);
export const dateNum = (dt) => dt.m * 31 + dt.d;

export function cn(num) {
  const d = '零一二三四五六七八九';
  if (num < 10) return d[num];
  if (num < 20) return '十' + (num % 10 ? d[num % 10] : '');
  if (num < 100) return d[Math.floor(num / 10)] + '十' + (num % 10 ? d[num % 10] : '');
  const h = Math.floor(num / 100), r = num % 100;
  if (r === 0) return d[h] + '百';
  if (r < 10) return d[h] + '百零' + d[r];
  return d[h] + '百' + (r < 20 ? '一' : '') + cn(r);
}

// ---------- 规则 ----------
// 常设规程：按天数解锁，写入判官手册
export const STANDING_RULES = [
  { day: 1, id: 'paths', short: '按善恶点发落六道', text: '依善恶簿所载善恶点，发落六道（见六道对照表）。' },
  { day: 1, id: 'impostor', short: '伪人一律收押', text: '凡伪人，一律收押。最好先找到两条疑点或一件法宝之证；押错良魂即是冤案，重罚。' },
  { day: 3, id: 'transfer', short: '须持城隍移交文书', text: '亡魂须持城隍移交文书。缺者，留府待审。' },
  { day: 4, id: 'seal', short: '城隍印须与籍贯相符', text: '移交文书之城隍印，须与冥籍籍贯相符。' },
  { day: 5, id: 'date', short: '移交日不得早于卒日', text: '移交日不得早于冥籍所载卒日。' },
  { day: 6, id: 'yangshou', short: '误勾之魂放行还阳', text: '享年未及阳寿、且非横死者，乃误勾之魂，放行还阳。' },
  { day: 16, id: 'tamper', short: '善恶点与事迹相悖者留府', text: '善恶簿摘页上，善恶点与所载事迹相悖者（善恶点 +20 以上而事迹皆恶，或负而事迹皆善），簿或有误，留府待审。' },
];

// 阎王日规：第 7 天起每日一条（随机）
export const DAILY_RULES = [
  { id: 'shuifu', kind: 'require', doc: 'shuifu', text: '今日凡溺水而亡者，须核对水府移交文书，缺者留府待审。', applies: (s) => s.cause === '溺水' },
  { id: 'shicheng', kind: 'require', doc: 'shicheng', text: '今日凡道士、僧人，须查验师承路引，缺者留府待审。', applies: (s) => s.job === '道士' || s.job === '僧人' },
  { id: 'yaofang', kind: 'require', doc: 'yaofang', text: '今日凡生前为医者，须查验药方存根，缺者留府待审。', applies: (s) => s.job === '医者' },
  { id: 'notian', kind: 'remap', text: '今日天道停收，应入天道者改入人道。', remap: { 天道: '人道' } },
  { id: 'fullhell', kind: 'remap', text: '今日地狱道满员，应入地狱道者留府待审。', remap: { 地狱道: '留府待审' } },
  { id: 'xiuluo', kind: 'remap', text: '今日修罗道封闭，应入修罗道者改入人道。', remap: { 修罗道: '人道' } },
];

export const EDICT_SEAL = '阎罗天子之宝';
export const FAKE_SEALS = ['阎罗夭子之宝', '阎罗天子之实', '閰罗天子之宝'];

// ---------- 法宝 ----------
// hits：照中即得法宝之证的伪人种类；consumable：按根购买，用一根少一根
export const ARTIFACTS = [
  { id: 'mingjing', name: '冥镜', price: 60, uses: 3, unlock: 5, hits: ['huapi'], src: '《酉阳杂俎》',
    desc: '照见亡魂真实面目，可识破画皮鬼。' },
  { id: 'shicheng', name: '师承镜', price: 140, uses: 2, unlock: 8, src: '道教典籍',
    desc: '照道士、僧人的师承：假修行者无师可照；真修行者缺路引时，可当场补出一纸。' },
  { id: 'zhaoyao', name: '照妖镜', price: 150, uses: 2, unlock: 10, hits: ['jingguai'], src: '民间信仰',
    desc: '识破物老成精、狐妖等精怪伪装。' },
  { id: 'huisu', name: '回溯香', price: 40, consumable: true, unlock: 18, hits: ['maoming'], src: '《夷坚志》',
    desc: '点一根，看亡魂生前一段记忆：冒名顶替者的记忆里是别人的脸。消耗品，按根买。' },
  { id: 'huozi', name: '火字簿拓本', price: 160, uses: 2, unlock: 25, hits: ['weizao', 'huapi'], src: '《子不语》',
    desc: '比对火字簿上的死亡记录：伪造的移交、被画皮顶替的死者，簿上都对不上。' },
  { id: 'zhaogu', name: '照骨灯', price: 500, uses: 1, unlock: 30, hits: ['luosha', 'huapi', 'jingguai'], src: '《子不语》',
    desc: '照见妖物原形骨架。罗刹鸟只有它照得出，画皮鬼、精怪也逃不过。' },
  { id: 'tianping', name: '善恶天平', price: 300, uses: 1, unlock: 35, src: '《阅微草堂笔记》',
    desc: '称出亡魂真实的善恶。称过的改簿亡魂留府后，算两名人证。' },
  { id: 'panguan', name: '判官笔', price: 350, uses: 1, unlock: 40, src: '《夷坚志》',
    desc: '修改冥籍：补录缺失的移交文书，或把改过的善恶点改回来。替伪人圆冥籍是冤案，信仰 −15。' },
];
