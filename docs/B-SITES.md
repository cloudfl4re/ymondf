# 三站、井与通道的放置坐标

[返回 B 线交接](B-LINE.md) · [十个结构文件](../ymondf-next/src/main/resources/data/ymondf/structure/) · [演出设计](design/05-关键场景演出.md) · [现有镜像区域](../ymondf-next/src/main/resources/data/ymondf/world/mirror_regions.json)

![三座核对点、井和通道的结构剖面](art/sites.png)

## 坐标系

按 Minecraft 1.21.1 的单数目录 `data/ymondf/structure/` 提供压缩 NBT，DataVersion 3955。模板只引用原版方块，无实体。尺寸按 X、Y、Z 排列，+X 向东、+Z 向南。每座站和井各有一个独立的整数锚点 O。通道共用井的 O，两个模板相邻。下表均表示 O 的偏移，给 `/place template` 的坐标是**最小角**。

| 场景 | 主模板 | 镜像模板 | 尺寸 | 最小角偏移 | 初始搜索中心 X, Z |
| --- | --- | --- | --- | --- | --- |
| 林地核对点 | `station_a` | `station_a_mirrored` | 25 × 12 × 25 | −12, −6, −12 | 280, −260 |
| 水岸核对点 | `station_b` | `station_b_mirrored` | 25 × 12 × 25 | −12, −6, −12 | 340, 300 |
| 石室核对点 | `station_c` | `station_c_mirrored` | 25 × 12 × 25 | −12, −6, −12 | −320, 120 |
| 井 | `well` | `well_mirrored` | 15 × 15 × 15 | −7, −11, −7 | 420, −380 |
| 通道深处 | `passage` | `passage_mirrored` | 25 × 10 × 31 | −12, −15, +8 | 同井 |

现有 [SiteData](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/world/SiteData.java) 会依地形调整选址。接入时读取存档的实际锚点。手动放模板不会登记 `SiteData`，也不会生成剧情 NPC、宝箱、掉落或触发剧情。下方实机放置坐标另选了空地。

## 实机放置示例

命令会写入整块场地，含清空室内的空气方块。请只在已备份的独立世界中使用，先让相应区块加载。要从客户端输入命令需加前导斜杠。以下是专服控制台原始参数，十条均收到 `Loaded template` 回显。

```mcfunction
place template ymondf:station_a 100 100 100
place template ymondf:station_b 132 100 100
place template ymondf:station_c 164 100 100
place template ymondf:station_a_mirrored 100 100 140
place template ymondf:station_b_mirrored 132 100 140
place template ymondf:station_c_mirrored 164 100 140
place template ymondf:well 105 95 200
place template ymondf:passage 100 91 215
place template ymondf:well_mirrored 145 95 200
place template ymondf:passage_mirrored 140 91 215
```

| 林地 | 水岸 | 石室 |
| --- | --- | --- |
| ![林地实景](art/station-in-game.png) | ![水岸实景](art/station-b-in-game.png) | ![石室实景](art/station-c-in-game.png) |

## 从三站入口到挡墙

三站共享一条南北轴线。林地以树干和苔石为标志，水岸沿两侧水沟铺栈桥，石室保留顶光和侧面晶簇。镜像版翻转 X，保留入口方向，交换冷暖材质。每站两边各有七根柱。示例站点中心 X 依次为 112、144、176，地面脚部 Y 为 106，Z 为 112 或 152。

| 位置 | 相对坐标 | 说明 |
| --- | --- | --- |
| 入口 | (0, 0, 11) | 从南侧朝北进入，门楣在 Z=10 |
| 低处 | (0, −2, 0) | 中心凿纹砖在 Y=−3，前后及两侧都有踏步 |
| 挡墙 | X=−5…5，Z=−6…−4 | 正面凿纹标在 (0, 1, −4)，绕行两侧到背面 |
| 墙后 | (0, 0, −9) | 书架中标在 (0, 1, −10)，可作为档案交互参照 |

[林地镜像实景](art/station-mirror-in-game.png) · [原生核对点木屋](art/station-native.png)

## 从井口到深厅

以井心地面为 O。正向示例 O = (112, 106, 207)，镜像示例 O = (152, 106, 207)。沿 +Z 出井底，通道由五级落差过渡到深厅。井不翻 X，镜像通道翻 X，二者保持可接合的中心线。镜像水面用冰。

| 位置 | 相对坐标 | 说明 |
| --- | --- | --- |
| 井筒 | X、Z 各 −1…1 | 净空 3 × 3，底砖 Y=−11，底砖上表面 Y=−10，井深 10 格 |
| 水面与石台 | (0.5, −9, 0.5)、(0.5, −9, 2.5) | Y=−10 单层水源，石台与水面标高相同 |
| 双嵌座 | (±2, −9, 3) | 铜块占位，通向深处的门在 Z=7 |
| 梯道 | (0, −9…−1, 5) | 沿井口南侧回地表，两侧可绕行 |
| 下行段 | X=−2…2，Z=8…13 | 脚部 Y 从 −9 递减到 −14 |
| 深厅 | (0.5, −14, 26.5) | 地面同心铜环，左右各七根立柱 |
| 五件嵌座 | (0, −14, 30) | 五枚背板标记在 Y=−13，Z=32，X=−4、−2、0、2、4 |

| 井底石台 | 井内望月 |
| --- | --- |
| ![井底水面](art/well-in-game.png) | ![井口居中的月亮](art/moon-in-game.png) |
| 正向深厅 | 镜像深厅 |
| ![通道深处](art/passage-in-game.png) | ![通道镜像](art/mirror-in-game.png) |

## 井中月镜头交接

[设计 05](design/05-关键场景演出.md) 中的 Y 指水面，取 O.y − 9。下表按正向示例换算，Y=97。相机坐标指镜头中心，传送玩家则使用脚部坐标。示例采用晴天、午夜、静止天时。改动世界时间会影响同服其他玩家。

| tick | 设计镜头换算后的 XYZ | 设计 yaw / pitch / FOV | 现场观察与建议 |
| --- | --- | --- | --- |
| 0 | 112.5, 98.2, 210.2 | 0 / 32 / 68 | 水心在北，起镜建议朝 180° |
| 60 | 112.5, 97.6, 209.6 | 0 / 14 / 62 | 继续面向北，避免背向水面 |
| 200 | 112.5, 97.5, 209.2 | 0 / 8 / 58 | 玩家在石台上朝 180°、俯角 36° 可见水面 |
| 260 | 113.6, 97.9, 208.6 | 38 / 4 / 56 | 向西北转，建议以水心为目标重新计算 yaw |
| 360 | 112.5, 103.0, 208.4 | 20 / −28 / 70 | 向井轴靠拢，避免近处井壁遮挡 |
| 430 | 112.5, 108.5, 208.2 | 0 / −40 / 76 | 此高度已高出井口。需保留井框时把镜头放回井内，沿井轴正上看 |
| 500 | 112.5, 109.0, 207.5 | 0 / −6 / 70 | 可作为穿出井后的视角 |
| 620 | 112.5, 98.4, 209.8 | 0 / 6 / 68 | 回到南侧，朝向水心 |

实拍用 `tp ArchiveGuest 112.5 97 209.5 180 36` 观察水面，`tp ArchiveGuest 112.5 97 207.5 180 -90` 从井内看月亮。后者是井口居中的取景依据。要复现该构图，可将相机固定在 (112.5, 98.62, 207.5) 朝天，镜头高度是按站立眼高估算。静帧只能证明构图，完整插值与 tick 470 的 `well_open` 仍需 A6 接入。

## 生成器与镜像边界

- [StationBuilder](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/prelude/StationBuilder.java) 当前会建木屋与地下室，原生 NPC 和战利品有独立定位。接入模板时需一并迁移，避免放置空气时清掉旧箱子。
- [WellBuilder](../ymondf-next/src/main/java/com/mornfire/ymondf/mc/world/WellBuilder.java) 仍以 −7 的凿纹砖识别旧井，井上有屋顶。[原生井实景](art/well-look.png) 与本页露天模板分别保留。A6 需在换井时同步识别标记和水面高度。
- A8 三站包围盒吻合模板。现有 `well_shaft` 仅覆盖 X、Z=−10…9 和 Y=−16…−1，井沿及深厅大部在外。十个预制模板可独立放置。A8 动态换皮有自己的映射和快照，不能据静态镜像推断回滚已完成。
- 实机切换镜像时，两个玩家能看到相同的世界标记，但状态命令没有列出区域。`IndexFiles` 缺少 `world/mirror_regions` 的登记。详见[双人记录第 33 项](B-LINE.md#战斗与双人)。
