# 志怪案馆 · 给 GPT 的提示词

游戏里的图都已经有了，这里是想画得更精细时用的提示词。每条都把「风格前缀」放在最前面；出图后按文件名发回即可替换。

**图里不要任何文字**，牌匾、招幌、书封都留空，字由游戏写。

## 风格前缀

```text
Style: 2D illustrated game art inspired by Chinese zhiguai folk tales. Clean dark ink outlines with slightly varying width, flat cel shading with one shadow tone, subtle rice-paper grain. Limited palette: plum-brown wood, deep indigo night, cream parchment, dusty red and sage green accents, warm lantern light. An old archive house in a Song–Ming dynasty town, cosy but uncanny, quiet and mysterious, no gore. Absolutely no text, no Chinese characters, no letters anywhere; all signs, banners, book covers and papers are blank.
```

## 一、场景 `scene/`

封面 `cover.png`，16:9：

```text
[风格前缀] Key art, wide exterior view at night: a small old Chinese archive house with a tiled upturned roof, glowing paper windows and two paper lanterns, a scholar-clerk seated at a desk visible through the open door in silhouette. A huge full moon behind the roof, swirling clouds, bare branches. On the left a short queue of visitors in silhouette waits in the dark; one of them has a fox tail showing under the robe. The upper left is calm and empty for a title. 16:9.
```

案馆内景 `hall.png`，16:9：

```text
[风格前缀] Interior of an old archive house seen from behind the clerk's desk: tall bookshelves crammed with thread-bound books and scrolls on both sides, a wide lattice window in the middle opening onto an indigo night with a full moon, clouds and a distant pagoda, two paper lanterns, a rolled bamboo blind, a blank cloth banner. The centre is empty so a visitor can stand there. 16:9.
```

案具铺 `shop.png`，16:9：

```text
[风格前缀] A night curio shop counter seen from the customer's side: thick wooden beams, a lantern, a blank hanging cloth banner on the left, an open window onto the night behind the counter, empty wooden trays on the counter at the bottom. The centre behind the counter is empty for the shopkeeper. 16:9.
```

## 二、人物 `characters/`，2:3，品红背景

```text
[风格前缀] Half-length character portrait facing the viewer, face in the upper third: {人物}. Plain flat pure magenta #FF00FF background.
```

| 文件 | 人物（替换花括号） |
| --- | --- |
| `cui.png` | a senior archive registrar about 50, dark crimson round-collar official robe, black gauze hat, neat beard, polite smile that does not reach his eyes |
| `liu.png` | a shopkeeper woman in her forties, hair in a high bun, indigo jacket, calm and shrewd, holding an old bronze mirror |
| `envoy.png` | a tall gaunt foreign book merchant with deep-set eyes, long dark hooded travelling cloak, holding a thick leather book with a blank cover |
| `shenmo.png` | a frail old Taoist about 75, sparse white hair in a small topknot, worn teal robe, lost and gentle expression |

## 三、来客整身图 `souls/full/`（最该换的一批，共 20 张）

现在的来客是“头”和“身体”两张图拼起来的，再怎么修也不如一张画完整。这批直接画**连头带身的整个人**，就没有接缝了。

- 尺寸 1024×1536，纯品红 #FF00FF 背景，正面站立，从头顶到膝盖。
- **先出 `scholar_01` 和 `embroider_01` 两张**，发回来试接，没问题再画剩下的。
- 第一张满意后，后面每张都把它作为参考图一起上传，并加一句 `Match the art style, line weight, framing and body size of the reference image exactly.`，这样 20 个人才像同一套。
- 只要每人一张。冒名者用的“差一颗痣、差一道眉”的改动版不用画，由程序在这张上面改。

```text
[风格前缀] Character standing sprite for a game, one single person, strictly front view, facing the viewer straight on, standing upright, neutral expression. Framed from the top of the head to the knees, whole head and hat inside the frame with a small margin above. Natural neck set into an overlapping cross-collar robe, head and body drawn together with the same line weight, the same lighting from the upper left and the same flat cel shading. Natural head-to-body proportion, about seven heads tall. Both hands clasped in front of the waist, five fingers each. Song–Ming dynasty clothing. {人物}. Plain flat pure magenta #FF00FF background, no shadow on the background, no text.
```

| 文件 | 人物（替换花括号） |
| --- | --- |
| `scholar_01.png` | a handsome pale scholar aged 22, tall black gauze square hat, blue robe with bamboo leaves on the sleeves |
| `scholar_02.png` | a scholar aged 45 with a full face and a short moustache and goatee, tall black square hat, dark blue robe |
| `farmer_01.png` | a weathered farmer aged 58, deep wrinkles, sunburnt, cloth head wrap, coarse patched brown robe with a rope belt |
| `farmer_02.png` | a sturdy farmer aged 30, square jaw, knotted cloth head wrap, coarse brown robe with a rope belt |
| `merchant_01.png` | a very fat merchant aged 50, double chin, thin curled moustache, round black cap, dark red brocade robe with cloud patterns |
| `merchant_02.png` | a slim shrewd merchant aged 35, clean-shaven, round black cap, dark red brocade robe with cloud patterns |
| `fisher_01.png` | a lean fisherman aged 40, loose messy shoulder-length hair, teal robe with frayed edges, a small fishing net hanging from the belt |
| `fisher_02.png` | an old fisherman aged 68, balding with wild white side hair, sunken cheeks, teal robe with frayed edges, a small fishing net hanging from the belt |
| `artisan_01.png` | a young carpenter aged 26, cloth cap, small scar on the forehead, grey-indigo robe under a work apron |
| `artisan_02.png` | a carpenter aged 55 with a thick black beard, cloth cap, grey-indigo robe under a work apron |
| `doctor_01.png` | a thin old physician aged 62 with a long white beard, tall black square hat, sage green robe, small medicine bag at the belt |
| `doctor_02.png` | a clean-shaven physician aged 33, tall black square hat, sage green robe, small medicine bag at the belt |
| `taoist_01.png` | a Taoist priest aged 48, topknot with a small black crown and a wooden hairpin, moustache and pointed goatee, teal robe with wide dark collar |
| `taoist_02.png` | a frail old Taoist aged 75, sparse white hair in a small topknot, gentle lost expression, worn teal robe |
| `monk_01.png` | a young monk aged 25, shaved head with ordination dots, long earlobes, ochre robe with one patch, prayer beads at the belt |
| `monk_02.png` | a gaunt old monk aged 70, shaved head, long white eyebrows, ochre robe with one patch, prayer beads at the belt |
| `weaver_01.png` | a plain young weaver woman aged 28, hair in a low bun with a wooden hairpin, simple indigo jacket and skirt |
| `weaver_02.png` | an old weaver woman aged 60, greying hair in a bun, tired kind wrinkled face, simple indigo jacket and skirt |
| `embroider_01.png` | a young embroideress aged 18, two looped hair buns, dusty rose robe with embroidered plum branches on the sleeves |
| `embroider_02.png` | an embroideress aged 40, high hair bun, small earrings, dusty rose robe with embroidered plum branches on the sleeves |

出图后先自己看三处：脖子有没有自然进到领子里、手指数目对不对、脸是不是正面。不对就让 GPT 重画那一张。

## 四、角色三视图（毕业设计策划案要用）

```text
[风格前缀] Character turnaround sheet: front view, side view and back view of the same character standing in a neutral pose, same height, evenly spaced, full body, plain cream background: {人物}.
```

主角周文书：

```text
a young county clerk about 24, slim, plain blue-grey scholar's robe with ink-stained cuffs, black cloth cap, brush tucked behind the ear, carrying a thick thread-bound ledger
```

## 五、人妖奇案 `souls/tells/`，1:1，品红背景

```text
[风格前缀] Head-and-neck portrait, front view, chin at 85% of the frame height: {原形}. Uncanny but not gory. Plain flat pure magenta #FF00FF background.
```

| 文件 | 原形（替换花括号） |
| --- | --- |
| `reveal_fox_01.png` | an elegant woman whose face has turned into a white fox, upright fox ears in her black hair bun |
| `reveal_huapi_01.png` | a green-faced demon peeling back a delicate painted human face like a mask |
| `reveal_luosha_01.png` | a grey crane-like bird demon with a hooked beak and round eyes, a few long crest feathers, half hidden behind a human mask |

## 六、古籍插图 `books/`，3:2

```text
[风格前缀] Storybook illustration, 3:2, one clear moment from a classic Chinese tale: {画面}.
```

例：`laoshan.png` 用 `a scholar walking halfway through a brick wall`；`liji.png` 用 `a brave girl with a sword and a dog facing a giant snake at a cave mouth`。
