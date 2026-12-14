# 善恶簿 · 美术资产生产规范

所有资产放进 `public/assets/` 对应文件夹，按下面的文件名命名，打包发我即可接入。

## 总原则

1. **图里不要有任何文字。** 文书内容、判书去向、印章字都由游戏渲染。AI 生成的汉字基本是错的（主视觉里的“粜善好施”、盖印图里的“阿修罗道”都要避免）。提示词里加 `no text, no calligraphy, no letters, blank paper`。
2. **角色和道具要透明底。** 先在纯色背景上生成（`plain flat light grey background`），再用 remove.bg、Photoshop 或 rembg 抠图，导出带透明通道的 PNG。
3. **同一类资产用同一个模板提示词**，只换变量，保证比例、光向、画风一致。统一风格段沿用之前那段 Style 前缀。
4. **尺寸按下表**，宁大勿小，我在游戏里压缩。

## 要不要用 Tripo / Blender

**第一阶段不用。** 游戏是固定的第一人称案台视角，角色和场景用 2D 分层贴图放进 three.js（2.5D）效果最好：水墨质感能完整保留，AI 生成的 3D 模型反而会有塑料感，和画风冲突。

以后如果想让案上道具随烛光有立体感，再用 Tripo 生成 5 件道具（香炉、烛台、砚台、官印、毛笔）：导出 GLB，每件 1 万面以内；Blender 只用来统一尺寸、把原点放到底面中心、减面。这一步可以放到最后。

## P0 · 第一批（先做这些，游戏马上能换皮）

| 文件 | 内容 | 尺寸 / 格式 |
| --- | --- | --- |
| `scene/title_bg.jpg` | 主视觉，但书页空白无字 | 2560×1440 JPG |
| `scene/night_scroll.jpg` | 地府全景长卷（已有那张即可） | 宽 ≥ 4096 JPG |
| `scene/hall_far.jpg` | 大殿深处远景：牌坊、雾、灯笼，**无人物** | 2560×1440 JPG |
| `scene/hall_pillars.png` | 前景左右两侧的柱子与灯笼，中间透明 | 2560×1440 PNG 透明 |
| `scene/desk_top.jpg` | 案台木纹，俯视，可平铺 | 2048×1024 JPG |
| `ui/paper_register.jpg` | 冥籍空白纸（米黄、边框、无字） | 1024×1400 JPG |
| `ui/paper_ledger.jpg` | 善恶簿摘页空白纸（偏旧、带格线） | 1024×1400 JPG |
| `ui/paper_transfer.jpg` | 城隍文书空白纸（偏灰、官样边框） | 1024×1400 JPG |
| `ui/verdict_scroll.jpg` | 判书卷轴，横向展开，空白 | 2048×1024 JPG |
| `icons/mingjing.png`、`icons/zhaoyao.png` | 冥镜、照妖镜 | 512×512 PNG 透明 |

## P1 · 亡魂（核心，量最大）

游戏的“冒名者”玩法要求：同一个人能有几张只差一两处的画像。所以亡魂按**头 + 身体**两层拼装，头像做“基础版 + 改动版”。

### 头像 `souls/heads/`

- 每个职业 2 个不同的人（共 20 人），每人 1 张基础版 + 3 张改动版。
- 文件名：`{职业}_{编号}_{版本}.png`，例如 `scholar_01_0.png`（基础）、`scholar_01_1.png`（改动一）。
- 职业英文名：`scholar` 书生、`farmer` 农夫、`merchant` 商贾、`fisher` 渔夫、`artisan` 匠人、`doctor` 医者、`taoist` 道士、`monk` 僧人、`weaver` 织妇、`embroider` 绣娘。
- 规格：1024×1024 透明 PNG，正面，头顶到下巴占画面高度约 60%，下巴位于画面 85% 高处，帽子包含在头像里。
- **20 个人必须明显不同**：年龄（20 岁到 80 岁）、胖瘦、脸型、眉眼都要拉开，不能都是俊秀青年。

基础版提示词模板：

```text
[Style 前缀] Head-and-neck portrait of a Ming dynasty {职业，如 middle-aged fisherman}, {年龄} years old, {脸部特征：round fleshy face / gaunt long face / square jaw}, {发型或帽子}, front view, neutral expression, centered, chin at the lower part of the frame, plain flat light grey background, no text.
```

改动版用**图像编辑**（在 Codex 里上传基础版再改），每次只改一处，其余保持不变：

```text
Keep everything identical, only change: {改动一处}.
```

改动从这里选，每人选 3 个不同的：`add a small dark mole on the left cheek`、`add a mole on the right cheek`、`add a thin mustache`、`add a long beard` 或 `remove the beard`、`make the eyebrows thick and slanted upward`、`make the eyebrows thin and arched`、`make the eyes narrower`、`add a small scar on the forehead`。

改完把每张改了什么记在 `souls/heads/heads.csv`：

```csv
file,job,sex,age,change
scholar_01_0.png,scholar,m,24,base
scholar_01_1.png,scholar,m,24,mole left cheek
```

### 身体 `souls/bodies/`

- 每个职业 1 张身体（共 10 张），文件名 `{职业}.png`，规格 512×1024 透明 PNG。
- 正面站姿，双手拢在身前，**不带头**：脖子中心约在 (256, 140)，衣领以上留空，头像由游戏拼上去。
- 衣摆下缘渐隐，像飘在雾里。

### 破绽与原形 `souls/tells/`

| 文件 | 内容 | 规格 |
| --- | --- | --- |
| `ear_seam.png` | 耳后缝线，贴在头像上 | 256×256 透明 |
| `fox_tail.png` | 从衣摆下露出的狐尾尖 | 512×512 透明 |
| `shadow_beast.png` | 地上兽形的影子 | 1024×512 透明 |
| `broom_hand.png` | 枯枝般的手 | 512×512 透明 |
| `reveal_huapi_01.png`、`_02` | 画皮鬼原形头像（青面獠牙） | 1024×1024 透明，规格同头像 |
| `reveal_fox_01.png`、`_02` | 狐妖原形头像 | 1024×1024 透明 |

## P2 · 角色与音效

| 文件 | 内容 | 规格 |
| --- | --- | --- |
| `characters/cui.png`、`mengpo.png`、`envoy.png` | 崔珏、孟婆、西方使者半身像 | 1024×1536 透明 |
| `icons/*.png` | 其余 6 件法宝 | 512×512 透明 |
| `props/censer.png`、`inkstone.png`、`ledger.png` | 案上道具：香炉、笔砚、善恶簿本体 | 见 BATCH_P2.md |
| `souls/tells/reveal_luosha_01.png`、`_02` | 罗刹鸟原形 | 1024×1024 透明 |

这一批的文件名、画面和提示词都写在 `art-kit/BATCH_P2.md`；改成像素风后的新提示词在 `art-kit/BATCH_PIXEL.md`。


音效 `audio/`，OGG 或 MP3。可从 freesound.org 找 CC0 素材，或用 ElevenLabs 生成音效、Suno 生成音乐：

| 文件 | 内容 |
| --- | --- |
| `stamp.ogg` | 盖印的闷响 |
| `paper.ogg` | 翻纸、拖纸 |
| `bell.ogg` | 香快燃尽的铃声 |
| `reveal.ogg` | 法宝照出原形 |
| `chime.ogg` | 法宝照过、并无异样 |
| `gong.ogg` | 开堂 / 退堂的锣声 |
| `whoosh.ogg` | 亡魂飘入飘出 |
| `clue.ogg` | 记下疑点 |
| `wrong.ogg` | 误判警示 |
| `coin.ogg` | 冥币 |
| `click.ogg` | 按钮轻响 |
| `ambient.ogg` | 大殿环境声循环（风、远处木鱼） |
| `music_day.ogg` | 审案时的古琴配乐，可循环 |

游戏里这些声音目前都是程序合成的，缺哪个文件就继续用合成音，所以可以只替换其中几个。

## 交付方式

把做好的文件按上面的文件夹放好，压缩成 zip 发我（直接在对话里上传），或者推到 GitHub 仓库。可以分批发，每到一批我就接进游戏、发新的试玩链接。
