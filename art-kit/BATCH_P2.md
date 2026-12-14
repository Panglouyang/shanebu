# 第二批美术：人物、法宝、案上道具

游戏里这些位置都已经做好，现在用的是占位图：人物是一枚朱红名字印，法宝是一个朱印字，道具是矢量画。按下面的文件名放进 `assets/`，打包发回，就会自动替换，代码不用改。

每张图的提示词都先加上 AGENTS.md 里的 Style 前缀。人物和道具做成透明底，用纯绿 #00FF00 色键背景。

## 一、人物 `assets/characters/`

在游戏里会裁成竖条，显示在书信、夜间事件和法宝阁左边，大约 120×150 像素，所以脸和上半身要在画面上半部分。

| 文件 | 出场 | 规格 |
| --- | --- | --- |
| `cui.png` | 崔珏：每天开堂的书信、第 40 夜来访 | 1024×1536 透明 |
| `mengpo.png` | 孟婆：夜间法宝阁店主 | 1024×1536 透明 |
| `envoy.png` | 西方使者：第 30 夜来访 | 1024×1536 透明 |

```text
[Style 前缀] Half-length portrait of Cui Jue, a senior judge of the Chinese underworld, Ming dynasty official in a dark crimson round-collar robe with a black gauze official hat with two side wings, about 50 years old, neat long black beard, refined scholarly face with a faint, polite smile that does not reach his narrow eyes, holding a brush pen in one hand, slightly turned three-quarter view, upper body fills the frame, face in the upper third, plain flat pure green #00FF00 background, no text, no calligraphy.
```

```text
[Style 前缀] Half-length portrait of Meng Po, the old woman who keeps the soup stall on the Naihe Bridge in Chinese underworld lore, about 70 years old, kind but unreadable wrinkled face, grey hair in a low bun with a wooden pin, plain dark indigo Ming dynasty commoner jacket with an apron, holding a small earthenware bowl with faint steam, three-quarter view, face in the upper third, plain flat pure green #00FF00 background, no text.
```

```text
[Style 前缀] Half-length portrait of a Western envoy from a European-style hell visiting the Chinese underworld, tall gaunt man with a high-bridged nose and deep-set pale eyes, long black hooded cassock-like robe with dull silver embroidery of thorny vines, holding a thick closed leather-bound book with a plain cover, calm and courteous but cold expression, painted in the same Chinese ink-wash style as the rest of the game, three-quarter view, face in the upper third, plain flat pure green #00FF00 background, no text, no letters, no crosses or religious symbols on the book.
```

如果以前那张西方使者还在，直接拿来用也行：把书上的英文去掉，再裁成 1024×1536。

## 二、法宝图标 `assets/icons/`

512×512 透明，和已有的冥镜、照妖镜放在一起要像同一套。物件居中，占画面七成，略带一点冷青色的辉光。

| 文件 | 法宝 | 画面 |
| --- | --- | --- |
| `shicheng.png` | 师承镜 | 八卦纹铜镜，镜面映出几道淡淡的人影，挂一束褪色的道家流苏 |
| `huisu.png` | 回溯香 | 三根暗红线香插在小青瓷香插里，烟往回卷成漩涡 |
| `huozi.png` | 火字簿拓本 | 一叠卷边的拓本纸，纸面有焦痕，压着一块黑色拓包 |
| `zhaogu.png` | 照骨灯 | 骨白色的提灯，灯罩是半透明的薄纸，里面透出一副小小的鸟骨轮廓 |
| `tianping.png` | 善恶天平 | 古铜杆秤式天平，一边托盘是白玉，一边是黑石，两边微微倾斜 |
| `panguan.png` | 判官笔 | 一支朱红杆的大毛笔，笔尖饱蘸朱砂，斜放在一方小笔架上 |

```text
[Style 前缀] Single object icon: {画面，用英文写}, centered, object fills about 70% of the frame, soft cold cyan-green glow around the edges, plain flat pure green #00FF00 background, no text, no characters, no seal script.
```

## 三、案上道具 `assets/props/`

摆在案台右侧，视角是坐在案后略微俯视，光从左上方来。

| 文件 | 道具 | 规格 | 说明 |
| --- | --- | --- | --- |
| `censer.png` | 三足铜鼎香炉，炉口一层香灰 | 640×520 透明 | **不要画香**。香由游戏画，会随时间烧短、冒烟，当作倒计时。炉口正中要留空 |
| `inkstone.png` | 长方形端砚，砚池有墨，旁边一个笔架搁着一支毛笔 | 880×480 透明 | 点它就是下判 |
| `ledger.png` | 善恶簿本体：线装厚册，深蓝封皮，右侧一条空白题签 | 880×600 透明 | 题签留白，“善恶簿”三个字由游戏写上去；点它翻开判官手册 |

```text
[Style 前缀] Still-life prop on a dark wooden desk, seen from a seated person's eye level slightly above: {道具，用英文写}, warm candlelight from the upper left, soft contact shadow underneath, plain flat pure green #00FF00 background, no text, blank labels.
```

## 四、罗刹鸟原形 `assets/souls/tells/`

照骨灯照出的原形，规格同 `reveal_huapi_01.png`（1024×1024 透明，下巴在画面 85% 高处）。还没有这两张时，游戏暂时借用画皮鬼的原形图。

| 文件 | 画面 |
| --- | --- |
| `reveal_luosha_01.png` | 人脸皮下透出一只灰鹤似的鸟头：弯喙、圆而无神的眼，额上几根长翎，皮肤是骨白色 |
| `reveal_luosha_02.png` | 同上，另一个角度：半张人脸剥落，露出鸟头骨 |

```text
[Style 前缀] Head-and-neck portrait of a Luosha bird demon (from the Qing dynasty tale collection Zi Bu Yu) revealing its true form: {画面，用英文写}, front view, unsettling but not gory, chin at 85% of frame height, plain flat pure magenta #FF00FF background, no text.
```

## 交付

按上面的文件夹放好，压成 zip 发回即可。可以只发一部分，缺的继续用占位图。
