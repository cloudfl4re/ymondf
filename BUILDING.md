# 构建说明

本仓库同时包含两个工程：

- `gmld/` —— 前置库（NeoForge 模组，modId `gmld`）
- `ymondf-next/` —— 主模组（0.4.0-dev）

构建有两条路：**离线构建链**（推荐，本仓库自带依赖）和 **Gradle**（有网络/有缓存时）。

## 一、离线构建（tools/build.ps1）

本机网络无法访问 Maven，Gradle 的 ModDevGradle 插件与依赖解析不了，因此主路径是
`tools/build.ps1`：直接用 `javac` 编译、用 `jar` 打包，不经过 Gradle。仓库里已经带了整套离线依赖。

### 前置

- JDK 21（`javac`、`jar`、`java` 在 PATH 上）
- Windows PowerShell 5.1（`pwsh` 7 亦可，但脚本按 5.1 语法写的）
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
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\build.ps1 -Project all -Package

# 只编/只打某一个
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\build.ps1 -Project gmld -Package
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\build.ps1 -Project ymondf-next -Package

# 只编译不打包
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\build.ps1 -Project ymondf-next
```

- 不带 `-Package` 只编译，class 产物在 `build/classes/java/main`；
  带 `-Package` 出 `build/libs/<mod_id>-<mod_version>.jar`。
- 中间文件都在 `.tmp/`：编译桩、重写 AT 后的 MC jar、源码清单与 classpath 清单，可随时删除。
- 打包时资源取自 `src/main/resources`，`META-INF/neoforge.mods.toml` 里的 `${mod_*}`
  占位符按各自 `gradle.properties` 展开。
- 脚本会先编译 stubs，再把 `gmld` 与 `ymondf-next` 的 `accesstransformer.cfg` 合并应用到 MC jar，
  最后编译工程并打包。

### 已验证的结果（2026-12-12）

| 工程 | 源码 | class | 产物 |
| --- | --- | --- | --- |
| gmld | 94 | 140 | `gmld/build/libs/gmld-1.0.0.jar`（1.32 MB） |
| ymondf-next | 218 | 339 | `ymondf-next/build/libs/ymondf-0.4.0-dev.jar`（111.51 MB，4267 entries） |

### 注意事项

- jar 包内不含 stub 类；`TextureAtlas`、`Camera` 的 AT 已写入打补丁后的 MC jar，
  否则会报「无法将 setPosition 应用到给定类型」这类错误。
- 中文源码必须带 `-encoding UTF-8`；脚本生成的清单文件必须是 UTF-8 **无 BOM**。
- 打包只复制 `src/main/resources`，不包含 `libs/`、`build/`、`.tmp/`、运行目录。
- 尚未在真实客户端里做逐项验收：目前只验证了编译、打包与 jar 内容静态检查。
  实机验收按 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) 跑。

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

> 本机之所以默认走离线链，是因为 Maven 不可达；换到有网机器上，Gradle 路径同样可用。
> 两种方式产物一致（都是 `<mod_id>-<mod_version>.jar`）。

## 三、运行

1. 准备 NeoForge 21.1.x 客户端（或专用服务端）。
2. 把三个 jar 放进 `mods/`：
   - `gmld-1.0.0.jar`
   - `ymondf-0.4.0-dev.jar`
   - `geckolib-neoforge-1.21.1-4.9.3.jar`
3. **先备份世界**，再进入。
4. 序章重置命令：`/ymondf prelude reset`。

0.4.0 首次进入世界会自动迁移旧进度（`sqdclib:*` / 过渡期 `gmdlib:*` → `gmld:*`），无需手动处理。

## 四、排错

| 现象 | 原因 / 处理 |
| --- | --- |
| `javac` 报「无法将 setPosition 应用到给定类型」 | AT 没应用：删除 `.tmp/mc-at.jar` 后重跑 |
| 中文乱码 / 编译报非法字符 | 源文件不是 UTF-8，或清单文件带 BOM |
| `Could not resolve plugin artifact` | 走的是 Gradle 且无网：改用离线链 |
| 启动缺 `gmld` / `geckolib` | `mods/` 里少了依赖 jar |
| 客户端崩溃（mixins/AT 相关） | 记录 `logs/latest.log`，检查 AT 与 NeoForge 版本 21.1.267 |
