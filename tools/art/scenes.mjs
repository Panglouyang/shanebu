import { C, srand, rnd, svg, P, R, E, G, at, plank, cloud, lantern, shelf, books, branch, pavilion, banner, oilLamp } from './kit.mjs';

/** 案馆内景：正中一扇大窗，两侧书架。人物站在窗前 */
export function hall(W = 2400, H = 1000) {
  srand(11);
  let s = R(0, 0, W, H, C.wood0, 0);
  for (let i = 0; i < 16; i++) s += plank(i * 150, 0, 150, H, 1, true);
  // 窗外夜景
  const wx = 520, wy = 90, ww = 1360, wh = 910;
  s += `<clipPath id="win"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}"/></clipPath>`;
  let o = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262a49"/><stop offset=".55" stop-color="#3f4774"/><stop offset="1" stop-color="#59608c"/></linearGradient>${R(wx, wy, ww, wh, 'url(#sky)', 0)}`;
  o += `<circle cx="900" cy="300" r="190" fill="#fff" opacity=".05"/><circle cx="900" cy="300" r="140" fill="#fff" opacity=".07"/>` + E(900, 300, 92, 92, C.moon, 0) + `<g fill="#cdbf9f" opacity=".45"><circle cx="870" cy="280" r="17"/><circle cx="926" cy="324" r="24"/><circle cx="898" cy="250" r="9"/></g>`;
  o += cloud(760, 380, 1.1, '#6a719c', 0.75) + cloud(1120, 260, 0.8, '#59608c', 0.8, -1) + cloud(1640, 300, 1.2, '#565d8b', 0.8);
  // 远山、城、楼阁
  o += P(`M480 760C620 640 760 700 860 640C980 570 1100 700 1240 660C1400 600 1520 690 1660 620C1760 580 1840 640 1900 640V1000H480Z`, '#333a60', 0);
  o += at(1560, 800, 1.35, pavilion('#262a48')) + at(760, 830, 0.8, pavilion('#2b3052')) + at(1260, 830, 0.62, pavilion('#2f3558'));
  o += P('M480 830C660 800 900 830 1180 820C1500 806 1700 836 1900 820V1000H480Z', '#22253e', 0);
  o += cloud(620, 800, 1.3, '#4d5583', 0.85) + cloud(1330, 830, 1.5, '#4a5280', 0.9, -1) + cloud(1800, 780, 1.1, '#565d8b', 0.8);
  s += `<g clip-path="url(#win)">${G(o, 'filter="url(#hand)"')}${G(branch(1910, 250, 250, Math.PI * 1.04, 30, 6, '#1a1826'), 'filter="url(#hand)"')}</g>`;
  // 窗棂与立柱
  let w = '';
  for (const x of [wx + 230, wx + ww - 230]) w += plank(x - 11, wy, 22, wh, 1, true);
  for (let i = 1; i < 4; i++) { w += plank(wx, wy + i * 150 - 5, 230, 10, 1, false) + plank(wx + ww - 230, wy + i * 150 - 5, 230, 10, 1, false); }
  for (const x of [wx + 76, wx + 152, wx + ww - 152, wx + ww - 76]) w += plank(x - 5, wy, 10, wh, 1, true);
  w += plank(wx - 44, 0, 62, H, 3, true) + plank(wx + ww - 18, 0, 62, H, 3, true) + plank(0, 34, W, 66, 3, false) + plank(0, 0, W, 40, 2, false);
  for (let i = 0; i < 9; i++) w += E(150 + i * 262, 67, 9, 9, C.gold, 3);
  // 卷帘
  for (let i = 0; i < 7; i++) w += R(wx + 26, 100 + i * 9, ww - 52, 9, i % 2 ? '#7b6350' : '#8d735b', 2);
  w += E(wx + 20, 168, 10, 10, C.wood3) + R(wx + 22, 158, ww - 44, 19, '#6b5344', 4) + P('M1080 176v70M1320 176v70', 'none', 3, C.red3) + P('M1074 246h12l4 44h-20zM1314 246h12l4 44h-20z', C.red, 3);
  s += G(w, 'filter="url(#hand2)"');
  // 书架
  s += G(shelf(24, 170, 430, 850, 6) + shelf(1946, 330, 440, 690, 5), 'filter="url(#hand2)"');
  s += G(at(1996, -400, 1, `${P('M-46 0C-60-50-40-84-20-92V-116H20V-92C40-84 60-50 46 0Z', C.teal)}${P('M-24-116h48v-12h-48z', C.wood3)}${P('M-34-50C-10-66 14-36 36-54', 'none', 4, C.paper)}`) + at(2250, 304, 0.9, `${P('M-60 0h120l-10-34h-100z', C.wood3)}${P('M-40-34C-50-90-20-120 6-122C40-120 52-80 40-34Z', C.sage)}${P('M0-122C-30-170-6-196-24-230M4-122C30-160 20-190 44-214M2-122V-190', 'none', 4)}${[[-24, -230], [-8, -190], [44, -214], [24, -176], [2, -192]].map(([x, y]) => E(x, y, 9, 9, C.red2, 3)).join('')}`), 'filter="url(#hand2)"');
  s += G(at(2040, 100, 1.02, banner('志怪案馆', 132, 440, 78)), 'filter="url(#hand2)"');
  s += G(at(1760, 96, 1.05, lantern(1, 74)) + at(620, 96, 0.8, lantern(0.8, 60)), 'filter="url(#hand2)"');
  // 压角
  s += `<radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".5" stop-color="#140f18" stop-opacity="0"/><stop offset="1" stop-color="#140f18" stop-opacity=".62"/></radialGradient><rect width="${W}" height="${H}" fill="url(#vg)"/>`;
  return svg(W, H, s);
}

/** 书案桌面 */
export function desk(W = 1800, H = 760) {
  srand(5);
  let s = R(0, 0, W, H, C.wood1, 0), y = 0;
  for (const h of [30, 150, 128, 166, 140, 160]) { s += plank(0, y, W, h, y ? 2 : 4, false); y += h; }
  for (let i = 0; i < 9; i++) { const x = rnd(W), yy = rnd(80, H - 40), r = rnd(12, 26); s += P(`M${x - r * 3} ${yy}C${x - r} ${yy - r} ${x + r} ${yy - r} ${x + r * 3} ${yy}C${x + r} ${yy + r} ${x - r} ${yy + r} ${x - r * 3} ${yy}`, 'none', 2, C.ink, 'opacity=".5"') + E(x, yy, r, r * 0.45, C.wood1, 2, 'opacity=".8"'); }
  for (let i = 0; i < 26; i++) { const x = rnd(W), yy = rnd(60, H); s += E(x, yy, rnd(2, 7), rnd(1, 4), C.ink, 0, 'opacity=".5"'); }
  s += `<linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120d16" stop-opacity=".1"/><stop offset="1" stop-color="#120d16" stop-opacity=".5"/></linearGradient><rect width="${W}" height="${H}" fill="url(#dg)"/>`;
  return svg(W, H, G(s, 'filter="url(#hand2)"'));
}

/** 封面：月下案馆外景 */
export function cover(W = 1920, H = 1080) {
  srand(23);
  let s = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d203a"/><stop offset=".6" stop-color="#3a4270"/><stop offset="1" stop-color="#5d6592"/></linearGradient>${R(0, 0, W, H, 'url(#sky)', 0)}`;
  s += `<circle cx="1400" cy="300" r="330" fill="#fff" opacity=".04"/><circle cx="1400" cy="300" r="250" fill="#fff" opacity=".06"/>` + E(1400, 300, 172, 172, C.moon, 0) + `<g fill="#cdbf9f" opacity=".45"><circle cx="1340" cy="250" r="30"/><circle cx="1450" cy="350" r="42"/><circle cx="1400" cy="200" r="16"/><circle cx="1330" cy="370" r="18"/></g>`;
  s += cloud(1180, 420, 1.7, '#6a719c', 0.8) + cloud(1640, 260, 1.4, '#59608c', 0.85, -1) + cloud(300, 220, 1.6, '#434b78', 0.8) + cloud(760, 330, 1.1, '#4d5583', 0.7, -1);
  s += P('M0 760C200 640 380 720 560 640C760 550 900 700 1100 660C1300 610 1500 700 1700 620C1800 590 1880 620 1920 620V1080H0Z', '#2c3257', 0);
  s += at(260, 800, 1.5, pavilion('#252946')) + at(620, 800, 1, pavilion('#2a2f50')) + at(1790, 800, 1.2, pavilion('#252946'));
  s += cloud(420, 780, 1.8, '#4d5583', 0.9) + cloud(1000, 770, 1.5, '#4a5280', 0.8, -1) + cloud(1720, 760, 1.6, '#4a5280', 0.85);
  // 案馆：屋檐、匾、门窗
  let b = '';
  const x0 = 930, y0 = 560;
  b += R(x0, y0, 780, 420, C.wood1, 5);
  for (let i = 0; i < 13; i++) b += plank(x0 + i * 60, y0, 60, 420, 1, true);
  // 透光花窗
  const win = (x, w) => { let t = `<rect x="${x - 30}" y="${y0 + 60}" width="${w + 60}" height="280" fill="#f0b765" opacity=".28" filter="url(#blur30)"/>` + R(x, y0 + 80, w, 230, '#f3c982', 5) + `<rect x="${x + 8}" y="${y0 + 88}" width="${w - 16}" height="90" fill="#fff0c4" opacity=".55" filter="url(#blur8)"/>`; for (let i = 1; i < w / 34; i++) t += R(x + i * 34 - 3, y0 + 80, 6, 230, C.wood1, 1.5); for (let j = 1; j < 7; j++) t += R(x, y0 + 80 + j * 33 - 3, w, 6, C.wood1, 1.5); return t; };
  b += win(x0 + 50, 204) + win(x0 + 526, 204);
  // 大门：半开，灯下有人影理卷
  b += R(x0 + 292, y0 + 50, 196, 370, '#f5cc85', 5) + `<rect x="${x0 + 300}" y="${y0 + 60}" width="180" height="250" fill="#fff0c4" opacity=".5" filter="url(#blur8)"/>`;
  // 主事坐在案后理卷：展脚的软帽、宽袖、案上一摞册子
  b += `<g transform="translate(${x0 + 390} ${y0 + 420})" fill="${C.wood0}"><path d="M-62-66C-60-128-40-150-14-158C-24-170-26-190-20-202H20C26-190 24-170 14-158C40-150 60-128 62-66Z"/><path d="M-24-198C-28-226-16-234-6-232C-4-246 16-246 18-230C28-226 28-210 24-198Z"/><path d="M-24-204L-66-212L-66-203L-24-196ZM24-204L66-212L66-203L24-196Z"/><rect x="-92" y="-72" width="184" height="14"/><rect x="-84" y="-60" width="168" height="60"/><rect x="-80" y="-92" width="44" height="20"/><rect x="-76" y="-108" width="40" height="16"/><path d="M40-72L62-124L67-122L50-72Z"/></g>`;
  b += plank(x0 + 262, y0 + 40, 34, 384, 3, true) + plank(x0 + 484, y0 + 40, 34, 384, 3, true) + plank(x0 - 20, y0, 40, 424, 3, true) + plank(x0 + 760, y0, 40, 424, 3, true);
  // 屋顶
  b += P(`M${x0 - 150} ${y0 + 30}C${x0 - 60} ${y0 - 20} ${x0 + 40} ${y0 - 110} ${x0 + 90} ${y0 - 200}H${x0 + 690}C${x0 + 740} ${y0 - 110} ${x0 + 840} ${y0 - 20} ${x0 + 930} ${y0 + 30}L${x0 + 940} ${y0 - 6}L${x0 + 924} ${y0 + 56}H${x0 - 144}L${x0 - 160} ${y0 - 6}Z`, '#2f2a3d', 6);
  for (let i = 0; i < 27; i++) { const t = i / 26, xt = x0 + 92 + t * 596, xb = x0 - 140 + t * 1060; b += P(`M${xt} ${y0 - 198}Q${xt + (xb - xt) * 0.3} ${y0 - 70} ${xb} ${y0 + 36}`, 'none', 4, '#1d1928'); b += E(xb, y0 + 44, 15, 13, '#4a4258', 3); }
  b += plank(x0 + 70, y0 - 226, 640, 34, 3, false) + P(`M${x0 + 70} ${y0 - 192}C${x0 + 20} ${y0 - 196} ${x0 + 30} ${y0 - 250} ${x0 + 52} ${y0 - 262}C${x0 + 54} ${y0 - 236} ${x0 + 66} ${y0 - 228} ${x0 + 84} ${y0 - 226}ZM${x0 + 710} ${y0 - 192}C${x0 + 760} ${y0 - 196} ${x0 + 750} ${y0 - 250} ${x0 + 728} ${y0 - 262}C${x0 + 726} ${y0 - 236} ${x0 + 714} ${y0 - 228} ${x0 + 696} ${y0 - 226}Z`, C.wood3);
  b += `<g transform="translate(${x0 + 270} ${y0 - 44}) rotate(-1.5)">${plank(0, 0, 240, 92, 1, false)}${R(10, 10, 220, 72, '#2a1f2a', 3)}<text x="120" y="66" text-anchor="middle" font-family="ZMX" font-size="62" letter-spacing="6" fill="${C.gold2}">案馆</text></g>`;
  // 台阶、灯笼
  b += R(x0 - 60, y0 + 420, 900, 34, '#6a6276', 5) + R(x0 - 110, y0 + 452, 1010, 40, '#544d62', 5) + R(x0 - 160, y0 + 490, 1120, 50, '#423c50', 5);
  b += at(x0 - 40, y0 + 46, 0.86, lantern(1, 40)) + at(x0 + 822, y0 + 46, 0.86, lantern(1, 40)) + at(x0 + 900, y0 + 80, 0.9, banner('志怪', 104, 250, 74));
  s += G(b, 'filter="url(#hand2)"');
  s += P('M0 950C260 910 620 960 900 990C1200 1020 1600 1030 1920 1000V1080H0Z', '#1c1a2b', 0);
  // 门前等候的人：书生、挑担人、一位拖着狐尾的女子
  const K = '#15121d', L = '#6f78a8';
  const body = 'M-46 0C-58-70-52-128-18-142C-12-146-12-150-12-154H12C12-150 12-146 18-142C52-128 58-70 46 0Z';
  const fig = (x, sc, head, extra = '') => `<g transform="translate(${x} 1012) scale(${sc})">${extra}<path d="${body}" fill="${K}"/><path d="M44-70C46-108 38-130 20-140" stroke="${L}" stroke-width="3" fill="none" opacity=".7"/><ellipse cx="0" cy="-172" rx="19" ry="23" fill="${K}"/><path d="${head}" fill="${K}"/></g>`;
  s += fig(800, 1.1, 'M-24-184L-32-224H32L24-184ZM-20-186L-34-150L-26-150L-14-180Z');
  s += fig(620, 1.02, 'M-48-178L0-214L48-178Z', `<path d="M-104-128Q0-152 104-124" stroke="${K}" stroke-width="7" fill="none"/><path d="M-102-128L-124-64M-102-128L-80-64M102-124L80-60M102-124L124-60" stroke="${K}" stroke-width="3"/><path d="M-128-66H-76L-84-22H-120ZM76-62H128L120-18H84Z" fill="${K}"/>`);
  s += fig(400, 1.06, 'M-22-172C-30-206 30-206 22-172C30-150 28-120 26-110L16-150H-16L-26-110C-28-120-30-150-22-172ZM-14-200C-16-226 16-226 14-200Z', `<path d="M-30-16C-92-6-136-44-122-104C-112-78-90-72-70-74C-50-74-34-50-30-16Z" fill="#c9b8c4"/><path d="M-122-104C-120-88-112-78-98-74C-110-70-130-78-122-104Z" fill="#fff" opacity=".7"/>`);
  s += G(branch(-30, 640, 330, -0.42, 46, 7, '#15121c') + branch(1950, 120, 230, Math.PI * 0.93, 22, 5, '#15121c'), 'filter="url(#hand)"');
  s += `<linearGradient id="lf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#14121f" stop-opacity=".55"/><stop offset=".5" stop-color="#14121f" stop-opacity="0"/></linearGradient><rect width="${W}" height="${H}" fill="url(#lf)"/>`;
  return svg(W, H, s);
}

/** 案具铺内景：柜台后一扇大窗、货架 */
export function shopBg(W = 1920, H = 1080) {
  srand(31);
  let s = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262a49"/><stop offset="1" stop-color="#4d5583"/></linearGradient>${R(0, 0, W, H, 'url(#sky)', 0)}`;
  s += E(1020, 250, 74, 74, C.moon, 0) + cloud(980, 330, 1, '#6a719c', 0.8) + at(420, 520, 1.1, pavilion('#262a48')) + cloud(420, 500, 1.2, '#565d8b', 0.8) + cloud(1000, 520, 1.5, '#4a5280', 0.9, -1);
  s += G(branch(170, 130, 200, 0.35, 24, 6, '#1a1826'), 'filter="url(#hand)"');
  let w = plank(0, 0, W, 90, 2, false);
  for (const x of [0, 250, 640, 1000, 1330]) w += plank(x, 84, x === 0 || x === 1330 ? 90 : 26, 560, 2, true);
  w += shelf(1420, 120, 500, 520, 4) + plank(0, 600, W, 60, 3, false) + R(0, 656, W, 430, C.wood1, 0);
  for (let i = 0; i < 6; i++) w += plank(0, 656 + i * 74, W, 74, 1, false);
  s += G(w, 'filter="url(#hand2)"') + G(at(170, 86, 1, banner('案具铺', 124, 360, 80)) + at(1240, 84, 1, lantern(1, 30)), 'filter="url(#hand2)"');
  return svg(W, H, s);
}
