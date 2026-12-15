# 善恶簿美术资产工作区

你在为国风志怪游戏《善恶簿》生产美术资产。完整清单、文件名和尺寸见 ART_SPEC.md，必须严格遵守。

## 出图方式
- 用 imagegen 技能生成和编辑图片（内置 image_gen）。
- 生成结果按 ART_SPEC.md 的文件名保存到 assets/ 对应子文件夹，并用 Python（Pillow）缩放或裁切到规定尺寸。
- 需要透明底的资产：在纯色色键背景上生成（亡魂、雾气用品红 #FF00FF，其余用纯绿 #00FF00；主体里不能出现该颜色），再用 imagegen 自带的 remove_chroma_key.py 抠图，输出带透明通道的 PNG，并检查边缘没有残留色。头发、雾气抠不干净时先告诉我，不要自己换模型。
- 每完成一批，列出生成的文件和尺寸。

## 统一风格（每张图的提示词都以此开头）
Style: Chinese ink-wash (shuimo) painting meets dark folk-horror illustration. Muted, desaturated palette of ink black, ash grey, aged paper beige and cold mist blue-green; vermilion cinnabar red used only as a sparse accent. Solemn, oppressive, quiet atmosphere, no gore, no jump-scare horror. Visible brush texture, rice-paper grain, soft drifting fog. Inspired by Ming–Qing dynasty zhiguai ghost tales. Painterly, high detail.

## 硬性规则
- 图里不要出现任何文字、书法、字母、印章字（no text, no calligraphy, no letters）。纸张和卷轴一律空白。
- 服饰统一为明代，不要清代马褂、盘扣。
- 亡魂头像：20 个人的年龄、胖瘦、脸型、眉眼必须明显不同，不要都是俊秀青年。
- 头像改动版：上传基础版做图像编辑，每次只改一处，其余保持完全一致；把改动记进 assets/souls/heads/heads.csv。

## 当前画风
画风已改为刻本 / 木版画风（见参考图），提示词改用 BATCH_ART.md 里的风格前缀。
