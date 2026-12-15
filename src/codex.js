// 志怪典藏馆：识破过的伪人、见过的亡魂、购置过的法宝、打过交道的人物
// 收录状态存在存档的 G.codex 里：{ kinds, souls, items, npcs }
import { drawDocPortrait, drawSoulTexture } from './portrait.js';
import { ARTIFACTS } from './data.js';

export const newCodex = () => ({ kinds: {}, souls: {}, items: {}, npcs: {} });

// 伪人：破绽与古籍出处
export const KINDS = {
  maoming: { name: '冒名顶替', mask: '冥籍画像', true: '本人', tell: '冥籍画像与本人形貌不符，眉眼、胡须、痣总有一处对不上；名字在别的文书上差一个字。', src: '《夷坚志·虞定国》', art: '回溯香' },
  huapi: { name: '画皮鬼', mask: '假面', true: '真身', tell: '文书无懈可击，问起籍贯、年岁、死因、营生却总说错两样；耳后有一道缝线。', src: '《聊斋志异·画皮》', art: '冥镜' },
  weizao: { name: '伪造文书', mask: '假印', true: '冥籍', tell: '城隍印上的县名与籍贯不符，或移交日早于卒日。', src: '《夷坚志》', art: '火字簿拓本' },
  jingguai: { name: '狐媚精怪', mask: '假面', true: '真身', tell: '自称活了几百岁，死因也说不圆；袍底露出狐尾，或袖口伸出枯枝般的手。', src: '《搜神记·五酉》', art: '照妖镜' },
  luosha: { name: '罗刹鸟', mask: '假面', true: '鸟骨', tell: '文书、供词几乎滴水不漏，只有善恶簿上的名字差一个字；地上的影子是鸟兽形。', src: '《子不语·罗刹鸟》', art: '照骨灯' },
};

// 亡魂：剧情亡魂与两类特殊亡魂
export const SOULS = {
  zhouwen: { name: '周文', note: '钱塘老郎中。本该在去年腊月被勾走，被勾走的却是巷口的周文书。' },
  shuyan: { name: '沈砚', note: '前任判官沈墨的书童，带着先生留给下一任判官的残页，在阳间等了三年。' },
  qian: { name: '钱满仓', note: '江宁商贾。年年给崔府君烧三车冥钞，善恶簿上的 +88 闪着金光。' },
  shenmo: { name: '沈默', note: '山阴老道士，记得殿里有十二根柱子。前任判官沈墨的转世。' },
  mother: { name: '周王氏', note: '周文书的母亲。儿子去年冬天睡下便没醒，她哭了一年，也病死了。' },
  wugou: { name: '误勾之魂', note: '享年未及阳寿、又非横死，是勾魂使勾错的人。按规程放行还阳——周文书自己也是一个。' },
  tamper: { name: '改簿之魂', note: '善恶点与所载事迹正相反，簿子被人改过。留府的改簿亡魂，就是揭发崔珏的人证。' },
};

// 人物
export const NPCS = {
  cui: { name: '崔珏', note: '第十殿的崔府君，每日开堂前写信来。和气、周到，朱砂笔里掺着金粉。', src: '《西游记》《唐太宗入冥记》' },
  mengpo: { name: '孟婆', note: '奈何桥边的老妇人，夜里兼管法宝阁。汤是不卖给判官的。', src: '民间信仰' },
  envoy: { name: '西方使者', note: '从没有轮回的西方地狱来，夹着一本厚书，想用赎罪券换走候审监里的亡魂。', src: '原创' },
  shenmo: { name: '沈墨', note: '前任判官。查到有人改簿，被改了自己的簿，打入轮回。', src: '原创' },
};

/** 把头像画进一个小画布：face 用冥籍画像画法；reveal 时用立绘裁出原形头部 */
function headCanvas(face, { job, reveal, variant } = {}) {
  const c = document.createElement('canvas'); c.width = 168; c.height = 210;
  if (reveal) {
    const big = document.createElement('canvas'); big.width = 512; big.height = 1024;
    drawSoulTexture(big, face, { job, reveal, variant });
    const x = c.getContext('2d');
    x.fillStyle = '#18221c'; x.fillRect(0, 0, 168, 210);
    x.drawImage(big, 116, 0, 280, 350, 0, 0, 168, 210);
  } else drawDocPortrait(c, face);
  return c;
}

/** 渲染典藏馆。G：存档；onClose：合上时调用。返回 { html, mount } */
export function codexView(G, tab, selId) {
  const cx = G.codex || newCodex();
  const tabs = { 伪人: 'kinds', 亡魂: 'souls', 法宝: 'items', 灵差: 'npcs' };
  const book = { kinds: KINDS, souls: SOULS, npcs: NPCS, items: Object.fromEntries(ARTIFACTS.map((a) => [a.id, a])) }[tabs[tab]];
  const got = cx[tabs[tab]];
  const ids = Object.keys(book);
  const sel = selId && got[selId] ? selId : ids.find((id) => got[id]);
  const total = ids.length, have = ids.filter((id) => got[id]).length;

  const thumb = (id) => {
    const e = book[id], ok = !!got[id];
    return `<div class="codex-thumb${ok ? '' : ' locked'}${id === sel ? ' sel' : ''}" data-id="${id}">
      ${ok ? `<div class="th" data-th="${id}"></div>` : '<span class="q">?</span>'}<span class="nm">${ok ? e.name : '未收录'}</span></div>`;
  };
  let card = '<p class="codex-count">尚未收录任何条目。</p>';
  if (sel) {
    const e = book[sel], rec = got[sel];
    if (tabs[tab] === 'kinds') {
      card = `<h3>${e.name}</h3><div class="codex-pair"><figure><div data-pic="mask"></div><figcaption>${e.mask}</figcaption></figure><figure><div data-pic="true"></div><figcaption>${e.true}</figcaption></figure></div>
        <p><b>破绽：</b>${e.tell}</p><p><b>克制法宝：</b>${e.art}</p><p class="codex-count">已识破 ${rec.n || 1} 名</p>`;
    } else if (tabs[tab] === 'souls') {
      card = `<h3>${e.name}</h3><div class="codex-pair"><figure><div data-pic="mask"></div><figcaption>${rec.name || e.name}</figcaption></figure><figure style="text-align:left"><p>${e.note}</p></figure></div>`;
    } else if (tabs[tab] === 'items') {
      card = `<h3>${e.name}</h3><div class="codex-pair"><figure><div data-pic="icon"></div></figure><figure style="text-align:left"><p>${e.desc}</p></figure></div>`;
    } else {
      card = `<h3>${e.name}</h3><div class="codex-pair"><figure><div data-pic="npc"></div></figure><figure style="text-align:left"><p>${e.note}</p></figure></div>`;
    }
    card += `<div class="codex-src"><b>古籍出处</b><span>${e.src || '—'}</span></div>`;
  }
  const html = `<h2>志怪典藏馆</h2>
    <div class="tabs">${Object.keys(tabs).map((k) => `<button class="btn ${k === tab ? 'on' : ''}" data-tab="${k}">${k}</button>`).join('')}</div>
    <div class="codex"><div class="ledger-page codex-grid">${ids.map(thumb).join('')}</div>
      <div class="codex-card">${card}</div></div>
    <p class="codex-count">本卷收录 ${have} / ${total}</p>`;

  /** 挂载后把画像画进去 */
  const mount = (el, { artIcon, portrait }) => {
    const pic = (id) => {
      const e = book[id], rec = got[id];
      if (tabs[tab] === 'kinds') return rec.face ? headCanvas(rec.face, { job: rec.job, reveal: ['huapi', 'jingguai', 'luosha'].includes(id) ? id : null, variant: 0 }) : null;
      if (tabs[tab] === 'souls') return rec.face ? headCanvas(rec.face) : null;
      if (tabs[tab] === 'items') { const d = document.createElement('div'); d.innerHTML = artIcon(e, 64); return d; }
      const d = document.createElement('span'); d.className = 'seal-mini'; d.textContent = e.name; return d;
    };
    el.querySelectorAll('[data-th]').forEach((box) => { const p = pic(box.dataset.th); if (p) box.replaceWith(p); else box.remove(); });
    if (!sel) return;
    const rec = got[sel];
    const put = (k, node) => { const box = el.querySelector(`[data-pic="${k}"]`); if (box && node) box.replaceWith(node); };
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

/** 伪造的城隍印 */
function sealCanvas(county) {
  const c = document.createElement('canvas'); c.width = 168; c.height = 210;
  const x = c.getContext('2d');
  x.fillStyle = '#d6c59a'; x.fillRect(0, 0, 168, 210);
  x.strokeStyle = '#a8331f'; x.lineWidth = 6; x.strokeRect(34, 55, 100, 100);
  x.lineWidth = 2; x.strokeRect(42, 63, 84, 84);
  x.fillStyle = '#a8331f'; x.font = '900 26px "Noto Serif SC", serif'; x.textAlign = 'center';
  x.fillText(county.slice(0, 2), 84, 100); x.fillText('城隍', 84, 134);
  x.font = '700 16px "Noto Serif SC", serif'; x.fillText('印文与籍贯不符', 84, 190);
  return c;
}
