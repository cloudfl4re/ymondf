# B 线交接记录

2026-12-12 接手，基于 `main@b1620bc`。目标为 Ymondf `0.4.0-dev`，Minecraft 1.21.1、NeoForge 21.1.267、JDK 21。任务编号沿用 [README](../README.md)，资源路径相对于 [assets/ymondf](../ymondf-next/src/main/resources/assets/ymondf/)。

## M1 · 序章档案

首批处理 B2 和 B5。按[设计 04](design/04-档案袋内容与密钥.md)重绘了 [16×16 档案袋](../ymondf-next/src/main/resources/assets/ymondf/textures/item/dossier.png)，紫色圆环压在白标签右上角。图标上用两行墨迹表示标签，完整编号 `YMONDF-01` 由物品名和移交单显示。图标逐像素绘制，未引入外部素材。

- `models/item/dossier.json` 已引用 `ymondf:item/dossier`。沿用原模型和物品 ID。
- `DossierScreen` 和 `FragmentScreen` 共用 256×256 的 `textures/gui/paper.png`。纸纹会平铺，单次出现的印章和编号应留在独立图层。
- `lang/*.json` 六种语言已统一档案袋悬浮说明，并将移交单三条附注分行。`ArchivePages.transfer()` 连续拼接附注，前两条各带一个换行。六份语言文件各有 1,628 个键，全篇校对仍待进行。

已用 [离线构建](../BUILDING.md) 打出 GMLD 和 Ymondf，并从成品包读取了物品模型、图标及六份文本。离线编译使用仓库内的 `neoforge-21.1.219-minecraft-merged.jar`。目标客户端 21.1.267 的显示效果、剧情和交互仍待实机确认。

### A3 需要对齐的内容

1. [ArchiveLedger.pages](../ymondf-next/src/main/java/com/mornfire/ymondf/sim/archive/ArchiveLedger.java) 按进度最多给出五种主线页。归档残页和界面折页另计。[DossierArchive](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/archive/DossierArchive.java) 在确认后调用 [ArchivePages.observation](../ymondf-next/src/main/java/com/mornfire/ymondf/content/archive/ArchivePages.java)，显示固定观测记录。设计里的十页主线和第二页玩家名、天数、坐标、难度需要 A 线接入。
2. `DreamSequence.handOver` 通过 `DossierLedger.grant` 写入接收点。右键床和档案内的确认按钮最终都走 `DossierArchive.input`，按玩家与接收点的方块坐标计算距离。[ConfirmRule](../ymondf-next/src/main/java/com/mornfire/ymondf/sim/archive/ConfirmRule.java) 要求距离平方严格小于 64，正好 8 格时无法确认。

## 后续交付顺序

| 任务 | 现状与下一步 |
| --- | --- |
| B6 实机 | 先按[验收清单](ACCEPTANCE.md)第 5–9、22、34 项核对序章。保留原清单状态，实机结果附场景、坐标、截图和日志。 |
| B1 生物 | `MoonRenderer` 和 `WindlessRenderer` 目前使用朝向相机的平面贴图。`geo/moon_phase.geo.json` 由月相盘的 `MoonPhaseItemRenderer` 使用。先与 A7 确认月相、无风的实体模型路径和动作名，避免覆盖物品模型。 |
| B2 部件 | 已有 `moon_phase_disc` 和 `wind_vane`。设计 09 中部件三至五的名称和注册 ID 待 A 线确定。 |
| B3 场地 | 先对齐下表的井底高度、玩家站位与镜头，再做井底通道和镜像版。 |
| B4 音频 | 见下方三个缺失的音乐文件。档案打开、部件拾取、井和回执的专用音效需要与 A 线确认事件名及触发点。 |
| B5 本地化 | 接着校对档案与碎片术语，繁体中文分港台。当前基线缺少设计索引所列的 `10-碎片系统.md`，古文口径待补。 |
| B7 网页 | [设计 04](design/04-档案袋内容与密钥.md) 要求五段三字符凭据，当前 `ArchivePages.credential` 仍使用单串。待 A5 确认分段校验规则，项目方确定自有 HTTPS 域名、路径和回执文案。 |

### B3 · 以存档锚点定位

下表列出 [SiteData](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/world/SiteData.java) 的初始搜索中心和 [A8 镜像范围](../ymondf-next/src/main/resources/data/ymondf/world/mirror_regions.json)。生成器会根据地形选址，建造与镜头应以存档中的实际锚点为准。范围相对各自锚点，含两端。

| 锚点 | 搜索中心 X、Z | X、Z 各轴范围 | Y 范围 | 镜像档位 |
| --- | --- | --- | --- | --- |
| `station_a` | 280, −260 | −12 至 12 | −6 至 5 | partial / full，翻转 X |
| `station_b` | 340, 300 | −12 至 12 | −6 至 5 | partial / full，翻转 X |
| `station_c` | −320, 120 | −12 至 12 | −6 至 5 | partial / full，翻转 X |
| `well` | 420, −380 | −10 至 9 | −16 至 −1 | full，保留朝向 |

[WellBuilder](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/world/WellBuilder.java) 已生成内径 3×3 的井。以地面为 0，井底方块在 −7，水方块从 −6 铺到 −2。[设计 05](design/05-关键场景演出.md) 要求深 10 格、井底上方一格为水面。井底标记还用于识别已生成的井，调整深度时需同步处理旧存档识别。

### B4 · 缺失曲目

以下事件已在 `sounds.json` 声明，成品包缺少对应的 OGG。制作前确认是否已有原曲及授权。

| 播放入口 | 事件 | 缺失文件 |
| --- | --- | --- |
| `MoonPhaseMusic` 新月 | `moon_phase.s1` | `sounds/music/moon_phase_s1.ogg` |
| `WindlessMusic` 第一阶段 | `music/windless_phase1` | `sounds/music/windless_phase1.ogg` |
| `WindlessMusic` 第二阶段 | `music/windless_phase2` | `sounds/music/windless_phase2.ogg` |
