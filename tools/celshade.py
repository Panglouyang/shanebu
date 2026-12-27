"""把写实的头像、身体转成「平涂 + 墨线」的绘本画风（供案馆版使用）。
用法：python tools/celshade.py            # 读 art-source/souls_v1，写 public/assets/souls
头像保留各改动版之间的细微差别（痣、眉、须），那是辨认冒名者的依据。"""
import glob, os, sys
import cv2
import numpy as np

H = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(H, '..', 'art-source', 'souls_v1')
DST = os.path.join(H, '..', 'public', 'assets', 'souls')
INK = np.array([0x22, 0x1c, 0x24], np.float32)          # 墨线：近黑的紫褐


def hexc(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def read(p):
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 3:
        im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
    return cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA)


def save(p, rgb, a):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    out = np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 255)]).astype(np.uint8)
    cv2.imwrite(p, cv2.cvtColor(out, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 90])


def xdog(g, sigma=1.1, k=1.6, tau=0.97, eps=0.0, phi=18):
    """扩展高斯差：抽出类似毛笔勾线的边缘，返回 0（线）~1（底）"""
    g = g.astype(np.float32) / 255
    a = cv2.GaussianBlur(g, (0, 0), sigma)
    b = cv2.GaussianBlur(g, (0, 0), sigma * k)
    d = a - tau * b
    e = np.where(d >= eps, 1.0, 1.0 + np.tanh(phi * (d - eps) * 10))
    return np.clip(e, 0, 1)


def despeckle(e, area=60):
    """去掉零碎的小墨点，只留成段的线"""
    line = (e < 0.6).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(line, connectivity=8)
    small = np.isin(lab, np.where(st[:, cv2.CC_STAT_AREA] < area)[0]) & (line > 0)
    small = cv2.dilate(small.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    keep = cv2.dilate(((line > 0) & ~np.isin(lab, np.where(st[:, cv2.CC_STAT_AREA] < area)[0])).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    e = e.copy(); e[small & ~keep] = 1
    return e


def posterize(L, levels, soft=0.018):
    """把明度压成几级色阶，级间留一点点过渡（不然像锯齿）"""
    out = np.full_like(L, levels[0][1], np.float32)
    for (t, v), prev in zip(levels[1:], levels[:-1]):
        m = np.clip((L - t) / soft + 0.5, 0, 1)
        out = out * (1 - m) + v * m
    return out


def flat(rgb, n=5):
    x = rgb.astype(np.uint8)
    for _ in range(n):
        x = cv2.bilateralFilter(x, 9, 38, 7)
    return x


def outline(a, w):
    """透明边缘外扩一圈墨线"""
    m = (a > 128).astype(np.uint8) * 255
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (w * 2 + 1, w * 2 + 1))
    big = cv2.GaussianBlur(cv2.dilate(m, k), (0, 0), 0.8)
    return m, big


def head(src, dst, skin=('#b98d78', '#d9b59b', '#f0dcc6'), human=True):
    im = read(src); rgb, a = im[..., :3], im[..., 3]
    up = 2                                                     # 放大处理，线更顺
    rgb = cv2.resize(rgb, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    a = cv2.resize(a, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    bg = rgb.copy(); bg[a < 128] = 200
    f = flat(bg)
    lab = cv2.cvtColor(f, cv2.COLOR_RGB2LAB).astype(np.float32)
    L, A, Bc = lab[..., 0] / 255, lab[..., 1] - 128, lab[..., 2] - 128
    inside = a > 128
    lo, hi = np.percentile(L[inside], [4, 97])
    Ln = np.clip((L - lo) / (hi - lo + 1e-6), 0, 1)
    base = cv2.GaussianBlur(Ln, (0, 0), 1.2)
    # 头发、深色帽子：大范围都暗的地方，零星高光压回深色，免得一块块发褐
    w = cv2.GaussianBlur(inside.astype(np.float32), (0, 0), 22) + 1e-3
    region = cv2.GaussianBlur(np.where(inside, base, 0).astype(np.float32), (0, 0), 22) / w
    darkarea = np.clip((0.37 - region) / 0.06, 0, 1)
    base = base * (1 - darkarea) + np.minimum(base, 0.30) * darkarea
    # 三段皮肤色 + 两段深色（头发、帽子）
    cols = [hexc('#2b2530'), hexc('#463c48')] + [hexc(c) for c in skin]
    ts = [0.0, 0.20, 0.35, 0.50, 0.68]
    out = np.tile(cols[0], (*Ln.shape, 1)).astype(np.float32)
    for t, c in zip(ts[1:], cols[1:]):
        m = np.clip((base - t) / 0.03 + 0.5, 0, 1)[..., None]
        out = out * (1 - m) + c * m
    # 掺回一点原色相，头巾、肤色才有区别
    chroma = cv2.GaussianBlur(f, (0, 0), 3).astype(np.float32)
    gray = chroma.mean(-1, keepdims=True)
    dark = np.clip((base - 0.42) / 0.12, 0, 1)[..., None]     # 头发、黑帽不掺色，免得一块块发褐
    out = out + (chroma - gray) * (0.36 if human else 0.6) * dark
    if human:   # 眼尾、面颊一抹淡红（戏曲妆的意思）
        yy, xx = np.mgrid[0:Ln.shape[0], 0:Ln.shape[1]].astype(np.float32) / up
        for cx in (210, 302):
            g = np.exp(-(((xx - cx) / 26) ** 2 + ((yy - 318) / 16) ** 2))[..., None] * 0.22
            sk = (base > 0.5)[..., None]
            out = np.where(sk, out * (1 - g) + hexc('#c8695c') * g, out)
    # 墨线
    g1 = cv2.cvtColor(cv2.bilateralFilter(bg, 7, 30, 5), cv2.COLOR_RGB2GRAY)
    e = despeckle(xdog(g1, 1.6, 1.6, 0.965, 0.010, 16), 90)[..., None]
    out = out * e + INK * (1 - e)
    m, big = outline(a, 5)
    mm = cv2.GaussianBlur(m, (0, 0), 0.8).astype(np.float32)[..., None] / 255
    out = out * mm + INK * (1 - mm)
    out = cv2.resize(out, None, fx=1 / up, fy=1 / up, interpolation=cv2.INTER_AREA)
    big = cv2.resize(big, None, fx=1 / up, fy=1 / up, interpolation=cv2.INTER_AREA)
    # 脖子下缘不描边，好和衣领接上
    save(dst, out, big)


ROBES = {   # 主色（暗、中、亮）——参考图的藏青、赭红、灰绿、赭石
    'scholar': ('#39445c', '#55637f', '#8391a6'), 'farmer': ('#5b4636', '#80664d', '#ab9070'),
    'merchant': ('#4c2a33', '#7a3d42', '#a65c57'), 'fisher': ('#2f4650', '#476872', '#7a9a9c'),
    'artisan': ('#3d3f57', '#5a5f7c', '#9a8f86'), 'doctor': ('#46543f', '#6a7a5c', '#a0ab86'),
    'taoist': ('#34505a', '#4f7580', '#8fb0ae'), 'monk': ('#7a4f2c', '#a87843', '#d0a868'),
    'weaver': ('#363f63', '#525d88', '#8f94ae'), 'embroider': ('#6b3444', '#9a5160', '#c98a8c'),
}


def body(src, dst, key):
    im = read(src); rgb, a = im[..., :3], im[..., 3]
    up = 2
    rgb = cv2.resize(rgb, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    a = cv2.resize(a, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    # 衣身原来半透明发虚：填实成一整块
    m = (a > 90).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    bg = rgb.copy(); bg[a < 60] = 90
    f = flat(bg, 6)
    hsv = cv2.cvtColor(f, cv2.COLOR_RGB2HSV).astype(np.float32)
    L = cv2.cvtColor(f, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
    # 去掉边缘那圈发光：越靠边越亮的部分按局部均值拉回
    loc = cv2.GaussianBlur(L, (0, 0), 46)
    D = L - loc
    yy, xx = np.mgrid[0:L.shape[0], 0:L.shape[1]].astype(np.float32) / up
    c = [hexc(x) for x in ROBES[key]]
    base = cv2.GaussianBlur(cv2.medianBlur((np.clip(D * np.clip((620 - yy) / 260, 0.25, 1) + 0.5, 0, 1) * 255).astype(np.uint8), 31).astype(np.float32) / 255 - 0.5, (0, 0), 2.0)
    out = np.tile(c[1], (*L.shape, 1)).astype(np.float32)
    lo = np.clip((-0.035 - base) / 0.012 + 0.5, 0, 1)[..., None]
    lo = lo * 0.8
    out = out * (1 - lo) + c[0] * lo
    # 亮面只留在肩头和袖子上沿：按到轮廓的距离给，不按布纹给，免得成迷彩
    dist = cv2.distanceTransform((m > 128).astype(np.uint8), cv2.DIST_L2, 5) / up
    side = np.clip((np.abs(xx - 256) - 40) / 50, 0, 1) * np.clip((430 - yy) / 120, 0, 1)
    hi = (np.clip(1 - np.abs(dist - 11) / 7, 0, 1) * side)
    hi = cv2.GaussianBlur(np.clip(hi * 1.6, 0, 1).astype(np.float32), (0, 0), 3)[..., None] * 0.38 * (1 - lo)
    out = out * (1 - hi) + c[2] * hi
    # 领缘、袖缘原图就浅一档，保留（大范围均值差，不看细纹）
    trim = np.clip((cv2.GaussianBlur(L, (0, 0), 5) - loc - 0.10) / 0.03, 0, 1)[..., None] * 0.55 * (1 - lo)
    out = out * (1 - trim) + c[2] * trim
    # 手：原图里手的位置固定在胸前
    hand = np.exp(-(((xx - 256) / 46) ** 2 + ((yy - 165) / 40) ** 2) ** 2)
    rg = f[..., 0].astype(np.float32) - f[..., 2].astype(np.float32)
    loc2 = cv2.GaussianBlur(L, (0, 0), 30)
    # 十件衣服的手是同一个姿势、同一个位置：直接用一块多边形圈出来
    poly = (np.array([(74, 116), (84, 98), (98, 79), (118, 67), (138, 67), (152, 80), (160, 100), (165, 121), (152, 127), (138, 118), (125, 117), (110, 126), (90, 127)], np.float32) + (140, 180)) * up
    if key == 'artisan':                      # 围裙和手一样亮，抠不开：借书生的手形（姿势相同）
        ref = read(src.replace('artisan', 'scholar'))[..., :3]
        bg = cv2.resize(ref, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    gm = np.full(L.shape, cv2.GC_BGD, np.uint8)
    core = np.zeros(L.shape, np.uint8); cv2.fillPoly(core, [poly.astype(np.int32)], 1)
    gm[cv2.dilate(core, np.ones((15, 15), np.uint8)) > 0] = cv2.GC_PR_BGD
    gm[core > 0] = cv2.GC_PR_FGD
    gm[cv2.erode(core, np.ones((41, 41), np.uint8)) > 0] = cv2.GC_FGD
    cv2.setRNGSeed(1)
    cv2.grabCut(cv2.cvtColor(bg, cv2.COLOR_RGB2BGR), gm, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    bg = rgb.copy(); bg[a < 60] = 90
    isskin = np.isin(gm, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
    isskin = cv2.morphologyEx(cv2.morphologyEx(isskin, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    isskin = cv2.GaussianBlur(isskin.astype(np.float32), (0, 0), 1.4)[..., None]
    sk = hexc('#ecd3bb') * np.clip(0.80 + (L - loc2) * 1.2, 0.72, 1)[..., None]
    out = out * (1 - isskin) + sk * isskin
    # 里衣白领
    col = ((L > 0.55) & (yy < 125) & (np.abs(xx - 256) < 60) & (rg < 30)).astype(np.float32)
    col = cv2.GaussianBlur(col, (0, 0), 1.2)[..., None]
    out = out * (1 - col) + hexc('#e6dcc9') * col
    g1 = cv2.cvtColor(cv2.bilateralFilter(bg, 9, 40, 7), cv2.COLOR_RGB2GRAY)
    e = despeckle(xdog(g1, 1.8, 1.6, 0.972, 0.004, 14), 160)[..., None]
    out = out * e + INK * (1 - e)
    m2, big = outline(m, 5)
    mm = cv2.GaussianBlur(m2, (0, 0), 0.8).astype(np.float32)[..., None] / 255
    out = out * mm + INK * (1 - mm)
    out = cv2.resize(out, None, fx=1 / up, fy=1 / up, interpolation=cv2.INTER_AREA)
    big = cv2.resize(big, None, fx=1 / up, fy=1 / up, interpolation=cv2.INTER_AREA).astype(np.float32)
    # 领口挖空：头和脖子由游戏垫在衣服后面，从领口里露出来
    big[collar_hole(rgb, L, up) > 0] = 0
    big = cv2.GaussianBlur(big, (0, 0), 0.6)
    save(dst, out, big)


def collar_hole(rgb, L, up):
    """原图领口里那块最暗的 V 形：从中心向外长出来"""
    s = cv2.resize(cv2.GaussianBlur(L, (0, 0), 1.5), None, fx=1 / up, fy=1 / up, interpolation=cv2.INTER_AREA)
    win = np.zeros(s.shape, np.uint8)      # 十件衣服同一版型，领口都在这个三角里
    cv2.fillPoly(win, [np.array([(225, 134), (289, 134), (285, 146), (262, 174), (256, 174), (229, 146)], np.int32)], 1)
    seed = s[146:154, 250:262].mean()
    dark = ((s < seed + 0.13) & (win > 0)).astype(np.uint8)
    dark = cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab = cv2.connectedComponents(dark)
    hole = (lab == lab[150, 256]).astype(np.uint8)
    hole = cv2.morphologyEx(hole, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    # 后领那圈也去掉（它该在脖子后面，由游戏画衬里代替）：洞口多宽就往上开多宽
    xs = np.where(hole[140:150].any(0))[0]
    if len(xs):
        hole[110:146, xs.min():xs.max() + 1] = 1
    return hole


def main():
    if sys.argv[1:] == ['characters']:
        return characters()
    from concurrent.futures import ProcessPoolExecutor
    cv2.setNumThreads(1)
    jobs = []
    only = sys.argv[1] if len(sys.argv) > 1 else ''      # python tools/celshade.py bodies 只做身体
    with ProcessPoolExecutor() as ex:
        for p in sorted(glob.glob(SRC + '/heads/*.webp')) if only != 'bodies' else []:
            jobs.append(ex.submit(head, p, os.path.join(DST, 'heads', os.path.basename(p))))
        for p in sorted(glob.glob(SRC + '/bodies/*.webp')):
            k = os.path.basename(p)[:-5]
            jobs.append(ex.submit(body, p, os.path.join(DST, 'bodies', k + '.webp'), k))
        for n in ('reveal_fox_01', 'reveal_fox_02', 'reveal_huapi_01', 'reveal_huapi_02'):
            sk = ('#9c94a0', '#c9bfc4', '#efe6e2') if 'fox' in n else ('#7d8f86', '#a9b8a8', '#d3d9c6')
            jobs.append(ex.submit(head, f'{SRC}/tells/{n}.webp', f'{DST}/tells/{n}.webp', sk, False))
        jobs.append(ex.submit(head, f'{SRC}/tells/fox_tail.webp', f'{DST}/tells/fox_tail.webp', ('#a96a45', '#cf9160', '#f0dfc8'), False))
        jobs.append(ex.submit(head, f'{SRC}/tells/broom_hand.webp', f'{DST}/tells/broom_hand.webp', ('#6d5a45', '#94805f', '#c4b08a'), False))
        for j in jobs:
            j.result()

    characters()


def compose(Hd, B, neck, sc):
    """和 src/portrait.js 同一套拼法：领子里衬 → 脖颈 → 头 → 衣服（领口已挖空）"""
    from PIL import Image, ImageDraw
    A = np.array(Hd).astype(np.float32)
    px = A[330:390, 200:312].reshape(-1, 4); px = px[px[:, 3] > 200][:, :3]; px = px[np.argsort(px.sum(1))]
    skin = tuple(int(v) for v in px[int(len(px) * 0.6)])
    A[neck - 9:, :, 3] = 0
    A[neck - 29:neck - 9, :, 3] *= np.linspace(1, 0, 20)[:, None]      # 下缘渐隐进脖颈
    hd = Image.fromarray(A.astype(np.uint8)).resize((int(512 * sc),) * 2, Image.LANCZOS)
    S = 4
    un = Image.new('RGBA', (512 * S, 1124 * S), (0, 0, 0, 0)); d = ImageDraw.Draw(un)
    P = lambda pts: [(x * S, (y + 100) * S) for x, y in pts]
    d.polygon(P([(226, 138), (288, 138), (284, 158), (264, 178), (252, 178), (230, 158)]), fill=(58, 40, 48, 255))
    top = 156 - 29 * sc
    d.polygon(P([(230, top - 1), (282, top - 1), (284, 178), (228, 178)]), fill=skin + (255,))
    full = un.resize((512, 1124), Image.LANCZOS)
    full.alpha_composite(hd, (int(256 - 256 * sc), int(100 + 156 - neck * sc)))
    full.alpha_composite(B, (0, 100))
    return full


def characters():
    """四位人物的半身像：头像 + 换色的身体，画布 420×520"""
    from PIL import Image
    tmp = os.path.join(DST, '..', 'characters')
    os.makedirs(tmp, exist_ok=True)
    who = {  # 头像, 身体底图, 衣色
        'liu': ('embroider_02_1', 'embroider', ('#2f3650', '#48516f', '#7a84a0')),
        'cui': ('scholar_02_0', 'merchant', ('#5a2630', '#8b3a40', '#b9645c')),
        'envoy': ('artisan_02_0', 'taoist', ('#23202c', '#38333f', '#5e566a')),
        'shenmo': ('taoist_02_0', 'doctor', ('#3e4a44', '#64746a', '#9dab98')),
    }
    for k, (h, b, col) in who.items():
        ROBES['_'] = col
        bp = os.path.join(tmp, '_b.webp')
        body(f'{SRC}/bodies/{b}.webp', bp, '_')
        B = Image.open(bp).convert('RGBA'); Hd = Image.open(f'{DST}/heads/{h}.webp').convert('RGBA')
        a = np.array(Hd)[..., 3]
        rows = np.where((a > 100).sum(1) > 80)[0]; neck = rows.max()
        sc = 0.47
        full = compose(Hd, B, neck, sc)
        full.crop((86, 40, 426, 461)).resize((420, 520), Image.LANCZOS).save(os.path.join(tmp, k + '.webp'), quality=90)
        os.remove(bp)


if __name__ == '__main__':
    main()
