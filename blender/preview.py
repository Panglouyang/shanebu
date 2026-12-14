"""把 out/*.png 拼到案台木纹上预览：python blender/preview.py a b c → out/_preview.png"""
import sys, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
names = sys.argv[1:]
ims = [Image.open(f'{H}/out/{n}.png').convert('RGBA') for n in names]
W = sum(i.width for i in ims) + 40 * (len(ims) + 1); Ht = max(i.height for i in ims) + 80
bg = Image.open(f'{H}/../public/assets/scene/desk_top.webp').convert('RGBA').resize((W, Ht))
x = 40
for i in ims:
    bg.alpha_composite(i, (x, Ht - i.height - 30)); x += i.width + 40
bg.convert('RGB').save(f'{H}/out/_preview.png')
