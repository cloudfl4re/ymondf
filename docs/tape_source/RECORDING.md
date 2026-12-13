# 幕间配音录制说明（B-i2）

这份说明给配音演员，也给之后接手录音的人。目标只有一条：**每位演员的每一行，都能直接进游戏。**

## 一、交付规格

| 项 | 规格 |
|---|---|
| 单声道 | 是（不要立体声） |
| 采样率 | 48 kHz（成品由管线转 24 kHz） |
| 位深 | 24-bit 或 16-bit WAV |
| 单行一文件 | 一行台词一个文件，不要连读、不要整段 |
| 文件命名 | `tape_XX_YYY.wav`（与 `data/ymondf/tapes/tapes.json` 的 id 一致） |
| 环境 | 安静小房间，无混响、无风扇声；离麦 15–20 cm，略偏轴 |
| 处理 | **不做降噪、不做压缩、不做混响**；后期统一处理 |
| 电平 | 峰值不超过 -3 dBFS；句子之间留 0.3 s 静音 |
| 口误 | 整行重录，不要剪接补字 |

## 二、目录与命名

```
docs/tape_source/recordings/zh_cn/
  tape_01_001.wav
  tape_01_002.wav
  ...
```

按卷交付（一个 zip 一卷），zip 名 `vol_01_zh_cn.zip`。同一角色必须由同一位演员从头录到尾；更换演员要单独标注。

## 三、录之前

1. 先读 `docs/design/11-幕间-从无风到原件.md` 的卷纲和 `docs/tape_source/voices.json` 的声线简述；
2. 试音 3 行（卷首、卷中情绪起伏、卷末），通过后再录全卷；
3. 卷内顺序按台词表，不要跳录；每录 20 行回听一次。

## 四、转码与校验（A 线工具）

演员交付后，把 wav 放进上面的目录，运行：

```powershell
C:\Users\Wei\AppData\Local\Programs\LibreOffice\program\python.exe -X utf8 tools\tape_record.py --convert --build
```

工具会：

- 校验每个文件存在、时长、峰值、是否单声道/48 kHz；
- 用 ffmpeg 统一转成 24 kHz 单声道 OGG（48 kbps，与游戏内 voice 一致）；
- 写入 `assets/ymondf/sounds/tape/<lang>/`，并重跑 `tools/tape_job.py build`；
- 缺行会列成清单，等演员补录，不影响其他行入库。

## 五、验收标准

- 5,040 行全部有文件、无缺行、无错读（错读按台词表逐行核对）；
- 同一角色音色一致，句尾不吞字；
- 游戏内「审听带」界面逐行播放，字幕与声音对齐。
