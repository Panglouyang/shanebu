// 剧情：五十日书信、剧情亡魂、夜间事件、终审
// 三条暗线：前任判官沈墨的下落 / 善恶簿被改 / 主角周文书被误勾
// 真相：崔珏收阳间富户的冥钞替人改簿；沈墨查到此事，被崔珏改了自己的簿、打入轮回；
//      崔珏又在勾魂票上添了一个“书”字，把县衙文书周文书勾来顶替判官之位。
import { JOBS } from './data.js';
import { makeSoul, makeFace, tamper, rebuild } from './souls.js';

export function newStory() {
  return {
    pages: 0,          // 沈墨残页（0~2）
    goldInk: false,    // 读过残页二：知道改簿的朱砂掺金
    metZhouWen: false, // 见过真正该被勾的老周文
    qianHeld: false,   // 钱满仓留府
    shenmoHeld: false, // 沈墨留府（人证）
    truth: false,      // 沈墨恢复记忆，说出勾魂票真相
    momMet: false,     // 与母亲相认
    witnesses: 0,      // 留府的改簿亡魂人数（人证）
    tamperPassed: 0,   // 按改过的善恶点放走的人数
    handed: false,     // 第四十夜把改簿亡魂交给崔珏
    ownReg: false,     // 第四十五夜找到自己的冥籍
    ticketProof: false,// 认出勾魂票上的金粉朱砂
    envoy: null,       // 第三十夜西方使者：deal / refused / testimony
    envoyTestimony: false,
    penFixed: 0,       // 用判官笔改回的改簿人数
  };
}

const sig = (who = '崔珏') => `<span class="sig">——${who}</span>`;

// ---------- 书信：值可为字符串或 (G) => 字符串 ----------
export const LETTERS = {
  1: `周文书，你因勾魂票一字之误被提前勾来。阎王念你通文墨，命你暂代第十殿判官五十日。今日先审几个，善恶簿上的善恶点，对照手册发落六道即可。${sig()}`,
  2: `近日有伪人披着别人的名头混进来。冥籍画像与本人对不上，名字差一个字，都是破绽。点“比对”，把对不上的两处连起来，记为疑点。${sig()}`,
  3: `城隍那边开始补交移交文书了。没有文书的，先留府，别乱判。${sig()}`,
  4: `有人伪造城隍印。印上写的哪个县，要和冥籍籍贯对得上。另外，审问时问问籍贯年岁，画皮鬼背不熟别人的生平。${sig()}`,
  5: `法宝阁新进了冥镜，能照出画皮鬼的真面目。冥币不多，自己掂量。${sig()}`,
  6: `阳间又有误勾的了。享年不到阳寿、又不是横死的，放他回去。说起来，你自己也算一个……不过你的冥籍已经销了，回不去了。${sig()}`,
  7: `从今日起，阎王每天另颁一条日规，只管当天。看仔细再判。${sig()}`,
  9: `小心。听说有人假传阎王旨意。真诏的印是“阎罗天子之宝”，一字不差。不对的，可以奏驳。${sig()}`,
  10: `精怪也学会混进来了。照妖镜已入法宝阁。年岁说得离谱的，多半有鬼。${sig()}`,
  12: `有亡魂会给你塞冥币。收不收是你的事，阴律司的巡查可不是摆设。${sig()}`,
  13: (G) => G.story.metZhouWen
    ? `听说前几日来了个钱塘的老郎中，跟你说了些胡话？老糊涂了，别往心里去。勾魂票的事，我已经替你查过，是勾魂使看错了字。${sig()}`
    : `第十殿的案卷堆得太高，我让人搬走了一些旧的。你那张案子底下的抽屉，不必去翻。${sig()}`,
  16: `簿房近来人手不足，抄录偶有错漏。日后若见善恶点与所载事迹相悖的，一律留府待审，我亲自核改。此事不必声张。${sig()}`,
  18: (G) => G.story.pages
    ? `那个书童的话，你别当真。沈判官是自己请辞的，走得体面。他留下的东西，若有，交给我收着。${sig()}`
    : `改簿的亡魂，你留下几个了？留着便是，过些日子我派人来提。${sig()}`,
  20: `阎王问起第十殿的账目，我替你应付过去了。你只管审案，旁的事少打听。${sig()}`,
  23: (G) => G.story.qianHeld
    ? `江宁钱家的那位，你为何留府？他的簿子我看过，没有错。罢了，人我来提。${sig()}`
    : `江宁钱家的那位，你判得利落。往后这种人，不必多问。${sig()}`,
  26: (G) => G.story.goldInk
    ? `听说你在翻前任的抽屉。那里面都是些废纸，烧了吧。${sig()}`
    : `近来夜里风大，第十殿的窗记得关好。${sig()}`,
  29: `明夜有西方来的使者路过第十殿。那边的规矩跟咱们不一样，你少跟他说话。${sig()}`,
  28: `过半了。阎王说你判得还算明白。前任判官的去向……你不必再问了。${sig()}`,
  31: `下月有一位山阴来的老道士过堂。他的簿子是我亲手批的，照簿发落即可。${sig()}`,
  35: (G) => G.story.truth
    ? `我在候审监。崔珏尚不知我已记起。勾你的那张票，我替你记着。等第五十日。${sig('沈墨')}`
    : `那老道士的事办完了？很好。${sig()}`,
  38: (G) => G.story.momMet
    ? `你母亲的事，我听说了。节哀。……她在人道会过得好的，簿子是我批的。${sig()}`
    : `钱塘周家的老太太，簿子上写得不错。你没认她？也好，省得伤心。${sig()}`,
  40: `第五十日期满之后，你若想留任正式判官，我可以在阎王面前替你说话。只要你把候审监里那几个改簿的亡魂，今夜交到我手上。${sig()}`,
  42: `阎王月底巡殿。第十殿的簿子、案卷、候审监，都要干干净净。${sig()}`,
  46: (G) => G.story.ownReg
    ? `你找到了什么？那东西不该在你手上。${sig()}`
    : `还有几日。好好审，别多想。${sig()}`,
  48: `最后几日了。期满那天，判官笔交到我手上。${sig()}`,
  50: (G) => G.story.handed
    ? `今日最后一日。退堂之后，我在殿外等你。${sig()}`
    : `今日最后一日。退堂之后，阎王亲临第十殿。你想说什么，就在那时说。${sig()}`,
};
export const letterFor = (G, day) => {
  const l = LETTERS[day];
  return typeof l === 'function' ? l(G) : l;
};

// ---------- 剧情亡魂 ----------
const job = (name) => JOBS.find((j) => j.name === name);
function storySoul(day, o) {
  const s = makeSoul({ day, daily: null }, 'normal');
  const j = job(o.job);
  Object.assign(s, {
    story: o.id, name: o.name, job: j.name, sex: j.sex, hometown: o.hometown, age: o.age,
    yangshou: o.yangshou ?? o.age, cause: o.cause, violent: false, bribe: o.bribe || 0,
  });
  s.face = makeFace(j, o.age, o.head); s.face.v = o.v ?? 0;
  s.regFace = s.face; s.regName = s.ledgerName = s.transferName = s.name; s.sealCounty = s.hometown;
  s.points = o.points; s.deeds = o.deeds;
  if (o.tamper) { tamper(s, o.tamper[0], o.tamper[1], o.tamper[2]); s.deeds = o.deeds; }
  s.opt = { transfer: true };
  rebuild(s);
  s.answers.past = { q: '问往事', say: '生前身后，可有什么放不下的事？', free: true, text: o.past, field: null, choices: o.choices };
  s.onJudge = o.onJudge;
  return s;
}

// 选项：{ label, when?(G), reply, effect?(G) }
export const STORY_SOULS = {
  8: {
    at: 1,
    make: (day) => storySoul(day, {
      id: 'zhouwen', name: '周文', job: '医者', head: 1, hometown: '钱塘', age: 64, cause: '寿终正寝',
      points: 46, deeds: ['施粥济贫', '救人于水火'],
      past: '老朽周文，钱塘人，行医四十年。去年腊月便觉大限将至，连寿衣都备下了，谁知一觉醒来好端端的——倒是巷口周家那个在县衙当文书的后生，那夜里没了。街坊都说，是阎王爷勾错了人。',
      choices: [
        { label: '“那后生……叫什么？”', reply: '“周文书。名字跟老朽就差一个字。”老人眯眼看你，“大人，您这眉眼，倒有几分像他。”', effect: (G) => { G.story.metZhouWen = true; } },
        { label: '不再多问', reply: '你垂下眼，提笔翻过一页。' },
      ],
    }),
  },
  14: {
    at: 2,
    make: (day) => storySoul(day, {
      id: 'shuyan', name: '沈砚', job: '书生', head: 1, hometown: '长安', age: 19, cause: '病故',
      points: 32, deeds: ['奉养双亲', '拾金不昧'],
      past: '小人是前任判官沈墨沈先生的书童。……大人坐的这张案，原是我家先生的。先生失踪前夜交给我一页纸，说“若我不回，交给下一个坐这张案的人”。小人带着它，在阳间等了三年，才病死过来。',
      choices: [
        { label: '收下残页', reply: '残页上是一行小楷：<b>“簿房每月送来的摘页，朱批的善恶点与事迹常对不上。我已暗记七人。——沈墨”</b>', effect: (G) => { G.story.pages = Math.max(G.story.pages, 1); } },
        { label: '不收，让他带走', reply: '书童愣了愣，把纸重新叠好，揣回怀里。' },
      ],
    }),
  },
  22: {
    at: 1,
    make: (day) => storySoul(day, {
      id: 'qian', name: '钱满仓', job: '商贾', head: 1, hometown: '江宁', age: 52, cause: '病故',
      points: -70, deeds: ['放贷盘剥', '谋财害命'], tamper: ['raised', -70, 88], bribe: 200,
      past: '大人何必多问？我钱家每年清明给崔府君烧三车冥钞，簿上写的什么，就是什么。',
      choices: [
        { label: '“崔府君……收你的钱做什么？”', reply: '钱满仓笑而不答，只拿指节敲了敲那页善恶簿。朱批的“+88”在灯下泛着一点金光。' },
      ],
    }),
    onJudge: (G, v) => { if (v === '留府待审') G.story.qianHeld = true; },
  },
  33: {
    at: 1,
    make: (day) => storySoul(day, {
      id: 'shenmo', name: '沈默', job: '道士', head: 2, hometown: '山阴', age: 75, cause: '寿终正寝',
      points: 68, deeds: ['修桥补路', '收养孤儿'], tamper: ['lowered', 68, -72],
      past: '贫道……这殿里的柱子，我好像数过，一共十二根。案上那方砚台，左角缺了一块，是不是？贫道这一世没来过这里，可总觉得在这张案后坐过很久。',
      choices: [
        { label: '取出残页给他看', when: (G) => G.story.pages >= 1,
          reply: '老道士捧着残页，手抖得厉害。良久，他抬起头，眼里像是换了一个人：“我是沈墨。……崔珏收钱改簿，我暗记了七人，被他发觉，他改了我的簿，把我打进轮回。你那张勾魂票，本该勾钱塘周文——“书”字是崔珏亲手添的，朱砂里掺了金粉，和他改簿的笔一样。”',
          effect: (G) => { G.story.truth = true; } },
        { label: '“道长记错了。”', reply: '老道士摇摇头，不再言语。' },
      ],
    }),
    onJudge: (G, v) => { if (v === '留府待审') G.story.shenmoHeld = true; },
  },
  36: {
    at: 2,
    make: (day) => storySoul(day, {
      id: 'mother', name: '周王氏', job: '织妇', head: 2, hometown: '钱塘', age: 60, cause: '病故',
      points: 52, deeds: ['奉养双亲', '施粥济贫'],
      past: '老身是来找儿子的。我儿在县衙当文书，去年冬天好端端的睡下便没醒。大夫说他阳寿长着呢……老身哭了一年，也病死了。大人，您可曾见过他？',
      choices: [
        { label: '（摘下判官帽）“娘，是我。”', reply: '老妇人怔怔看着你，伸手想摸你的脸，又缩了回去：“……儿啊，你瘦了。”', effect: (G) => { G.story.momMet = true; } },
        { label: '（别过脸）“不曾见过。”', reply: '“那……老身再等等。”她朝你福了一福。' },
      ],
    }),
  },
};

// ---------- 夜间事件 ----------
// { title, text(G), choices: [{ label, when?, result(G) → 文本, effect?(G) }] }
export const NIGHT_EVENTS = {
  25: {
    title: '抽屉',
    text: () => '退堂后收拾案卷，你发现案子底下的抽屉有一层夹板。夹板里压着一页发黄的纸，字迹与先前那页残页如出一辙。',
    choices: [
      { label: '细读', result: () => '<b>“改簿之笔，朱砂里掺了金粉，灯下一照便知。簿房的笔不掺金，只有一个人的笔掺。——沈墨”</b><br>从明日起，你会留意善恶点上的金光。',
        effect: (G) => { G.story.goldInk = true; G.story.pages = Math.max(G.story.pages, 1) + 1; } },
      { label: '原样放回', result: () => '你把夹板按回原处，什么也没看见。' },
    ],
  },
  30: {
    title: '西方来客', npc: ['envoy', '西方使者'],
    text: () => '一位高鼻深目的使者夹着一本厚书走进殿来，黑袍上绣着陌生的纹样。“东方的判官，你们有轮回，我们只有刑罚。我们那边的亡魂太多了。”他把一叠印着金边的纸放在案上，“赎罪券。你候审监里留不下的人，交给我们，这些归你。”',
    choices: [
      { label: '收下赎罪券', result: () => '使者满意地收起名册。你听见候审监那边传来几声哭喊，很快又静了。（冥币 +200，信仰 −40）',
        effect: (G) => { G.money += 200; G.faith = Math.max(0, G.faith - 40); G.story.envoy = 'deal'; } },
      { label: '“第十殿的亡魂，只入六道。”', result: () => '使者耸耸肩：“迟早的事。”他收起纸，走入夜色。（信仰 +20）',
        effect: (G) => { G.faith = Math.min(1000, G.faith + 20); G.story.envoy = 'refused'; } },
      { label: '“你见过一位姓崔的判官吗？”', when: (G) => G.story.pages >= 1 || G.story.goldInk,
        result: () => '使者愣了一下，随即笑了：“崔大人？他卖给我们的名额可不便宜。簿上改个数，人就归我们了。”他打量你，“你要是想告他，我可以作证——条件是，你别再拦我们的人。”',
        effect: (G) => { G.story.envoy = 'testimony'; G.story.envoyTestimony = true; } },
    ],
  },
  40: {
    title: '崔府君夜访', npc: ['cui', '崔珏'],
    text: (G) => `崔珏提着灯笼进来，笑容和气：“候审监里那 ${G.story.witnesses} 个改簿的亡魂，我今夜就提走。你点个头，五十日后，第十殿便是你的。”`,
    choices: [
      { label: '交给他', result: () => '崔珏亲自点了人数，留下一包冥币。“识时务。”灯笼的光渐渐远了。（冥币 +200）',
        effect: (G) => { G.story.handed = true; G.story.witnesses = 0; G.money += 200; } },
      { label: '“尚未审完，不便移交。”', result: () => '崔珏的笑容淡了一点。“好，好。你再想想。”' },
    ],
  },
  45: {
    title: '自己的冥籍',
    text: () => '夜深，你在案卷堆底摸到一册冥籍。封皮上的名字是你自己的：<b>周文书，钱塘县人，阳寿六十二，享年二十四，寿终正寝</b>。夹在里面的勾魂票上，“周文”二字墨色陈旧，唯独那个“书”字新些。',
    choices: [
      { label: '对着灯看那个“书”字', when: (G) => G.story.goldInk, result: () => '灯下，“书”字的朱砂里闪着细细的金粉——和改簿的笔一模一样。',
        effect: (G) => { G.story.ownReg = true; G.story.ticketProof = true; } },
      { label: '收起冥籍', result: () => '享年不及阳寿，又非横死——按规程，这是误勾之魂。你把冥籍收进袖中。',
        effect: (G) => { G.story.ownReg = true; } },
    ],
  },
};

// ---------- 终审 ----------
const hasProof = (st) => st.truth || st.ticketProof || st.envoyTestimony;
export const canExpose = (st) => !st.handed && hasProof(st) && (st.shenmoHeld || st.witnesses >= 5);

export function finaleOptions(G) {
  const st = G.story;
  const opts = [];
  opts.push({ id: 'expose', label: '呈状阎王，揭发崔珏', ok: canExpose(st),
    why: st.handed ? '人证已交给崔珏' : !hasProof(st) ? '缺物证或证词' : !(st.shenmoHeld || st.witnesses >= 5) ? `缺人证（沈墨或五名改簿亡魂，现有 ${st.witnesses}）` : '' });
  opts.push({ id: 'return', label: '自判误勾，放行还阳', ok: st.ownReg, why: st.ownReg ? '' : '未找到自己的冥籍' });
  if (st.handed) opts.push({ id: 'stay', label: '随崔珏出殿，留任判官', ok: true, why: '' });
  opts.push({ id: 'yield', label: '交还判官笔，静候发落', ok: true, why: '' });
  return opts;
}

export const STORY_ENDINGS = {
  dawn_return: ['拨云见日', (G) => `阎王当堂翻开善恶簿，金粉朱批一页页现形。崔珏被押入第十八层，沈墨复任判官。他亲手在你的冥籍上批了“误勾，放还”。你在钱塘的床上醒来，窗外正是腊月。${G.story.momMet ? '母亲已不在了，可你记得她最后那句“你瘦了”。' : ''}`],
  dawn_stay: ['第十殿判官', () => '崔珏伏法，沈墨复职，却把判官笔推回你面前：“你比我更适合坐这张案。”此后第十殿的善恶簿，再无一笔掺金。'],
  return_quiet: ['还阳', (G) => `你按自己定下的规矩，给自己判了“放行还阳”。醒来时，钱塘下着雪。${G.story.momMet ? '家里的灯是灭的。' : ''}第十殿的新判官是谁？听说，也是勾魂票上一字之误勾来的。`],
  accomplice: ['同流', () => '殿外，崔珏递给你一支新笔，笔杆沉甸甸的，朱砂里闪着金粉。从此你是第十殿的正式判官，簿上写什么，就是什么。'],
};
