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

## 三、角色三视图（毕业设计策划案要用）

```text
[风格前缀] Character turnaround sheet: front view, side view and back view of the same character standing in a neutral pose, same height, evenly spaced, full body, plain cream background: {人物}.
```

主角周文书：

```text
a young county clerk about 24, slim, plain blue-grey scholar's robe with ink-stained cuffs, black cloth cap, brush tucked behind the ear, carrying a thick thread-bound ledger
```

## 四、人妖奇案 `souls/tells/`，1:1，品红背景

```text
[风格前缀] Head-and-neck portrait, front view, chin at 85% of the frame height: {原形}. Uncanny but not gory. Plain flat pure magenta #FF00FF background.
```

| 文件 | 原形（替换花括号） |
| --- | --- |
| `reveal_fox_01.png` | an elegant woman whose face has turned into a white fox, upright fox ears in her black hair bun |
| `reveal_huapi_01.png` | a green-faced demon peeling back a delicate painted human face like a mask |
| `reveal_luosha_01.png` | a grey crane-like bird demon with a hooked beak and round eyes, a few long crest feathers, half hidden behind a human mask |

## 五、古籍插图 `books/`，3:2

```text
[风格前缀] Storybook illustration, 3:2, one clear moment from a classic Chinese tale: {画面}.
```

例：`laoshan.png` 用 `a scholar walking halfway through a brick wall`；`liji.png` 用 `a brave girl with a sword and a dog facing a giant snake at a cave mouth`。
