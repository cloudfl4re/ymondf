# 幕间角色与场地

[返回 B 线交接](B-INTERLUDE.md) · [几何](../ymondf-next/src/main/resources/assets/ymondf/geo/) · [贴图](../ymondf-next/src/main/resources/assets/ymondf/textures/entity/) · [骨骼动画](../ymondf-next/src/main/resources/assets/ymondf/animations/) · [NBT](../ymondf-next/src/main/resources/data/ymondf/structure/interlude/)

## B-i1 角色

![四个角色的记录动作](art/interlude/cast.png)

[查看十二段动作的同步预览](art/interlude/cycles.webp)。每段在预览中走完同一轮，右下角标出游戏资源里的实际时长。

四套 GeckoLib 资源的文件名分别为 `geo/<id>.geo.json`、`animations/<id>.animation.json` 和 `textures/entity/<id>.png`，与[当前精英渲染器](../ymondf-next/src/main/java/com/mornfire/ymondf/client/EliteGeoRenderer.java)的资源路径相同。沿用每格 16 像素的密度，图集是 128 × 128。下表尺寸包含头饰，取静态几何的最高点，脚下为 0。三助祭资源 ID 沿用[设计 12 的声源 ID](design/12-三助祭.md)。尺寸和二形态资源名暂定，A-i6 尚未指定实体碰撞箱。

| 角色 | 资源 ID | 外观识别 | 面数 | 最高点（格） | 待机 / 说话 / 记录（秒） |
| --- | --- | --- | ---: | ---: | --- |
| 启 · 见习记录员 | `acolyte_qi` | 赭色短帽、侧签、背负磁带盒 | 174 | 2.06 | 5.2 / 2.8 / 3.6 |
| 录 · 助祭 | `acolyte_lu` | 青色披肩、金色半环与两枚坠饰 | 192 | 2.46 | 6 / 3.2 / 4.2 |
| 封 · 灰袍书记 | `acolyte_feng` | 灰袍、额签、背后的双卷轴 | 192 | 2.25 | 7 / 3.8 / 5.2 |
| 命名者二形态 | `namer_second` | 封的灰袍配上命名者的紫金、名签和笔，头后金环收成菱形 | 198 | 3.13 | 6.4 / 3.6 / 4.8 |

动作名依次为 `idle`、`talk`、`record`，三段都可循环。说话动作控制口部、头部与手腕，记录动作带动笔尖在纸面移动。命名者二形态为幕间出场差分，原有 `namer` 战斗动作和文件保持原样。A 线切换到二形态时需同步选择对应的模型、动画和贴图。

## B-i5 记录室与穹顶走廊

[设计 11](design/11-幕间-从无风到原件.md)把审听安排在赶路途中，未给出场地坐标。这里按[分工表](INTERLUDE.md)将两套场地做成独立演出布景，供手动放置与拍摄。没有设置维度 ID、剧情触发器或强制传送。

![主世界记录室，见习记录员在桌后，灰袍书记在侧架旁](art/interlude/room.png)

![幕间穹顶走廊，助祭在近处，命名者在廊尾](art/interlude/walk.png)

场景图和影片沿用设定发布前的试拍造型，最新灰袍配色见页首角色表和动作预览。

原生 Minecraft 1.21.1 结构，DataVersion 3955，无实体。主世界用云杉木、凝灰岩砖、涂蜡铜和赭黄蛙明灯，幕间用诡异木、深板岩、氧化铜和海晶灯。书架和音符盒组成磁带架。预览里的转动卷轴、手稿、演员与灯光为离线拍摄布景，NBT 内保留桌面和站位。

| 分组 | 记录室 | 走廊 |
| --- | --- | --- |
| 主世界 | [overworld/record_room](../ymondf-next/src/main/resources/data/ymondf/structure/interlude/overworld/record_room.nbt) | [overworld/vaulted_walk](../ymondf-next/src/main/resources/data/ymondf/structure/interlude/overworld/vaulted_walk.nbt) |
| 幕间 | [between/record_room](../ymondf-next/src/main/resources/data/ymondf/structure/interlude/between/record_room.nbt) | [between/vaulted_walk](../ymondf-next/src/main/resources/data/ymondf/structure/interlude/between/vaulted_walk.nbt) |
| 尺寸 X × Y × Z | 23 × 14 × 23 | 17 × 16 × 33 |
| 相对 O 的最小角 | −11, −2, −11 | −8, −2, +12 |

### 放置

O 为记录室地面中轴上的整数方块坐标，脚底高度为 O.y。正 X 向东，正 Z 向南。走廊与记录室南口对接。模板含空气，放置会替换范围内的方块。以下两组示例在空白场地相隔 64 格，可在同一个维度看两套，不会触碰项目的三站、井和通道。

主世界示例 O = (0, 112, 0)。

```mcfunction
/place template ymondf:interlude/overworld/record_room -11 110 -11
/place template ymondf:interlude/overworld/vaulted_walk -8 110 12
```

幕间示例 O = (64, 112, 0)。

```mcfunction
/place template ymondf:interlude/between/record_room 53 110 -11
/place template ymondf:interlude/between/vaulted_walk 56 110 12
```

### 三处演出点

以 O 所在方块的地面中心 C = (O.x + 0.5, O.y, O.z + 0.5) 为基准，下表均为相对 C 的偏移。镜头列是镜头本身的位置，无需再加玩家眼高。两套场景共享同一套偏移。

| 点位 | 演员脚底 | 建议镜头 | 看向 | 垂直视场角 |
| --- | --- | --- | --- | ---: |
| 记录台 | 0, 0, −1 | −3.18, 2.86, −7.80 | 0, 1.72, −1 | 49° |
| 廊口 | 0, 0, 19 | 2.33, 2.41, 13.55 | 0, 1.81, 19 | 57° |
| 廊尾 | 0, 0, 37 | −2.87, 1.49, 32.95 | 0, 2.30, 37 | 43° |

两套 NBT 的三个点位都在雕纹方块上，向上至少四格为空气。按上述六条视线取样，未穿过实体方块。方块名已对照 1.21.1 客户端资源，模型已核对面数、骨骼引用、图集范围和循环端点。本文图片由 NBT 与模型离线渲染。实际放置、GeckoLib 客户端播放和穿模检查留待游戏接入后确认。
