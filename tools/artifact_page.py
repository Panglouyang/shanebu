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
page = f'''<title>善恶簿</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;700;900&display=swap" rel="stylesheet">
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
