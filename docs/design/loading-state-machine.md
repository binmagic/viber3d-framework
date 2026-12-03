# 加载状态机设计

> 参考实现：`D:\Unity Projects\barrel\Assets\Main\LuaScripts\Loading`
>
> 目标项目：`C:\Users\a\Documents\ChatGPT\zhandi`
>
> 本文先定义结构与行为边界，再作为 `src/loading/**` 的实现依据。

## 1. 参考实现分析

### 1.1 控制器持有完整状态表

`AppStartupLoading.lua` 在 `__initState()` 中一次性创建全部状态对象，并保存到 `_stateList`：

- `_currState` 表示当前状态枚举值。
- `_loadingState` 表示当前状态对象。
- 每个状态对象在构造时拿到控制器引用，因此可以调用控制器的查询或迁移方法。

状态对象不是独立流程，也不拥有自己的进度真源。它们只处理当前阶段的工作，并把阶段推进交给控制器。

### 1.2 `SetState()` 是唯一迁移入口

参考实现的关键顺序为：

1. 新旧状态相同则忽略。
2. 广播状态变化，记录日志与打点。
3. 旧状态执行 `OnExit()`。
4. 更新 `_currState` 和 `_loadingState`。
5. 新状态执行 `OnEnter({...})`。

这个顺序保证退出清理发生在新状态开始前，同时让状态对象只关心自己的进入、运行和退出。

本项目保留“唯一迁移入口、先退出后进入”的约束，但把 React 快照发布放在内部状态更新之后、新状态 `OnEnter()` 之前：旧状态 `OnExit()` → 更新 `currentState` → 发布快照 → 新状态 `OnEnter()`。这样订阅者被唤醒时，控制器已经处于新状态，不会在回调里读到旧状态；同时新状态的进入副作用仍能看到已发布的 `Boot` 等目标快照。

### 1.3 `Update()` 先推进进度，再更新状态

参考实现：

```lua
function AppStartupLoading:Update()
    self:UpdateLoadingProgress()
    if self._loadingState ~= nil then
        self._loadingState:OnUpdate()
    end
end
```

所以 `OnUpdate()` 看到的是本帧已经推进后的进度。`EnterGameState` 因此可以在进度到达 `1.0` 后把状态切到结束。

### 1.4 进度由控制器统一推进

`Const.LoadingProcess` 定义每个状态的进度目标值，控制器用 `Mathf.MoveTowards` 把全局进度移向当前目标：

- 进度只增不减。
- 状态对象不能直接写进度。
- `DownloadUpdate` 与 `LoadingError` 不推进进度。
- 当前进度到达目标后，继续等待阶段业务完成。
- 重试是唯一允许显式重置进度的操作。

本项目的帧率不固定，所以实现使用 `deltaSeconds` 计算移动量，而不是照搬“每帧固定增量”。这保留了参考设计的行为，同时避免 30Hz/60Hz/120Hz 下速度不同。

### 1.5 视图与业务分离

`LoadingView2.lua` 只展示加载状态、进度和错误，不驱动状态迁移。对应到本项目：

- `LoadingMachine` 是唯一业务真源。
- `loading-store.ts` 只是 React 订阅适配层。
- `LoadingOverlay` 只读取快照并渲染。
- 状态迁移代码不得写进 `components/`。

## 2. 本项目状态映射

参考流程包含登录、版本检查、热更新、配置表、服务器列表等阶段，本项目的启动链路没有这些能力。照搬会得到大量立即穿透的空状态，反而增加理解成本。

因此只复刻状态机结构，并映射为当前真实存在的阶段：

| 参考阶段 | 本项目阶段 | 说明 |
| --- | --- | --- |
| `Logo` / `Permission` | `Boot` | 初始化启动状态 |
| `CheckResVersion` / `DownloadManifest` / `DownloadUpdate` / `LoadDataTable` / `CheckMainLevelRes` | `PreloadAssets` | 启动临界 GLB 预加载 |
| `GetServerList` / `GetServerStatus` / `ConnectGame` / `Login` / `PushInit` / `LoadScene` | `AwaitSceneReady` | 等待 React 场景消费者挂载并确认玩家模型完成 |
| `EnterGame` | `EnterGame` | 等待展示进度到达 100% 后收尾 |
| 游戏内 | `Ready` | 加载遮罩卸载 |
| `LoadingError` | `Error` | 统一承载资源错误与重试 |

省略登录、热更、服务器和配置表的原因：

- 当前项目是纯前端 React Three Fiber 应用，没有登录态、服务端列表和热更管线。
- 资源配置目前只有一个玩家 GLB，不存在可独立展示的下载/解压阶段。
- 空阶段会产生无意义延迟，也会让状态名称与实际行为不一致。
- 后续若增加新阶段，按同一基类注册即可，不需要改视图。

## 3. 状态图

```text
None
  |
  v
Boot
  |
  v
PreloadAssets
  |
  v
AwaitSceneReady
  |
  v
EnterGame
  |
  v
Ready

任意加载阶段出错
  |
  v
Error
  |
  +-- Retry --> Boot
```

约束：

- `SetState` 同状态直接忽略。
- 任意非终态都可以进入 `Error`。
- `Error` 不推进进度。
- `Retry` 清空 `playerReady/error`，递增 `retryToken`，进度回到 0，再进入 `Boot`。
- `Ready` 是普通加载终态；再次重试必须显式从 `Error` 或外部操作进入 `Boot`。

## 4. 状态职责

### 4.1 `BootState`

- 进入：无业务。
- 更新：迁移到 `PreloadAssets`。
- 保留一个更新帧，使初始 UI 能明确进入 `Boot`，而不是在首次 `start()` 中同步穿透。

### 4.2 `PreloadAssetsState`

- 进入：调用 `preloadCriticalAssets()`。
- 更新：迁移到 `AwaitSceneReady`。
- 只负责启动预加载，不判断资源是否就绪；真正是否可消费由 React Suspense 与 `PlayerRenderer` 决定。

### 4.3 `AwaitSceneReadyState`

- 进入时若 `playerReady === true`，立即迁移到 `EnterGame`。
- 更新时继续检查 `playerReady`。
- 该检查解决竞态：模型可能在 `PreloadAssets` 阶段就已挂载完成，不能因为进入 `AwaitSceneReady` 较晚而丢失就绪信号。

### 4.4 `EnterGameState`

- 进入：无额外延迟。
- 更新：控制器先推进进度；当进度达到 `1.0` 时迁移到 `Ready`。
- 不照搬参考实现的 0.5 秒纯展示延迟，因为本项目没有必须在遮罩后完成的收尾动作。

### 4.5 `ReadyState`

- 进入：无业务。
- 更新：空操作。
- `state === LoadingState.Ready` 时遮罩卸载；之后不再产生无意义快照变化。

### 4.6 `ErrorState`

- 进入：保留当前进度和错误信息。
- 更新：空操作，进度冻结。
- 重试：由加载兼容层清 GLB 缓存，控制器重置状态并回到 `Boot`。

## 5. 进度表

| 状态 | 目标进度 | 推进速度 |
| --- | ---: | ---: |
| `None` | 0.00 | 0 |
| `Boot` | 0.00 | 0 |
| `PreloadAssets` | 0.30 | 0.35 / 秒 |
| `AwaitSceneReady` | 0.85 | 0.65 / 秒 |
| `EnterGame` | 1.00 | 0.90 / 秒 |
| `Ready` | 1.00 | 0 |
| `Error` | 保持当前值 | 0 |

规则：

- 正常情况下全局进度单调不减。
- `moveTowards(progress, target, speed * delta)` 计算单帧推进量。
- 控制器驱动时把单帧 `delta` 限制到 `0.1s`，避免窗口恢复后进度跳跃。
- 状态切换不会回退进度；只有 `retry()` 可以重置为 0。
- 进度到达阶段目标后仍停留在该状态，直到状态业务条件满足。

## 6. 错误与重试

错误来源：

- `AssetErrorBoundary` 捕获 Suspense 资源加载错误后调用 `markLoadError()`。
- 状态机将错误统一转换为 `Error` 状态，并冻结进度。

重试顺序：

1. 遍历 `MESH_URLS`，调用 `useGLTF.clear(url)`，清除 three/drei 的失败缓存。
2. 清空 `playerReady` 和 `error`。
3. 递增 `retryToken`，让 `AssetErrorBoundary` 以新 key 重挂资源子树。
4. 进度归零并进入 `Boot`。

驱动组件始终挂载，因此重试后不需要重新创建 `requestAnimationFrame` 循环。

## 7. React 集成

### 7.1 外部快照

快照结构：

```ts
interface LoadingSnapshot {
    state: LoadingState;
    progress: number;
    playerReady: boolean;
    error: string | null;
    retryToken: number;
}
```

控制器缓存快照，只在字段内容变化时创建新对象并通知订阅者，避免每帧产生无意义引用变化。

### 7.2 兼容门面

`src/assets/load-store.ts` 保留为兼容门面，继续对外提供：

- `useLoadState`
- `getLoadState`
- `subscribeLoadState`
- `markPlayerReady`
- `markLoadError`
- `retryAssetLoad`

内部全部转发到新状态机，不保留第二套加载状态。

### 7.3 驱动

`LoadingMachineDriver` 挂在 Canvas 外，用 `requestAnimationFrame` 调用控制器的 `update(delta)`：

- `main.tsx` 在首次 render 前调用幂等 `loadingMachine.start()`。
- 驱动有模块级单例守卫；StrictMode 下不会产生两个并发循环。
- effect cleanup 必须取消动画帧并在最后一个驱动卸载时清空时间基准。

### 7.4 渲染边界

- `Startup`、`GameLoop`、`TelemetryBridge`、`CameraRenderer` 留在 Suspense 外。
- 只有 `PlayerRenderer` 进入 `Suspense + AssetErrorBoundary`。
- `LoadingOverlay` 在 Canvas 外，只依赖状态机快照。
- `LoadingOverlay` 固定 `z-20`；`Ready` 时返回 `null`。

## 8. 文件结构

```text
src/loading/
  const.ts
  loading-state-base.ts
  loading-machine.ts
  loading-store.ts
  loading-driver.tsx
  CLAUDE.md
  states/
    boot-state.ts
    preload-assets-state.ts
    await-scene-ready-state.ts
    enter-game-state.ts
    ready-state.ts
    error-state.ts
```

## 9. 接入点

- `src/main.tsx`：启动状态机，不再直接预加载。
- `src/app.tsx`：挂载驱动，继续用 `retryToken` 重挂资源边界。
- `src/assets/load-store.ts`：改为状态机兼容门面。
- `src/components/loading-overlay.tsx`：移除 `useProgress()`，只读取状态机快照。
- `src/components/ui/copy.ts`：增加阶段文案。
- `CLAUDE.md` 与局部规则：更新加载状态职责和验证要求。

## 10. 验证标准

- 首次渲染显示加载遮罩。
- `data-loading-state` 按 `Boot -> PreloadAssets -> AwaitSceneReady -> EnterGame -> Ready` 迁移。
- `data-loading-progress` 单调增加并在 `Ready` 时达到 `1`。
- `Ready` 后遮罩消失，鼠标点击可落到画面。
- 阻断玩家 GLB 后进入 `Error`，进度冻结。
- 解除阻断并点击重试后回到 `Boot`，最终恢复 `Ready`。
- `npm run lint`、`npm run typecheck`、`npm run build` 全部通过。
