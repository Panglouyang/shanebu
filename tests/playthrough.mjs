// 自动通关：在真实页面里点完整个流程（书信、结算、夜间事件、案具铺、终卷），检查报错、缺图、旧词和溢出。
// 用法：npx vite preview --port 4173 & node tests/playthrough.mjs
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BAD = /地府|阴间|阴曹|地牢|审判|判官|阎|冥|魂|鬼|轮回|城隍|孟婆|阳寿|阴寿|还阳|投胎|地狱|黄泉|奈何桥|勾魂|误勾|亡者|伪人|undefined|NaN|\[object/;
const b = await chromium.launch(), out = [];
// 每段：起始日、终止日、剧情开局、选哪个选项（0 第一个 / 1 最后一个）
const RUNS = [[1, 17, '', 0], [18, 34, 'pages=2', 0], [35, 50, 'pages=2,witnesses=4,truth,shenmoHeld', 0], [1, 17, '', 1], [18, 34, 'pages=1,goldInk', 1], [35, 50, 'handed', 1]];
await Promise.all(RUNS.map(async ([from, to, story, last]) => {
  const tag = `${from}-${to}/${last}`, p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.on('pageerror', (e) => out.push(`${tag} 报错 ${e.message}`));
  // 预览服务器找不到文件时会回首页，所以还要看类型；罗刹鸟原形没有时借用画皮妖，属正常
  p.on('response', (r) => { if (/assets\//.test(r.url()) && !/luosha/.test(r.url()) && (r.status() >= 400 || /html/.test(r.headers()['content-type'] || ''))) out.push(`${tag} 缺文件 ${r.url()}`); });
  await p.goto(`http://localhost:4173/?debug=1&day=${from}&story=${story}`);
  await p.waitForSelector('#t-new'); await p.click('#t-new');
  const r = await p.evaluate(async ([to, last, badSrc]) => {
    const BAD = new RegExp(badSrc), log = [], seen = new Set(), ends = [], $ = (q) => document.querySelector(q), tick = () => new Promise((r) => setTimeout(r, 25));
    const look = (where) => {
      const t = document.body.innerText, m = t.match(BAD); if (m) log.push(`第${dbg.G.day}日 ${where} 出现「${m[0]}」：${t.slice(Math.max(0, m.index - 15), m.index + 15).replace(/\n/g, ' ')}`);
      const c = $('.modal-card'); if (c && c.scrollHeight > c.clientHeight + 2) log.push(`第${dbg.G.day}日 ${where} 弹窗溢出 ${c.scrollHeight}>${c.clientHeight}`);
    };
    for (let guard = 0; guard < 2000; guard++) {
      await tick();
      const go = $('#go'), next = $('#next'), ok = $('#ok'), sleep = $('#sleep'), again = $('#again');
      const card = $('.modal-card') || document.body;
      if (again) { look('结局'); ends.push(card.querySelector('.big, h2')?.innerText); break; }
      if (go) {
        look('书信'); if (dbg.G.day > to) break;
        const D = dbg.D; // 当天案子：答对八成
        D.souls.forEach((s) => { for (const a of Object.values(s.answers || {})) if (a?.text && BAD.test(a.text)) log.push('供词：' + a.text); });
        for (const s of D.souls) if (s.story && !seen.has(s.story)) { seen.add(s.story); const m = JSON.stringify(s).match(BAD); if (m) log.push(`剧情人物 ${s.name}：${m[0]}`); }
        D.results = D.souls.map((s, i) => ({ soul: s, correct: '善卷', verdict: i % 5 === 4 ? '平卷' : '善卷', ok: i % 5 !== 4 }));
        $('#go').remove(); dbg.closeModal(); dbg.G.life = Math.max(dbg.G.life, 50); dbg.endShift(); continue;
      }
      if (next) { look('结算'); $('#arch').click(); await tick(); look('归档'); $('#arch-back').click(); await tick(); $('#next').click(); continue; }
      if (ok) { look('夜间结果'); ok.click(); continue; }
      const cs = [...document.querySelectorAll('[data-c],[data-f]:not([disabled]),[data-g]')];
      if (cs.length && !sleep) { look('夜间事件'); cs[last ? cs.length - 1 : 0].click(); continue; }
      if (sleep) { look('案具铺'); sleep.click(); continue; }
    }
    return { log, day: dbg.G.day, ends, seen: [...seen] };
  }, [to, last, BAD.source]).catch((e) => ({ log: ['中断 ' + e.message.slice(0, 200)] }));
  out.push(...r.log.map((l) => `${tag} ${l}`)); console.log(`${tag} 走到第 ${r.day} 日`, r.ends?.join() || '', `剧情人物 ${r.seen?.length}`);
}));
console.log(out.length ? [...new Set(out)].join('\n') : '全程通过'); await b.close(); process.exit(out.length ? 1 : 0);
