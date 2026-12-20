# 星绪 · StarJournal

给今天的心情点一颗星。星绪是一款为小米手环 10 Pro 设计的离线心情日记，使用 Xiaomi Vela，适配 336 × 480 竖屏。

**[直接下载星绪 0.5.1（RPK · 调试签名）](https://github.com/Tan1103/StarJournal/releases/download/v0.5.1/com.tzh.starjournal.debug.0.5.1.rpk)**　·　[版本说明与校验值](https://github.com/Tan1103/StarJournal/releases/tag/v0.5.1)　·　[反馈问题](https://github.com/Tan1103/StarJournal/issues)

已通过 Vela 模拟器验证，尚未完成真机兼容性测试。旧版用户请优先覆盖安装，卸载可能清除本地记录。

| 今日 | 记录心情 | 星空 |
| :---: | :---: | :---: |
| ![等待记录的月牙](docs/screenshots/today050.png) | ![八种心情和强度选择](docs/screenshots/pick050.png) | ![十二月的心情星图](docs/screenshots/sky051.png) |
| 日历 | 回忆 | 年度银河 |
| ![按日期补记](docs/screenshots/days051.png) | ![七天记录和当月统计](docs/screenshots/review051.png) | ![按月查看年度记录](docs/screenshots/year051.png) |

截图来自 Vela 模拟器，使用演示记录。安装包不含预填数据。

## 怎样记录

1. 在「今日」点月牙，选一种心情，再点「点亮星星」。强度默认为适中，点星标可收藏特别日。再次记录会更新当天的心情。
2. 打开「星空」看这个月的星座。连续记录的日期会连成线，星星大小表示心情强度。漏记了可以打开日历补记。
3. 在「回忆」查看当月心情分布。点某种心情，可在日历中找到对应日期。点年月进入「年度银河」，选择其他月份。

记录按设备本地日期分月保存在 `system.storage`。应用不联网，无账号或云备份。卸载应用或清除数据可能导致记录丢失。模拟器和手环的记录相互独立。

## 本地运行

当前版本 **0.5.1**，包名 `com.tzh.starjournal`。开发环境为 macOS、Node.js 24、npm 11 和 [AIoT-toolkit](https://iot.mi.com/vela/quickapp/zh/tools/toolkit/start.html) 2.0.5。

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

## 参与开发

- `src/pages/index/index.ux` 包含页面、日期导航和本地存储逻辑。
- `scripts/test.cjs` 使用模拟时钟和存储检查日期边界、读写失败、动画和导航。
- `npm run art` 可重新生成星球、光点和星图坐标。首次运行 `npm ci` 时会自动补齐缺失的图片，不覆盖现有图片。如果禁用了安装脚本，请先执行 `npm run prepare`。
- 可选的 `npm run scenes` 使用 macOS 的 sips。请自备 1049 × 1499 像素的四季拼图，存为 `design/四季.png`，按左上、右上、左下、右下排列春夏秋冬。仓库不含原始拼图。

欢迎提交 Issue 或 Pull Request。反馈问题时请写明设备型号、系统版本、复现步骤和实际表现。截图请使用测试数据，避免公开个人心情记录。

## 许可

项目代码按 [GNU GPL 第 3 版](LICENSE)（GPL-3.0-only）发布。图片、图标、背景和截图单独保留权利，详见[素材使用说明](ASSETS.md)。第三方依赖遵循各自的许可证。
