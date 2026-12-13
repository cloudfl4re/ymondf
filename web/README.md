# YMONDF-01 移交回执

[页面入口](receipt/index.html) · [画面预览](../docs/art/receipt.png) · [游戏端凭据表](../ymondf-next/src/main/java/com/mornfire/ymondf/content/archive/CredentialSegments.java)

解压完整离线包后，用浏览器打开 [web/receipt/index.html](receipt/index.html)。可直接在 `file://` 下使用，需要启用 JavaScript。网页、录音和音频均在本机处理，无需网络、端口或本地服务。

## 幕间磁带编号

在回执页选“按磁带编号查阅”，或直接打开[审听带](receipt/tapes.html)。输入 `01-001` 至 `01-012`，也可粘贴源稿 ID 如 `tape_01_010`。上一句、下一句按原稿顺序切换，查不到的编号会提示尚未收录。查带无需移交凭据，回执只传递页面语言。台词可切换简体中文、繁中台湾、繁中香港、日语、韩语和英语。

左侧选曲与右侧台词独立。点击播放后循环当前配乐，可拖动进度条。12 首为[原创配乐](../docs/tape_source/MUSIC.md)，未用合成语音替代演员。播放器读取 `../../docs/tape_source/music/`，解压时请保留 `web/` 和 `docs/` 的相对路径。

![离线查带与配乐播放器](../docs/art/interlude/tapes.png)

## 卷一录音室

打开[本机录音室](studio/index.html)，在声源下拉框选择角色，再从列表选择台词。按“开始录音”后才会请求浏览器麦克风权限。读完按“停止录音”，回听确认后下载。切换台词可以保留本页内已录的片段，重录成功会替换该句。**刷新或关闭前请下载每一条需要保留的录音。** 页面不保存个人信息，不上传录音。

使用桌面版 Chrome 或 Edge，输出为 48 kHz、单声道、16 位 PCM WAV。文件名按[分角录音单](../docs/tape_source/CASTING.md)生成，例如 `tape_01_010.wav`。录音时与话筒保持 15–20 cm，句间留 0.3 秒静音。峰值超过 -3 dBFS 时录音室会提示重录。如同一文件名已有下载，浏览器可能追加序号，交件时请保留最终采用的一份并恢复原名。

![离线录音室](../docs/art/interlude/studio.png)

## 收件与审听

收音人员打开[卷一录音审听](studio/review.html)，一次选中同批的 WAV 文件。按源稿 ID 匹配，列出缺行、重复交件和未匹配文件。页面读取 WAV 的 `fmt ` 块，核对单声道、48 kHz、16 或 24 位 PCM。文件头无法识别时会提示人工确认。

点击行号后对照原文回听。播放到结尾后可以标记“通过”。需要重录时选择“复录”并写下错读位置、噪声或截断情况。点击“导出审听单”保存 `vol_01_review.txt`。重新选择文件会开启新的一批。姓名、联系方式、演员授权文件请另行管理。

## 数据来源

三页共用 [tape-catalog.js](receipt/tape-catalog.js)，这是为离线打开而导出的静态副本。中文行序与声源使用 [vol_01.json](../docs/tape_source/vol_01.json) 和 [voices.json](../docs/tape_source/voices.json)，五语台词取自 [i18n](../docs/tape_source/i18n/)，曲名与时长取自[配乐索引](../docs/tape_source/music/index.json)。修改源稿时需同步导出网页副本。

本轮在本机 Chrome 直接打开文件，完成了回执页进入、查卷一末句、全角编号输入、切换英文、未收录编号提示、第十二卷播放、375 像素窄屏排版和返回回执页。录音页使用浏览器模拟音频输入完成第 010 句录制和回听，核对了格式和文件名。审听页导入一条模拟录音与一个未匹配文件，正确显示 11 条缺行和 1 个未匹配文件，回放后可标记通过。未使用真实演员音频。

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

## 离线打包

本次仅离线交付，未部署到公网，也未改动游戏内的 `archive.credentialUrl`。

在仓库根目录可以打包网页和母版。解压后从 `web/receipt/index.html` 或 `web/studio/index.html` 进入。

```powershell
Compress-Archive -Path .\web, .\docs, .\LICENSE-ASSETS -DestinationPath .\ymondf-offline.zip
```
