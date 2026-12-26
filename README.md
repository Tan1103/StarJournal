# 星绪 · StarJournal

给今天的心情点一颗星。星绪是一款为小米手环 10 Pro 设计的离线心情日记，使用 Xiaomi Vela，适配 336 × 480 竖屏。

**星绪 0.7.3** · [AstroBox 投稿记录](https://github.com/AstralSightStudios/AstroBox-Repo/pull/3593) · [封面](docs/screenshots/0.7.3/cover.png) · [反馈问题](https://github.com/Tan1103/StarJournal/issues)

| 本月星空 | 今日心情 | 回忆 |
| :---: | :---: | :---: |
| ![本月星空](docs/screenshots/0.7.3/01-sky.png) | ![今日心情](docs/screenshots/0.7.3/02-today.png) | ![回忆](docs/screenshots/0.7.3/06-hub.png) |
| 月度统计 | 心情日历 | 年度银河 |
| :---: | :---: | :---: |
| ![月度统计](docs/screenshots/0.7.3/03-stats.png) | ![心情日历](docs/screenshots/0.7.3/04-calendar.png) | ![年度银河](docs/screenshots/0.7.3/05-year.png) |

截图来自 0.7.3 版 Vela 模拟器，尚未完成真机验证。AstroBox 送审包使用独立发布证书，旧版 GitHub 调试包可能无法直接覆盖安装。卸载会清除本地记录，请先留存重要数据。

## 怎样记录（0.7.3）

1. 打开应用先看本月星空。连续记录的日期会连成线，星星大小表示心情强度。点击星星不会编辑。点年月进入年度银河，点左右箭头切换月份。查看历史月份时，上滑先回到本月。
2. 从本月星空上滑进入今日心情。点记录或修改按钮选择心情、强度和特别日标记，保存后星球会飞回星空。只有这里能修改当天的心情。
3. 从今日心情再上滑进入回忆。日历和特别日收藏只提供查看，包括今天的记录。月度统计可按心情筛选日期。特别日可以切换年份，用底部箭头翻页，也可上滑到下一页。

在星空、今日心情、回忆三个一级页面右滑退出应用。在其他页面右滑或下滑逐级返回。例如，从月度统计进入筛选日历，再打开某天的回忆，连续右滑会依次返回筛选日历、月度统计和回忆。离开编辑页会取消未保存的修改。长按星空页顶部的年月也可以直接退出应用。

记录按设备本地日期分月保存在 `system.storage`。应用不联网，无账号或云备份。卸载应用或清除数据可能导致记录丢失。模拟器和手环的记录相互独立。

## 本地运行

当前版本 **0.7.3**，包名 `com.tzh.starjournal`。开发环境为 macOS、Node.js 24、npm 11 和 [AIoT-toolkit](https://iot.mi.com/vela/quickapp/zh/tools/toolkit/start.html) 2.0.5。

```sh
npm ci
npm test
npm run build
```

调试包生成在 `dist/`。首次使用模拟器时，运行以下命令并选择 `Vela_Band10Pro`。

```sh
npm run setup:emulator
npm start
```

启动脚本会复制当前源码到临时目录。修改代码后，请退出并重新启动。当前版本已在模拟器上验证，尚未完成真机兼容性测试。请勿用调试签名正式发布。

[查看 0.7.2 模拟器性能记录](docs/performance-0.7.2.md)

正式打包时，将自己的发布证书和私钥分别放在 `sign/release/certificate.pem` 和 `sign/release/private.pem`，再运行 `npm run release`。请安全备份签名文件，后续版本沿用同一证书，不要提交私钥。

## 参与开发

- `src/pages/index/index.ux` 包含页面、日期导航和本地存储逻辑。
- `scripts/test.cjs` 使用模拟时钟和存储检查日期边界、读写失败、动画和导航。
- `npm run art` 可重新生成星球、光点和星图坐标。首次运行 `npm ci` 时会自动补齐缺失的图片，不覆盖现有图片。如果禁用了安装脚本，请先执行 `npm run prepare`。
- 可选的 `npm run scenes` 使用 macOS 的 sips。请自备 1049 × 1499 像素的四季拼图，存为 `design/四季.png`，按左上、右上、左下、右下排列春夏秋冬。仓库不含原始拼图。

欢迎提交 Issue 或 Pull Request。反馈问题时请写明设备型号、系统版本、复现步骤和实际表现。截图请使用测试数据，避免公开个人心情记录。

## 许可

项目代码按 [GNU GPL 第 3 版](LICENSE)（GPL-3.0-only）发布。图片、图标、背景和截图单独保留权利，详见[素材使用说明](ASSETS.md)。第三方依赖遵循各自的许可证。
