# 幕间《从无风到原件》B 线交接

[项目分工](../README.md) · [任务与验收](INTERLUDE.md) · [十二卷卷纲](design/11-幕间-从无风到原件.md) · [上一轮 B1–B7 记录](B-LINE.md)

本次交付基于 `origin/main@0d64531`。首个目标是让卷一《井口的四十年》的 12 句真人试音能在游戏里按顺序播放。当前只有这 12 句中文源稿，卷一余下 408 句、卷二至十二的 4,620 句，共 5,028 句由 A-i3 续写。仓库里没有这批真人录音，M-i1 还未通过。

[角色与场地](B-INTERLUDE-SETS.md) · [试音邀请](tape_source/INVITATION.md) · [离线录音室](../web/studio/index.html) · [全套配乐](tape_source/MUSIC.md) · [磁带查阅](../web/receipt/tapes.html) · [影片说明](B-INTERLUDE-FILM.md)

![卷一记录室的审听设备，离线渲染](art/interlude/recorder.png)

## 本轮交付与下一步

| 任务 | 已有材料 | 下一步与负责人 |
| --- | --- | --- |
| B-i1 角色美术 | [4 套几何、贴图、12 段循环动作](B-INTERLUDE-SETS.md)，每套 174–198 面 | 三助祭沿用[设计 12](design/12-三助祭.md)的 ID。A-i6 确认尺寸和二形态资源名，接入后三助祭和命名者二形态再做实机检查。 |
| B-i2 真人配音 | [试音邀请](tape_source/INVITATION.md)、[分角单](tape_source/CASTING.md)、6 张卷一试音卡、[三助祭选角卡](tape_source/cards/acolytes.png)、[录音室](../web/studio/index.html)和[审听页](../web/studio/review.html) | 还未对外招募。发布前需确定收件渠道、期限与报酬。演员交音后按声源审听，确认授权后交 A-i2。 |
| B-i3 五语言 | [卷一译稿](tape_source/i18n/)每种语言 12 句，另有卷名与 9 个声源名（含三助祭） | 已覆盖现有中文对白，待母语校对。后续跟随 A-i3 补稿，A-i2 接入后复核字幕。 |
| B-i4 卷内配乐 | [12 首原创 Ogg](tape_source/MUSIC.md)，每首 96–112 秒，附循环帧与五语曲名 | A-i7 确定接入方式。收到真人录音后再定人声与配乐的音量比例。 |
| B-i5 场地 | [两套记录室、穹顶走廊和三处镜位](B-INTERLUDE-SETS.md)，共 4 个 NBT | 设计 11 未提供位置，先作为独立演出布景。锚点和维度由 A 线决定。 |
| B-i6 录制与网页 | [离线磁带入口](../web/README.md)、[卷一 1080p60 影像稿](B-INTERLUDE-FILM.md) | 按项目方要求仅离线使用。带幕间的发布版和人声就绪后，再录正式实机片。 |

## 卷一交给 A-i2 的数据

[中文台词](tape_source/vol_01.json)决定行号与正文，[声线表](tape_source/voices.json)决定声源 ID。以老堰的第一句为例，演员交 `tape_01_001.wav`，源稿 ID 是 `tape_01_001`，字幕键是 `ymondf.tape.01.001`。完整对照见[录音单](tape_source/CASTING.md)。

| 译稿 | 日语 | 韩语 | 繁中台湾 | 繁中香港 | 英语 |
| --- | --- | --- | --- | --- | --- |
| 12 句对白 | [ja_jp](tape_source/i18n/ja_jp/vol_01.json) | [ko_kr](tape_source/i18n/ko_kr/vol_01.json) | [zh_tw](tape_source/i18n/zh_tw/vol_01.json) | [zh_hk](tape_source/i18n/zh_hk/vol_01.json) | [en_us](tape_source/i18n/en_us/vol_01.json) |
| 卷名、声源名 | [ja_jp](tape_source/i18n/ja_jp/labels.json) | [ko_kr](tape_source/i18n/ko_kr/labels.json) | [zh_tw](tape_source/i18n/zh_tw/labels.json) | [zh_hk](tape_source/i18n/zh_hk/labels.json) | [en_us](tape_source/i18n/en_us/labels.json) |

译稿采用扁平 JSON。对白与卷名、声源名分开计数。砚、老堰、走廊人依次沿用现有 `ymondf.npc.a.name`、`ymondf.npc.b.name`、`ymondf.npc.c.name` 的各语言译名，无风和壳沿用 `ymondf.windless.name`、`entity.ymondf.shell`。第 009 句保留“下一份”的指代悬念，第 012 句保留“听见月亮”。

## 接入与实机验收

1. **录音接入。** 按[录音规格](tape_source/RECORDING.md)收齐 `vol_01_zh_cn.zip`，将单声道 48 kHz、16 或 24 位 PCM WAV 放入 `docs/tape_source/recordings/zh_cn/`。先运行 `python tools/tape_record.py` 列出缺行。确认音色、读音、峰值与授权后，A-i2 使用 [tape_record.py](../tools/tape_record.py) 的 `--convert --build` 将录音转成 24 kHz 单声道 Ogg，更新运行时数据。
2. **译稿接入。** [tape_job.py](../tools/tape_job.py) 当前给六个语言文件写入相同的中文，`--lang` 只选择录音目录。上表的 `i18n/<语言>/` 是 B 线源稿交付目录，待 A-i2 读取。B 线保留中文源稿和运行时文件原样。
3. **播放验收。** A-i1 已有 [TapeScreen](../ymondf-next/src/main/java/com/mornfire/ymondf/client/tape/TapeScreen.java)、[TapePlayer](../ymondf-next/src/main/java/com/mornfire/ymondf/client/tape/TapePlayer.java) 和 [卷一清单](../ymondf-next/src/main/resources/data/ymondf/tapes/tapes.json)。真人录音接入后，在游戏内用 `/ymondf tape open` 按 001–012 核对声源、字幕、时长和末句播放，再决定是否扩录。

## 本轮验证

JDK 21 下 `pwsh -NoProfile -File tools/build.ps1 -Project all -Package` 已通过，主模组 0.4.1 产物 118.4 MB。原有 `python tools/validate_content.py` 报告 680 条配音引用、0 个问题，范围是既有演出、对话与任务。录音清单工具 `python tools/tape_record.py` 返回 1，应交 12 行，已交 0 行。新素材另做了[模型与镜位检查](B-INTERLUDE-SETS.md)、[配乐解码](tape_source/MUSIC.md)和[离线浏览器操作](../web/README.md)。本轮没有改 Java、版本号、构建脚本、中文源稿或运行时语言及声音 JSON。
