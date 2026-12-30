# 志怪案馆 · 给 GPT 的提示词

第一到第五节的图已经画好装进游戏，**还没画的在第六、第七节**。每条都把「风格前缀」放在最前面，并把 `scholar_01.png` 或 `hall.png` 当参考图一起传；出图后按文件名发回即可替换。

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

## 三、来客整身图 `souls/full/`（共 20 张，已装入）

**连头带身画成一张**，没有接缝。

- 尺寸 1024×1536，纯品红 #FF00FF 背景，正面站立，从头顶到膝盖。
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

`laoshan`、`liji` 已经画好，还差 10 张，1536×1024：

| 文件 | 画面（替换花括号） |
| --- | --- |
| `huapi.png` | a scholar peeking through a paper window at night, inside a green-skinned demon spreads a painted human face on a table and paints it with a brush, eerie but no gore |
| `nie.png` | a gentle ghostly young woman in white standing in a ruined temple courtyard under the moon, a calm young scholar with a lantern facing her |
| `yingning.png` | a laughing young woman sitting in a blossoming tree, a garden full of flowers, a shy scholar looking up |
| `cuzhi.png` | a tiny cricket bravely facing a big rooster on a courtyard floor, a poor father watching anxiously |
| `qingfeng.png` | a scholar in an abandoned mansion at night holding a small white fox in his arms, protecting it from two hunting dogs outside the door |
| `ganjiang.png` | a swordsmith and his wife before a blazing furnace at night, one shining sword held up |
| `hanping.png` | two trees growing from two grave mounds, branches entwined overhead, a pair of mandarin ducks resting on them, dusk |
| `maoyi.png` | a scholar opening his door at night to a young woman in a feather-light robe, soft moonlight, a hint of mystery |
| `dongyong.png` | a heavenly weaver woman at a loom beside a poor young farmer, piles of silk, wisps of cloud |
| `ziyu.png` | a translucent princess in a violet robe handing a glowing pearl to a young man beside a tomb gate at dusk |

## 七、案具与案台道具 `icons/`、`props/`，1:1，品红背景

```text
[风格前缀] Single game item, centred, slight three-quarter view, fills 80% of the frame: {物件}. Plain flat pure magenta #FF00FF background, no shadow on the background.
```

| 文件 | 物件（替换花括号） |
| --- | --- |
| `icons/mingjing.png` | a round polished bronze mirror with a plain silver face and a knob rim |
| `icons/shicheng.png` | an octagonal bronze Taoist mirror with trigram bars around the rim and a teal gem centre |
| `icons/zhaoyao.png` | a hand-held bronze mirror with a lotus engraved on a dark teal face, red tassel on the handle |
| `icons/huisu.png` | a small celadon incense bowl with three burning incense sticks and curling smoke |
| `icons/huozi.png` | an ink rubbing sheet with blank rows, a round red ink pad beside it |
| `icons/zhaogu.png` | a small old bronze lantern with a pale cold flame |
| `icons/tianping.png` | an antique balance scale with two hanging bronze pans |
| `icons/panguan.png` | an elegant writing brush with a red lacquer handle and a glowing gold tip |
| `props/censer.png` | an open bronze tripod incense burner seen from the front, empty, no incense sticks |
| `props/inkstone.png` | a black inkstone with a red cinnabar well, a brush resting across it |
| `props/ledger.png` | a thick thread-bound ledger with an indigo cover, a lotus pattern and a blank title label, lying at an angle |

案台木纹 `scene/desk.png`（1920×800，不要品红底）：

```text
[风格前缀] Top-down view of a dark reddish-brown wooden desk surface filling the whole frame, horizontal planks, a lighter front edge along the top, subtle grain, empty, low contrast.
```
