// 志怪典藏馆：古籍收藏、识破过的异客、见过的当事人、购置过的案具、打过交道的人物
// 收录状态存在存档的 G.codex 里：{ books, kinds, souls, items, npcs }
import { drawDocPortrait, drawSoulTexture } from './portrait.js';
import { ARTIFACTS, BOOKS } from './data.js';

export const newCodex = () => ({ books: {}, kinds: {}, souls: {}, items: {}, npcs: {} });

// 异客：破绽与古籍出处
export const KINDS = {
  maoming: { name: '冒名顶替', mask: '卷宗画像', true: '本人', tell: '卷宗画像与本人形貌不符，眉眼、胡须、痣总有一处对不上；名字在别的文书上差一个字。', src: '《夷坚志·虞定国》', art: '问心香' },
  huapi: { name: '画皮妖', mask: '假面', true: '真身', tell: '文书无懈可击，问起籍贯、年岁、案由、营生却总说错两样；耳后有一道缝线。', src: '《聊斋志异·画皮》', art: '明镜' },
  weizao: { name: '伪造文书', mask: '假印', true: '本人', tell: '文牒县印上的县名与籍贯不符，或移案日早于立案日。', src: '《夷坚志》', art: '旧档拓本' },
  jingguai: { name: '狐媚精怪', mask: '假面', true: '真身', tell: '自称活了几百岁，案由也说不圆；袍底露出狐尾，或袖口伸出枯枝般的手。', src: '《搜神记·五酉》', art: '照妖镜' },
  luosha: { name: '罗刹鸟', mask: '假面', true: '鸟骨', tell: '文书、供词几乎滴水不漏，只有善恶簿上的名字差一个字；身后的影子是鸟兽形。', src: '《子不语·罗刹鸟》', art: '照骨灯' },
};

// 当事人：剧情人物与两类特殊当事人
export const SOULS = {
  zhouwen: { name: '周文', note: '钱塘老郎中。本该在去年腊月被传唤，被传走的却是巷口的周文书。' },
  shuyan: { name: '沈砚', note: '前任主事沈墨的书童，揣着先生留给下一任主事的残页，等了三年。' },
  qian: { name: '钱满仓', note: '江宁商贾。年年给崔司簿送三车节礼，善恶簿上的 +88 闪着金光。' },
  shenmo: { name: '沈默', note: '山阴老道士，记得馆里有十二列书架。他就是失了记忆的前任主事沈墨。' },
  mother: { name: '周王氏', note: '周文书的母亲。儿子去年冬天被一张票传走，她织了一年布攒路费，找到案馆来。' },
  wugou: { name: '误传之人', note: '年岁未到约期、又非急案，是传唤票写错传来的人。按馆规放行归家——周文书自己也是一个。' },
  tamper: { name: '改簿之人', note: '善恶点与所载事迹正相反，簿子被人改过。留馆的改簿当事人，就是揭发崔珏的人证。' },
};

// 人物
export const NPCS = {
  cui: { name: '崔珏', note: '总馆的司簿，每日开馆前写信来。和气、周到，朱砂笔里掺着金粉。', src: '原创' },
  liu: { name: '柳三娘', note: '案馆隔壁案具铺的掌柜，见过的怪事比你理过的卷还多。茶是不卖给主事的，只送。', src: '原创' },
  envoy: { name: '海外书商', note: '渡海而来，夹着一本厚册，只收一样东西：人的卷宗。', src: '原创' },
  shenmo: { name: '沈墨', note: '前任主事。查到有人改簿，被灌了忘忧汤，改了卷宗，连夜送出城去。', src: '原创' },
};

/** 把头像画进一个小画布：face 用卷宗画像画法；reveal 时用立绘裁出原形头部 */
function headCanvas(face, { job, reveal, variant } = {}) {
  const c = document.createElement('canvas'); c.width = 168; c.height = 210;
  if (reveal) {
    const big = document.createElement('canvas'); big.width = 512; big.height = 1024;
    drawSoulTexture(big, face, { job, reveal, variant });
    const x = c.getContext('2d');
    x.fillStyle = '#3b3a55'; x.fillRect(0, 0, 168, 210);
    x.drawImage(big, 116, 0, 280, 350, 0, 0, 168, 210);
  } else drawDocPortrait(c, face);
  return c;
}

/** 渲染典藏馆。G：存档；onClose：合上时调用。返回 { html, mount } */
export function codexView(G, tab, selId) {
  const cx = G.codex || newCodex();
  const tabs = { 古籍: 'books', 异客: 'kinds', 当事人: 'souls', 案具: 'items', 人物: 'npcs' };
  const book = { kinds: KINDS, souls: SOULS, npcs: NPCS, books: Object.fromEntries(BOOKS.map((b) => [b.id, b])), items: Object.fromEntries(ARTIFACTS.map((a) => [a.id, a])) }[tabs[tab]];
  const got = cx[tabs[tab]];
  const ids = Object.keys(book);
  const sel = selId && got[selId] ? selId : ids.find((id) => got[id]);
  const total = ids.length, have = ids.filter((id) => got[id]).length;

  const thumb = (id) => {
    const e = book[id], ok = !!got[id];
    if (tabs[tab] === 'books') return `<div class="codex-thumb book${ok ? '' : ' locked'}${id === sel ? ' sel' : ''}" data-id="${id}" data-set="${e.set}" title="${ok ? e.name : '未收录 · ' + e.hint}"><span class="spine">${ok ? e.name : '?'}</span></div>`;
    return `<div class="codex-thumb${ok ? '' : ' locked'}${id === sel ? ' sel' : ''}" data-id="${id}">
      ${ok ? `<div class="th" data-th="${id}"></div>` : '<span class="q">?</span>'}<span class="nm">${ok ? e.name : '未收录'}</span></div>`;
  };
  let card = '<p class="codex-count">尚未收录任何条目。</p>';
  if (sel) {
    const e = book[sel], rec = got[sel];
    if (tabs[tab] === 'books') {
      card = `<h3>${e.name}</h3><p class="book-set">《${e.set}》</p><div data-pic="book"></div><p class="book-note">${e.note}</p><p class="codex-count">第${rec.day}日收得 · ${e.hint}</p>`;
    } else if (tabs[tab] === 'kinds') {
      card = `<h3>${e.name}</h3><div class="codex-pair"><figure><div data-pic="mask"></div><figcaption>${e.mask}</figcaption></figure><figure><div data-pic="true"></div><figcaption>${e.true}</figcaption></figure></div>
        <p><b>破绽：</b>${e.tell}</p><p><b>对症案具：</b>${e.art}</p><p class="codex-count">已识破 ${rec.n || 1} 名</p>`;
    } else if (tabs[tab] === 'souls') {
      card = `<h3>${e.name}</h3><div class="codex-pair"><figure><div data-pic="mask"></div><figcaption>${rec.name || e.name}</figcaption></figure><figure style="text-align:left"><p>${e.note}</p></figure></div>`;
    } else if (tabs[tab] === 'items') {
      card = `<h3>${e.name}</h3><div class="codex-pair"><figure><div data-pic="icon"></div></figure><figure style="text-align:left"><p>${e.desc}</p></figure></div>`;
    } else {
      card = `<h3>${e.name}</h3><div class="codex-pair"><figure><div data-pic="npc"></div></figure><figure style="text-align:left"><p>${e.note}</p></figure></div>`;
    }
    if (tabs[tab] !== 'books') card += `<div class="codex-src"><b>古籍出处</b><span>${e.src || '—'}</span></div>`;
  }
  // 古籍按两部书分两层书架
  const shelf = (set) => `<div class="shelf"><b class="shelf-tag">${set}</b>${ids.filter((id) => book[id].set === set).map(thumb).join('')}</div>`;
  const grid = tabs[tab] === 'books' ? `<div class="codex-shelves">${shelf('聊斋志异')}${shelf('搜神记')}</div>` : `<div class="ledger-page codex-grid">${ids.map(thumb).join('')}</div>`;
  const html = `<h2>志怪典藏馆</h2>
    <div class="tabs">${Object.keys(tabs).map((k) => `<button class="btn ${k === tab ? 'on' : ''}" data-tab="${k}">${k}</button>`).join('')}</div>
    <div class="codex">${grid}
      <div class="codex-card">${card}</div></div>
    <p class="codex-count">已收录 ${have} / ${total}</p>`;

  /** 挂载后把画像画进去 */
  const mount = (el, { artIcon, portrait }) => {
    const pic = (id) => {
      const e = book[id], rec = got[id];
      if (tabs[tab] === 'kinds') return rec.face ? headCanvas(rec.face, { job: rec.job, reveal: ['huapi', 'jingguai', 'luosha'].includes(id) ? id : null, variant: 0 }) : null;
      if (tabs[tab] === 'souls') return rec.face ? headCanvas(rec.face) : null;
      if (tabs[tab] === 'npcs') { const d = document.createElement('div'); d.innerHTML = portrait(id, e.name); return d.firstElementChild; }
      if (tabs[tab] === 'items') { const d = document.createElement('div'); d.innerHTML = artIcon(e, 64); return d; }
      const d = document.createElement('span'); d.className = 'seal-mini'; d.textContent = e.name; return d;
    };
    el.querySelectorAll('[data-th]').forEach((box) => { const p = pic(box.dataset.th); if (p) box.replaceWith(p); else box.remove(); });
    if (!sel) return;
    const rec = got[sel];
    const put = (k, node) => { const box = el.querySelector(`[data-pic="${k}"]`); if (box && node) box.replaceWith(node); };
    if (tabs[tab] === 'books') { const im = new Image(); im.className = 'book-pic'; im.src = `./assets/books/${sel}.webp`; put('book', im); return; }
    if (tabs[tab] === 'kinds' && rec.face) {
      if (sel === 'maoming') { put('mask', headCanvas(rec.regFace || rec.face)); put('true', headCanvas(rec.face)); }
      else if (sel === 'weizao') { put('mask', sealCanvas(rec.seal || '伪')); put('true', headCanvas(rec.face)); }
      else { put('mask', headCanvas(rec.face)); put('true', headCanvas(rec.face, { job: rec.job, reveal: sel, variant: 1 })); }
    } else if (tabs[tab] === 'souls' && rec.face) put('mask', headCanvas(rec.face));
    else if (tabs[tab] === 'items') { const d = document.createElement('div'); d.className = 'pic'; d.innerHTML = artIcon(book[sel], 96); put('icon', d); }
    else if (tabs[tab] === 'npcs') { const d = document.createElement('div'); d.innerHTML = portrait(sel, book[sel].name); put('npc', d); }
  };
  return { html, mount, tabs };
}

/** 伪造的县印 */
function sealCanvas(county) {
  const c = document.createElement('canvas'); c.width = 168; c.height = 210;
  const x = c.getContext('2d');
  x.fillStyle = '#d6c59a'; x.fillRect(0, 0, 168, 210);
  x.strokeStyle = '#a8331f'; x.lineWidth = 6; x.strokeRect(34, 55, 100, 100);
  x.lineWidth = 2; x.strokeRect(42, 63, 84, 84);
  x.fillStyle = '#a8331f'; x.font = '900 26px "Noto Serif SC", serif'; x.textAlign = 'center';
  x.fillText(county.slice(0, 2), 84, 100); x.fillText('县印', 84, 134);
  x.font = '700 16px "Noto Serif SC", serif'; x.fillText('印文与籍贯不符', 84, 190);
  return c;
}
