# components/
> L2 | 父级: ../CLAUDE.md

Canvas 内的 R3F 渲染器、Canvas 外的加载兜底与 DOM HUD。渲染器只把 Koota 实体桥接为 three 对象；
加载状态不在本目录定义，见 `src/loading/`。HUD 不是场景内容，而是覆盖在 Canvas 上的
DOM 层。

成员清单

- `asset-error-boundary.tsx`: Canvas 内的资源错误边界；捕获 Suspense 加载失败并写入 loading 状态机，自身渲染 null，错误 UI 由 Canvas 外的 LoadingOverlay 呈现。
- `camera-renderer.tsx`: 查询 IsCamera + Transform，挂 PerspectiveCamera 并把实例写回 Ref。
- `loading-overlay.tsx`: Canvas 外的 DOM 加载遮罩（Tailwind）；只读 loading 状态机快照，展示阶段/进度/错误并提供重试。
- `player-renderer.tsx`: 查询 IsPlayer + Transform，克隆 useGLTF 缓存 scene 后渲染，并写回 Ref/Transform。
- `postprocessing.tsx`: Bloom + SMAA 后处理组合；当前未挂载，启用前先评估性能。
- `ui/`: Canvas 外 DOM/Tailwind HUD、遥测桥与暂停菜单，见 `ui/CLAUDE.md`。

规则

- 资源 URL 一律来自 src/assets/registry.ts；不要在本目录写资源相对路径。
- 加载状态与迁移逻辑只在 src/loading/；LoadingOverlay 不得自行判断进度或推进阶段。
- 只有挂起的资源消费者进入 `app.tsx` 的 `Suspense + AssetErrorBoundary`；`Startup`/`GameLoop`/`TelemetryBridge` 与 DOM HUD 留在边界外。
- `useGLTF` 的 scene 是共享缓存，多实例先克隆；克隆节点共享 geometry/material，不要在卸载时 dispose 缓存资源。
- HUD 层级在 Canvas 之外；新增面板不要放进 `<Canvas>`，也不要在 Canvas 外调用 R3F hooks。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
