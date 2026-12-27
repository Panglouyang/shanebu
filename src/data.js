// 静态数据：姓名、籍贯、案由、事迹、规则、案具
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

// 案由。urgent：急案，不必等到约期就可以来馆
export const CAUSES = [
  { name: '到期核卷', urgent: false },
  { name: '旧事申说', urgent: false },
  { name: '迁籍立卷', urgent: false },
  { name: '落水遇异', urgent: true },
  { name: '山行遇异', urgent: true },
  { name: '兵乱失籍', urgent: true },
  { name: '宅中失火', urgent: true },
];

export const JOBS = [
  // key 对应美术资源名；heads 为该职业两位当事人头像（_01/_02）画的年纪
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

// 归卷：按善恶点分六卷，由善到恶
export const PATHS = ['旌善卷', '善卷', '平卷', '过卷', '恶卷', '重恶卷'];
export const HOLD = '暂缓归卷', RELEASE = '放行归家', DETAIN = '扣留异客';
export const VERDICTS = [...PATHS, HOLD, RELEASE, DETAIN];

// 善恶点 → 六卷
export function pathByPoints(p) {
  if (p >= 60) return '旌善卷';
  if (p >= 20) return '善卷';
  if (p >= 0) return '平卷';
  if (p >= -29) return '过卷';
  if (p >= -59) return '恶卷';
  return '重恶卷';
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
// 常设馆规：按天数解锁，写入主事手册
export const STANDING_RULES = [
  { day: 1, id: 'paths', short: '按善恶点归入六卷', text: '依善恶簿所载善恶点，归入六卷（见归卷对照表）。' },
  { day: 1, id: 'impostor', short: '异客一律扣留', text: '冒名、伪造文书、妖物化人者，统称“异客”，一律扣留。最好先找到两条疑点或一件案具之证；错扣良人便是冤案，重罚。' },
  { day: 3, id: 'transfer', short: '须持移案文牒', text: '当事人须持本县开具的移案文牒。缺者，暂缓归卷。' },
  { day: 4, id: 'seal', short: '县印须与籍贯相符', text: '移案文牒上的县印，须与身份卷宗籍贯相符。' },
  { day: 5, id: 'date', short: '移案日不得早于立案日', text: '移案日不得早于身份卷宗所载立案日。' },
  { day: 6, id: 'yangshou', short: '误传之人放行归家', text: '人到约期之岁才须来馆核卷，遇急案者可提前。年岁未到约期、案由又非急案者，乃误传之人，放行归家。' },
  { day: 16, id: 'tamper', short: '善恶点与事迹相悖者暂缓', text: '善恶簿摘页上，善恶点与所载事迹相悖者（善恶点 +20 以上而事迹皆恶，或负而事迹皆善），簿或有误，暂缓归卷。' },
];

// 案馆日规：第 7 天起每日一条（随机）
export const DAILY_RULES = [
  { id: 'shuifu', kind: 'require', doc: 'shuifu', text: '今日凡案由为落水遇异者，须核对水驿文书，缺者暂缓归卷。', applies: (s) => s.cause === '落水遇异' },
  { id: 'shicheng', kind: 'require', doc: 'shicheng', text: '今日凡道士、僧人，须查验师承路引，缺者暂缓归卷。', applies: (s) => s.job === '道士' || s.job === '僧人' },
  { id: 'yaofang', kind: 'require', doc: 'yaofang', text: '今日凡以行医为业者，须查验药方存根，缺者暂缓归卷。', applies: (s) => s.job === '医者' },
  { id: 'notian', kind: 'remap', text: '今日旌善卷停收，应入旌善卷者改入善卷。', remap: { 旌善卷: '善卷' } },
  { id: 'fullhell', kind: 'remap', text: '今日重恶卷柜已满，应入重恶卷者暂缓归卷。', remap: { 重恶卷: '暂缓归卷' } },
  { id: 'xiuluo', kind: 'remap', text: '今日平卷柜修缮，应入平卷者改入善卷。', remap: { 平卷: '善卷' } },
];

export const EDICT_SEAL = '志怪案馆之印';
export const FAKE_SEALS = ['志怪案倌之印', '志怪安馆之印', '志怪案馆之卬'];

// ---------- 案具 ----------
// hits：照中即得案具之证的异客种类；consumable：按根购买，用一根少一根
export const ARTIFACTS = [
  { id: 'mingjing', name: '明镜', price: 60, uses: 3, unlock: 5, hits: ['huapi'], src: '《酉阳杂俎》',
    desc: '照见来者真实面目，可识破画皮妖。' },
  { id: 'shicheng', name: '师承镜', price: 140, uses: 2, unlock: 8, src: '道门典籍',
    desc: '照道士、僧人的师承：假修行者无师可照；真修行者缺路引时，可当场补出一纸。' },
  { id: 'zhaoyao', name: '照妖镜', price: 150, uses: 2, unlock: 10, hits: ['jingguai'], src: '民间传说',
    desc: '映出真身，识破物老成精、狐妖等精怪伪装。' },
  { id: 'huisu', name: '问心香', price: 40, consumable: true, unlock: 18, hits: ['maoming'], src: '《夷坚志》',
    desc: '点一根，看来者的一段旧忆：冒名顶替者的记忆里是别人的脸。消耗品，按根买。' },
  { id: 'huozi', name: '旧档拓本', price: 160, uses: 2, unlock: 25, hits: ['weizao', 'huapi'], src: '《子不语》',
    desc: '比对各县旧档的拓本：伪造的文牒、被画皮顶替的人，旧档上都对不上。' },
  { id: 'zhaogu', name: '照骨灯', price: 500, uses: 1, unlock: 30, hits: ['luosha', 'huapi', 'jingguai'], src: '《子不语》',
    desc: '照见妖物原形骨架。罗刹鸟只有它照得出，画皮妖、精怪也逃不过。' },
  { id: 'tianping', name: '善恶天平', price: 300, uses: 1, unlock: 35, src: '《阅微草堂笔记》',
    desc: '称出来者真实的善恶。称过的改簿当事人暂缓后，算两名人证。' },
  { id: 'panguan', name: '显墨笔', price: 350, uses: 1, unlock: 40, src: '《夷坚志》',
    desc: '补正卷宗：补录缺失的移案文牒，或把改过的善恶点改回来。替异客圆卷宗是冤案，口碑 −15。' },
];

// ---------- 古籍收藏 ----------
// 归卷无误便会陆续收得。need(G, day)：day 为当日战绩 { acc, caught }
export const BOOKS = [
  { id: 'huapi', set: '聊斋志异', name: '画皮', glyph: '皮', hint: '识破一名画皮妖', note: '王生路遇美人，带回书斋，隔窗才见一只妖物正铺开人皮，拿彩笔细细描画。', need: (G) => !!G.codex.kinds.huapi },
  { id: 'nie', set: '聊斋志异', name: '聂小倩', glyph: '倩', hint: '累计归卷无误 12 宗', note: '荒寺里的女子受妖物胁迫害人，遇上宁采臣坦荡不欺，终于脱身，与他归家。', need: (G) => G.totalCorrect >= 12 },
  { id: 'yingning', set: '聊斋志异', name: '婴宁', glyph: '笑', hint: '口碑达到 560', note: '狐母所生的姑娘，爱花爱笑，满院子都是她种的花、她的笑声。', need: (G) => G.faith >= 560 },
  { id: 'cuzhi', set: '聊斋志异', name: '促织', glyph: '虫', hint: '一日之内无一误断', note: '官府年年征蟋蟀，成名一家为一只小虫险些家破，孩子化作促织，替父亲赢回生路。', need: (G, d) => d.acc >= 1 },
  { id: 'laoshan', set: '聊斋志异', name: '崂山道士', glyph: '壁', hint: '理卷满十日', note: '王生上崂山学穿墙术，没学几日便回家夸耀，一头撞在墙上，额角肿起老高。', need: (G) => G.day >= 10 },
  { id: 'qingfeng', set: '聊斋志异', name: '青凤', glyph: '凤', hint: '识破一名精怪', note: '狂生耿去病夜入荒宅，遇见狐女青凤；后来他从猎犬口中救下一只小狐，正是她。', need: (G) => !!G.codex.kinds.jingguai },
  { id: 'liji', set: '搜神记', name: '李寄斩蛇', glyph: '蛇', hint: '累计识破五名异客', note: '闽中大蛇年年要吃童女，少女李寄自请前往，带一把剑、一条狗，斩了大蛇。', need: (G) => Object.values(G.codex.kinds).reduce((n, k) => n + (k.n || 1), 0) >= 5 },
  { id: 'ganjiang', set: '搜神记', name: '干将莫邪', glyph: '剑', hint: '购置三件案具', note: '铸剑师为楚王所杀，留下雄剑一柄，他的儿子赤比长大后，舍命报了父仇。', need: (G) => Object.keys(G.codex.items).length >= 3 },
  { id: 'hanping', set: '搜神记', name: '韩凭夫妇', glyph: '树', hint: '放行一名误传之人', note: '夫妻被宋王拆散，身后两墓相望，各生一树，根在地下相交，枝在天上相缠。', need: (G) => !!G.codex.souls.wugou },
  { id: 'dongyong', set: '搜神记', name: '董永', glyph: '织', hint: '累计归卷无误 60 宗', note: '董永卖身葬父，路上遇见一位女子愿做他的妻子，十日织成百匹绢，替他还清了债。', need: (G) => G.totalCorrect >= 60 },
  { id: 'maoyi', set: '搜神记', name: '毛衣女', glyph: '羽', hint: '识破一名罗刹鸟', note: '新喻男子在田间见到几位女子，藏起一件羽衣；失了羽衣的那位留了下来，后来又寻回衣裳飞走。', need: (G) => !!G.codex.kinds.luosha },
  { id: 'ziyu', set: '搜神记', name: '紫玉', glyph: '玉', hint: '读过沈墨的残页', note: '吴王小女紫玉与韩重相许而不得，抑郁而终，仍赠他一颗明珠，以全信诺。', need: (G) => G.story.pages >= 1 },
];
