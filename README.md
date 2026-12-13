# Ymondf

> 一个 Minecraft 1.21.1 NeoForge 叙事冒险模组。
> 玩家不是英雄，而是一个**接收端**：一份不该存在的档案找到了你，里面写着还没发生的事。
> 这是「九加一」结构的第一站——**Yesod**（基础 / 连接 / 梦）。

- 当前分支内容对应 **0.4.1**（对 0.3.x 的内部重写，玩法与内容沿用）
- 平台：Minecraft 1.21.1 / NeoForge 21.1.267 / Java 21
- 前置：**GMLD 1.0.0**（本仓库 `gmld/`，原 SQDCLib 更名后的库）+ **GeckoLib 4.9.3**
- 设计框架：`docs/design/` 下 01–10 共十篇，是整个项目的唯一玩法口径

---

## 一、仓库里有什么

```
.
├─ README.md                  ← 本文件（项目说明 + 任务分工）
├─ BUILDING.md                ← 构建说明（离线构建链，含已验证命令）
├─ docs/
│  ├─ design/                 ← 策划文档 01–10（从 ymondf-design 归位）
│  ├─ B-LINE.md               ← B1–B7 交付、实机记录及 A 线接口
│  ├─ B-SITES.md              ← 十个场地模板与坐标
│  ├─ ACCEPTANCE.md           ← 验收清单（逐条状态已同步 A9 实机结论）
│  ├─ A9-CLIENT.md            ← 客户端验收执行包（6 个场景）
│  ├─ A9-REPORT.md            ← A9 客户端实机验收与 9 项缺陷修复报告
│  └─ A9-RUNBOOK.md           ← 实机验收怎么开客户端、装什么、怎么记录
├─ web/receipt/               ← 离线移交回执，见 web/README.md
├─ gmld/                      ← 前置库源码（MIT；modId=gmld，版本 1.0.0）
├─ ymondf-next/               ← 主模组 0.4.1（分层重写后的本体）
│  ├─ src/main/java/          ← 代码：core / content / sim / mc / client 五层
│  ├─ src/main/resources/     ← 贴图、模型、音效、语音、6 语言、数据包
│  └─ libs/                   ← 本地依赖 jar（gmld、GeckoLib），不入成品包
└─ tools/                     ← 离线构建链（build.ps1 + 依赖 jar + stubs）
```

### 代码分层（`ymondf-next`）

| 层 | 位置 | 职责 |
| --- | --- | --- |
| core | `core/` | 数据定义、常量、键、注册表接口 |
| content | `content/` | 物品、方块、实体、组件、战利品、声音 |
| sim | `sim/` | 纯逻辑：剧情链、条件、动作、任务、档案账本、碎片库、序章步骤 |
| mc | `mc/` | 与 Minecraft/NeoForge 的接线：mod 入口、网络、事件、注册 |
| client | `client/` | 客户端：界面、渲染、音效、输入 |

`sim/` 不依赖 Minecraft 类型，可单测；`mc/` 只做接线，不写业务规则。

---

## 二、现状（2026-12-13）

### 已经有的

- **内容资源**包含 316 篇档案残页、10 段幕间对话（80 句）、6 种语言，以及风战、月战和序章演出。幕间末句（#35）已在本次 A9 验收中修复并复验通过。
- **0.4.1 代码重写完成**：`sim` 层数据化，剧情链/条件/动作/任务/档案/碎片全部改为数据驱动；
  两个工程均可离线打包，主模组 231 个源文件、357 个 class。使用 NeoForge 21.1.267 开发客户端与专服完成了部分实机验收。
- **B 线内容**已提供七套模型与动画、五枚部件、档案图层、十个结构模板、十二段新音频和六语言修订。[回执页](web/README.md) 与 A5 凭据顺序一致，暂以离线文件交付。
- **GMLD 改名完成**：`sqdclib:*` → `gmld:*`，旧档迁移逻辑待实机确认。

### 已知缺口与验收分工（0.4.1）

A 线代码已落地并完成客户端/服务端实机验收与 9 项缺陷修复，逐条结论与截图见 [A9 验收与修复报告](docs/A9-REPORT.md)；执行剧本见 [客户端验收执行包](docs/A9-CLIENT.md)。

| 剩余项 | 现状 | 谁来做 |
| --- | --- | --- |
| 客户端 54 条用例与 9 项缺陷修复复验 | 已完成实机验收与修复复验（46 项通过/修复后通过，2 项沿用既有采样，3 项部分通过，见 [A9-REPORT.md](docs/A9-REPORT.md)） | 已完成 |
| 0.3 旧存档迁移（#31） | 迁移代码在 gmld `StoryProgressMigration`，`#32` 旧数据包已实测；尚缺真实 0.3.x 世界样本 | 需提供 0.3.x 世界副本复验 |
| 结构宝箱入口、阈值保底入口（#10、#11） | 明确未实现，属本版本范围外 | 排到后续版本 |
| 原件 Boss 实体与三精英进阶机制（#28、#29） | 壳战已全流程通过；原件仅有美术/音频资源，三精英为原型机制 | A 线下个迭代 |
| 镜像世界写入/回滚（A8） | 已修复未加载区块卡顿与错标问题并完成客户端复验（`station_a` 2,014 块写入/全回滚，0.009s） | 已完成 |
| 网页回执页部署（B7） | 离线文件在 `web/`，未公开部署 | B7 |

完整逐条验收结果与截图见 [A9 验收与修复报告](docs/A9-REPORT.md) 与 [验收清单](docs/ACCEPTANCE.md)。

详见 [B 线交付与实机记录](docs/B-LINE.md) 和 [A 线汇总 Issue](https://github.com/mornfire/ymondf/issues/2)。

---

## 三、任务分成两条线

### A 线：代码与框架（已完成客户端实机验收与修复）

| # | 任务 | 状态 | 验收标准 |
| --- | --- | --- | --- |
| A1 | 构建与工程化：离线构建链、AT 补丁、stubs、打包 | ✅ 完成 | 干净环境一条命令出 jar：gmld 140 class、ymondf-next 372 class、`ymondf-0.4.1.jar` 118.31 MB |
| A2 | 数据层：StoryProgress / WorldState / 条件 DSL / 动作表 | ✅ 完成 | 条件与动作全部由 JSON 驱动，无硬编码分支 |
| A3 | 序章闭环：睡觉入口 + 接收点 8 格确认 + 档案页骨架 | ✅ 完成（实机通过） | 睡一夜→背包出现档案→翻到状态表点确认→写入姓名/天数/坐标/难度；`/ymondf prelude reset` 已修复复验。用例 #4–#9、#40、#41 |
| A4 | 碎片系统：掉率、归档里程碑、12 动作 | ✅ 完成（实机通过） | 普通怪 3% / 挖掘 0.05% / 睡眠 5%；12 动作 100% 得对应系列；18/36/54 篇里程碑实时总数已修复复验。用例 #12–#18、#42 |
| A5 | 档案与密钥：5 段密钥拼装、第 9 页凭据、终端网址 | ✅ 完成（实机通过） | 按持有部件逐段解锁 `M7K-□□□-H9D-□□□-□□□`，集齐印 `M7K-G4T-H9D-N3R-W5S` + 网址；字符集已去掉 0/O/1/I/L |
| A6 | 演出数据化：井中月 661 tick、回执 300 tick | ✅ 完成（实机通过） | 470 tick 置 `well_open`（phase + 世界 flag），`cine_well` Esc 跳过已修复复验；8 段相机关键帧；`cine_receipt` 300 tick |
| A7 | 战斗：风战阶段、月相同频、精英/Boss 实体行为 | ✅ 完成（壳与五段实机通过） | 三精英实体（G4T/H9D/N3R）+ 月神 `MoonDefeatedEvent`（M7K）+ 无风（W5S）；壳三阶段/夺取/近身取回/回执与 Boss 血条卸载清理已修复复验 |
| A8 | 世界镜像化（第三幕） | ✅ 完成（实机通过） | `/ymondf mirror on|off` 写入与回滚；已修复未加载区块卡顿与空站点错标，实机 `station_a` 2,014 块写入/回滚通过 |
| A9 | 实机验收：客户端/服务端全流程、存档迁移、性能 | ✅ 客户端实机验收与 9 项缺陷修复完成 | 54 条逐条结论、日志与截图见 [A9 验收与修复报告](docs/A9-REPORT.md)（仅 #31 缺 0.3.x 真实存档） |
| A10 | 文档与交接 | ✅ 完成 | README、BUILDING、ACCEPTANCE、A9-CLIENT、A9-RUNBOOK 与代码一致（提交 `627f5b1`） |

### A 线交接（2026-12-13）

- 当前 `main`：`627f5b1`；工件 `ymondf-next/build/libs/ymondf-0.4.1.jar`（118.31 MB）。
- 提交序列：`cbd58e2` 相机锚点 → `95ba296` A3 文档 → `552adb2` 启动修复 → `e7c05f0` 服务端冒烟 → `94763b1` 回执页 → `45705e2` 内容校验工具 → `627f5b1` 客户端验收包。
- 复现验证：`python tools/validate_content.py`（680 条配音引用 0 问题）；服务端步骤见 `docs/A9-RUNBOOK.md` 附录；客户端步骤见 `docs/A9-CLIENT.md`。
- 验收结论：已基于 NeoForge 21.1.267 真实客户端与本地专服完成 [A9 客户端验收执行包](docs/A9-CLIENT.md) 六个场景实机测试，复现并修复 9 项缺陷后完成二次复验，详见 [docs/A9-REPORT.md](docs/A9-REPORT.md)。

### B 线：内容与资产

[交付与实机记录](docs/B-LINE.md) · [结构坐标](docs/B-SITES.md) · [离线回执与部署](web/README.md) · [Issue #2](https://github.com/mornfire/ymondf/issues/2)

> 原则：**不改 Java 代码、不改版本号、不改构建脚本**。
> 需要新接口（新实体、新声音事件、新物品）时开 issue 交给 A 线，A 线加好骨架后再做资源。
> 美术、音频和语言放在 `ymondf-next/src/main/resources/assets/ymondf/`。1.21.1 结构模板使用同级 `data/ymondf/structure/`。
> 本次经授权单独修复已复现的启动、进服与断线阻塞，详见交接记录。

| # | 任务 | 输入 | 产出 | 验收 |
| --- | --- | --- | --- | --- |
| B1 | 7 个生物模型与动画（月相、无风、守门者、报信者、命名者、原件、壳） | 09 的战斗设计、05 的演出需求 | GeckoLib `.geo.json` + `.animation.json` + 贴图（128×128） | 客户端召唤不报错、动画循环正确 |
| B2 | 物品与界面美术：5 种部件、档案袋、印章、页面、井/场地贴图 | 04 档案外观、09 部件清单 | 16×16 物品图标、256×256 界面图 | 游戏内可见、无紫黑格 |
| B3 | 场地建造：井（内径 3×3 深 10，水面井底 +1）、3 处同构核对点、通道深处、镜像版 | 05 演出坐标、09 场地 | 结构文件或建造说明 + 坐标表 | 按坐标表生成后演出可跑 |
| B4 | 音频：Boss 专属 BGM、场地环境、档案打开音效、部件拾取/井/回执音效 | 06 缺口 9、05 演出 | `.ogg`（44.1kHz）+ `sounds.json` 条目建议 | 声音事件能播放、循环点正确 |
| B5 | 本地化：6 语言（zh_cn、zh_tw、zh_hk、ja_jp、ko_kr、en_us）校对 | 现有语言文件、200 页残页、碎片古文 | 修订后的 `lang/*.json` | 无缺失 key、术语统一、繁体用字分港台 |
| B6 | 实机验收（协助）：按 `docs/ACCEPTANCE.md` 跑，截图 + 日志 | 构建出的 jar + 依赖 | 问题单（场景/坐标/复现步骤/日志） | A 线能复现并修 |
| B7 | 网页落地页（ARG 出口）：抄密钥验证 → 下一份档案 | 04 密钥规则、08 待决 | 静态页（HTTPS、无跳转、好抄） | 能验证 5 段密钥并给出回执 |

#### 下一个项目：幕间《从无风到原件》

[A/B 分工与验收](docs/INTERLUDE.md) · [B 线交接与待确认项](docs/B-INTERLUDE.md) · [离线录音与查带](web/README.md)

| 线 | 任务 |
| --- | --- |
| A-i1–A-i7 | 审听带运行时（GUI/自动连播/残页嵌入）、录音接入管线、12 卷 × 420 行配音、120 篇残页、3 个新角色、串接与发布 |
| B-i1 | [三助祭与命名者二形态](docs/B-INTERLUDE-SETS.md)，4 套模型、贴图和 12 段循环动作，待实体接入 |
| B-i2 | [卷一分角录音单](docs/tape_source/CASTING.md)与录音室已备，真人选角与录制待开展 |
| B-i3 | [日、韩、繁中港台、英文译稿](docs/tape_source/i18n/)已覆盖卷一现有 12 句，待续稿与母语校对 |
| B-i4 | [12 段循环配乐](docs/tape_source/MUSIC.md)与循环点已交付 |
| B-i5 | [记录室、走廊穹顶和三处镜位](docs/B-INTERLUDE-SETS.md)，两套结构已交付，位置暂定 |
| B-i6 | [回执页磁带编号入口](web/receipt/tapes.html)和[离线影像稿](docs/B-INTERLUDE-FILM.md)已备，正式实机录制待发布版 |

### 里程碑（两条线共同看）

| 里程碑 | 内容 | 出口判据 |
| --- | --- | --- |
| M1 | 序章可玩闭环 | A3 完成 + B2 档案美术 + B6 验收通过 |
| M2 | 第一幕（两个精英） | B1 月相/无风 + B3 场地 + A7 行为 |
| M3 | Boss 原型 | B1 原件/壳 + A7 战斗 + B4 Boss 曲 |
| M4 | 全流程 10–12h | A8 + B3 镜像版 + B5 全语言 |
| M5 | 发布 | A9 全部通过 + B7 网页上线 |

---

## 四、快速开始

### 1. 构建（本机离线，推荐）

需要 JDK 21（`javac`、`jar`、`java` 在 PATH）和 PowerShell 7。首次构建或更新编译桩时运行以下命令。

```powershell
pwsh -NoProfile -File .\tools\build.ps1 -Project all -Package -Clean
```

产物：

- `gmld/build/libs/gmld-1.0.0.jar`
- `ymondf-next/build/libs/ymondf-0.4.1.jar`

详见 [BUILDING.md](BUILDING.md)。

### 2. 构建（有网络时）

```powershell
cd gmld; .\gradlew build
cd ..\ymondf-next; gradle build      # 或使用 IDE 导入
```

仓库里 `tools/libs/` 已带离线依赖，不联网也能编译；`libs/` 下的 jar 不随成品打包。

### 3. 跑客户端

把以下三个 jar 放进 `mods/`：

- `gmld/build/libs/gmld-1.0.0.jar`（使用本次构建的版本）
- `ymondf-0.4.1.jar`
- `geckolib-neoforge-1.21.1-4.9.3.jar`

**先备份世界**。建议使用独立的新世界体验序章；需要重跑序章时可执行 `/ymondf prelude reset`。具有权限的玩家可以使用 `/ymondf key status` 查看持有的凭据段。

旧命名空间迁移逻辑已包含在工程中，仍需用有代表性的 0.3.x 存档副本确认结果。

### 4. 验收

A 线已完成服务端与静态校验；客户端 54 条用例按 [A9 客户端验收执行包](docs/A9-CLIENT.md) 执行，记录格式见 [验收清单](docs/ACCEPTANCE.md)。

按 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) 逐条打勾；任何一项失败，记录：场景、坐标、复现步骤、
`logs/latest.log` 片段，提 issue。

---

## 五、协作约定

- **分支**：`main` 保持可构建；个人开发用 `feat/<topic>`、`fix/<topic>`、`asset/<topic>`。
- **提交信息**：`feat(sim): …`、`fix(client): …`、`asset(art): …`、`build: …`、`docs: …`。
- **issue 标签**：`area:code` / `area:art` / `area:audio` / `area:build` / `area:design`，
  以及 `blocked`（等上游）、`needs-decision`（要拍板）。
- **大文件**：单个文件不超过 50 MB；音频统一 `.ogg`；贴图统一 PNG（不要 PSD 源文件入库）。
- **素材授权**：所有外来素材必须在提交信息或 issue 里注明来源与许可（CC0 / 商用授权），
  不可确认来源的素材不进仓库。
- **同步节奏**：每周一次进度同步；B 线完成一项就在 issue 里贴产物路径与截图。

## 许可

本项目采用**双协议**：

| 范围 | 许可 |
| --- | --- |
| 代码（`*.java`、构建脚本 `build.gradle` / `settings.gradle` / `tools/*.ps1`、`tools/*.py` 等） | [MIT](LICENSE)（完整文本见根目录 `LICENSE`，同时保留 `LICENSE-MIT` 副本） |
| 内容（`src/main/resources/**` 下的贴图、模型、动画、音频、语言文件、数据 JSON，以及 `docs/` 中除代码片段外的文案与美术） | [CC BY-NC-SA 4.0](LICENSE-ASSETS)（署名—非商业性使用—相同方式共享） |

- 内容部分**必须署名**（Mornfire / Mornfrost Office 与来源仓库）、**不得商业使用**、**修改后须以同一许可发布**；商业授权需另行联系。
- `gmld/` 是独立的代码库，整体按 **MIT** 授权。
- 第三方组件（NeoForge、Minecraft、GeckoLib、`tools/libs/` 中的依赖等）保留其原始许可。
- 若某文件同时包含代码与文案（例如 `*.java` 内的提示文本），以所在文件的类别为准：`*.java` 按 MIT，资源与文档按 CC BY-NC-SA 4.0。

## 六、参考文档

- 设计框架：[docs/design/README.md](docs/design/README.md)（01 核心体验 → 10 碎片系统）
- 验收清单：[docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)
- 构建说明：[BUILDING.md](BUILDING.md)
- 更新日志：[ymondf-next/CHANGELOG.md](ymondf-next/CHANGELOG.md)
- 库文档：[gmld/README.md](gmld/README.md)
