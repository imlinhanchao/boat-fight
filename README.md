# 喵勒比海 · 黑糖号

双击 `index.html` 即可在浏览器离线游玩。单独复制这一个文件到其他设备也能运行。音乐从开航时开始播放，最高分保存在当前浏览器中（浏览器允许本地存储时）。

## 航海手册

- 用 WASD、方向键或拖动掌舵。主炮自动瞄准射程内最近的敌人。
- 按空格冲刺。冲刺期间无敌，撞击敌人会造成伤害。
- 按 E 雷击周围的敌人，同时清掉附近的敌方炮弹。手机上可一指掌舵，另一指点技能。
- 按 Esc 或 P 暂停。点击左下角舰炮也可以查看强化和花金币修船。按 M 切换声音。
- 捡蓝晶升级，靠近木桶获得金币和修复，开宝箱获得额外强化。可点击卡牌或按数字 1、2、3 选择。金币也可以刷新选项。
- 在四个海域各生存 45 秒，再击败深渊之王。沉船后本局强化清空。
- 每击沉一个敌人获得 10 分，剩余金币按 1 比 1 计分，通关再得 1000 分。

## 本地开发

使用 Node.js 22.13 或更高版本和 npm。首次克隆后先构建，仓库忽略生成的 HTML。

```sh
npm ci
npm run build
npm run dev
```

访问 <http://127.0.0.1:5173/>，修改源码后刷新浏览器即可重新构建。可用环境变量 `PORT` 更改端口。开发页面包含源码映射。

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 用 esbuild 内联脚本、CSS 和 MP3，生成相同的 `index.html` 和 `dist/index.html` |
| `npm run lint` | 用 ESLint 检查源码、构建脚本和测试 |
| `npm run format` | 用 Prettier 统一格式 |
| `npm test` | 测试强化逻辑和最近一次构建的离线页面 |
| `npm run check` | 顺序执行静态检查、构建和测试 |

首次运行浏览器测试前执行 `npx playwright install --only-shell chromium`。Linux 已安装 Google Chrome 时会优先使用 `/usr/bin/google-chrome`，也可以设置 `CHROME_PATH` 指定可执行文件。CI 使用 Playwright 对应版本的 Chromium。

## 扩展指南

| 模块 | 维护范围 |
| --- | --- |
| `src/main.js`、`state.js`、`game.js` | 帧循环、运行状态、每局重置、拾取和波次推进 |
| `src/world.js`、`combat.js` | 生成岛屿、敌人和战利品，处理移动、技能、碰撞与伤害 |
| `src/upgrades.js` | 强化定义、珍稀概率、刷新和等级限制 |
| `src/canvas.js`、`pixels.js`、`art.js`、`ocean.js`、`render.js` | 像素绘图、精灵、天气、场景和小地图 |
| `src/input.js`、`menu.js`、`ui.js`、`hud.js` | 键鼠与触屏输入、弹窗、图标和状态栏 |
| `src/page.html`、`style.css` | 页面模板和响应式布局，保留模板中的 STYLE 和 SCRIPT 注释 |
| `src/audio.js`、`sound/` | 音频加载与播放。Sound 生成的原始素材保存在 `sound/originals/` |

新增强化时，在 `upgrades.js` 注册唯一的 `id`、名称、描述和等级上限。一次性效果通过 `apply(player, heal)` 实现，持续效果可以在战斗逻辑中读取 `mod(id)`。在 `menu.js` 的 `upgradeArt` 中补充图标，并在 `tests/upgrades.test.js` 中验证效果。

## GitHub Pages

首次发布前，在 GitHub 仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。参见 [GitHub Pages 自定义工作流说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

[Pages 工作流](.github/workflows/pages.yml) 对分支推送和拉取请求执行检查。推送到默认分支或在默认分支手动运行工作流时，检查通过后会发布 `dist/`。部署任务关联 `github-pages` 环境，成功后可在 Actions 运行页面查看站点链接。无需提交构建产物或维护单独的发布分支。
