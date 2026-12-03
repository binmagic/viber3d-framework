# src/loading/

> L2 | 父级: /CLAUDE.md

启动加载状态机。参考 `D:\Unity Projects\barrel\Assets\Main\LuaScripts\Loading` 的
“控制器持有完整状态表 + OnEnter/OnUpdate/OnExit + 控制器统一推进进度”结构，按本项目的
React Three Fiber 启动链路裁剪。

成员清单

- `const.ts`: `LoadingState`、`LoadingSnapshot`、每阶段进度目标/速度与单帧 delta 上限。
- `loading-state-base.ts`: 状态对象与控制器之间的最小协议；状态只接收生命周期回调。
- `loading-machine.ts`: 唯一业务真源；一次性创建全部状态对象，统一迁移和推进全局进度。
- `loading-store.ts`: React 外部快照适配；暴露 `useLoadState` 与只订阅 `retryToken` 的 hook。
- `loading-driver.tsx`: Canvas 外 RAF 驱动；模块级单循环兼容 React StrictMode。
- `states/`: `Boot / PreloadAssets / AwaitSceneReady / EnterGame / Ready / Error` 六个状态对象。

状态表

| 状态 | 目标进度 | 速度 | 进入条件 |
| --- | ---: | ---: | --- |
| `None` | 0 | 0 | 初始快照 |
| `Boot` | 0 | 0 | `start()` 或 `retry()` |
| `PreloadAssets` | 0.30 | 0.35/s | `Boot.onUpdate()` |
| `AwaitSceneReady` | 0.85 | 0.65/s | `PreloadAssets.onUpdate()` |
| `EnterGame` | 1.00 | 0.90/s | `AwaitSceneReady` 观察到 `playerReady` |
| `Ready` | 1.00 | 0 | `EnterGame` 观察到进度 100% |
| `Error` | 保持当前值 | 0 | 任意非 Ready 阶段报错 |

规则

- `transitionTo()` 是唯一迁移入口；同状态迁移直接忽略。
- `update()` 必须先推进进度，再执行当前状态 `onUpdate()`。
- 状态对象不直接写进度；进度只由 `LoadingMachine.advanceProgress()` 推进。
- `Error` 冻结进度；`Ready` 后忽略新的资源错误。
- `retry()` 清空 `playerReady/error`、进度归零、递增 `retryToken`，然后回到 `Boot`。
- 清 `useGLTF` 缓存的副作用留在 `src/assets/load-store.ts`，状态机不依赖 drei。
- 视图只订阅快照；不得在 `components/` 复制状态枚举、进度曲线或迁移判断。
- 改状态/进度表时同步 `docs/design/loading-state-machine.md` 与本文件，并跑 lint/typecheck/build。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md