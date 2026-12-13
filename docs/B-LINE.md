# B 线交付与实机记录

[项目分工](../README.md) · [结构放置与镜头坐标](B-SITES.md) · [离线回执](../web/README.md) · [A 线汇总 Issue #2](https://github.com/mornfire/ymondf/issues/2)

交付基线 `main@6ef48b2`，含 A4 十二种动作和 A5 五段凭据。适用 Ymondf 0.4.0-dev、GMLD 1.0.0、GeckoLib 4.9.3、Minecraft 1.21.1、NeoForge 21.1.267、JDK 21。下文的资源路径相对 [assets/ymondf](../ymondf-next/src/main/resources/assets/ymondf/)。本批新增模型、贴图、动画、模板、声音和页面美术均为本项目制作，截图来自独立游戏目录。

> 0.4.1 状态（2026-12-13）：本文记录的 A 线修复项已全部落地并推送（`main@627f5b1`）；数据正确性由 `tools/validate_content.py` 与服务端冒烟覆盖，剩余的客户端画面/声音用例见 [A9 客户端验收执行包](A9-CLIENT.md)。以下保留交付当时的记录。

| 交付 | 已可使用 | A 线接入点 |
| --- | --- | --- |
| B1 生物 | 7 套几何、128 × 128 贴图、41 段动画，附骨骼动作预览 | 实体、渲染器、控制器 |
| B2 物品与界面 | 5 枚凭据部件、档案袋、月相盘、风向标在客户端可见 | 章、回执页、3 张界面图及 8 套方块 |
| B3 场地 | 10 个压缩 NBT 均在专服放置成功 | 选址、原生交互、演出和动态镜像 |
| B4 声音 | 已补 3 首注册曲目，另 9 个事件可用独立资源包试听 | 注册、播放时机、循环与退出 |
| B5 文字 | 6 个语言文件各 1,670 键，316 篇标题和正文齐备 | 玩法变量、分页及母语终校 |
| B6 实机 | 下半页按[原清单](ACCEPTANCE.md)记录 39 项，附截图和脱敏日志摘录 | 失败与未实现项见 Issue #2，未覆盖的兼容路径保留待验 |
| B7 网页 | [页面目录](../web/receipt/) 解压后可离线运行和打印 | 项目方确定 HTTPS 网址后部署 |

## B1 生物与动作

![月相、无风、守门者、报信者、命名者、原件与壳](art/entities.png)

[查看动作预览](art/abilities.webp) · [几何](../ymondf-next/src/main/resources/assets/ymondf/geo/) · [动画](../ymondf-next/src/main/resources/assets/ymondf/animations/) · [贴图](../ymondf-next/src/main/resources/assets/ymondf/textures/entity/)

资源三件套使用 `geo/<id>.geo.json`、`animations/<id>.animation.json`、`textures/entity/<id>.png`。控制器直接按表中名称取动画。全部有循环的 `idle` 和 `walk`，单次的 `attack`、`special` 和 `death`。循环段的起止姿态对齐，整圈旋转允许相差 360°。表中时间单位为秒。

| ID | 对应角色 | idle / walk | attack / special / death | 专用动作 |
| --- | --- | --- | --- | --- |
| `moon` | 月相 | 8 / 3.2 | 1 / 2.4 / 1.6 | `new_moon`、`first_quarter`、`full_moon`、`last_quarter` 各循环 4 秒 |
| `windless` | 无风 | 6 / 2 | 1.1 / 2.2 / 1.7 | 风涡与护甲分层 |
| `gatekeeper` | 守门者 | 5 / 2.2 | 1.75 / 3 / 2 | `special` 让路 |
| `herald` | 报信者 | 2.6 / 1.25 | 1.2 / 2.4 / 1.65 | 双翼展开 |
| `namer` | 命名者 | 5 / 2.6 | 1.4 / 2.4 / 1.8 | 名签随手臂运动 |
| `original` | 原件 | 6 / 2.8 | 1.55 / 2.8 / 2.4 | `tear` 撕页 1.05 秒 |
| `shell` | 壳 | 4.8 / 2.4 | 1.65 / 3.2 / 2.8 | `seize` 夺取 2 秒 |

预览按模型骨骼离线渲染。实际召唤仍使用 [MoonRenderer](../ymondf-next/src/main/java/com/mornfire/ymondf/client/MoonRenderer.java) 与 [WindlessGeoRenderer](../ymondf-next/src/main/java/com/mornfire/ymondf/client/WindlessGeoRenderer.java) 转交的平面渲染路径。原有 `moon_phase` 供月相盘使用，`moonweg` 用于分身。另五个生物还缺实体入口，七套新动作待 A7 接入后再做召唤验收。

## B2 物品、页面和场地外观

![凭据部件、档案图层和场景材质](art/dossier.png)

- [物品贴图](../ymondf-next/src/main/resources/assets/ymondf/textures/item/) 和 [物品模型](../ymondf-next/src/main/resources/assets/ymondf/models/item/) 同名。五枚 16 × 16 物品依次为 `key_part_moon`、`key_part_gatekeeper`、`key_part_herald`、`key_part_namer`、`key_part_windless`。[快捷栏实拍](art/sounds-in-game.png) 可见档案袋和五件部件。
- `dossier` 白签右上角压紫环。编号 `YMONDF-01` 由档案正文显示。`wind_vane` 和 `moon_phase_disc` 沿用原 ID。[月相盘实拍](art/moon-disc-in-game.png) 中快捷栏使用平面图标，手持通过 `neoforge:separate_transforms` 走原有 `pointer_sweep` 动画。
- [界面图](../ymondf-next/src/main/resources/assets/ymondf/textures/gui/) 中 `dossier_page.png`、`dossier_receipt.png` 和透明的 `archive_stamp.png` 均为 256 × 256。原 `paper.png` 仍供两种阅读器平铺。请将单张页和印章按图层绘制一次。物品 `archive_stamp`、`receipt_page` 待注册。
- [方块状态](../ymondf-next/src/main/resources/assets/ymondf/blockstates/)、[方块模型](../ymondf-next/src/main/resources/assets/ymondf/models/block/) 和 [材质](../ymondf-next/src/main/resources/assets/ymondf/textures/block/) 使用 `well_rim`、`well_socket`、`passage_socket`、`station_inlay` 及各自的 `_mirrored`。已配物品模型。现有模板用原版方块占位，注册后再替换嵌座。

## B3 场地

[十份原生模板](../ymondf-next/src/main/resources/data/ymondf/structure/) 使用 1.21.1 的单数目录。三站同构，井内径 3 × 3、净深 10，单层水，井底向南接深厅。正向与镜像各五份。详见[最小角、锚点、十条放置命令、八个镜头和现场画面](B-SITES.md)。

当前的 `StationBuilder` 和 `WellBuilder` 仍分别生成木屋与带顶的旧井。注意：模板井（`well.nbt`）净深 10，`WellBuilder` 程序化井仍是 `DEPTH = 7`，二者不可混用同一存档识别；若无程序化井启用场景，`WellBuilder` 仅作兜底。手动放置不会写入剧情锚点。A8 在此次实机中可切换世界标记，区域目录为空。详见下方第 33 项。

## B4 音频

[声音目录](../ymondf-next/src/main/resources/assets/ymondf/sounds/) 中新增 12 段 44.1 kHz Ogg Vorbis。成品 JAR 内的 12 段均已解码。五首配乐按 4/4 拍、32 小节收尾。原件与壳共享一组动机，壳使用逆向变奏。

| 事件 | BPM | 秒 | 接入 |
| --- | --- | --- | --- |
| `moon_phase.s1` | 72 | 106.667 | 既有新月事件，文件 `music/moon_phase_s1.ogg` |
| `music/windless_phase1` | 96 | 80 | 既有风战第一阶段 |
| `music/windless_phase2` | 128 | 60 | 既有第二阶段，时长按原速，代码播放倍率 1.05 |
| `music/original` | 90 | 85.333 | 原件入场至离场 |
| `music/shell` | 80 | 96 | 壳入场至离场 |
| `ambience/station`、`ambience/passage` | — | 各 36 | 按站点或通道范围循环 |
| `dossier.open`、`part.pickup`、`well.resonate`、`receipt.print`、`receipt.return` | — | 单次 | 开袋、拾取、共鸣、打印、交回，文件名把点换为斜杠 |

[正式声音表](../ymondf-next/src/main/resources/assets/ymondf/sounds.json) 保留现有 3,416 个事件。[九条待注册配置](../ymondf-next/src/main/resources/assets/ymondf/integration/sounds.json) 已配六语言字幕。A 线接入时将它们合入正式表，同步更新 [ModSounds](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/registry/ModSounds.java) 的注册清单和校验。流式读取只决定资源加载方式，循环和离开场景、退出游戏时停止播放还需客户端处理。

要单独试听，可在格式 34 的资源包根目录放 `pack.mcmeta`，将上述九条配置复制为包内 `assets/ymondf/sounds.json`。与本次模组同时加载时，OGG 与字幕可直接从模组取。独立使用时再按配置的 `name` 复制对应 OGG 和 `lang` 中的字幕。启用后使用 `/playsound ymondf:dossier.open master @s` 或替换为其他事件名。见[音效字幕](art/sounds-in-game.png)和[音乐与环境声字幕](art/music-in-game.png)。

## B5 六语言

[语言文件](../ymondf-next/src/main/resources/assets/ymondf/lang/) 覆盖 `zh_cn`、`zh_tw`、`zh_hk`、`ja_jp`、`ko_kr`、`en_us`。六份键集合与占位符一致。已处理移交单换行、物品提示、碎片与归档术语、港台差异和 A4、A5 新文案。按[设计 10](design/10-碎片系统.md)核对古文篇号 15–17、32–34、43–46、53–55、64–67、78–80、93–96，共 24 篇。实机抽查见第 34 项，尚无六语母语者逐篇终审。

## B7 离线回执

[页面预览](art/receipt.png) · [文件清单与部署说明](../web/README.md) · [网页源文件](../web/receipt/)

以 [CredentialSegments.PARTS](../ymondf-next/src/main/java/com/mornfire/ymondf/content/archive/CredentialSegments.java) 从左往右取五个 `segment()`，用 ASCII 连字符连接。顺序为月相、守门者、报信者、命名者、无风。A5 自 `fa7017a` 起采用固定段表，先前的摘要方案已撤回。凭据是可从前端阅读的叙事谜题，请勿用于鉴权。

Chrome 直接从本地文件打开。取专服 5/5 凭据，改错第三段后能定位到报信者。改正后，全角、小写及末段断行可核对，通过后出现“已建立通道”和下一份移交单。已生成打印预览，320 像素宽度下切换六语未见横向溢出或缺图。页面不向外发送数据，不保存输入。配置项 `archive.credentialUrl` 仅为游戏显示地址，本站尚未公开部署。

## B6 实机记录

2026-12-12 至 13 日，北京时间。使用[离线构建](../BUILDING.md)产出的两个新 JAR，配合 GeckoLib，在 NeoForge 21.1.267 的开发客户端和独立专服运行。编译底包为仓库自带的 21.1.219。专服只绑定本机，新建、备份并复用独立世界，未读写玩家旧存档。使用两个独立客户端目录。运行时用命令定位、发物品和读取状态的地方均注明。记录覆盖多次构建。序章、风战和静态场景的首轮记录早于 A4、A5，后续在合入这两项的版本上跑了动作、凭据、月相、井、双人标记和幕间。

下表沿用[原清单](ACCEPTANCE.md)编号。通过指所列操作满足该项，部分表示有直接证据但仍有未覆盖条件。失败表示当前观察与要求不符。未实现和未验证分别列出。正文仅摘录与问题相关的日志、计数和栈帧，保留原清单状态。

### 启动、进服与断线

| # | 结果 | 场景、证据与边界 |
| --- | --- | --- |
| 1 | 通过 | [模组列表](art/mods.png) 可见 0.4.0-dev。最终客户端 01:24:12 启动声音引擎，01:24:16 进入服务器，本轮日志无 ERROR。仍有 `ymondf:tornado` 的 `ScreenSize` uniform 警告及原版声音警告。 |
| 2 | 通过 | 专服首次成功启动 `Done (16.789s)!`。后续最终构建重开存档于 01:23:50 回报 `Done (5.973s)!`。01:43:05 正常停服，`All dimensions are saved`。 |
| 3 | 通过 | 独立新世界可生成和进入。三站、井区及月相维度加载时实测阻塞已修，首载仍有短暂停顿。十次 `place template` 均回报 `Loaded template`。 |
| 4 | 未实现 | 22:46:59 执行 `/ymondf prelude reset` 返回 `Incorrect argument for command`。本版 `ymondf` 下有 `key` 和 `mirror`。 |

**独立修复记录**。以下均有实际启动、进服或断开现场。版本和构建脚本保持原值。离线编译桩更新后应按构建说明重新编译。

| 复现入口 | 日志或线程栈 | 对应修复与结果 |
| --- | --- | --- |
| 22:33 首次建世界 | `Main.main:204 → Util.blockUntilDone`，风场重载监听器未进入准备屏障 | `d0cba16` 通过 `barrier.wait` 再清缓存，22:42:09–10 的 `reload` 也完成 |
| 22:38 离线包启动客户端 | `CameraMixin is missing an @Mixin annotation` | `8b6df41` 对齐离线 `Mixin` 编译桩的 CLASS 保留策略 |
| 22:42 客户端初始化渲染器 | `Registry is already frozen` | `46ea5f3` 月相盘复用已注册物品，见[手持画面](art/moon-disc-in-game.png) |
| 23:14:06 对话中掉线后按空格 | `DialogueClientEvents.onKey:57 → PacketDistributor.sendToServer:40` 空指针 | `4ad3865` 在退出连接时清理客户端对话面板和输入锁 |
| 23:14:28、23:37:15 进核对点区块 | `StationBuilder.onChunkLoad:90 → adoptOrResolve → findExisting:145` 及 `NpcSpawner.onChunkLoad:50 → place:66 → stationExists:125` 等待区块，触发看门狗 | `355e111` 只排站点编号，在刻末处理已就绪区块和实体，停服清理。23:49:53 在 (343.5, 75, 303.5) 找到 Lao Yan。[原生站点](art/station-native.png) |
| 00:13:53 更新 A4 后启动 | `AutomaticEventSubscriber.inject` 报 `FragmentActions.onDossierOpened(ServerPlayer)` 参数必须为事件子类 | `5090ada` 移除该函数上的事件订阅，保留开袋直接调用。00:17:06 启动完成 |
| 从第三站进入 (420.5, 126, −379.5) | 00:42:34 传送，00:43:34 看门狗，`WellBuilder.onChunkLoad:38 → ensure:72 → findBuilt:94 → ServerChunkCache.getChunk:159` | `4a19d42` 井区加载只设待处理标记，刻末检查。同点复验 00:49:21–43 游戏刻从 32348 到 32764。首次加载有 5,918 ms 延迟。[井边实景](art/well-look.png) |
| 01:20:12 从井边右键月相盘进场 | 01:21:13 看门狗，`ArenaEvents.onChunkLoad:40 → ArenaBuilder.buildChunk:116 → base:192 → place:198 → CollectingNeighborUpdater → ServerChunkCache.getChunk:159` | `343078b` 复用现有调度器，在服务端刻末处理已完成加载的区块。01:24:39 同入口重进成功，见第 27 项 |

### 序章与档案

| # | 结果 | 场景、证据与边界 |
| --- | --- | --- |
| 5 | 通过 | 23:25:26 空背包，在 (140.5, 119, 195.5) 点[紫床](art/prelude-bed.png)，进入[梦境](art/prelude-dream.png)，于 (140.5, 251, 196.5) 俯角 42° 面向讲台。23:25:48 得到[一只档案袋](art/natural-dossier.png)和第 110 篇。 |
| 6 | 部分 | 23:26:01 玩家在 (140.5, 119, 201.5)，距接收点正好 8 格，点旁边的[蓝床](art/prelude-boundary.png)仍未确认。返回距接收点 2 格处点原床，23:27:28 进入睡眠，23:29:46 读到 `confirmed:1b`。[ConfirmRule](../ymondf-next/src/main/java/com/mornfire/ymondf/sim/archive/ConfirmRule.java) 取玩家到接收点的方块距离平方严格小于 64。请 A3 确认是否含边界。 |
| 7 | 部分 | [移交单](art/prelude-transfer.png)可打开、翻页，[第 110 篇](art/page-110.png)可读。[ArchiveLedger](../ymondf-next/src/main/java/com/mornfire/ymondf/sim/archive/ArchiveLedger.java) 只有五种主线逻辑页，残页和长文折页另计，未达到十页。 |
| 8 | 失败 | [第 2 页](art/dossier-observation.png)显示固定观测文字。[ArchivePages.observation](../ymondf-next/src/main/java/com/mornfire/ymondf/content/archive/ArchivePages.java) 未接玩家名、天数、实时坐标与难度。 |
| 9 | 通过 | 再睡及重新开袋，23:29:46 背包仍一袋，确认标记保持。 |
| 10 | 未实现 | 清单列出的沉船、林府、矿井档案入口与睡眠入口互斥待 A3 确定排期。 |
| 11 | 未实现 | 阈值保底和商人携带来访待 A3 确定排期。 |

### 碎片与归档

第 12–15 项各取一次指定规模样本。怪物通过带玩家归属的 `minecraft:player_attack` 伤害命令击杀，计数取原版统计。挖掘使用非创造模式，方块由命令补回。睡眠使用设夜再点击真实床。样本描述此次观察，不能单独证明长期概率。

| # | 结果 | 实测样本与目标 |
| --- | --- | --- |
| 12 | 已抽样 | 00:37:09 击杀 100 只尸壳，得到 1 张第 309 篇。目标 3%。 |
| 13 | 已抽样 | 01:09:07 统计 `minecraft:mined.minecraft:slime_block=2000`，关闭方块掉落，新增第 54 与 181 篇。目标 0.05%。 |
| 14 | 已抽样 | 00:57:12 统计 `minecraft:sleep_in_bed=20`，扣除剧情 110 和动作 89、90 后，额外随机掉落 0。目标 5%。 |
| 15 | 已抽样 | 击杀 20 只劫掠兽并逐次拾取，得到 9 张第 68–76 篇，顺序连续。目标 45%。五个剧情精英各自的正式掉落仍待 A7。 |
| 16 | 部分 | 用 `ymondf:fragment[ymondf:fragment_number=117]` 起逐篇发到 170，逐一右键归档。00:39:52、00:40:13、00:40:35 的归档标记分别为 [18](art/archive-18.png)、[36](art/archive-36.png)、[54](art/archive-54.png)，界面折页总数 20、38、67。三个节点均未见设计要求的附加主线页。 |
| 17 | 通过 | 23:52:06 再读已归档的 110，仍只有 `fragments:[I;110]`，归档数 1。 |
| 18 | 部分 | 下列 12 个动作均触发并取得对应残页。标记写入玩家进度，不能由此判定全世界只发一次。 |

**第 18 项的实际触发顺序与奖励**。标记前缀为 `ymondf:frag_action.`。序号取该角色当时未归档的第一篇，其他进度可能不同。

| 场景 | 标记后缀 | 本次篇号 |
| --- | --- | --- |
| 五件齐后首次开袋 | `parts_ready` | 81 |
| 从第 1 日跨到第 4 日，露天雨夜 18000 开袋 | `three_days_closed`、`rain`、`night_shift` | 82、83、84 |
| 生存模式丢出再拾取档案袋 | `dossier_tossed` | 85 |
| 手持档案右键非床方块累计 20 次 | `invalid_delivery` | 86 |
| 保留物品，带档案死亡 | `died_with_dossier` | 87 |
| [进下界开袋](art/dossier-nether.png) | `wrong_dimension` | 88 |
| [第三站](art/station-still.png) (−320, 67, 120)，静止计数读到 6520 tick | `station_still` | 35 |
| [井边](art/well-look.png) (420, 126, −380) 附近，俯角 58°，计数读到 1840 tick | `well_look` | 36 |
| (425, 126, −381) 的[井旁紫床](art/bed-well.png)入梦后再睡 | `well_sleep` | 89 |
| 累计 9 夜，继续到 20 夜只发一次 | `sleep_total` | 90 |

[FragmentActions](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/fragment/FragmentActions.java) 按玩家标记去重。站立和低头观察的门槛为 6000、1200 tick，离开时未见清零。井旁睡眠检查水平半径 8 和 Y 不高于井心加 1。请 A4 明确连续计时、井内判定和多人去重范围。

### 凭据与演出

| # | 结果 | 场景、证据与边界 |
| --- | --- | --- |
| 19 | 部分 | 以 `checkpoint:1b` 档案进入，00:18:48 两段、00:19:20 五段均与 A5 一致，齐全后显示终端地址。该档案实际页码 2/2，未固定在第 9 页。GUI 缩放 3 时最后一段断行，缩放 2 可同排。 |
| 20 | 通过 | 五段每段 3 位，避开 0、O、1、I、L。游戏输出可直接粘贴到网页。 |
| 21 | 未实现 | 壳战后游戏内回执页缺触发。网页签收已独立实现。 |
| 22 | 通过 | [简中移交单](art/lang-cn.png)和[英文移交单](art/reader-archive.png)均显示固定编号 `YMONDF-01`。 |
| 23 | 失败 | (423.5, 126, −379.5) 晴天午夜，在原生井旁用 `/story cutscene "ymondf:cine_well"` 启动。出现[月亮与台词](art/cine-well.png)、[黑场](art/cine-black.png)与[返回画面](art/cine-back.png)。现有[时间轴](../ymondf-next/src/main/resources/data/ymondf/story_cutscene/cine_well.json) 961 tick、不可跳，缺设计 05 的 660 tick 镜头和动作。下方为命令直启现场，未沿主线自然触发。 |
| 24 | 未实现 | 300 tick 回执演出及其逐段打印与恢复操作入口待 A6。 |
| 25 | 未验证 | 风战期间观察到黑边及后续恢复渲染，未能独立定位技能特写起止帧、移动锁和相机控制。不能认定满足 60 tick 上限。 |

<details>
<summary>第 19 项复现和截图，含完整谜底</summary>

仅在独立世界由有权限的玩家操作。以下第一条会覆盖快捷栏首格。先在空背包的角色上执行，再打开档案看凭据页。

```mcfunction
/item replace entity @s hotbar.0 with ymondf:dossier[ymondf:dossier={checkpoint:1b}]
/ymondf key grant moon
/ymondf key grant herald
/ymondf key status
```

[两件，部分凭据](art/credential-partial.png)。再执行 `/ymondf key grant all`、`/ymondf key status`，关掉后重开档案。[五件，GUI 3](art/credential-full.png) · [繁中台湾，GUI 2](art/credential-tw.png)

```text
00:18:48.78 [ymondf] M7K-□□□-H9D-□□□-□□□  2/5
00:19:20.41 [ymondf] M7K-G4T-H9D-N3R-W5S  5/5
```

[MoonAvatarDeathSequence](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/combat/MoonAvatarDeathSequence.java) 在分身死亡时写入 `credential_opened`。[DossierArchive](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/archive/DossierArchive.java) 以五件齐全或该标记决定显示完整串。前一轮分身死亡后 23:52:41 已见标记。请 A5 核对旧标记是否应提前解锁，新版未从零部件完整复跑该分支。

</details>

**第 23 项日志摘录**。从启动同刻的 `gametime` 算起，在第 473 和 980 tick 读取 `/story status`，都没有进入 `channel` 或设置 `well_open`。

```text
01:36:40.153  The time is 84061
01:36:40.154  cutscene ymondf:cine_well = true
01:37:03.789  The time is 84534
01:37:03.791  phase: <unset>    world flags: []
01:37:28.147  [ymondf-cinematic] overlay stopped
01:37:29.150  The time is 85041
01:37:29.151  phase: <unset>    world flags: []
```

### 战斗与双人

| # | 结果 | 场景、证据与边界 |
| --- | --- | --- |
| 26 | 部分 | 从[月相分身](art/avatar-in-game.png)死亡流程进入无风战。看到[第一阶段](art/wind-first.png)和[第二阶段](art/wind-phase-two.png)，未逐一验完 18 个技能与所有风场效果。 |
| 27 | 部分 | 新月实测约 30 秒一轮，击杀 3 只可提前结束同频。其余三相通过指令设置血量后读取召唤物增益。跨维返回时有残留血条，详见下文。 |
| 28 | 部分 | 月相和无风有实际遭遇。守门者、报信者、命名者待实体行为接入。 |
| 29 | 未实现 | 原件和壳仅交付资源，撕页、加页、称呼与阶段推进待 A7。 |
| 30 | 部分 | 本次月相召唤、同频、换相和风战两阶段有客户端画面。进场看门狗已修，未完成两 Boss 与五精英自然连战。 |
| 31 | 未验证 | 缺原始 0.3.x 世界副本。未用玩家旧档验证 flag、任务和对话恢复。 |
| 32 | 未验证 | 缺外部 `sqdclib:*` 旧数据包，不能从内置的双命名空间注册推断兼容性。 |
| 33 | 通过 | 23:50:46 两名玩家同时在线。[ArchiveReader](art/reader-archive.png) 的档案 1/1，归档 0。[ArchiveGuest](art/guest-archive.png) 的档案 1/3，归档 1。后续双人同服开启和关闭镜像，二者的世界标记同步变化，个人标记保持不同。 |

**第 26 项风场**。无风限制直接召唤。独立世界中用下面的命令触发原有分身死亡流程，保留创造模式观察。23:53:01 生成风场，半径 34，地表设定 64、实测 65，柱 14 根、风涌 3 处。23:53:21 读得 `PhaseOneTicks=354`，次日 00:08:52 读取二阶段布尔值回报 `Windless has the following entity data: 1b`。

```mcfunction
/summon ymondf:moon_avatar 112.5 106 117.5 {Phase:3,Health:375.0f,NoAI:1b,PersistenceRequired:1b}
/damage @e[type=ymondf:moon_avatar,limit=1] 1000 minecraft:generic_kill
```

**第 27 项月相**。从原生井旁右键月相盘，进入 `ymondf:moon_phase_arena`。玩家初始位置 (0.5, 101, 0.5)，月神 (−89.5, 148.5, 0.5)。因专服视距 4，入场前在该维度用 `forceload add -90 0` 保持月神所在区块活动，退出时移除。未验证低视距下无人维持该区块的进程。

按 `tag=ymondf_arena_moon` 查召唤物，按 `active_effects` 中的 `minecraft:strength` 统计同频。下列时间为取样点，相邻两次观测相隔 601 tick，与 [MoonResonance](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/combat/MoonResonance.java) 的 600 tick 周期相符。

| gametime | 操作和结果 |
| --- | --- |
| 70212 | 10 只召唤物，力量匹配 0 |
| 70327 | [同频](art/moon-resonance.png)，12 只匹配。僵尸身上的力量剩 7 tick |
| 70366 | 用 `kill @e[tag=ymondf_arena_moon,limit=3]` 后仍有 10 只，力量匹配 0，距前一次只过 39 tick，正常时长为 120 tick |
| 70928 | [下一轮](art/moon-period.png)，14 只匹配。蜘蛛身上的力量剩 6 tick |

离开时切回主世界并解除强制加载，再加载该区块、传回月相维度。01:40:14 执行 `execute if entity @e[type=ymondf:moon]` 回报 `Test passed, count: 1`，画面却有[两条新月血条](art/moon-return.png)。该现象出现在手动修改血量之前。之后在同一维度分别给唯一月神设置 `Progress` 为 0.65、0.40、0.15，清掉场中旧召唤物并等新一批生成。上方旧条固定在 100%，下方按实际阶段变化。

| 游戏刻与相位 | 召唤物的 `active_effects` |
| --- | --- |
| 89675 [上弦](art/moon-first.png) | Moon Husk 有常驻力量和生命提升，同频时另有 8 tick 速度 |
| 90005 [满月](art/moon-full.png) | Moon Shade 有常驻力量和速度 |
| 90188 [下弦](art/moon-last.png) | Moon Shade 有常驻力量、生命提升和速度 |

**第 33 项与 A8**。坐标 (−319.5, 67, 123.5) 附近。执行 `/ymondf mirror on` 后让第二名玩家加入，在控制台执行 `execute as @a at @s run story status`。两名玩家都返回 `world flags: [ymondf:world_mirrored]`。执行 `/ymondf mirror off` 后都为 `world flags: []`。

镜像状态命令只显示 `flag=true mode=partial 夜晚倍率=2 待处理任务=0`，没有四个区域的状态行，也没有区域写入与还原日志。[ClasspathJsonSource](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/content/ClasspathJsonSource.java) 只枚举 [IndexFiles](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/content/IndexFiles.java) 中登记的文件，当前未包含 `world/mirror_regions.json`。世界标记可同步，仍未验证方块快照和回滚。

### 语言、声音与性能

| # | 结果 | 场景、证据与边界 |
| --- | --- | --- |
| 34 | 抽查通过 | 在两个客户端中打开档案，查看[简中](art/lang-cn.png)、[繁中香港](art/lang-hk.png)、[日语](art/lang-ja.png)、[韩语](art/lang-ko.png)、[英语](art/reader-archive.png)。繁中台湾凭据图在第 19 项折叠区。抽查画面未见缺键或乱码。 |
| 35 | 失败 | 第三站内 (−319.5, 67, 123.5)，01:33:36 日志 `dialogue ymondf:interlude_01 = true`。按每句语音时长留足时间后再按回车。看到[第一句](art/interlude-1.png)至[第七句](art/interlude-7.png)，下一次继续后[面板关闭](art/interlude-8.png)，没有第八句。游戏进程有音频输出，背景音会混入，未据此判定逐句同步或无静音。 |
| 36 | 部分 | [五种音效](art/sounds-in-game.png)、[两首 Boss 曲及两段环境声](art/music-in-game.png)在附加资源包下能显示对应字幕。三首补曲已入模组。自动触发、整曲听感及循环接缝仍需联调。 |
| 37 | TPS 通过 | 00:21:53.068–00:31:54.025 主世界空闲，`gametime` 5686 → 17705。12019 tick / 600.957 秒，约 20.00 TPS。老年代占用 94.71%–94.98%，Full GC 计数 0。短时样本不足以排除长期泄漏。 |
| 38 | TPS 通过，实体部分 | 23:53:21.159–23:58:21.312 风战，35763 → 41766，6003 tick / 300.153 秒，约 20.00 TPS。每 30 秒采样无风 1 个，未捕获龙卷，缺全实体计数。另一次并行打包时 00:10:15 有 10683 ms / 213 tick 延迟，不在该窗口内。未测 FPS。 |
| 39 | 部分 | `gmld:story_quest`、`story_dialogue`、`story_cutscene` 各 2 项。22:42:10 重载记录为 132 条过场、82 条对话（双命名空间）、316 篇残页。剧情目录 3 条链、97 个节点、40 条任务，未报加载冲突。未使用外部同名包复现覆盖顺序。 |

**第 35 项定位**。用 `/story talk "ymondf:interlude_01"` 启动。[第一段](../ymondf-next/src/main/resources/data/ymondf/story_dialogue/interlude_01.json) 的 `n8` 有文字和语音，但没有 `next`、选项或输入。[DialogueNode.waitsForClick](../gmld/src/main/java/com/mornfire/gmld/dialogue/DialogueNode.java) 要求同时有继续文字和下一节点。[Dialogues.advance](../gmld/src/main/java/com/mornfire/gmld/dialogue/Dialogues.java) 对无法展示且没有下一节点的情况会直接关闭。其余九段的末节点也具有相同结构，实机只走完第一段的可达节点。
