# YMONDF-01 移交回执

[页面入口](receipt/index.html) · [画面预览](../docs/art/receipt.png) · [游戏端凭据表](../ymondf-next/src/main/java/com/mornfire/ymondf/content/archive/CredentialSegments.java)

下载并解压整份 `receipt/`，用浏览器打开 `index.html`。所有图片、字标、脚本和样式都用相对路径。页面需要 JavaScript，可直接在 `file://` 下运行，无需 Node、网络或本地服务。

## 抄录与回执

按凭据页从左到右抄写。每段三位，填满后光标前移，空栏按退格可回到上一段。支持整串粘贴、连写、空格或横线分组，也能识别全角英数、大小写和带横线凭据内部的换行。核对失败会保留已填内容，光标定位到需要更正的一段。

核对成功后显示“已建立通道”和下一份移交单。可用系统打印对话框保存回执，或选“重新抄录”清空表单。页面不调用网络接口，不上传或持久化输入。打印件和用户自行保存的文件会保留完整凭据。

## 与 A5 对齐

从 `fa7017a` 起，游戏里的 `CredentialSegments.PARTS` 是唯一顺序及各段内容的依据。按下表取每个 `Part.segment()`，以一个 ASCII 连字符连接，结果与 `CredentialSegments.fullCode()` 一致。使用固定谜题，不依赖玩家名称、世界种子或摘要计算。客户端可查看答案，此机制只用于叙事解谜。

| 序号 | 来源 | 物品 ID | 界面图标 |
| --- | --- | --- | --- |
| 1 | 月相 | `ymondf:key_part_moon` | ![月相](receipt/assets/ymondf/key_part_moon.png) |
| 2 | 守门者 | `ymondf:key_part_gatekeeper` | ![守门者](receipt/assets/ymondf/key_part_gatekeeper.png) |
| 3 | 报信者 | `ymondf:key_part_herald` | ![报信者](receipt/assets/ymondf/key_part_herald.png) |
| 4 | 命名者 | `ymondf:key_part_namer` | ![命名者](receipt/assets/ymondf/key_part_namer.png) |
| 5 | 无风 | `ymondf:key_part_windless` | ![无风](receipt/assets/ymondf/key_part_windless.png) |

可在有命令权限的隔离世界使用 `/ymondf key grant all` 和 `/ymondf key status` 比对。游戏中凭据页目前还受 `checkpoint` 控制，屏幕页码随既有档案内容变化。未收齐时的方框不可当正文抄入。字符表为 `23456789ABCDEFGHJKMNPQRSTUVWXYZ`。

如 A5 变更，更新 [receipt.js](receipt/receipt.js) 顶部 `items` 表中的物品名和对应三字符段，保持 [languages.js](receipt/languages.js) 里六组 `parts` 的顺序一致，再从游戏物品贴图目录同步同名 PNG。页面不读取游戏安装目录。

## 静态托管

本批只交付静态文件。游戏配置项 `archive.credentialUrl` 的默认值为 `https://mornfire.github.io/ymondf/k`，这不代表站点已上线。正式发布时由项目方选定地址，在对应 HTTPS 路径原样提供 `receipt/` 的内容，保留 `assets/ymondf/` 目录。确保入口和相对路径匹配，目录型站点应将配置指向带结尾斜杠的路径或完整的 `index.html`。服务器应按 UTF-8 提供文本，允许同源 CSS、JavaScript、PNG 与 WOFF2。无需重写路由、后端或第三方服务。

在仓库根目录可以直接打包，压缩包根目录就是页面入口。

```powershell
Compress-Archive -Path .\web\receipt\* -DestinationPath .\ymondf-receipt.zip
```
