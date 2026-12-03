# 验证配方

## 分层门

| 命令 | 证明什么 | 典型失败 |
| --- | --- | --- |
| `npm run lint` | ESLint flat config：TS/TSX + React hooks + react-refresh；`electron/**/*.cjs` 单独按 Node/CJS 检查 | 未使用变量、hooks 依赖、refresh 边界 |
| `npm run typecheck` | `tsc --noEmit --incremental false`（只含 `src`） | 类型收窄、Koota 泛型、未使用局部变量 |
| `npm run build` | Tailwind + Vite 生产构建（`assetsInlineLimit: 0`） | 打包期 import/资源错误、缺失的 Tailwind token |

- 一次跑全：`/verify` 技能，或 `npm run lint && npm run typecheck && npm run build`。
- 报告完成时必须给出实际命令与输出（或截图）；只说“通过了”不构成证据。
- `Stop` hook 每次回合结束都会跑 typecheck；它只保证类型，不保证 lint 和构建。

## 运行态（Web）

```bash
npm run dev   # http://localhost:5173
```

- 飞行：点击画布锁定鼠标，W/S/A/D/Q/R/Space，Esc 暂停。
- 暂停后 2 秒内速度应保持不变（运动冻结）；恢复后速度按阻尼继续衰减。
- HUD 是 Canvas 外的 DOM 覆盖层：确认四角面板与准星可见、鼠标可以穿过 HUD 点击画布、暂停菜单按钮可点击而遮罩空白处不会恢复飞行。
- 改相态/输入后确认菜单打开时按 W 不会恢复飞行。

## Electron 冒烟（CDP）

Electron 窗口必须在前台且聚焦，否则 rAF 会被节流到 0–4 FPS，遥测更新和截图会误判 HUD 消失。

```bash
npm run build
npx electron . --remote-debugging-port=9335   # 另开终端
osascript -e 'tell application "Electron" to activate'
```

用 CDP 连 `http://127.0.0.1:9335/json/list`，`Runtime.evaluate` 读状态、`Page.captureScreenshot` 截图、`Input.dispatchKeyEvent` 发键。要点：

- 先 `Page.bringToFront`，再在 macOS 前台激活，等 ≥3 秒截第一张图。
- 合成 CDP 点击没有用户激活（user activation），**无法**获得真实 Pointer Lock。验证相态时可在页面内临时覆盖 `document.pointerLockElement` getter 并派发 `pointerlockchange`；这只是测试替身，绝不能进产品代码。
- 检查 console 与 `Runtime.exceptionThrown`，重点看 CSP violation、资源 404。
- 结束后 `pkill -f "Electron.app/Contents/MacOS/Electron"`，避免残留进程占端口。

## 什么时候运行态检查是必须的

- 改了 `src/systems/**`、`src/frameloop.ts`、`src/pointer-lock.ts`（运动是否冻结、相态是否泄漏）。
- 改了 HUD 布局、Tailwind token 或 `LoadingOverlay`（点击穿透、层级、加载/错误/重试）。
- 改了 `electron/**`、CSP、MIME（生产协议链路）。
- 纯类型/常量重构且构建通过时，可以只跑分层门。
