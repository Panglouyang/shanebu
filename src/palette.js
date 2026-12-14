// 全游戏统一的 15 色调色板（与 tools/pixelize.py 一致）与 4×4 Bayer 抖动
export const PALETTE = ['#0b0f0d', '#16211c', '#22332a', '#35503f', '#4f7358', '#7fa07a', '#b9c79f',
  '#d8c79b', '#a89363', '#6e5a3a', '#3a2a1c', '#5e1f17', '#a23a25', '#d9552c', '#f0a04a'];
export const PAL_RGB = PALETTE.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5);

/** 把一张 canvas 就地量化成调色板色（带抖动）。pal 可传调色板子集 */
export function quantizeCanvas(canvas, spread = 36, pal = PAL_RGB) {
  const ctx = canvas.getContext('2d');
  const im = ctx.getImageData(0, 0, canvas.width, canvas.height), d = im.data, W = canvas.width;
  for (let i = 0; i < d.length; i += 4) {
    const p = i / 4, t = BAYER[(p % W) % 4 + (Math.floor(p / W) % 4) * 4] * spread;
    const r = d[i] + t, g = d[i + 1] + t, b = d[i + 2] + t;
    let best = 0, bd = 1e9;
    for (let k = 0; k < pal.length; k++) {
      const c = pal[k], e = (r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2;
      if (e < bd) { bd = e; best = k; }
    }
    d[i] = pal[best][0]; d[i + 1] = pal[best][1]; d[i + 2] = pal[best][2];
    d[i + 3] = d[i + 3] > 110 ? 255 : 0;
  }
  ctx.putImageData(im, 0, 0);
}
