# 卷一《井口的四十年》分角录音单

[幕间交接](../B-INTERLUDE.md) · [逐句原稿](vol_01.json) · [角色声线](voices.json) · [连读与表演提示](../design/11-卷一-试音段.md)

[试音邀请](INVITATION.md) · [离线录音室](../../web/studio/index.html) · [收件审听](../../web/studio/review.html) · [录音操作与隐私](../../web/README.md)

这是一箱从井口、走廊和档案室收来的旧录音。听带子的人还在赶路。请按角色自己的记忆和职责说话，给听者留出听清数字、方位和停顿的时间。

## 给演员

点角色名可单独查看和保存该声源的试音卡。按[录音规格](RECORDING.md)每句交一个 **48 kHz 单声道 16 或 24 位 PCM WAV**，文件名与源稿 ID 对应，例如 `tape_01_001.wav`。离麦 15–20 cm，略偏轴，峰值不超过 -3 dBFS，句间留 0.3 秒静音。请交干声，口误时整句重录。只读正文，序号、角色名、表演提示都不念。

| 试音卡 | 对应行号 | 表演重点 |
| --- | --- | --- |
| [老堰](cards/01-laoyan.png) | 001、002、003、007、012 | 语速慢，数目要清楚。最后一句是在叮嘱听的人。 |
| [前代档案员·青年](cards/01-archivist_young.png) | 004、005 | 公文读得平，转到“私人的”时压低一点。 |
| [砚](cards/01-yan.png) | 006、010 | 音量轻，两句都收得快。说规则时保持克制。 |
| [村民·女](cards/01-villager_f.png) | 008 | 在“回来的时候”后停顿，说到“他不记得”时放慢。 |
| [走廊人](cards/01-corridor.png) | 009 | 气声，像隔着厚门。把“下一份”说清楚。 |
| [前代档案员·老人](cards/01-archivist_old.png) | 011 | 句中换气，尾音轻颤。把“三份”和“三次”分开说清楚。 |

## 给收音与接入人员

本批按 6 个声源分发。前代档案员的青年、老人分列为两种声线，选角时一起审听，按同一角色固定演员。第 008 句原稿的省略号表示停顿。第 009 句“下一份”的引号只提示重音。

| 演员交件名 | 声源 ID | 源稿 ID | 字幕键 |
| --- | --- | --- | --- |
| `tape_01_001.wav` | `laoyan` | `tape_01_001` | `ymondf.tape.01.001` |
| `tape_01_002.wav` | `laoyan` | `tape_01_002` | `ymondf.tape.01.002` |
| `tape_01_003.wav` | `laoyan` | `tape_01_003` | `ymondf.tape.01.003` |
| `tape_01_004.wav` | `archivist_young` | `tape_01_004` | `ymondf.tape.01.004` |
| `tape_01_005.wav` | `archivist_young` | `tape_01_005` | `ymondf.tape.01.005` |
| `tape_01_006.wav` | `yan` | `tape_01_006` | `ymondf.tape.01.006` |
| `tape_01_007.wav` | `laoyan` | `tape_01_007` | `ymondf.tape.01.007` |
| `tape_01_008.wav` | `villager_f` | `tape_01_008` | `ymondf.tape.01.008` |
| `tape_01_009.wav` | `corridor` | `tape_01_009` | `ymondf.tape.01.009` |
| `tape_01_010.wav` | `yan` | `tape_01_010` | `ymondf.tape.01.010` |
| `tape_01_011.wav` | `archivist_old` | `tape_01_011` | `ymondf.tape.01.011` |
| `tape_01_012.wav` | `laoyan` | `tape_01_012` | `ymondf.tape.01.012` |

按卷汇总为 `vol_01_zh_cn.zip`，解压后的 WAV 直接放入 `docs/tape_source/recordings/zh_cn/`。运行 `python tools/tape_record.py` 查看缺行。24 kHz Ogg 由 A 线转码生成。

收齐后先分角色听音色是否连贯，再按原顺序听一次。复录时用行号标出错词、漏字、截断或杂音，只替换对应行。交 A-i2 时附演员署名及授权范围，确认可按[项目内容许可](../../LICENSE-ASSETS)分发后再入库。

### 三助祭选角

[三助祭设定](../design/12-三助祭.md)给出了三个试音样句，见[三助祭试音卡](cards/acolytes.png)。启 `acolyte_qi` 推带，录 `acolyte_lu` 点页，封 `acolyte_feng` 封蜡。试音请单独交给选角人员，暂不放入正式录音目录。卷一现有 12 行尚未给三人分配编号。

### 其他尚未分配台词的声源

[声线表](voices.json)里另有四个声源。以下只做后续选角准备，不从别人的台词临时改派。卷纲还提到前代档案员·中年、陌生声等，等 A 线建立对应声源 ID 后再分配。

| 声源 ID | 角色 | 选角方向 |
| --- | --- | --- |
| `villager_m` | 村民·男 | 五十岁上下，带一点鼻音，话说得直。 |
| `original` | 原件之声 | 极平静，音色偏冷，吐字精确，留白均匀。 |
| `shell` | 壳 | 多个声部同步，老人、女人与孩子的音色仍可辨。 |
| `ink` | 墨 | 少年，声轻，句子短，偶尔轻笑。 |

试音卡根据本目录的 `vol_01.json` 与 `voices.json` 排版，使用项目[回执页素材](../../web/receipt/assets/ymondf/)。来源为 [Mornfire / Mornfrost Office · Ymondf](https://github.com/mornfire/ymondf)，按 CC BY-NC-SA 4.0 共享。原稿变更后需同步更新对应卡片。
