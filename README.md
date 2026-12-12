# Ymondf

> 一个 Minecraft 1.21.1 NeoForge 叙事冒险模组。
> 玩家不是英雄，而是一个**接收端**：一份不该存在的档案找到了你，里面写着还没发生的事。
> 这是「九加一」结构的第一站——**Yesod**（基础 / 连接 / 梦）。

- 当前分支内容对应 **0.4.0-dev**（对 0.3.x 的内部重写，玩法与内容沿用）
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
│  └─ ACCEPTANCE.md           ← 验收清单（逐条可勾，B 线照着跑）
├─ gmld/                      ← 前置库源码（MIT；modId=gmld，版本 1.0.0）
├─ ymondf-next/               ← 主模组 0.4.0-dev（分层重写后的本体）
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

## 二、现状（2026-12-12）

### 已经有的

- **0.3.x 的内容全部在**：200+ 页档案残页（117–316 重写）、10 段幕间对话（80 句）、
  6 种语言、400 条配音、风战与月战、25 段剧情演出、序章闭环、碎片掉落与归档。
- **0.4.0-dev 代码重写完成**：`sim` 层数据化，剧情链/条件/动作/任务/档案/碎片全部改为数据驱动；
  离线编译打包通过（218 个源文件 → 339 个 class → `ymondf-0.4.0-dev.jar` 111.51 MB）；
  jar 内容做过静态检查（4267 entries，不含 stub 类）。
- **GMLD 改名完成**：`sqdclib:*` → `gmld:*`，并提供三代存档进度迁移。

### 还没有的（0.4.0 的已知缺口）

| 缺口 | 对应设计文档 | 负责线 |
| --- | --- | --- |
| 未在真实客户端里逐项验收（只过了编译与打包） | 全部 | A + B |
| 场景实体只有骨架：5 个精英、2 个 Boss 的原型存在，行为未完整接入 | 09 | A（B 出美术） |
| 井中月 / 回执两段演出的相机关键帧未实测 | 05 | A |
| 场地结构（井、3 处核对点、通道深处、镜像版）未建造 | 09 / 06 缺口 1 | B |
| BGM 与大部分音效只有声音事件，没有资源 | 06 缺口 9 | B |
| 5 段密钥、回执页、网址落地页未接入 | 04 / 08 | A + B7 |
| 碎片 12 个动作类掉落、标签、古文校对未完成 | 10 | A + B4 |
| 第三幕世界镜像化只到了引擎层：区域换皮与回滚可用，场景/剧情/新怪物未接 | 02 | A |
| 网页落地页未做（ARG 出口） | 04 / 08 | B7 |

> 一句话：**能玩的部分仍是 0.3.x 的内容，0.4.0 把“怎么装内容”重做了一遍**；
> 接下来的活是把设计文档里 05/09/10 描述的东西真正落进去。

---

## 三、任务分成两条线

### A 线：代码与框架（Mornfire 负责，持续在 `main` 推进）

| # | 任务 | 状态 | 验收标准 |
| --- | --- | --- | --- |
| A1 | 构建与工程化：离线构建链、AT 补丁、stubs、打包 | ✅ 完成 | 干净环境一条命令出 `ymondf-0.4.0-dev.jar` |
| A2 | 数据层：StoryProgress / WorldState / 条件 DSL / 动作表 | ✅ 完成 | 条件与动作全部由 JSON 驱动，无硬编码分支 |
| A3 | 序章闭环：睡觉入口 + 8 格右键核对 + 档案 10 页 | 🟡 进行中 | 新世界 40 分钟内可完整跑通序章 |
| A4 | 碎片系统：7 系列 96 篇、掉率、归档 N/72 解锁 | 🟡 部分 | 普通怪 3% / 挖掘 0.05% / 睡眠 5% 按设计；12 动作 100% 已实现；归档里程碑页（18/36/54）待做 |
| A5 | 档案与密钥：5 段密钥拼装、第 9 页凭据、终端网址 | 🟡 部分 | 第 9 页按持有部件逐段解锁 `M7K-G4T-H9D-N3R-W5S`；五枚部件的正式掉落（5 精英）待 A7 挂接 |
| A6 | 演出数据化：井中月 660 tick、回执 300 tick | 🟡 部分 | 相机关键帧实测通过，flag 时序正确 |
| A7 | 战斗：风战阶段、月相同频、精英/Boss 实体行为 | 🟡 部分 | 两 Boss + 五精英可打，不崩客户端 |
| A8 | 世界镜像化（第三幕） | 🟡 引擎完成 | `/ymondf mirror on\|off` 可写入/回滚；场景建好后通道深处可进入、可返回 |
| A9 | 实机验收：客户端/服务端全流程、存档迁移、性能 | ⬜ 未开始 | `docs/ACCEPTANCE.md` 全部通过 |
| A10 | 文档与交接：README、BUILDING、验收表持续更新 | 🟡 进行中 | 文档与代码一致 |

### B 线：内容与资产（新同事负责，按清单交付）

接手进度、资源缺口和需要 A 线确认的接口见 [B 线交接记录](docs/B-LINE.md)。

> 原则：**不改 Java 代码、不改版本号、不改构建脚本**。
> 需要新接口（新实体、新声音事件、新物品）时开 issue 交给 A 线，A 线加好骨架后再做资源。
> 所有资源放在 `ymondf-next/src/main/resources/assets/ymondf/` 对应子目录下。

| # | 任务 | 输入 | 产出 | 验收 |
| --- | --- | --- | --- | --- |
| B1 | 7 个生物模型与动画（月相、无风、守门者、报信者、命名者、原件、壳） | 09 的战斗设计、05 的演出需求 | GeckoLib `.geo.json` + `.animation.json` + 贴图（128×128） | 客户端召唤不报错、动画循环正确 |
| B2 | 物品与界面美术：5 种部件、档案袋、印章、页面、井/场地贴图 | 04 档案外观、09 部件清单 | 16×16 物品图标、256×256 界面图 | 游戏内可见、无紫黑格 |
| B3 | 场地建造：井（内径 3×3 深 10，水面井底 +1）、3 处同构核对点、通道深处、镜像版 | 05 演出坐标、09 场地 | 结构文件或建造说明 + 坐标表 | 按坐标表生成后演出可跑 |
| B4 | 音频：Boss 专属 BGM、场地环境、档案打开音效、部件拾取/井/回执音效 | 06 缺口 9、05 演出 | `.ogg`（44.1kHz）+ `sounds.json` 条目建议 | 声音事件能播放、循环点正确 |
| B5 | 本地化：6 语言（zh_cn、zh_tw、zh_hk、ja_jp、ko_kr、en_us）校对 | 现有语言文件、200 页残页、碎片古文 | 修订后的 `lang/*.json` | 无缺失 key、术语统一、繁体用字分港台 |
| B6 | 实机验收（协助）：按 `docs/ACCEPTANCE.md` 跑，截图 + 日志 | 构建出的 jar + 依赖 | 问题单（场景/坐标/复现步骤/日志） | A 线能复现并修 |
| B7 | 网页落地页（ARG 出口）：抄密钥验证 → 下一份档案 | 04 密钥规则、08 待决 | 静态页（HTTPS、无跳转、好抄） | 能验证 5 段密钥并给出回执 |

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

需要 JDK 21（`javac`/`jar`/`java` 在 PATH）和 Windows PowerShell 5.1：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\build.ps1 -Project all -Package
```

产物：

- `gmld/build/libs/gmld-1.0.0.jar`
- `ymondf-next/build/libs/ymondf-0.4.0-dev.jar`

详见 [BUILDING.md](BUILDING.md)。

### 2. 构建（有网络时）

```powershell
cd gmld; .\gradlew build
cd ..\ymondf-next; gradle build      # 或使用 IDE 导入
```

仓库里 `tools/libs/` 已带离线依赖，不联网也能编译；`libs/` 下的 jar 不随成品打包。

### 3. 跑客户端

把以下三个 jar 放进 `mods/`：

- `gmld-1.0.0.jar`
- `ymondf-0.4.0-dev.jar`
- `geckolib-neoforge-1.21.1-4.9.3.jar`

**先备份世界**。序章可用命令重置：

```
/ymondf prelude reset
```

0.4.0 首次进入世界会自动迁移 0.3.x 的剧情进度（SQDCLib/GMDLIB 时代存档也兼容）。

### 4. 验收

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

## 六、参考文档

- 设计框架：[docs/design/README.md](docs/design/README.md)（01 核心体验 → 10 碎片系统）
- 验收清单：[docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)
- 构建说明：[BUILDING.md](BUILDING.md)
- 更新日志：[ymondf-next/CHANGELOG.md](ymondf-next/CHANGELOG.md)
- 库文档：[gmld/README.md](gmld/README.md)
