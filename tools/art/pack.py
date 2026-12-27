"""把 render.mjs 的截图压成 webp 放进 public/assets"""
import json, os
from PIL import Image
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets')
for k in json.load(open('/tmp/art-list.json')):
    im = Image.open('/tmp/art-' + k.replace('/', '_', 1) + '.png')
    if k.startswith(('icons', 'props')):
        im = im.convert('RGBA')
    else:
        im = im.convert('RGB')
    im.save(f'{out}/{k}.webp', quality=88, method=5)
