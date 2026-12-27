"""字体子集：只留游戏里用到的字。body=霞鹜文楷 Medium（粗体由浏览器合成；TC 粗体会显示繁体字形，不用），title=马善政楷体（皆为 OFL 许可）
用法：python tools/art/fonts.py 字体目录"""
import glob, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(H, '..', '..'); D = sys.argv[1]
t = ''.join(open(f, encoding='utf8').read() for f in glob.glob(ROOT + '/src/*.js') + glob.glob(ROOT + '/tools/art/*.mjs') + [ROOT + '/index.html'])
chars = ''.join(sorted(set(t) | set(map(chr, range(32, 127))) | set('，。、；：？！“”‘’（）《》「」【】—…·−＋％')))
out = ROOT + '/public/assets/fonts/'
def sub(src, dst, text):
    subprocess.run([sys.executable, '-m', 'fontTools.subset', f'{D}/{src}', '--text=' + text, '--flavor=woff2', '--output-file=' + dst, '--layout-features=*'], check=True)
    print(dst, os.path.getsize(dst) // 1024, 'KB')
sub('LXGWWenKai-Medium.ttf', out + 'wenkai.woff2', chars)
title = ''.join(set('善恶簿案馆志怪具铺典藏归档查阅今日结算卷主事手册夜终开闭新的观其形貌结局第零一二三四五六七八九十百日·崔司簿夜访抽屉海外来客自己的卷宗终卷馆主临拨云见日典藏传世同流声名扫地闭门满城异中兴清灯一盏卸任志怪典藏录搜神记聊斋志异暂缓旌平过重放行家扣留客'))
sub('mashan.ttf', out + 'title.woff2', title); sub('mashan.ttf', H + '/fonts/title.woff2', title)
