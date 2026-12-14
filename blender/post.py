"""渲染图后处理：收淡阴影、裁边、转 webp，放进 public/assets。
python blender/post.py"""
import os
from PIL import Image, ImageChops, ImageFilter, ImageEnhance

H = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(H, '..', 'public', 'assets')
JOBS = {
    # 名字: (目标文件, 最长边)
    'censer': ('props/censer.webp', 640),
    'inkstone': ('props/inkstone.webp', 880),
    'ledger': ('props/ledger.webp', 880),
    'shicheng': ('icons/shicheng.webp', 512),
    'huisu': ('icons/huisu.webp', 512),
    'huozi': ('icons/huozi.webp', 512),
    'zhaogu': ('icons/zhaogu.webp', 512),
    'tianping': ('icons/tianping.webp', 512),
    'panguan': ('icons/panguan.webp', 512),
}


def clean(im):
    r, g, b, a = im.split()
    # 只有阴影的像素（暗、半透明）：去掉整张底上那层淡灰，留下贴地的接触阴影
    lum = im.convert('L')
    shadow = Image.eval(a, lambda v: 255 if v < 200 else 0)
    shadow = ImageChops.multiply(shadow, Image.eval(lum, lambda v: 255 if v < 40 else 0))
    soft = Image.eval(a, lambda v: max(0, int((v - 30) * 1.15)))
    a2 = Image.composite(soft, a, shadow)
    im = Image.merge('RGBA', (r, g, b, a2))
    # 稍降饱和，贴近水墨
    rgb = ImageEnhance.Color(im.convert('RGB')).enhance(0.82)
    rgb.putalpha(a2)
    return rgb


def trim(im, pad=0.04):
    box = im.split()[3].point(lambda v: 255 if v > 24 else 0).getbbox()
    im = im.crop(box)
    p = int(max(im.size) * pad)
    out = Image.new('RGBA', (im.width + 2 * p, im.height + 2 * p))
    out.paste(im, (p, p))
    return out


def square(im):
    s = max(im.size)
    out = Image.new('RGBA', (s, s))
    out.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    return out


for name, (dst, size) in JOBS.items():
    src = os.path.join(H, 'out', name + '.png')
    if not os.path.exists(src):
        continue
    im = trim(clean(Image.open(src).convert('RGBA')))
    if dst.startswith('icons/'):
        im = square(im)
    im.thumbnail((size, size), Image.LANCZOS)
    path = os.path.join(PUB, dst)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=88)
    print(dst, im.size)
