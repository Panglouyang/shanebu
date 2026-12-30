# 善恶簿

国风志怪题材的身份核验游戏，玩法类似 *Papers, Please*。临安城里有一间荒了三年的志怪案馆，县衙文书周文书因传唤票上一字之误被叫来，暂代主事五十日：核对身份卷宗、比对移案文牒、听当事人陈述，把每一宗案卷归进该去的卷柜，同时认出混进来的异客，并查清前任主事的下落、善恶簿被改和自己被误传的真相。

- 试玩：https://claude.ai/artifact/VVhSkQSjARCLaSDdgnESW6
- 玩法与剧情说明：https://claude.ai/artifact/7cSGFGxThRPfZunRLP8cnL
- 概念图：[`concept/`](concept/)

## 运行

```bash
npm install
npm run dev        # 本地开发，浏览器打开终端里的地址
npm test           # 可解性测试：模拟上万位来客，保证每个异客都查得出
npm run build      # 打包到 dist/，可直接上传 itch.io（选 HTML、在浏览器中运行）
```

自动通关测试（走完五十天的书信、结算、夜间事件、案具铺和终卷，查报错、缺图、旧词、弹窗溢出）：先 `npx vite preview --port 4173`，再 `node tests/playthrough.mjs`。

调试参数（加在网址后面）：

| 参数 | 作用 |
| --- | --- |
| `?day=33` | 从第 33 天开局（俸禄给 400） |
| `?shift=60` | 一炷香只有 60 秒 |
| `?force=huapi` | 当天第一位来客是指定类型（maoming / huapi / weizao / jingguai / luosha / normal） |
| `?items=1` | 8 件案具各给一件 |
| `?story=pages=2,goldInk,truth` | 预设剧情标记（字段见 `src/story.js` 的 `newStory`） |
| `?debug=1` | 把内部状态挂到 `window.dbg`，截图和自动测试用 |

## 代码结构

| 文件 | 内容 |
| --- | --- |
| `src/main.js` | 主流程：开馆、问询、比对、案具、归卷、结算、归档查阅、案具铺、结局、主事手册 |
| `src/souls.js` | 来客生成：身份、文书、供词、五种异客、改簿；规则上的正确归卷；字段比对 |
| `src/data.js` | 静态数据：姓名、籍贯、案由、职业、规程、日规、案具、古籍 |
| `src/story.js` | 剧情：五十日书信、剧情人物、夜间事件、终卷与结局 |
| `src/codex.js` | 志怪典藏馆 |
| `src/scene.js` | three.js 场景：案馆背景、当事人立绘、进出场 |
| `src/portrait.js` | 卷宗画像与立绘的绘制（整身图 + 痣、疤、胡须等辨认记号）|
| `src/people.js` | 20 位来客整身图上眼、嘴、领口的坐标 |
| `src/props.js` | 案上道具：香炉（香即倒计时）、笔砚、善恶簿 |
| `src/audio.js` | WebAudio 合成的音效与古琴配乐 |
| `src/style.css`、`src/theme.css` | 布局样式；案馆主题（后者覆盖前者） |
| `tests/` | 可解性测试、自动通关测试 |
| `tools/art/` | 场景、案具、道具、古籍插图的绘制脚本（SVG → webp）和字体子集 |
| `tools/import_art.py` | 把 `art-source/v2/` 的原图抠底、裁切、题字，装进 `public/assets/` |
| `tools/concept.mjs` | 摆好场面，从游戏里截概念图 |
| `tools/artifact_page.py` | 打包试玩链接用的页面 |
| `blender/` | 早期道具建模脚本，现在不用 |
| `ART_SPEC.md`、`art-kit/` | 美术规格和给 GPT 的提示词 |

改了游戏文字之后要重跑 `python tools/art/fonts.py 字体目录`，否则新出现的字会显示成系统字体。

## 用词约定

背景是人间的志怪案馆，全篇不用阴曹地府一类的说法。常用词：主事、案馆、当事人、异客、身份卷宗、移案文牒、案由、约期、归卷、闭馆、案具、俸禄、口碑。

## 字体

霞鹜文楷、马善政楷体，均为 SIL OFL 授权，仓库里只放了用到的字的子集。
