# 从定稿到可转动的角色

## 先选结构

先核对用户选定的原画版本和后续修改。多姿态页用清晰头像定五官、自然全身姿态定比例、动作小图补衣片与尾形。按实际版面重设 `artBoxes`，避免把旁边的人手或另一姿态算进角色。照片只补未知角度，已删的挂件不要从旧照带回。若只保留素色项圈，`palette.collar` 填项圈色，去掉整条项圈时才填 `null`。

内置模板是毛发分束的坐姿犬，适合接近这一体型的犬只。立耳、垂耳可分别设置。生成页面需要代理先看照片和选定原画，再编写参数与必要的几何改动。构建脚本只读配置、模块和原画，不做图像识别。

短毛、长身、短鼻、卷毛或非常大的耳朵需要额外改网格。猫要重做颅骨、短口吻、胡须垫、眼形和尾椎线，兔子要改长耳根、后肢、鼻唇和尾部。可以沿用页面、相机、印色和转角插值。若结构差别大，单独建合适的网格，保留物种解剖，切勿直接把犬坐姿改个颜色交付。若环境暂时只能完成原画，明确缺少的阶段。

## 构建

以下相对路径从技能目录计算，工作输出放在用户项目的新目录。实际执行时换成绝对路径或当前项目相对路径。Python 3.9+ 只用标准库即可构建，内附 Three.js r186 的必要模块和 MIT 许可。浏览器需支持 ES 模块与 import map，推荐近期 Chromium 内核浏览器。没有 WebGL 2 时自动使用简化纸纹的 Canvas 软件渲染。

```sh
python scripts/build.py --demo --out work/demo.html
python scripts/build.py --init work/portrait
```

第一条仅验证模板。第二条在新目录提供可编辑的 `profile.json` 和 `studio/`。把审过的原画另存为 `work/portrait/art.png`，逐个核对配置，必要时精修 `studio/` 内的代码，再执行下列命令。构建会拒绝覆盖已有文件，复查时换文件名。

```sh
python scripts/build.py --profile work/portrait/profile.json --art work/portrait/art.png --studio work/portrait/studio --out work/portrait/portrait-01.html
```

不用改网格时可以省略 `--studio`。原画支持 PNG、JPEG 和 WebP。HTML 会完整嵌入所选文件，选择已确认可分享的原画。脚本只用可信的本地模板，定制目录的 JS 会进入交付网页。

## 从观察值填写配置

以 [example.json](../assets/example.json) 为完整字段列表。根据照片与原画重新填写每项。常用比例以 1 为基础值，范围见脚本的 `RANGES`。这些范围只适用于附带的犬网格。

| 字段 | 对照部位 |
| --- | --- |
| name | 展示名，只填允许出现在公开页面里的名字 |
| leftEar / rightEar | 宠物自身左右，正面画面右边是宠物左耳。drop 为垂耳，prick 为立耳。半折耳直接调整 head.js 的截面 |
| tilt | 歪头角度，正数为画面顺时针 |
| headScale / faceWidth | 头身占比与脸颊宽度。先对齐眼线到下巴的高度再调宽 |
| muzzleLength / eyeSize | 侧视确认鼻端伸出量，正面调整眼睛大小与眼睑。眼距与视线在 gaze.js 里改 |
| earScale / crestHeight | 耳长与额毛高度。没有长额毛时缩短或在 head.js 隐藏对应毛束，不能只换颜色 |
| bodyWidth / tailLength | 保留前爪着地点，调肩腰宽度和尾部外伸 |
| leftSockHeight / rightSockHeight | 两前脚的花色分界高度。没有白袜的脚设为邻近毛色。后脚若不同，在 finish.js 中对后肢单独分色 |
| palette | 使用六位十六进制颜色。coat / light / shadow 是体毛三档，ear / earLight 是耳朵暗面和反光，brow / crest / blaze 分别控制眉、头顶和额心。iris、nose、muzzle、bib、leftSock、rightSock、tailTip、collar 按个体填写。无项圈时 collar 用 JSON 的 null |
| artBoxes | body 和 face 各填 [左,上,宽,高]，以原画左上为原点，数值除以图片宽高归一化。单幅原画可先用 [0,0,1,1]，再收紧头像框。这里只裁切对照图 |
| marks | 额外局部斑块列表。无额外花纹填空数组。后写的斑块盖在先写的上面 |

例子，在宠物左侧额头加一块浅褐色斑纹。

```json
{"region":"head","center":[0.34,0.37,0.59],"radius":[0.22,0.19,0.24],"color":"#C88A48"}
```

`region` 选 head 或 body。头部用未歪头前的局部坐标，原点接近颅骨中心，双眼约在 (±0.34, 0.03, 0.70)。身体用站立地面为 y=0 的模型坐标，肩高约 2.2。x 正向为宠物左侧，y 向上，z 向鼻尖。斑块在初始坐标上取色，转动时跟着皮毛走。复杂脸谱、破碎白边、虎斑等用定制曲线或曲面色块，避免用一串圆点代替。

## 造型修正顺序

1. 在全身正面匹配头顶、眼中线、下巴、肩宽、胸毛尖、前脚底、尾尖。用占全身高度的比例比较，排除不同留白。整体偏胖时优先检查白胸毛外扩和肩腰曲线。不要连眼距与足掌一起缩小。
2. 在头像斜侧对齐鼻尖、近眼高光、远眼可见宽度、耳根和下颌。把鼻唇与胡须当作同一表面修，眼皮、虹膜和高光随眼窝一起走。校正正侧面后再看另一侧。
3. `studio/body.js`、`head.js`、`muzzle.js`、`gaze.js`、`locks.js` 定义真实体积。按身体截面放样，毛束保留椭圆厚度与锥形尖端。`finish.js` 是局部修形和分色入口。保留原来的部件名、子网格顺序和截面采样数，或同步更新依赖它们的修形代码。
4. `v3/design.js` 对 0°、±44°、±82°、±135°、180° 的原始网格分别求目标形状，平滑插值位置与颜色。±180° 共用一个目标。头和身体可分别取角度。每帧从基准形状算起，避免累积偏移。先修整体结构，再调 `v3/figure.js`、`v3/face.js`、`v3/locks.js` 与 `v3/brush.js`。其中部分坐标按基准犬设定，换角色时重新量取。二维轮廓调整沿相机右轴和上轴分配，保留视线方向的厚度，确保遮挡依然可信。禁止用随相机转动的平面冒充头和身体。
5. 动画或其他格式按用户要求另做。独立 HTML 保留按视角修形。静态 GLB 需选定角度烘焙，若要保留全部形变则导出 morph targets 并在目标播放器实现角度驱动。打印另查封闭性、壁厚、支撑与比例。

## 实际验收

在本地浏览器打开成品，拖动一圈，切换头像、正侧背、彩绘与素模，导出一张 PNG。离线确认看得到三维网格和原画。若可用 Python Playwright 和已经安装的浏览器，可执行下列可选检查。使用 Chrome 时改为 chrome，已有 Playwright Chromium 可省略 --channel。CPU 检查追加 --cpu，并改用新的输出目录。

```sh
python scripts/proof.py work/portrait/portrait-01.html --out work/proof-01 --channel msedge
```

复核 front、portrait、clay、mobile 和不同 view 帧。检查背面接缝、耳根透底、口鼻穿插、眼球漂浮、脚底悬空、不同角度花色跳动、身体与裁切框的碰撞。核对原画与模型的前三个识别特征，优先修正最明显的一处，再重复截图。脚本能查交互、转角和外部请求，角色是否像本人必须看图判断。
