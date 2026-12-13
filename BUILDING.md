# 构建说明

本仓库同时包含两个工程：

- `gmld/` —— 前置库（NeoForge 模组，modId `gmld`）
- `ymondf-next/` —— 主模组（0.4.0-dev）

构建有两条路：**离线构建链**（推荐，本仓库自带依赖）和 **Gradle**（有网络/有缓存时）。

## 一、离线构建（tools/build.ps1）

仓库提供离线依赖。`tools/build.ps1` 使用 `javac` 和 `jar`，可直接构建两个项目。编译依赖含 `neoforge-21.1.219-minecraft-merged.jar`。运行验收另用 Minecraft 1.21.1 / NeoForge 21.1.267。

### 前置

- JDK 21（`javac`、`jar`、`java` 在 PATH 上）
- PowerShell 7（`pwsh`）
- 无需联网

### 依赖布局

```
tools/libs/mc/        106 个 Minecraft / NeoForge / 第三方 jar（含打补丁前的 MC 合并 jar）
tools/libs/loader/    6 个 FML 加载器 jar（bus、fancymodloader、coremods、AT、mergetool、earlydisplay）
tools/libs/extra/     annotations-24.0.1.jar、asm-9.7.jar（编译 .java 工具用）
tools/mixin-stubs/    Mixin、At、Inject、CallbackInfo 的编译桩
tools/jcodec-stubs/   视频解码用到的 jcodec 类编译桩
tools/at/ApplyAT.java 把各工程 META-INF/accesstransformer.cfg 应用到 MC jar 的小工具
```

`ymondf-next/libs/` 下放 `gmld-1.0.0.jar` 与 `geckolib-neoforge-1.21.1-4.9.3.jar`，两者都不随成品打包。

### 命令

```powershell
# 两个工程一起（推荐）
pwsh -NoProfile -File .\tools\build.ps1 -Project all -Package -Clean

# 只编/只打某一个
pwsh -NoProfile -File .\tools\build.ps1 -Project gmld -Package
pwsh -NoProfile -File .\tools\build.ps1 -Project ymondf-next -Package

# 只编译不打包
pwsh -NoProfile -File .\tools\build.ps1 -Project ymondf-next
```

- 不带 `-Package` 只编译，class 产物在 `build/classes/java/main`；
  带 `-Package` 出 `build/libs/<mod_id>-<mod_version>.jar`。
- `-Clean` 会重新编译缓存的 Mixin、JCodec 桩和主类。旧版 `.tmp/stubs` 会沿用错误的 Mixin 保留策略，更新后至少执行一次上面的双工程命令。
- 离线链将中间产物写到 `.tmp/`。使用独立游戏目录时，请将世界和日志与构建中间产物分开管理。
- 打包时资源取自 `src/main/resources`，`META-INF/neoforge.mods.toml` 里的 `${mod_*}`
  占位符按各自 `gradle.properties` 展开。
- 脚本会先编译 stubs，再把 `gmld` 与 `ymondf-next` 的 `accesstransformer.cfg` 合并应用到 MC jar，
  最后编译工程并打包。

### 已验证的结果（2026-12-13）

| 工程 | 源码 | class | 产物 |
| --- | --- | --- | --- |
| gmld | 94 | 140 | `gmld/build/libs/gmld-1.0.0.jar`（约 1.32 MiB） |
| ymondf-next | 231 | 357 | `ymondf-next/build/libs/ymondf-0.4.0-dev.jar`（约 118.27 MiB） |

### 注意事项

- jar 包内不含 stub 类；`TextureAtlas`、`Camera` 的 AT 已写入打补丁后的 MC jar，
  否则会报「无法将 setPosition 应用到给定类型」这类错误。
- 中文源码必须带 `-encoding UTF-8`；脚本生成的清单文件必须是 UTF-8 **无 BOM**。
- 打包只复制 `src/main/resources`，不包含 `libs/`、`build/`、`.tmp/`、运行目录。
- 这批 JAR 在开发客户端和专服加载过，具体范围见 [B 线实机记录](docs/B-LINE.md)。未覆盖的项目仍列在 [原验收清单](docs/ACCEPTANCE.md)。

## 二、Gradle 构建（有网络时）

`gmld/` 带 Gradle Wrapper：

```powershell
cd gmld
.\gradlew build
```

`ymondf-next/` 的 `build.gradle` 使用 ModDevGradle 2.0.148；需要能访问
`maven.neoforged.net` 与 Maven Central（或已有对应 Gradle 缓存）：

```powershell
cd ymondf-next
gradle build
```

本批成品来自上面的离线构建链。Gradle 的 NeoForge 开发环境用于准备运行依赖，未对两种构建路径做产物等价性判定。

## 三、运行

1. 准备 Minecraft 1.21.1 / NeoForge 21.1.267 客户端（或专用服务端）。
2. 把三个 jar 放进 `mods/`：
   - `gmld/build/libs/gmld-1.0.0.jar`，包含断线清理。请避免使用 `ymondf-next/libs/` 中同名旧编译依赖，也不要重复放入两个版本。
   - `ymondf-0.4.0-dev.jar`
   - `geckolib-neoforge-1.21.1-4.9.3.jar`
3. **先备份世界**，再进入。
4. 建议另建独立世界体验序章。本版未注册 `/ymondf prelude reset`。

旧进度迁移路径为 `sqdclib:*` / `gmdlib:*` → `gmld:*`。本批没有用 0.3.x 原始世界验收迁移结果。

## 四、排错

| 现象 | 原因 / 处理 |
| --- | --- |
| `javac` 报「无法将 setPosition 应用到给定类型」 | AT 没应用：删除 `.tmp/mc-at.jar` 后重跑 |
| 中文乱码 / 编译报非法字符 | 源文件不是 UTF-8，或清单文件带 BOM |
| `Could not resolve plugin artifact` | 走的是 Gradle 且无网：改用离线链 |
| 启动缺 `gmld` / `geckolib` | `mods/` 里少了依赖 jar |
| `CameraMixin is missing an @Mixin annotation` | 更新离线桩后用 `-Project all -Package -Clean` 重建并替换两个 JAR |
| 客户端崩溃（mixins/AT 相关） | 记录 `logs/latest.log`，检查 AT 与 NeoForge 版本 21.1.267 |
