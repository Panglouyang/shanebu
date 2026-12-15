# 刻本风素材 · 给 GPT 的提示词

游戏已经按参考图改成刻本 / 木版画风格：界面、字体、边框都已换好，3D 画面加了网点效果；现有的图是程序从原来的水墨图转的，能用，但不如直接画出来的刻本风有味道。下面按优先级列出值得重画的图。每张图的提示词都以「风格前缀」开头。

做好后按文件名放进对应文件夹，打包发回即可。游戏会自动把图压到统一的 15 色，所以颜色略有出入没关系。

## 通用规则

- **图里不要任何文字**：牌匾、灯笼、纸张、书封一律留空，字由游戏写（AI 写的汉字多半是错的）。
- 需要透明底的图：用纯品红 #FF00FF 背景生成，再抠掉。
- 不要柔光、不要渐变、不要抗锯齿，边缘要硬。

## 风格前缀（每条提示词前都加）

画风已从像素风改为参考图那种「刻本 / 木版画」风格，请用这一段：

```text
Style: dark Chinese woodblock-print and copper-engraving illustration, fine crosshatching and halftone dot shading, heavy black linework, aged paper grain. Limited palette: near-black green, deep moss green, pale sage green, aged parchment beige, dark umber, with vermilion red and lantern orange only as accents. Chinese underworld (Diyu) bureaucracy, Ming dynasty costume, grim, quiet, oppressive mood. Absolutely no text, no Chinese characters, no letters, no calligraphy anywhere; all signs, plaques, lanterns and papers are blank.
```

（「通用规则」里「不要柔光、不要渐变、不要抗锯齿」一条作废：刻本风要的是细密的排线和网点，不是硬像素。）

## 一、场景（最优先，改善最明显）

| 文件 | 尺寸 | 用在哪 |
| --- | --- | --- |
| `scene/hall_far.png` | 1536×864 | 审案时窗外的大殿，亡魂站在它前面 |
| `scene/hall_pillars.png` | 1536×864 透明 | 盖在最前面的窗框和柱子，中间挖空 |
| `scene/desk_top.png` | 1024×512 | 案台木纹，可平铺 |
| `scene/title_bg.png` | 1536×864 | 标题画面 |
| `scene/night_scroll.png` | 1536×864 | 夜间和结算画面的背景 |

```text
[风格前缀] View from behind a judge's desk looking out into the courtyard of King Yama's hall in the Chinese underworld: a dark wooden palace gate with upturned eaves and a blank horizontal plaque in the centre, two large red paper lanterns hanging left and right (blank, no characters), two bronze braziers with small orange flames, drifting green mist, a silent queue of pale green ghosts in Ming dynasty robes waiting in the far background. The centre foreground is left empty for a character to stand. Dark green-black overall, red only on lanterns and plaque frame. 16:9.
```

```text
[风格前缀] Foreground frame only: a heavy dark wooden window frame of a Chinese yamen hall, two thick carved pillars at the far left and far right edges, a carved lintel across the top, a wooden windowsill along the bottom. The entire centre is empty flat pure magenta #FF00FF. 16:9.
```

```text
[风格前缀] Top-down seamless tileable texture of a very dark, worn wooden desk surface, long horizontal planks, subtle scratches and ink stains, dark brown with green-black shadows. No objects. 2:1.
```

```text
[风格前缀] Title screen: a judge's desk in the underworld seen from the judge's seat, a thick closed blue-black ledger book with a blank label in the centre, a red ink-paste dish, a brush on an inkstone, a single candle, and beyond the desk a misty hall with a crowd of faint green ghosts. The lower middle third is darker and emptier so a title can be placed there. 16:9.
```

```text
[风格前缀] Wide night panorama of the Chinese underworld city: tiered palace halls on a mountainside, the Naihe bridge over a black river, an old woman's soup stall with a lantern, rows of small ghosts crossing the bridge, green fog, a few red lanterns. Very dark, low contrast, so text panels can sit on top. 16:9.
```

## 二、人物立绘 `characters/`（现在是名字印占位）

1024×1536，透明底（品红背景），半身，脸在画面上三分之一。

| 文件 | 人物 |
| --- | --- |
| `cui.png` | 崔珏：五十来岁的判官，深红圆领官袍、乌纱帽、长须，嘴角带笑但眼神冷 |
| `mengpo.png` | 孟婆：七十来岁的老妇，灰发低髻，靛蓝粗布衣，手里一只冒热气的陶碗 |
| `envoy.png` | 西方使者：高鼻深目的瘦高男子，黑色带兜帽长袍，夹着一本厚皮书（封面空白） |

```text
[风格前缀] Half-length character portrait, three-quarter view, face in the upper third: {人物，用英文写}. Greenish underworld skin tones, strong dithered shadows. Plain flat pure magenta #FF00FF background.
```

## 三、案上道具 `props/`（现在是 Blender 渲染图转的）

透明底（品红背景），视角是坐在案后略微俯视。

| 文件 | 尺寸 | 内容 |
| --- | --- | --- |
| `censer.png` | 320×256 | 三足铜香炉，炉口一层香灰，**不要画香** |
| `inkstone.png` | 384×240 | 砚台、墨锭、笔架上搁一支毛笔 |
| `ledger.png` | 464×288 | 深色线装厚册，封面中间一条竖的空白题签，四角有回纹 |
| `inkpaste.png` | 256×192 | 一碟朱红印泥和一方木印 |

```text
[风格前缀] Single desk prop, seen from slightly above: {道具，用英文写}. Chunky readable pixel shapes, 2-pixel dark outline. Plain flat pure magenta #FF00FF background.
```

## 四、亡魂（可选，量大）

现在的 80 张头像和 10 张身体是水墨风，游戏里用程序转成了像素画，可以先不动。想重画的话规格不变（见 ART_SPEC.md「P1 · 亡魂」），只把风格前缀换成上面这段，并加一句：

```text
Pale green ghostly skin, hollow tired eyes, dithered shading, looking straight at the viewer.
```

罗刹鸟原形（`souls/tells/reveal_luosha_01.png`、`_02`，1024×1024 透明）还没有，现在借用画皮鬼的：

```text
[风格前缀] Head-and-neck portrait, front view, of a Luosha bird demon revealing itself: a grey crane-like bird skull with a hooked beak and round empty eyes showing through a peeling human face, a few long crest feathers, bone-white and sickly green. Unsettling, not gory. Chin at 85% of the frame height. Plain flat pure magenta #FF00FF background.
```
