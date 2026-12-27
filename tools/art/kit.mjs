// 案馆画具：墨线平涂的 SVG 小部件。所有场景、案具、插画都用它拼。
export const C = {
  ink: '#1c171f', night0: '#23253f', night1: '#343a5e', night2: '#4a5280', haze: '#6a719c', moon: '#efe3c4',
  wood0: '#241b24', wood1: '#3a2a33', wood2: '#523b43', wood3: '#6d5054', wood4: '#8a6a66',
  paper: '#eadfc8', paper2: '#d8c8a8', paper3: '#b9a481', red: '#8f3438', red2: '#b5494a', red3: '#5e2229',
  sage: '#8d9c80', sage2: '#66775f', gold: '#c79a55', gold2: '#e9c784', flame: '#f6c26b', teal: '#5c8189', teal2: '#3d5b66', bronze: '#6f6448', bronze2: '#9b8a5e',
};
let seed = 7;
export const srand = (n) => { seed = n; };
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
export const pick = (a) => a[Math.floor(rnd(a.length))];
const f = (n) => Math.round(n * 10) / 10;

export const defs = (W, H) => `<defs>
  <filter id="hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
  <filter id="hand2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .47  0 0 0 0 .45  .9 .9 .9 0 -1.05"/></filter>
  <filter id="fiber" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .35" numOctaves="3" seed="5"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .06  0 0 0 0 .1  1.3 1.3 0 0 -1.2"/></filter>
  <filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter><filter id="blur30" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30"/></filter>
  <radialGradient id="glow"><stop offset="0" stop-color="#ffcf86" stop-opacity=".75"/><stop offset=".45" stop-color="#e79a52" stop-opacity=".25"/><stop offset="1" stop-color="#e79a52" stop-opacity="0"/></radialGradient>
</defs>`;
export const svg = (W, H, body, { grain = true, clip = '' } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs(W, H)}${body}
  ${grain ? `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".28" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".10" style="mix-blend-mode:screen"/>` : ''}</svg>`;
export const P = (d, fill = 'none', w = 4, stroke = C.ink, extra = '') => `<path d="${d}" fill="${fill}" stroke="${w ? stroke : 'none'}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
export const R = (x, y, w, h, fill, sw = 4, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" stroke="${sw ? C.ink : 'none'}" stroke-width="${sw}" stroke-linejoin="round" ${extra}/>`;
export const E = (x, y, rx, ry, fill, sw = 4, extra = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${sw ? C.ink : 'none'}" stroke-width="${sw}" ${extra}/>`;
export const G = (body, extra = '') => `<g ${extra}>${body}</g>`;
export const at = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;

/** 木板：底色、受光边、木纹 */
export function plank(x, y, w, h, tone = 2, vertical = h > w) {
  const base = [C.wood0, C.wood1, C.wood2, C.wood3, C.wood4];
  let s = R(x, y, w, h, base[tone]);
  const L = vertical ? h : w, T = vertical ? w : h, n = Math.max(2, Math.round(T / 11));
  s += vertical ? R(x + 3, y, Math.max(3, T * 0.13), h, base[Math.min(4, tone + 1)], 0) : R(x, y + 3, w, Math.max(3, T * 0.13), base[Math.min(4, tone + 1)], 0);
  s += vertical ? R(x + w - T * 0.2, y, T * 0.18, h, base[Math.max(0, tone - 1)], 0) : R(x, y + h - T * 0.2, w, T * 0.18, base[Math.max(0, tone - 1)], 0);
  for (let i = 0; i < n * 2; i++) {
    const t = rnd(T * 0.15, T * 0.85), a = rnd(L * 0.8), l = rnd(L * 0.08, L * 0.4), b = Math.min(L, a + l), k = rnd(-3, 3);
    const q = vertical ? `M${f(x + t)} ${f(y + a)}Q${f(x + t + k)} ${f(y + (a + b) / 2)} ${f(x + t)} ${f(y + b)}` : `M${f(x + a)} ${f(y + t)}Q${f(x + (a + b) / 2)} ${f(y + t + k)} ${f(x + b)} ${f(y + t)}`;
    s += P(q, 'none', rnd(0.8, 2), C.ink, `opacity="${f(rnd(0.25, 0.6))}"`);
  }
  return s;
}
/** 祥云：平涂团云加卷线 */
export function cloud(x, y, s, fill, op = 1, flip = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})" opacity="${op}"><path d="M-190 30C-150 28-150-6-112-4C-108-44-52-52-38-20C-18-62 52-58 52-14C84-34 122-10 110 14C140 8 160 22 196 30C150 40 60 36 0 40C-70 44-140 38-190 30Z" fill="${fill}"/>
  <path d="M-108 0C-90-26-60-16-66 4C-70 16-88 12-84 0M-34-16C-10-40 28-30 22 0C18 18-8 14-4-2M54-10C80-20 96 2 84 14" fill="none" stroke="${C.night0}" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/></g>`;
}
/** 灯笼（原点在吊绳顶端） */
export const lantern = (lit = 1, drop = 90) => `${lit ? `<circle cx="0" cy="${drop + 70}" r="260" fill="url(#glow)" opacity="${0.9 * lit}"/>` : ''}${P(`M0 0V${drop}`, 'none', 4)}
  ${R(-34, drop - 4, 68, 14, C.wood1)}${P(`M-36 ${drop + 10}C-62 ${drop + 34}-62 ${drop + 112}-36 ${drop + 136}H36C62 ${drop + 112} 62 ${drop + 34} 36 ${drop + 10}Z`, '#f2c98a')}
  ${P(`M-22 ${drop + 12}C-36 ${drop + 50}-36 ${drop + 96}-22 ${drop + 134}M22 ${drop + 12}C36 ${drop + 50} 36 ${drop + 96} 22 ${drop + 134}M0 ${drop + 10}V${drop + 136}`, 'none', 2.5, '#a8683f')}
  ${E(0, drop + 82, 24, 34, '#fff0c6', 0, 'opacity=".8" filter="url(#blur8)"')}${R(-34, drop + 136, 68, 12, C.wood1)}
  ${P(`M0 ${drop + 148}V${drop + 166}`, 'none', 4, C.red3)}${E(0, drop + 170, 8, 7, C.red2, 3)}${P(`M-7 ${drop + 176}L-12 ${drop + 232}H12L7 ${drop + 176}Z`, C.red, 3)}${P(`M-4 ${drop + 182}L-6 ${drop + 228}M4 ${drop + 182}L6 ${drop + 228}`, 'none', 1.5)}`;
/** 一排书册（线装书竖放或平摞），填满宽 w、高 h 的一格，原点在左下 */
export function books(x, y, w, h) {
  let s = '', cx = x + 6;
  const cols = [C.teal2, C.red3, '#4b4660', C.sage2, '#6b5244', '#3b4664', C.wood3, C.paper3];
  while (cx < x + w - 20) {
    if (rnd() < 0.22 && cx + 86 < x + w) {           // 平摞
      let yy = y; const n = Math.floor(rnd(2, 6));
      for (let i = 0; i < n; i++) { const bh = rnd(13, 20), bw = rnd(68, 84); if (y - yy + bh > h - 10) break; s += R(cx + rnd(6), yy - bh, bw, bh, pick(cols), 3) + R(cx + bw - 16, yy - bh + 3, 13, bh - 6, C.paper, 0); yy -= bh; }
      cx += 92;
    } else if (rnd() < 0.15 && cx + 60 < x + w) {     // 卷轴
      for (let i = 0; i < 3; i++) s += E(cx + 14 + (i % 2) * 24, y - 14 - (i > 1 ? 22 : 0), 13, 13, C.paper2, 3) + E(cx + 14 + (i % 2) * 24, y - 14 - (i > 1 ? 22 : 0), 4, 4, C.wood2, 2);
      cx += 58;
    } else {
      const bw = rnd(15, 27), bh = h * rnd(0.62, 0.9), col = pick(cols);
      s += R(cx, y - bh, bw, bh, col, 3) + R(cx + 4, y - bh + 10, bw - 8, bh * 0.34, C.paper, 0, 'opacity=".85"');
      s += P(`M${f(cx + bw / 2)} ${f(y - bh + 16)}v${f(bh * 0.22)}`, 'none', 2, C.ink, 'opacity=".55" stroke-dasharray="5 4"');
      cx += bw + (rnd() < 0.12 ? 14 : 1);
    }
  }
  return s;
}
export function shelf(x, y, w, h, rows) {
  let s = R(x, y, w, h, C.wood0, 5);
  const rh = h / rows;
  for (let i = 0; i < rows; i++) s += R(x + 14, y + i * rh, w - 28, rh, '#1d1722', 0) + books(x + 16, y + (i + 1) * rh - 12, w - 32, rh - 14) + plank(x, y + (i + 1) * rh - 13, w, 15, 2, false);
  return s + plank(x, y - 8, 20, h + 10, 2, true) + plank(x + w - 20, y - 8, 20, h + 10, 2, true) + plank(x - 10, y - 20, w + 20, 22, 3, false);
}
/** 枯枝：递归分叉 */
export function branch(x, y, len, ang, w, depth, col = C.ink) {
  if (depth <= 0 || w < 1) return '';
  const a2 = ang + rnd(-0.22, 0.22), mx = x + Math.cos(a2) * len * 0.5, my = y + Math.sin(a2) * len * 0.5, ex = mx + Math.cos(ang + rnd(-0.35, 0.35)) * len * 0.5, ey = my + Math.sin(ang + rnd(-0.35, 0.35)) * len * 0.5;
  let s = P(`M${f(x)} ${f(y)}Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}`, 'none', w, col);
  const n = depth > 3 ? 2 : Math.floor(rnd(2, 3.4));
  for (let i = 0; i < n; i++) s += branch(ex, ey, len * rnd(0.6, 0.82), ang + (i - (n - 1) / 2) * rnd(0.6, 1.0) + rnd(-0.15, 0.15), w * 0.62, depth - 1, col);
  return s;
}
/** 远处楼阁剪影。原点在底部中央 */
export const pavilion = (fill = C.night0, lit = true) => `<g fill="${fill}"><path d="M-120-150Q-60-164-44-200H44Q60-164 120-150Q126-142 134-150L128-132H-128L-134-150Q-126-142-120-150Z"/><rect x="-70" y="-132" width="140" height="56"/><path d="M-160-70Q-92-84-76-112H76Q92-84 160-70Q168-60 176-70L168-50H-168L-176-70Q-168-60-160-70Z"/><rect x="-100" y="-50" width="200" height="60"/><path d="M-8-200h16v-26h-16z"/></g>
  ${lit ? `<g fill="#f2c477" opacity=".9"><rect x="-44" y="-116" width="22" height="28"/><rect x="22" y="-116" width="22" height="28"/><rect x="-66" y="-36" width="26" height="34"/><rect x="40" y="-36" width="26" height="34"/></g><g stroke="${fill}" stroke-width="3"><path d="M-33-116v28M33-116v28M-53-36v34M53-36v34M-44-102h22M22-102h22M-66-20h26M40-20h26"/></g>` : ''}`;
/** 悬挂的破布招牌，竖写 */
export const banner = (text, w = 130, h = 420, size = 66) => `${plank(-w / 2 - 18, -14, w + 36, 18, 3, false)}
  ${P(`M${-w / 2} 0H${w / 2}L${w / 2 - 3} ${h - 40}L${w / 2 - 16} ${h - 62}L${w / 2 - 30} ${h - 8}L${w / 2 - 44} ${h - 48}L${w / 2 - 58} ${h}L${w / 2 - 76} ${h - 38}L${w / 2 - 92} ${h - 4}L${w / 2 - 106} ${h - 56}L${-w / 2 + 4} ${h - 28}Z`, C.paper)}
  ${P(`M${w / 2 - 12} 6L${w / 2 - 14} ${h - 90}`, 'none', 3, C.paper3)}${P(`M${-w / 2 + 10} 6L${-w / 2 + 12} ${h - 80}`, 'none', 2, C.paper3)}
  <g font-family="ZMX" font-size="${size}" fill="${C.ink}" text-anchor="middle">${[...text].map((c, i) => `<text x="0" y="${size + 6 + i * size * 1.06}">${c}</text>`).join('')}</g>`;
/** 油灯 */
export const oilLamp = () => `<circle cx="0" cy="-150" r="210" fill="url(#glow)"/>${P('M-16-108C-34-140-6-160-10-206C24-180 34-140 16-108Z', C.flame, 3)}${P('M-7-110C-14-130 0-142 0-162C12-142 14-126 7-110Z', '#fff2c8', 0)}
  ${E(0, -104, 62, 13, '#dfa24f')}${P('M-62-104C-58-66-30-58-12-54V-20C-36-18-46-8-48 0H48C46-8 36-18 12-20V-54C30-58 58-66 62-104C40-88-40-88-62-104Z', C.wood2)}${P('M-46-86C-30-76 0-74 20-76M-30-6H30', 'none', 3, C.wood4)}`;
export const seal = (x, y, s, t) => `<g transform="translate(${x} ${y})"><rect width="${s}" height="${s}" rx="4" fill="${C.red}"/><text x="${s / 2}" y="${s * 0.76}" font-size="${s * 0.72}" font-family="ZMX" text-anchor="middle" fill="${C.paper}">${t}</text></g>`;
