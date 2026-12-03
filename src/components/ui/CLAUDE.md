# components/ui/

> L2 | 父级: ../CLAUDE.md

Canvas 外的 DOM 游戏 HUD，使用 Tailwind CSS v4；不再依赖 `@react-three/uikit`。
根节点固定全屏并保持 `pointer-events-none`，点击继续落到 canvas；唯一例外是 `pause-menu.tsx`
的全屏遮罩，它显式 `pointer-events-auto`，负责 Resume 与灵敏度调节。遥测在 Canvas 内经
`telemetry-bridge.tsx` 以 10Hz 写入外部 store，DOM 侧只订阅快照。

成员清单

- `copy.ts`: HUD、暂停菜单、加载遮罩的中英文文案唯一来源；包含 `boot/preloadAssets/awaitSceneReady/enterGame` 等加载阶段文案，不再派生字体字符集。
- `use-telemetry.ts`: `HudTelemetry` 外部 store 与 `useHudTelemetry` DOM 订阅 hook；同值快照不触发渲染。
- `telemetry-bridge.tsx`: Canvas 内的采样桥；用 `useFrame` 读 Koota / pointer lock / FPS，10Hz 调用 `setHudTelemetry`，渲染 null。
- `panels.tsx`: DOM/Tailwind 展示原语 `Panel / BiText / KeyCap / HudButton` 与四块面板 `BrandPanel / StatusPanel / SpeedPanel / ControlsPanel`、`Crosshair`。
- `pause-menu.tsx`: 暂停覆盖层，仅在 pointer-lock 相态为 `paused` 时挂载；Resume 调用 `requestPointerLock`，灵敏度按钮读写 `src/settings.ts`。
- `hud.tsx`: HUD 入口，固定全屏 flex 布局组合顶部/中部/底部三行并叠加暂停层；不进入 Suspense。

规则

- 颜色 token 只在 `src/styles.css` 的 `@theme` 定义（`--color-hud-*`）；组件使用 `bg-hud-panel`、`text-hud-accent` 等工具类，禁止复制色值。
- HUD 使用系统字体，不加载字体子集；改文案不需要离线字体步骤。
- DOM HUD 不得调用 `useFrame` / `useThree`；所有实时数据经 `use-telemetry.ts` 的 store 传递。
- 除暂停菜单外，HUD 子树保持不可交互；新增可点击控件必须放在 `pointer-events-auto` 容器里，避免吞掉 Pointer Lock 手势。
- 层级：HUD `z-10`、`LoadingOverlay` `z-20`、暂停遮罩 `z-30`；暂停遮罩位于 HUD 的 stacking context 内，仍低于加载遮罩。
- ESC 语义归 `src/pointer-lock.ts` 所有，UI 层不要自行监听 ESC。
- 改 HUD 后跑 `npm run lint && npm run typecheck && npm run build`；涉及 Resume/灵敏度等交互时按 `.claude/references/verification.md` 做 CDP 运行态检查。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
