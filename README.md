# 黑帆商路 · Black Sail Trade Routes

[![比赛](https://make.fun/badge/best-pirate-game-20261130-1000.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000)
[![名次](https://make.fun/badge/best-pirate-game-20261130-1000/qiuxf72-stack/black-sail-trade-routes/rank.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000)
[![奖励](https://make.fun/badge/best-pirate-game-20261130-1000/qiuxf72-stack/black-sail-trade-routes/reward.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000)

余烬群岛有四处港口。用载重换取港间差价，或转动船身，让皇家舰队驶入侧舷炮的金色虚线。重货拖慢航速，增派船员可缩短装填和修补时间。遭遇追击时，最值钱的选择有时恰恰是丢掉货物。

## 开始航行

使用 Node.js 22.18 或更新版本，在仓库根目录运行 `node serve.ts`。用支持 WebGL 2 的桌面浏览器打开 `http://127.0.0.1:8080/`，点击「扬帆起航」。游戏只从本机读取静态文件，不安装前端依赖，不直接双击 HTML。

| 操作 | 用途 |
| --- | --- |
| W / S、↑ / ↓ | 逐档升降帆：停帆、半帆或满帆 |
| A / D、← / → | 左右转舵 |
| Tab、空格 | 切换目标、侧舷齐射；射程外或船首方向的目标不能自动命中 |
| E | 在锚点近旁打开商馆，买卖、招募或修理；再次按下离港 |
| R、Q | 花十金币由船员应急修补；抛弃最多三件货物，短时提速 |
| M | 静音或恢复声音 |

## 源码与交付

`game/src/gameLoop.js` 负责状态、输入与确定性摆场；`oceanRenderer.js`、`shipModels.js`、`cannonBallistics.js` 绘制海面、船模和齐射。`sailingPhysics.js`、`enemyAI.js`、`crewCargoSystem.js` 处理风力、敌舰与交易。`worldMap.js` 提供海域布局及海图；`hudController.js`、`audioSynth.js`、`seededRandom.js` 负责界面、音效及随机流。游戏只依赖随附的 Three.js r170。

`shots.json` 列出四个取景入口。截图模式首帧就绪后置 `window.__GAME_READY__`，不再推进模拟。例：`http://127.0.0.1:8080/?shot=broadside&seed=1`。

**一键实拍并构建**：开发机安装桌面 Chrome、Python 和 Python 版 Playwright 后，在根目录运行 `python -X utf8 tools/capture.py`。脚本临时启动本地服务器，生成四张 1280×720 JPEG，检查每张不大于 262144 字节，执行键位冒烟测试，再调用正式入口两次并比对全部文件的 SHA-256。输出位于 `out/`。截图工具不是游戏运行依赖。

已有真实截图时，也可在 PowerShell 执行 `$env:MAKEFUN_OUTPUT_DIR='out'; node main.ts`。输出含 `game/`、`screenshots/` 和官方函数生成的 `dossier.json`；不设置变量时默认写入 `/output`。徽章只用于本说明，不属于游戏资源。
