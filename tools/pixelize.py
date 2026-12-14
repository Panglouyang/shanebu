"""把 art-source/painted/ 里的原画转成像素风，写进 public/assets/。
限定调色板 + Bayer 有序抖动；输出就是像素网格尺寸，CSS 用 image-rendering: pixelated 放大。
用法：python tools/pixelize.py
"""
import os
import numpy as np
from PIL import Image

H = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(H, '..', 'art-source', 'painted')
DST = os.path.join(H, '..', 'public', 'assets')

# 与 src/palette.js 保持一致
PALETTE = ['#0b0f0d', '#16211c', '#22332a', '#35503f', '#4f7358', '#7fa07a', '#b9c79f',
           '#d8c79b', '#a89363', '#6e5a3a', '#3a2a1c', '#5e1f17', '#a23a25', '#d9552c', '#f0a04a']
PAL = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in PALETTE], dtype=np.float32)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], dtype=np.float32) / 16 - 0.5


def quantize(rgb, spread=36, pal=PAL):
    h, w, _ = rgb.shape
    t = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w, None]
    x = rgb.astype(np.float32) + t * spread
    d = ((x[:, :, None, :] - pal[None, None]) ** 2).sum(-1)
    return pal[d.argmin(-1)].astype(np.uint8)


def pixelize(src, dst, width, spread=22, gamma=1.0, sat=1.0, alpha_cut=110, pal=PAL):
    im = Image.open(os.path.join(SRC, src)).convert('RGBA')
    hgt = max(1, round(im.height * width / im.width))
    im = im.resize((width, hgt), Image.LANCZOS)
    a = np.asarray(im)
    rgb = a[..., :3].astype(np.float32)
    if gamma != 1.0:
        rgb = 255 * (rgb / 255) ** gamma
    if sat != 1.0:
        g = rgb.mean(-1, keepdims=True)
        rgb = np.clip(g + (rgb - g) * sat, 0, 255)
    out = quantize(rgb, spread, pal)
    alpha = np.where(a[..., 3] > alpha_cut, 255, 0).astype(np.uint8)
    res = Image.fromarray(np.dstack([out, alpha]), 'RGBA')
    path = os.path.join(DST, dst)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    res.save(path, 'WEBP', lossless=True)
    print(dst, res.size)


# 纸张只用米黄、棕两三色，字才清楚
PAPER = PAL[[7, 8, 6]]

JOBS = [
    ('scene/hall_far.webp', 1440, dict(gamma=1.05)),
    ('scene/hall_pillars.webp', 1120, dict(gamma=1.1)),
    ('scene/desk_top.webp', 1024, dict(gamma=1.15)),
    ('scene/title_bg.webp', 1280, {}),
    ('scene/night_scroll.webp', 1440, dict(gamma=1.1)),
    ('ui/paper_register.webp', 128, dict(pal=PAPER, spread=20)),
    ('ui/paper_ledger.webp', 128, dict(pal=PAPER, spread=20)),
    ('ui/paper_transfer.webp', 128, dict(pal=PAPER, spread=20)),
    ('ui/verdict_scroll.webp', 860, {}),
    ('props/censer.webp', 160, {}),
    ('props/inkstone.webp', 192, dict(gamma=0.8)),
    ('props/ledger.webp', 232, dict(gamma=0.85)),
] + [(f'icons/{n}.webp', 96, dict(gamma=0.8, sat=1.3)) for n in
     ('mingjing', 'zhaoyao', 'shicheng', 'huisu', 'huozi', 'zhaogu', 'tianping', 'panguan')]

if __name__ == '__main__':
    for src, w, kw in JOBS:
        pixelize(src, src, w, **kw)
