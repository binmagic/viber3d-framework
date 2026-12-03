---
paths:
  - "src/components/ui/**"
  - "src/components/loading-overlay.tsx"
  - "src/styles.css"
---

# DOM / Tailwind HUD

- HUD 是 Canvas 外的 DOM 覆盖层，不是 R3F 场景内容。根节点 `pointer-events-none`，让点击继续落到 canvas；唯一可交互区域是暂停菜单遮罩（`pointer-events-auto`）。
- 颜色只在 `src/styles.css` 的 `@theme` 里定义 `--color-hud-*`，组件用 `bg-hud-panel` / `text-hud-accent` 等工具类消费。禁止在 JSX 里复制十六进制颜色或另建 `theme.ts`。
- 不加载自定义 HUD 字体：使用 Tailwind 的系统字体栈。文案变更无需重建字体子集，也不再存在 `check:font` 门。
- 遥测数据只能经 `TelemetryBridge` 在 Canvas 内以 10Hz 采样，写入 `use-telemetry.ts` 的外部 store；DOM HUD 用 `useHudTelemetry` 订阅。禁止在 Canvas 外调用 `useFrame` / `useThree`。
- `copy.ts` 是所有界面文案（HUD、暂停菜单、加载遮罩）的唯一来源；不要在组件里写用户可见字符串。
- 暂停菜单只在 `paused` 相态挂载；`Esc` 语义归 `src/pointer-lock.ts`，UI 层不得监听键盘。
- 层级约定：HUD `z-10`，`LoadingOverlay` `z-20`，暂停遮罩 `z-30`（位于 HUD 层级内，仍低于加载遮罩）。改动前后确认点击穿透与暂停按钮。
- 改 HUD 后跑 `npm run lint && npm run typecheck && npm run build`；涉及交互、Pointer Lock 或 Electron 时按 `.claude/references/verification.md` 做运行态检查。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
