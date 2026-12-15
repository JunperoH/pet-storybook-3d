# Pet Storybook 3D · 宠物绘本与三维定妆

把宠物照片画成暖金色纸纹的绘本原画，再把画里的它做成能转一圈的 Three.js 角色。

**[下载离线示例](https://github.com/JunperoH/pet-storybook-3d/raw/refs/heads/main/examples/chestnut.html)** · [查看原画](assets/example.png) · [安装到 Codex](#安装到-codex) · [自己调整造型](#自己调整造型)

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

一张清晰的正面照就能开始。有条件时再加侧脸和全身照，方便判断鼻尖伸出多少、耳朵在哪里折下、尾巴末端是什么颜色。照片看不见的部位会标明推测依据。

上传照片后，把下面这段发给 Codex。

> 请用 $pet-storybook-3d 给照片里的宠物做绘本角色定妆。先找出它最有辨识度的三个特征，画一张左边是斜侧头像、右边是正面全身的原画。保留左右不对称的花色。再根据原画建模，给我能旋转、能和原画并排看的离线 HTML，以及可编辑的配置和源码。

想先看画风，可以补一句「**先只出原画，等我确认后再建模**」。已有喜欢的原画时，直接附上并说明「**沿用这张定稿，只做三维**」。

### 从原画到三维，哪些地方要人工判断？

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
