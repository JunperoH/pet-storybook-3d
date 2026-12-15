# Pet Storybook 3D · 宠物绘本与三维定妆

用一张照片，把你熟悉的眼神、耳朵的折角和招牌动作画进暖金色的绘本。这个 Codex 技能可以**只画二维原画**，也可以给同一本绘本添新角色、统一修改多张插图，或从定稿继续制作能旋转的 Three.js 角色。

[安装到 Codex](#安装到-codex) · [复制用法示例](#给自己的宠物做一版) · [查看绘本原画](assets/example.png) · **[下载离线三维示例](https://github.com/JunperoH/pet-storybook-3d/raw/refs/heads/main/examples/chestnut.html)** · [自己调整造型](#自己调整造型)

![栗子的定妆页，左侧是可旋转的三维角色，右侧是绘本原画](docs/preview.png)

*示例角色「栗子」是一只虚构的三色犬。试着对照它额头那撮白毛、铜棕色的眉斑和两只高度略有不同的白袜。*

## 先转一圈

下载 [chestnut.html](examples/chestnut.html) 后用浏览器打开。如果 GitHub 显示文件预览，点击 **Download raw file** 保存。这个文件已包含模型、原画和渲染库，可以断网查看，电脑和手机都能用。

- 拖动模型旋转，滚轮或双指缩放。点「头像」看斜侧脸，再点「查看全稿」核对原画。
- 切换「素模」观察耳根、口吻和毛束的厚度。选好角度后，点「保存 PNG」导出当前模型画面。

## 安装到 Codex

在终端运行下方命令，将整个仓库放进个人技能目录。Windows PowerShell、macOS 和 Linux 都可以使用这条命令。

```sh
git clone https://github.com/JunperoH/pet-storybook-3d.git "$HOME/.agents/skills/pet-storybook-3d"
```

也可以[下载 ZIP](https://github.com/JunperoH/pet-storybook-3d/archive/refs/heads/main.zip)，解压后将文件夹改名为 `pet-storybook-3d`，放进用户主目录下的 `.agents/skills/`。确认 `SKILL.md` 就在这个文件夹的第一层。

在 Codex 中输入 `$pet-storybook-3d` 选择技能。如果列表尚未更新，重启 Codex 后再试。仅想在一个项目里使用时，可按 [Codex 技能目录说明](https://developers.openai.com/codex/skills/) 安装到该项目。

## 给自己的宠物做一版

一张清晰的正脸或斜侧脸照片就能开始。附上照片或选定的原画，挑一段符合需求的示例发给 Codex。绘制和局部改稿需要当前环境有可用的图像生成或编辑工具。

### 先画一页角色设定

> 请用 $pet-storybook-3d 把照片里的小狗画成复古丝网版画风格的绘本角色。它是个小绅士，见面时会轻轻把爪子放进人手里。左边画搭爪时抬头看的神情，右上画端坐，右下画跑起来的样子。先只交付二维原画和可复用的提示词，3D 晚点做。

### 给同一本绘本添一位新伙伴

> 请用 $pet-storybook-3d 给图一的短毛犬画一页新角色。图二只参考风衣的拼色和袖长，图三是这套绘本已经定稿的长毛犬。请沿用图三的金黄纸底、眼神画法和套色层次，保留图一的粉棕鼻头、三角折耳和短毛轮廓。

### 一次改好几张插画

> 请用 $pet-storybook-3d 修改这张角色设定页和跑步插页。设定页有三个姿势，插页有一个，四处都去掉项圈上的追踪器和底座，保留素绿色项圈。保持表情、动作、衣服和构图，另存新版并同步更新提示词。

### 从定稿继续做三维

> 请用 $pet-storybook-3d 沿用这张定稿，只做三维。左侧大头像用来对照五官，右上坐姿用来对照全身比例。旧照片只补看不见的角度，保留定稿里的素色项圈。请交付能旋转、能和原画并排看的离线 HTML，以及可编辑的配置和源码。

想一次完成两个阶段，可以在绘图请求末尾加一句「画好后直接按这版建模，分别保存原画和三维文件」。想先审稿就写「等我确认原画后再建模」。

## 怎么选参考照片

| 想画准的地方 | 选哪张照片 |
| --- | --- |
| 眼距、鼻色、两耳折点 | 自然光下的正脸或斜侧脸，尽量避开贴近鼻尖的广角照片 |
| 口吻长度、腿长、尾根 | 平视的侧面站姿，四脚和尾尖都入画 |
| 招牌动作 | 搭爪、歪头或跑动的瞬间。用静态照核对被风吹起的耳朵平时怎么折 |
| 衣服与配饰 | 同一套衣服的正面和侧面，说明哪些配件要留下 |

如果照片还在手机里，且当前环境能访问已授权的设备，可以指定相册和日期，让 Codex 只读挑选。**导入日可能和拍摄日不同**，说清是哪一种日期更容易找到。也可以直接上传选好的照片。

> 请从手机的「相机传输」相册里找上周日导入的照片。合照里穿卡其风衣的白狗就是它。挑一张侧脸和一张全身照，和我发的正脸一起参考。

详见[从指定相册选宠物参考](references/photos.md)。分享前，把原片、候选缩略图、私人路径和拍摄信息留在本地。

## 怎样画出同一套绘本的味道

![虚构犬栗子的暖金绘本原画，左侧是仰头的斜侧肖像，右侧是歪头端坐的全身像](assets/example.png)

**缩小看动作，放大看眼神。** 把画面缩到约 160 像素，看看还能不能读出抬头、搭爪或起跑的瞬间。四肢和尾巴容易混在一起时，调整它们之间露出的金色纸面。再放大看上眼睑怎样压住虹膜，眼白的一弯月牙和一粒小高光怎样把视线引向同一个人。

复古丝网版画用大色面组织剪影，再用少量边缘清晰的叠色表现转折。栗子的长毛可以用几束弧形色块分出明暗。换成短毛犬，就把这些层次放在折耳、眼窝、下颌和衣领上，让脸颊保留干净的大色面。

如果画得太写实，先合并细碎的毛丝和衣褶。如果简化后认不出它，先对照照片找回鼻色、耳形和眼神。更多例子见[绘制与审稿指南](references/portrait.md)。

## 从原画到三维，哪些地方要人工判断？

Codex 会结合照片和绘图工具提炼特征、制作原画，再调整网格和颜色。Python 脚本负责把选定的原画、角色参数和三维代码打包进网页。单独把一张照片交给脚本，无法自动还原宠物的三维结构。

内置模板以**坐姿长毛犬**为基础。它可以分别调整左右耳、口吻长度、眼睛大小、肩腰宽度、脚部花色和局部斑纹。面对短鼻犬、猫、兔子等不同体型，需要按实际解剖结构重塑相应网格。默认交付是静态三维角色，骨骼动画、GLB 和打印模型需要另做。

## 自己调整造型

在仓库根目录运行以下命令。构建需要 Python 3.9 或更高版本，只使用标准库。若系统使用 `python3` 或 `py`，替换命令中的 `python` 即可。

**1. 复现栗子的示例。**

```sh
python scripts/build.py --demo --out work/demo.html
```

**2. 做一个可以编辑的副本。**

```sh
python scripts/build.py --init work/my-pet
```

打开 `work/my-pet/profile.json`。可以先把 `leftEar` 改为 `"prick"`，将 `palette.collar` 改为 `null`。这样就能看到左耳竖起、摘掉项圈的栗子。左右以宠物自身为准，所以正面画面中竖起的是右边那只耳朵。

**3. 用相同的原画重新对照。**

```sh
python scripts/build.py --profile work/my-pet/profile.json --art assets/example.png --studio work/my-pet/studio --out work/my-pet/portrait-01.html
```

换成自己的角色时，把 `--art` 指向定稿的 PNG、JPEG 或 WebP，用 `artBoxes` 指定原画中的全身和头像区域。调整参数后换一个输出文件名，脚本会保留之前的版本。完整字段见[示例配置](assets/example.json)和[三维制作指南](references/three.md)。

> **分享前请检查原画。** 构建器会把 `--art` 指定的文件完整嵌入 HTML，裁切框只控制画面显示范围。请使用可公开的插画，并确认文件中没有不想分享的照片、姓名或拍摄信息。

## 如何保留手绘的神态

![斜侧头像对照，左侧是三维角色，右侧是原画](docs/portrait.png)

从正面转到斜侧面时，远眼会逐渐被鼻梁遮住，眉毛和耳缘也会挤到一起。模板在 **8 个观察方向**分别调整轮廓、毛色与面部线条，在相邻方向之间平滑插值。模型仍保有真实的三维厚度，可以从侧面和背面检查。

| 想调整的部分 | 对应文件 |
| --- | --- |
| 从相册挑选身份、动作和服装参考 | [选图指南](references/photos.md) |
| 从照片提炼个体特征、设计画风 | [绘制与审稿指南](references/portrait.md) · [栗子的绘图提示词](references/example-prompt.txt) |
| 角色比例、左右花色与局部斑块 | [profile 示例](assets/example.json) · [finish.js](assets/studio/finish.js) |
| 头骨、口鼻、眼神和身体截面 | [head.js](assets/studio/head.js) · [muzzle.js](assets/studio/muzzle.js) · [gaze.js](assets/studio/gaze.js) · [body.js](assets/studio/body.js) |
| 视角修形、毛束与笔触 | [v3 造型模块](assets/studio/v3/) |

## 可选的离线检查

已有 Python Playwright 和本机 Edge 时，可以检查旋转接缝、移动端布局、原画加载和 PNG 导出。

```sh
python scripts/proof.py work/demo.html --out work/proof-01 --channel msedge
```

Chrome 用户把 `msedge` 改为 `chrome`。使用 Playwright 自带的 Chromium 时省略 `--channel msedge`。检查软件渲染时追加 `--cpu` 并换一个新的输出目录。最后打开生成的正面、斜侧、背面与素模截图，核对宠物最有辨识度的特征是否保留下来。

渲染库随仓库分发，保留了 [Three.js 的 MIT 许可声明](assets/studio/vendor/THREE-LICENSE.txt)。
