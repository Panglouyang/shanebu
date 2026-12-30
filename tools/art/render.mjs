// 渲染：node tools/art/render.mjs [名字前缀…]   需要 tools/art/fonts/（见 fonts.py）
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import * as S from './scenes.mjs';
import * as I from './items.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(new URL(import.meta.url).pathname), out = path.join(here, '../../public/assets');
const font = fs.readFileSync(path.join(here, 'fonts/title.woff2')).toString('base64');
const jobs = {
  'scene/desk': [S.desk, 1800, 760],   // 内景、封面、案具铺改用 art-source/v2 的整张图，见 tools/import_art.py
  ...Object.fromEntries(Object.entries(I.icons).map(([k, fn]) => ['icons/' + k, [fn, 320, 320, 1]])),
  ...Object.fromEntries(Object.entries(I.props).map(([k, [fn, w, h]]) => ['props/' + k, [fn, w, h, 1]])),
  ...Object.fromEntries(Object.entries(I.bookPics).filter(([k]) => !['laoshan', 'liji'].includes(k)).map(([k, fn]) => ['books/' + k, [fn, 560, 360]])),
};
const want = process.argv.slice(2);
const list = Object.entries(jobs).filter(([k]) => !want.length || want.some((w) => k.startsWith(w)));
const b = await chromium.launch();
await Promise.all([0, 1, 2, 3].map(async (n) => {
  for (const [k, [fn, w, h, alpha]] of list.filter((_, i) => i % 4 === n)) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(`<style>@font-face{font-family:ZMX;src:url(data:font/woff2;base64,${font})}body{margin:0;${alpha ? 'background:transparent' : ''}}svg{display:block}</style><i style="font-family:ZMX;position:absolute;opacity:0">案</i>${fn(w, h)}`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `/tmp/art-${k.replace('/', '_')}.png`, omitBackground: !!alpha });
    await p.close(); console.log(k);
  }
}));
await b.close();
fs.writeFileSync('/tmp/art-list.json', JSON.stringify(list.map(([k]) => k)));
