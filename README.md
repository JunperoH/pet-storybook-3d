# Pet Storybook 3D · 宠物绘本与三维定妆

把几张日常照片里的眼神、耳折与招牌动作，画进暖金底色的复古丝网版画绘本。这个 Codex 技能支持**单独绘制二维角色原画**、**给同一套绘本添新角色**、**统一修改多张插画的配饰**，也可以从定稿原画继续制作**可 360° 旋转对照的离线 Three.js 三维定妆页**。

[体验离线示例](#体验离线三维示例) · [安装到 Codex](#安装到-codex) · [用法示例](#给自己的宠物做一版) · [本地调参与构建](#本地调参与构建) · **[下载栗子三维定妆页](https://github.com/JunperoH/pet-storybook-3d/raw/refs/heads/main/examples/chestnut.html)**

![栗子的三维定妆页，左侧是可旋转的三维模型，右侧是绘本原画](docs/preview.png)

*示例角色「栗子」是一只虚构的黑棕三色长毛犬。对照左右画面时，可以留意它头顶翘起的几缕奶白长毛、额心独立的水滴白斑、铜棕色眉斑、青绿色素项圈，以及两只前脚高度略有不同的白袜（宠物自身右脚略高、左脚略低）。*

## 体验离线三维示例

下载 [examples/chestnut.html](examples/chestnut.html)（若 GitHub 显示代码预览，点击 **Download raw file** 保存），直接用浏览器打开即可。该页面将三维网格、原画、角色配置与 Three.js r186 打包在单个 HTML 内，断网可用，适配桌面与手机端。

- **自由查看**：拖动旋转，滚轮或双指缩放，`Shift + 拖动`（或右键/双指拖动）平移；也支持键盘方向键、`+/-` 缩放与双击或点「复位」回到初始视角。
- **原画对照**：顶部切换「原画对照 / 只看模型」，底部切换「正面 / 斜侧 / 侧面 / 背面」与「全身 / 头像」。切到「头像」会自动转向仰头斜侧视角，并同步裁切右侧对照图；点「查看全稿」或点击原画可弹出完整设定图。
- **结构检查与出图**：切换「彩绘 / 素模」观察耳根、口吻与毛束的实体厚度；选好角度后点「保存 PNG」导出最长边 2400px 的当前模型画面。
- **渲染兜底**：支持 WebGL 2 时启用带纸纹与轻微漏印质感的版画着色器；无 WebGL 2 环境会自动切换至内置 Canvas 2D 软件渲染，仍可离线旋转查看。

## 安装到 Codex

在终端执行以下命令，将仓库安装到个人技能目录（Windows PowerShell、macOS 与 Linux 通用）：

```sh
git clone https://github.com/JunperoH/pet-storybook-3d.git "$HOME/.agents/skills/pet-storybook-3d"
```

也可以[下载仓库 ZIP](https://github.com/JunperoH/pet-storybook-3d/archive/refs/heads/main.zip)，解压后将文件夹改名为 `pet-storybook-3d` 放进用户主目录的 `.agents/skills/` 下，确认 [SKILL.md](SKILL.md) 位于该文件夹第一层。

在 Codex 中输入 `$pet-storybook-3d` 即可调用；若未立即出现，重启 Codex 后重试。若只想在单个仓库内启用，可参考 [Codex 技能目录说明](https://developers.openai.com/codex/skills/) 安装到项目目录。

- **二维绘图与局部改稿**：需要当前环境具备可用的图像生成或编辑工具；若暂不可用，技能会输出核对后的个体特征记录与可直接复用的提示词，并明确标注尚未出图。
- **三维构建与打包**：本地仅需 Python 3.9+（纯标准库，无需安装额外依赖包）。

## 给自己的宠物做一版

有一张清晰的正脸或斜侧脸照片就能开工。附上照片或选定的原画，挑一段贴近需求的描述发给 Codex，按需只做二维或延续到三维：

### 1. 先画一页二维角色设定

> 请用 $pet-storybook-3d 把照片里的小狗画成复古丝网版画风格的绘本角色。它是个小绅士，见面时会轻轻把爪子放进人手里。左边画搭爪时抬头看的神情，右上画端坐，右下画跑起来的样子。先只交付二维原画和可复用的提示词，3D 晚点做。

### 2. 给同一本绘本添一位新伙伴

> 请用 $pet-storybook-3d 给图一的短毛犬画一页新角色。图二只参考风衣的拼色和袖长，图三是这套绘本已经定稿的长毛犬。请沿用图三的金黄纸底、眼神画法和套色层次，保留图一的粉棕鼻头、三角折耳和短毛轮廓。

### 3. 多张插画统一改配饰

> 请用 $pet-storybook-3d 修改这张角色设定页和跑步插页。设定页有三个姿势，插页有一个，四处都去掉项圈上的追踪器和底座，保留素绿色项圈。保持表情、动作、衣服和构图，另存新版并同步更新提示词。

### 4. 从定稿原画继续做三维

> 请用 $pet-storybook-3d 沿用这张定稿，只做三维。左侧大头像用来对照五官，右上坐姿用来对照全身比例。旧照片只补看不见的角度，保留定稿里的素色项圈。请交付能旋转、能和原画并排看的离线 HTML，以及可编辑的配置和源码。

如果希望一次走完二维与三维，可在绘图请求末尾补充「画好后直接按这版建模，分别保存原画和三维文件」；若想确认原画后再进入建模，写明「等我确认原画后再建模」。

## 参考照片怎么选

| 需要核对的细节 | 推荐参考图 |
| --- | --- |
| 眼距、鼻色、两耳折点 | 自然光下的正脸或斜侧脸，尽量避开贴近鼻尖的广角近拍 |
| 口吻长度、腿长、尾根 | 平视侧面站姿或自然坐姿，尽量让四掌与尾尖完整入画 |
| 招牌动作与静态耳型 | 搭爪、歪头或跑动瞬间；被风掀起的耳尖需用静态照核对平时折法 |
| 服装与配饰 | 同一套衣着的正侧面，说明项圈、挂件或衣服哪些保留、哪些去掉 |

如果照片还在本地文件夹或已授权连接的手机相册里，可以指定相册与日期让 Codex 只读挑选。**拍摄日期与导入相册的日期可能不同**，说清按哪一种日期查找更容易命中：

> 请从手机的「相机传输」相册里找上周日导入的照片。合照里穿卡其风衣的白狗就是它。挑一张侧脸和一张全身照，和我发的正脸一起参考。

完整选图与设备查询规则见 [选图指南](references/photos.md)。分享成品前，请把原始照片、候选缩略图、私人路径和拍摄元数据留在本地。

## 暖金绘本画风与审稿要点

![虚构犬栗子的暖金绘本原画，左侧为仰头斜侧肖像，右侧为歪头端坐全身像](assets/example.png)

- **缩小看剪影，放大看眼神**：把画面缩到约 160 像素，检查抬头、搭爪或奔跑的动作是否一眼能读懂，必要时用露出的金色纸面分开粘连的四肢与尾巴。再放大核对上眼睑如何轻压虹膜、眼白的一弯月牙与每眼一点暖白高光是否把视线引向同一处。
- **用大色面和硬边叠色组织层次**：复古丝网版画依赖暖金纸底、大块平涂、少量边缘清晰的叠色与克制纸纹。长毛犬可用几束弧形毛簇分出明暗；换成短毛犬时，把层次移到折耳、眼窝、下颌与翻领，保留脸颊的大色面，不移植另一只狗的毛簇或花纹。
- **一次只修一类问题**：画面太写实时先合并细碎毛丝、衣褶与渐变；简化过头像图标时，先对照照片找回眼神、鼻色与局部暖影。

更多构图规则、排障对照与可改写主提示词见 [绘制与审稿指南](references/portrait.md) 和 [栗子的绘图提示词](references/example-prompt.txt)。

## 从原画到三维：手绘感如何保留与能力边界

![斜侧头像对照，左侧为三维模型，右侧为绘本原画](docs/portrait.png)

### 八方向视角修形

立体模型从正面转到斜侧面时，远眼容易被鼻梁遮挡，眉弓、胡须与耳缘的轮廓也会与手绘原画脱节。内置三维模板采用实体网格加视角修形的组合：

- **实体结构与固定花纹**：身体、头部、口吻、眼窝与毛束均按封闭截面放样建模，保有真实三维厚度；局部斑块与花色在未摆姿的局部坐标系下取色，旋转时紧贴皮毛，不会跨视角跳动。
- **八方向平滑插值**：[v3/design.js](assets/studio/v3/design.js) 针对 `0°、±44°、±82°、±135°、180°`（`±180°` 共用）分别计算目标轮廓与笔触色彩，并在相邻角度间平滑过渡，头与身体可独立按视角插值，每帧从基准形状起算避免累积偏移。

### 明确分工与适用边界

- **脚本不自动识别照片**：提炼个体特征、绘制原画、填写参数以及按需修改三维网格由 Codex 结合照片与定稿完成；`scripts/build.py` 只负责校验配置与打包单文件 HTML，把单张照片直接交给脚本无法还原宠物的三维结构。
- **内置模板的体型前提**：随仓库附带的是**坐姿长毛犬**模板，可直接参数化调节左右耳（独立垂耳/立耳）、歪头角度、头脸与口吻比例、眼大小、耳长、额毛高度、身宽、尾长、双前脚白袜高度、素色项圈开关及额外局部斑块。面对短毛犬、短鼻犬、猫、兔子等解剖差异较大的宠物，需要按物种结构修改或重塑对应网格，不能只换颜色交付。
- **交付格式**：默认交付为静态可旋转的离线 HTML，另存可编辑的配置与源码；骨骼动画、GLB（需选定角度烘焙或导出 morph targets）及 3D 打印网格按需另做。

## 本地调参与构建

在仓库根目录执行以下命令（若系统使用 `python3` 或 `py`，替换 `python` 即可）：

**1. 复现内置「栗子」示例**

```sh
python scripts/build.py --demo --out work/demo.html
```

**2. 生成可编辑副本**

```sh
python scripts/build.py --init work/my-pet
```

该命令会创建新目录，并复制 `profile.json` 与 `studio/` 源码。打开 `work/my-pet/profile.json`，例如将 `leftEar` 改为 `"prick"`、把 `palette.collar` 改为 `null`，就能得到左耳竖起（宠物自身左侧，正面画面右侧）且摘掉项圈的版本，颌下与胸毛会自动补齐项圈空位。

**3. 重新打包并与原画对照**

```sh
python scripts/build.py --profile work/my-pet/profile.json --art assets/example.png --studio work/my-pet/studio --out work/my-pet/portrait-01.html
```

- 仅修改 `profile.json` 而未改动 `studio/` 源码时，可省略 `--studio`。
- 换用自己的角色时，将 `--art` 指向定稿的 PNG、JPEG 或 WebP，并在 `artBoxes` 中按归一化坐标 `[左, 上, 宽, 高]` 框出全身与头像的对照区域。`profile.json` 需保留 [assets/example.json](assets/example.json) 中的完整字段，数值范围与坐标定义见 [三维制作指南](references/three.md)。
- 构建脚本默认拒绝覆盖已有文件或已存在的 `--init` 目录；每次迭代请更换输出文件名，方便保留历史版本对比。

> **分享前请核对原画**：打包器会将 `--art` 指向的整张图片完整嵌入 HTML，`artBoxes` 仅控制对照区裁切范围。请只使用确认可公开的定稿插画，避免把未脱敏照片、私人路径、真实姓名或拍摄元数据带入分享文件。

## 可选的离线检查

如果本机已安装 Python Playwright 和 Chromium 内核浏览器，可运行内置脚本做离线回归验收：

```sh
python scripts/proof.py work/demo.html --out work/proof-01 --channel msedge
```

Chrome 用户将 `msedge` 改为 `chrome`，使用 Playwright 自带 Chromium 时省略 `--channel msedge`。如需测试无 WebGL 2 的 Canvas 软件渲染路径，追加 `--cpu` 并换用新的输出目录。

脚本会在断网环境下校验零外部请求、零控制台报错、桌面与 375px 移动端无横向溢出、PNG 导出可用以及 `0°` 与 `360°` 转角无缝衔接，并输出正面、头像、素模、移动端和 13 个角度的截图，供你肉眼复核角色辨识度与轮廓细节。

## 仓库结构与许可

| 类别 | 路径 | 说明 |
| --- | --- | --- |
| 技能入口 | [SKILL.md](SKILL.md) | 完整流程路由、阶段交付与隐私检查规则 |
| 选图与绘图规范 | [references/photos.md](references/photos.md) · [references/portrait.md](references/portrait.md) · [references/example-prompt.txt](references/example-prompt.txt) | 相册选图、暖金版画画风、多角色一致性与局部改稿指南 |
| 三维制作规范 | [references/three.md](references/three.md) · [assets/example.json](assets/example.json) | 参数含义、局部坐标、造型修正顺序与验收清单 |
| 打包与检查脚本 | [scripts/build.py](scripts/build.py) · [scripts/proof.py](scripts/proof.py) | 零依赖单文件 HTML 构建器与 Playwright 离线检查脚本 |
| 基础几何与分色 | [assets/studio/body.js](assets/studio/body.js) · [head.js](assets/studio/head.js) · [muzzle.js](assets/studio/muzzle.js) · [gaze.js](assets/studio/gaze.js) · [locks.js](assets/studio/locks.js) · [finish.js](assets/studio/finish.js) | 坐姿犬实体网格、毛束放样、参数驱动修形与局部斑块分色 |
| 八方向修形模块 | [assets/studio/v3/](assets/studio/v3/) | 八方向视角插值、轮廓修形、毛束与眉笔触逻辑 |
| 页面与渲染器 | [assets/studio/page.html](assets/studio/page.html) · [view.js](assets/studio/view.js) · [print.js](assets/studio/print.js) · [software.js](assets/studio/software.js) | 离线定妆页交互、WebGL 2 版画纸纹着色器与 Canvas 2D 软件渲染 |

离线示例与打包模板内嵌了 Three.js r186 所需模块，随仓库保留 [Three.js MIT 许可声明](assets/studio/vendor/THREE-LICENSE.txt)。
