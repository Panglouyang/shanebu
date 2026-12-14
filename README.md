# 善恶簿

国风志怪题材的身份辨识游戏，玩法类似 *Papers, Please*：你是被勾魂票一字之误勾进地府的县衙文书周文书，暂代第十殿判官五十日，查冥籍、比文书、审亡魂，把亡魂发落六道，同时揪出混进来的伪人，并查清前任判官的下落、善恶簿被改和自己被误勾的真相。

- 试玩：https://claude.ai/artifact/VVhSkQSjARCLaSDdgnESW6
- 玩法与剧情说明：https://claude.ai/artifact/7cSGFGxThRPfZunRLP8cnL

## 运行

```bash
npm install
npm run dev        # 本地开发，浏览器打开终端里的地址
npm test           # 可解性测试：模拟上万个亡魂，保证每个伪人都查得出
npm run build      # 打包到 dist/，可直接上传 itch.io（选 HTML、在浏览器中运行）
```

调试参数（加在网址后面）：

| 参数 | 作用 |
| --- | --- |
| `?day=33` | 从第 33 天开局（冥币给 400） |
| `?shift=60` | 一炷香只有 60 秒 |
| `?force=huapi` | 当天第一个亡魂是指定伪人（maoming / huapi / weizao / jingguai / luosha / normal） |
| `?items=1` | 8 件法宝各给一件 |
| `?story=pages=2,goldInk,truth` | 预设剧情标记（字段见 `src/story.js` 的 `newStory`） |

## 代码结构

| 文件 | 内容 |
| --- | --- |
| `src/main.js` | 主流程：开堂、审问、比对、法宝、下判、退堂结算、夜间法宝阁、结局、判官手册 |
| `src/souls.js` | 亡魂生成：身份、文书、供词、五种伪人、改簿；规则上的正确裁决；字段比对 |
| `src/data.js` | 静态数据：姓名、籍贯、死因、职业、规程、日规、法宝 |
| `src/story.js` | 剧情：五十日书信、剧情亡魂、夜间事件、终审与结局 |
| `src/scene.js` | three.js 场景：大殿、亡魂立绘、溶解与粒子、像素化后处理 |
| `src/portrait.js` | 冥籍画像与亡魂立绘的绘制（头像 + 身体拼装） |
| `src/props.js` | 案上道具：香炉（香即倒计时）、笔砚、善恶簿 |
| `src/audio.js` | WebAudio 合成的音效与古琴配乐 |
| `src/palette.js` | 全游戏统一的 15 色调色板与抖动 |
| `src/style.css` | 全部界面样式 |
| `tests/souls.test.mjs` | 可解性测试 |
| `blender/` | 道具与法宝的 Blender 建模渲染脚本 |
| `tools/pixelize.py` | 把原画转成 15 色像素画 |
| `ART_SPEC.md`、`art-kit/` | 美术规格和给 Codex / GPT 的提示词 |

## 恢复说明

2026 年 12 月，开发用的云端机器被回收，当时代码尚未推到 GitHub。这份仓库是从试玩链接的发布版和开发记录恢复出来的：

- `main.js`、`souls.js`、`data.js`、`story.js`、`props.js`、`palette.js`、测试和 Blender、像素化脚本：按开发记录逐步重放还原，与发布版逐字比对一致，注释完整。
- `scene.js`、`portrait.js`、`audio.js`：从发布版打包代码手工还原，逻辑与发布版一致，注释为重写。
- `style.css`：取自发布版，原注释已丢失。
- `public/assets/` 里的图都是发布版用的像素画。像素化之前的水墨原画（`art-source/`）没能恢复，原图在当初发来的 `assets-webp.zip`、`scene-hires.zip` 里；`tools/pixelize.py` 需要它们放在 `art-source/painted/` 下才能重新生成。
- Blender 脚本用的中文字体 `blender/NotoSerifSC-Bold.otf` 没有放进仓库，可用环境变量 `SHANEBU_FONT` 指向任意中文 OTF/TTF。
