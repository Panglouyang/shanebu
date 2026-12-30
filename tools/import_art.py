"""把外部生成的整张图装进游戏：抠掉品红底、裁尺寸、在空白的幡上题字。
用法：python tools/import_art.py [原图目录] [字体 ttf]
原图目录默认 art-source/v2（结构同 public/assets，png 或 webp 均可）。"""
import glob, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'art-source', 'v2')
FONT = sys.argv[2] if len(sys.argv) > 2 else None
DST = os.path.join(ROOT, 'public', 'assets')


def load(rel):
    for ext in ('.png', '.webp'):
        p = os.path.join(SRC, rel + ext)
        if os.path.exists(p):
            return Image.open(p).convert('RGB')
    return None


def key(im):
    """去品红底：边缘按混色比例算透明度，再把混进去的品红扣掉"""
    c = np.asarray(im).astype(np.float32)
    spill = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]
    near = cv2.dilate((spill > 190).astype(np.uint8), np.ones((19, 19), np.uint8)) > 0
    a = 1 - np.clip((spill - 14) / 226, 0, 1)
    a[~near] = 1
    a[a < 0.06] = 0
    fg = (c - (1 - a[..., None]) * np.array([255, 0, 255], np.float32)) / np.maximum(a[..., None], 0.06)
    fg = np.clip(fg, 0, 255)
    left = np.clip(np.minimum(fg[..., 0], fg[..., 2]) - fg[..., 1] - 6, 0, None) * near
    fg[..., 0] -= left; fg[..., 2] -= left
    a = np.clip((a - 0.12) / 0.8, 0, 1)                  # 边缘收紧一点，不留紫边
    return Image.fromarray(np.dstack([fg, a * 255]).astype(np.uint8), 'RGBA')


def save(im, rel, q=88):
    p = os.path.join(DST, rel + '.webp')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, quality=q, method=6)


def inscribe(im, text, cx, y0, size, step):
    """在幡上竖题几个字"""
    if not FONT:
        raise SystemExit('场景图要题字，请给出字体文件（马善政楷体）')
    f = ImageFont.truetype(FONT, size)
    m = Image.new('L', im.size, 0); d = ImageDraw.Draw(m)
    for i, ch in enumerate(text):
        d.text((cx, y0 + i * step), ch, font=f, fill=225, anchor='mm')
    im.paste(Image.new('RGB', im.size, '#2a1c22'), (0, 0), m)
    return im


def scene(rel):
    im = load(rel)
    if im is None:
        return
    if rel == 'scene/hall':
        im = inscribe(im.resize((1920, 1080), Image.LANCZOS), '志怪案馆', 1537, 192, 74, 70)
        im = im.crop((0, 0, 1920, 800))                  # 画里自带的书案裁掉，游戏另有案台
    elif rel == 'scene/shop':
        im = inscribe(im.resize((1920, 1080), Image.LANCZOS), '案具铺', 150, 262, 118, 116)
    save(im, rel, 90)


def main():
    jobs = []
    with ThreadPoolExecutor(8) as ex:
        names = lambda d: sorted({os.path.splitext(os.path.basename(p))[0] for p in glob.glob(f'{SRC}/{d}/*.*')})
        for n in names('souls/full'):
            jobs.append(ex.submit(lambda n=n: save(key(load(f'souls/full/{n}')), f'souls/full/{n}')))
        for n in names('souls/tells'):
            jobs.append(ex.submit(lambda n=n: save(key(load(f'souls/tells/{n}')), f'souls/tells/{n}')))
        for n in names('characters'):
            jobs.append(ex.submit(lambda n=n: save(key(load(f'characters/{n}')).resize((800, 1200), Image.LANCZOS), f'characters/{n}')))
        for n in names('books'):
            jobs.append(ex.submit(lambda n=n: save(load(f'books/{n}').resize((960, 640), Image.LANCZOS), f'books/{n}', 86)))
        for n in names('scene'):
            jobs.append(ex.submit(scene, f'scene/{n}'))
        for j in jobs:
            j.result()
    print('装入', len(jobs), '张')


if __name__ == '__main__':
    main()
