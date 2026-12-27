"""把 dist/ 的打包结果整理成试玩链接（Artifact）用的页面：
   index.html 内联样式、脚本改名 game.js，素材沿用已发布的。
用法：npm run build && python3 tools/artifact_page.py 输出目录"""
import glob, os, re, shutil, sys

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
css = open(glob.glob('dist/assets/index-*.css')[0]).read().replace('url(../assets/', 'url(./assets/').replace('url(/assets/', 'url(./assets/')
html = open('dist/index.html').read()
body = html[html.index('<div id="app">'):html.index('</body>')]
body = re.sub(r'<script[^>]*></script>', '', body)
page = f'''<!DOCTYPE html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>善恶簿</title>
<meta name="claude:search" content="善恶簿：国风志怪题材的身份核验游戏，玩法类似 Papers, Please。玩家在志怪案馆当五十日主事，核对卷宗、问询当事人、辨认异客、归卷结算，收集古籍，走向不同结局。夜色、木作、米黄纸张的手绘风格。">
<meta name="viewport" content="width=device-width">
<style>
:root{{color-scheme:dark}}
{css}
</style>
{body.strip()}
<script type="module" src="game.js"></script>
'''
open(os.path.join(out, 'index.html'), 'w').write(page)
shutil.copy(glob.glob('dist/assets/index-*.js')[0], os.path.join(out, 'game.js'))
print('ok', out)
