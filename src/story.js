// 剧情：五十日书信、剧情当事人、夜间事件、终卷
// 三条暗线：前任主事沈墨的下落 / 善恶簿被改 / 主角周文书被误传
// 真相：总馆司簿崔珏收富户的银钱替人改簿；沈墨查到此事，被崔珏灌下忘忧汤、改了卷宗、送出城去；
//      崔珏又在传唤票上添了一个“书”字，把县衙文书周文书传来顶替主事之位。
import { JOBS, HOLD } from './data.js';
import { makeSoul, makeFace, tamper, rebuild } from './souls.js';

export function newStory() {
  return {
    pages: 0,          // 沈墨残页（0~2）
    goldInk: false,    // 读过残页二：知道改簿的朱砂掺金
    metZhouWen: false, // 见过真正该被传唤的老周文
    qianHeld: false,   // 钱满仓暂缓
    shenmoHeld: false, // 沈墨暂缓（人证）
    truth: false,      // 沈墨恢复记忆，说出传唤票真相
    momMet: false,     // 与母亲相认
    witnesses: 0,      // 留馆的改簿当事人（人证）
    tamperPassed: 0,   // 按改过的善恶点归卷的人数
    handed: false,     // 第四十夜把改簿当事人交给崔珏
    ownReg: false,     // 第四十五夜找到自己的身份卷宗
    ticketProof: false,// 认出传唤票上的金粉朱砂
    envoy: null,       // 第三十夜海外书商：deal / refused / testimony
    envoyTestimony: false,
    penFixed: 0,       // 用显墨笔改回的改簿人数
  };
}

const sig = (who = '崔珏') => `<span class="sig">——${who}</span>`;

// ---------- 书信：值可为字符串或 (G) => 字符串 ----------
export const LETTERS = {
  1: `周文书，传唤票上写错一字，把你提前传了来。馆主念你通文墨，命你暂代案馆主事五十日。这案馆荒了三年，册页散乱，你先理几宗练手：看善恶簿上的善恶点，对照手册归入六卷即可。${sig()}`,
  2: `近日有异客披着别人的名头混进来。卷宗画像与本人对不上，名字差一个字，都是破绽。点“比对”，把对不上的两处连起来，记为疑点。${sig()}`,
  3: `各县开始补送移案文牒了。没有文牒的，先暂缓，别乱归。${sig()}`,
  4: `有人伪造县印。印上写的哪个县，要和卷宗籍贯对得上。另外，问询时问问籍贯年岁，画皮妖背不熟别人的来历。${sig()}`,
  5: `案具铺新进了明镜，能照出画皮妖的真面目。俸禄不多，自己掂量。${sig()}`,
  6: `又有传错人的了。年岁没到约期、又不是急案的，放他回家。说起来，你自己也算一个……不过你的卷宗已经销了，出了这道门，没有一处认你的名字。${sig()}`,
  7: `从今日起，案馆每天另有一条日规，只管当天。看仔细再归卷。${sig()}`,
  9: `小心。听说有人假造日规。真日规的印是“志怪案馆之印”，一字不差。不对的，可以驳回。${sig()}`,
  10: `精怪也学会混进来了。照妖镜已到案具铺。年岁说得离谱的，多半有异。${sig()}`,
  12: `有当事人会给你塞银钱。收不收是你的事，总馆的巡查可不是摆设。${sig()}`,
  13: (G) => G.story.metZhouWen
    ? `听说前几日来了个钱塘的老郎中，跟你说了些胡话？老糊涂了，别往心里去。传唤票的事，我已经替你查过，是跑腿的看错了字。${sig()}`
    : `馆里的旧卷堆得太高，我让人搬走了一些。你那张案子底下的抽屉，不必去翻。${sig()}`,
  16: `簿房近来人手不足，抄录偶有错漏。日后若见善恶点与所载事迹相悖的，一律暂缓归卷，我亲自核改。此事不必声张。${sig()}`,
  18: (G) => G.story.pages
    ? `那个书童的话，你别当真。沈主事是自己请辞的，走得体面。他留下的东西，若有，交给我收着。${sig()}`
    : `簿上有误的人，你留下几个了？留着便是，过些日子我派人来提。${sig()}`,
  20: `馆主问起案馆的账目，我替你应付过去了。你只管理卷，旁的事少打听。${sig()}`,
  23: (G) => G.story.qianHeld
    ? `江宁钱家的那位，你为何暂缓？他的簿子我看过，没有错。罢了，人我来提。${sig()}`
    : `江宁钱家的那位，你归得利落。往后这种人，不必多问。${sig()}`,
  26: (G) => G.story.goldInk
    ? `听说你在翻前任的抽屉。那里面都是些废纸，烧了吧。${sig()}`
    : `近来夜里风大，案馆的窗记得关好。${sig()}`,
  28: `过半了。馆主说你理得还算明白。前任主事的去向……你不必再问了。${sig()}`,
  29: `明夜有海外来的书商路过案馆。那边的规矩跟咱们不一样，你少跟他说话。${sig()}`,
  31: `下月有一位山阴来的老道士到馆。他的簿子是我亲手批的，照簿归卷即可。${sig()}`,
  35: (G) => G.story.truth
    ? `我住在后院厢房。崔珏尚不知我已记起。传你的那张票，我替你记着。等第五十日。${sig('沈墨')}`
    : `那老道士的事办完了？很好。${sig()}`,
  38: (G) => G.story.momMet
    ? `你母亲的事，我听说了。……她能走这么远来找你，不容易。可惜你的卷宗销了，她领不走你。${sig()}`
    : `钱塘周家的老太太，簿子上写得不错。你没认她？也好，省得伤心。${sig()}`,
  40: `五十日期满之后，你若想留任，我可以在馆主面前替你说话。只要你把厢房里那几个簿上有误的人，今夜交到我手上。${sig()}`,
  42: `馆主月底巡馆。案馆的簿子、卷宗、厢房，都要干干净净。${sig()}`,
  46: (G) => G.story.ownReg
    ? `你找到了什么？那东西不该在你手上。${sig()}`
    : `还有几日。好好理卷，别多想。${sig()}`,
  48: `最后几日了。期满那天，主事的印交到我手上。${sig()}`,
  50: (G) => G.story.handed
    ? `今日最后一日。闭馆之后，我在门外等你。${sig()}`
    : `今日最后一日。闭馆之后，馆主亲临案馆。你想说什么，就在那时说。${sig()}`,
};
export const letterFor = (G, day) => {
  const l = LETTERS[day];
  return typeof l === 'function' ? l(G) : l;
};

// ---------- 剧情当事人 ----------
const job = (name) => JOBS.find((j) => j.name === name);
function storySoul(day, o) {
  const s = makeSoul({ day, daily: null }, 'normal');
  const j = job(o.job);
  Object.assign(s, {
    story: o.id, name: o.name, job: j.name, sex: j.sex, hometown: o.hometown, age: o.age,
    yangshou: o.yangshou ?? o.age, cause: o.cause, urgent: false, bribe: o.bribe || 0,
  });
  s.face = makeFace(j, o.age, o.head); s.face.v = o.v ?? 0;
  s.regFace = s.face; s.regName = s.ledgerName = s.transferName = s.name; s.sealCounty = s.hometown;
  s.points = o.points; s.deeds = o.deeds;
  if (o.tamper) { tamper(s, o.tamper[0], o.tamper[1], o.tamper[2]); s.deeds = o.deeds; }
  s.opt = { transfer: true };
  rebuild(s);
  s.answers.past = { q: '问往事', say: '这些年，可有什么放不下的事？', free: true, text: o.past, field: null, choices: o.choices };
  s.onJudge = o.onJudge;
  return s;
}

// 选项：{ label, when?(G), reply, effect?(G) }
export const STORY_SOULS = {
  8: {
    at: 1,
    make: (day) => storySoul(day, {
      id: 'zhouwen', name: '周文', job: '医者', head: 1, hometown: '钱塘', age: 64, cause: '到期核卷',
      points: 46, deeds: ['施粥济贫', '救人于水火'],
      past: '老朽周文，钱塘人，行医四十年。去年腊月约期便到了，行李都收拾停当，传唤票却迟迟不来——倒是巷口周家那个在县衙当文书的后生，那夜被人领走，再没回来。街坊都说，是案馆传错了人。',
      choices: [
        { label: '“那后生……叫什么？”', reply: '“周文书。名字跟老朽就差一个字。”老人眯眼看你，“大人，您这眉眼，倒有几分像他。”', effect: (G) => { G.story.metZhouWen = true; } },
        { label: '不再多问', reply: '你垂下眼，提笔翻过一页。' },
      ],
    }),
  },
  14: {
    at: 2,
    make: (day) => storySoul(day, {
      id: 'shuyan', name: '沈砚', job: '书生', head: 1, hometown: '长安', age: 19, cause: '旧事申说',
      points: 32, deeds: ['奉养双亲', '拾金不昧'],
      past: '小人是前任主事沈墨沈先生的书童。……大人坐的这张案，原是我家先生的。先生失踪前夜交给我一页纸，说“若我不回，交给下一个坐这张案的人”。案馆一关就是三年，小人便等了三年。',
      choices: [
        { label: '收下残页', reply: '残页上是一行小楷：<b>“簿房每月送来的摘页，朱批的善恶点与事迹常对不上。我已暗记七人。——沈墨”</b>', effect: (G) => { G.story.pages = Math.max(G.story.pages, 1); } },
        { label: '不收，让他带走', reply: '书童愣了愣，把纸重新叠好，揣回怀里。' },
      ],
    }),
  },
  22: {
    at: 1,
    make: (day) => storySoul(day, {
      id: 'qian', name: '钱满仓', job: '商贾', head: 1, hometown: '江宁', age: 52, cause: '到期核卷',
      points: -70, deeds: ['放贷盘剥', '谋财害命'], tamper: ['raised', -70, 88], bribe: 200,
      past: '大人何必多问？我钱家每年给崔司簿送三车节礼，簿上写的什么，就是什么。',
      choices: [
        { label: '“崔司簿……收你的礼做什么？”', reply: '钱满仓笑而不答，只拿指节敲了敲那页善恶簿。朱批的“+88”在灯下泛着一点金光。' },
      ],
    }),
    onJudge: (G, v) => { if (v === HOLD) G.story.qianHeld = true; },
  },
  33: {
    at: 1,
    make: (day) => storySoul(day, {
      id: 'shenmo', name: '沈默', job: '道士', head: 2, hometown: '山阴', age: 75, cause: '到期核卷',
      points: 68, deeds: ['修桥补路', '收养孤儿'], tamper: ['lowered', 68, -72],
      past: '贫道三年前在山阴破庙里醒来，前事都忘了。可是……这馆里的书架，我好像数过，一共十二列。案上那方砚台，左角缺了一块，是不是？贫道明明没来过这里，却总觉得在这张案后坐过很久。',
      choices: [
        { label: '取出残页给他看', when: (G) => G.story.pages >= 1,
          reply: '老道士捧着残页，手抖得厉害。良久，他抬起头，眼里像是换了一个人：“我是沈墨。……崔珏收钱改簿，我暗记了七人，被他发觉。他灌我喝下忘忧汤，改了我的卷宗，连夜把我送出城去。你那张传唤票，本该传钱塘周文——“书”字是崔珏亲手添的，朱砂里掺了金粉，和他改簿的笔一样。”',
          effect: (G) => { G.story.truth = true; } },
        { label: '“道长记错了。”', reply: '老道士摇摇头，不再言语。' },
      ],
    }),
    onJudge: (G, v) => { if (v === HOLD) G.story.shenmoHeld = true; },
  },
  36: {
    at: 2,
    make: (day) => storySoul(day, {
      id: 'mother', name: '周王氏', job: '织妇', head: 2, hometown: '钱塘', age: 60, cause: '旧事申说',
      points: 52, deeds: ['奉养双亲', '施粥济贫'],
      past: '老身是来找儿子的。我儿在县衙当文书，去年冬天夜里被一张票传走，便没再回来。衙门里说，查无此人……老身织了一年的布，攒够路费才走到这里。大人，您可曾见过他？',
      choices: [
        { label: '（摘下主事帽）“娘，是我。”', reply: '老妇人怔怔看着你，伸手想摸你的脸，又缩了回去：“……儿啊，你瘦了。”', effect: (G) => { G.story.momMet = true; } },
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
    text: () => '闭馆后收拾卷宗，你发现案子底下的抽屉有一层夹板。夹板里压着一页发黄的纸，字迹是前任主事沈墨的。',
    choices: [
      { label: '细读', result: () => '<b>“改簿之笔，朱砂里掺了金粉，灯下一照便知。簿房的笔不掺金，只有一个人的笔掺。——沈墨”</b><br>从明日起，你会留意善恶点上的金光。',
        effect: (G) => { G.story.goldInk = true; G.story.pages = Math.max(G.story.pages, 1) + 1; } },
      { label: '原样放回', result: () => '你把夹板按回原处，什么也没看见。' },
    ],
  },
  30: {
    title: '海外来客', npc: ['envoy', '海外书商'],
    text: () => '一位高鼻深目的书商夹着一本厚册走进案馆，黑袍上绣着陌生的纹样。“我只收一样东西——人的卷宗。你这里暂缓的那些人，卷宗留着也是占地方。”他把一叠银票放在案上，“卖给我，这些归你。”你知道，卷宗一卖，那些人在本地就再没有来历了。',
    choices: [
      { label: '收下银票', result: () => '书商满意地捆起几册卷宗。第二天，有几户人家来案馆打听亲人，你只能说查无此人。（俸禄 +200，口碑 −40）',
        effect: (G) => { G.money += 200; G.faith = Math.max(0, G.faith - 40); G.story.envoy = 'deal'; } },
      { label: '“案馆的卷宗，不卖。”', result: () => '书商耸耸肩：“迟早的事。”他收起银票，走入夜色。（口碑 +20）',
        effect: (G) => { G.faith = Math.min(1000, G.faith + 20); G.story.envoy = 'refused'; } },
      { label: '“你认得一位姓崔的司簿吗？”', when: (G) => G.story.pages >= 1 || G.story.goldInk,
        result: () => '书商愣了一下，随即笑了：“崔大人？他卖给我的卷宗可不便宜。簿上改个数，人就归我了。”他打量你，“你要是想告他，我可以作证——条件是，你别再拦我的生意。”',
        effect: (G) => { G.story.envoy = 'testimony'; G.story.envoyTestimony = true; } },
    ],
  },
  40: {
    title: '崔司簿夜访', npc: ['cui', '崔珏'],
    text: (G) => `崔珏提着灯笼进来，笑容和气：“厢房里那 ${G.story.witnesses} 个簿上有误的人，我今夜就领走。你点个头，五十日后，这案馆便是你的。”`,
    choices: [
      { label: '交给他', result: () => '崔珏亲自点了人数，留下一包银钱。“识时务。”灯笼的光渐渐远了。（俸禄 +200）',
        effect: (G) => { G.story.handed = true; G.story.witnesses = 0; G.money += 200; } },
      { label: '“尚未核完，不便移交。”', result: () => '崔珏的笑容淡了一点。“好，好。你再想想。”' },
    ],
  },
  45: {
    title: '自己的卷宗',
    text: () => '夜深，你在旧卷堆底摸到一册身份卷宗。封皮上的名字是你自己的：<b>周文书，钱塘县人，约期六十二，年岁二十四，案由到期核卷</b>。夹在里面的传唤票上，“周文”二字墨色陈旧，唯独那个“书”字新些。',
    choices: [
      { label: '对着灯看那个“书”字', when: (G) => G.story.goldInk, result: () => '灯下，“书”字的朱砂里闪着细细的金粉——和改簿的笔一模一样。',
        effect: (G) => { G.story.ownReg = true; G.story.ticketProof = true; } },
      { label: '收起卷宗', result: () => '年岁未到约期，又非急案——按馆规，这是误传之人。你把卷宗收进袖中。',
        effect: (G) => { G.story.ownReg = true; } },
    ],
  },
};

// ---------- 终卷 ----------
const hasProof = (st) => st.truth || st.ticketProof || st.envoyTestimony;
export const canExpose = (st) => !st.handed && hasProof(st) && (st.shenmoHeld || st.witnesses >= 5);

export function finaleOptions(G) {
  const st = G.story;
  const opts = [];
  opts.push({ id: 'expose', label: '呈证馆主，揭发崔珏', ok: canExpose(st),
    why: st.handed ? '人证已交给崔珏' : !hasProof(st) ? '缺物证或证词' : !(st.shenmoHeld || st.witnesses >= 5) ? `缺人证（沈墨或五名改簿当事人，现有 ${st.witnesses}）` : '' });
  opts.push({ id: 'return', label: '自认误传，放行归家', ok: st.ownReg, why: st.ownReg ? '' : '未找到自己的卷宗' });
  if (st.handed) opts.push({ id: 'stay', label: '随崔珏出馆，留任主事', ok: true, why: '' });
  opts.push({ id: 'yield', label: '交还主事印，静候安排', ok: true, why: '' });
  return opts;
}

export const STORY_ENDINGS = {
  dawn_return: ['拨云见日', (G) => `馆主当堂翻开善恶簿，金粉朱批一页页现形。崔珏被革去司簿，交官府问罪，沈墨复任主事。他亲手在你的卷宗上批了“误传，放归”。你推开钱塘的家门，窗外正是腊月。${G.story.momMet ? '母亲从灶前回过头来：“怎么才回来？汤都热了三遍了。”' : ''}`],
  dawn_stay: ['案馆主事', () => '崔珏伏法，沈墨复职，却把主事的印推回你面前：“你比我更适合坐这张案。”此后案馆的善恶簿，再无一笔掺金。'],
  return_quiet: ['归家', (G) => `你按馆里的规矩，给自己批了“放行归家”。走到钱塘时，正下着雪。${G.story.momMet ? '家里的灯还亮着。' : ''}案馆的新主事是谁？听说，也是传唤票上一字之误传来的。`],
  accomplice: ['同流', () => '馆外，崔珏递给你一支新笔，笔杆沉甸甸的，朱砂里闪着金粉。从此你是案馆的正式主事，簿上写什么，就是什么。'],
};
