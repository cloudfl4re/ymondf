# A9 实机验收 Runbook

> 本文件给能开真实客户端的人（负责人或 B6 协助者）。代码侧能编能打包，**但 0.4.1 还没在真实客户端里跑过全流程**，A9 只认这一轮实机结果。

## 一、准备

1. 客户端：Minecraft **1.21.1**，装 **NeoForge 21.1.267**（与 `gradle.properties` 一致）。
2. 把下面三个 jar 放进 `mods/`：
   - `ymondf-next/build/libs/ymondf-0.4.1.jar`（本仓库构建产物）
   - `gmld/build/libs/gmld-1.0.0.jar`
   - GeckoLib **4.9.3**（`geckolib-neoforge-1.21.1-4.9.3.jar`，仓库 `ymondf-next/libs/` 有一份）
3. 新建存档，难度 ≥ 普通，关闭「允许作弊」也可以，但验收命令需要作弊权限（`/ymondf` 均要求权限 2）。

## 二、启动自检（进游戏前）

- 日志里应有 `gmld` 与 `ymondf` 两个 mod 的加载行；无 `Missing or unsupported mandatory dependencies`。
- `logs/latest.log` 搜索 `ERROR` 与 `Missing texture`：必须为 0；已知可忽略的只有 NeoForge 自身的 optional 警告。
- 控制台执行 `/ymondf mirror status` 与 `/ymondf key status`，应返回文本而不是「未知命令」。

## 三、按 ACCEPTANCE.md 走

`docs/ACCEPTANCE.md` 共 9 组 53 条（A 启动/B 序章/C 档案/D 密钥/E 战斗/F 演出/G 镜像/H 本地化/I 性能）。建议顺序：

1. **A、B 组**先跑，确认新档能进、序章能拿档案袋、`/ymondf prelude reset` 能重来（用例 40）。
2. **C、D 组**：动态观测页（41）、里程碑页 18/36/54（42）、五段密钥拼装与回执页（19–22、45、51）。
3. **E、F 组**：月神/无风既有战、`/ymondf elite spawn`（44）、`/ymondf shell spawn`（49–52）。
4. **G 组**：双人开世界 flag `ymondf:world_mirrored`，核对三处站点与井底镜像、`/ymondf mirror restore` 回滚（26–33）。
5. **H、I 组**：六语言各切一遍、9 条新音效、挂机 TPS。

## 四、记录方式

每条用例把「待测」改成「通过 / 失败 / 阻塞」，失败按 ACCEPTANCE 末尾的模板开 issue（场景、坐标、复现、期望、实际、日志行号、截图）。日志与截图直接贴到 issue，不要只写「有 bug」。

## 五、判定

- A–F 组全通过 = 序章到壳战闭环可交付，可发 0.4.1。
- G 组通过 = 第三幕镜像化可交付。
- I 组 TPS < 19 = 先看实体数量与区块加载，再决定是否发版。

## 六、本 Runbook 之外

- 网页落地页（`web/receipt/`）尚未公开部署，A9 只验游戏内回执页文本，不验网页。
- 手柄、多人跨维度、旧存档迁移（0.3.x → 0.4.1）不在 53 条内，单独排期。
