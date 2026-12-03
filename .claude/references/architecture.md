# 架构决策

## 每帧数据流

```text
DOM 键鼠事件 ──> pollInput ──> Input trait
                                  │
                           [phase === flying]
                                  ▼
                    apply-input ──> limit-speed ──> move-entities
                                  │
                                  ▼
                    camera-follow-player ──> sync-view ──> three Object3D
                                  │
                                  ▼
              TelemetryBridge（10Hz）──> HUD store ──> DOM HUD
```

- `src/frameloop.ts` 是唯一编排点；系统函数不持有跨系统状态，只读写 world。
- 相态门控放在编排层而不是系统内部：暂停时整条运动链不执行，输入清零，相机不追，避免“菜单后漂移”。
- `syncView` 每帧最后执行，把 ECS `Transform` 写进 three 对象；渲染层不反向写 ECS。
- 遥测采样在 Canvas 内完成，DOM HUD 只订阅外部 store，因此 UI 不持有 R3F 上下文，也不参与 60Hz 渲染。

## 相态与输入

- `src/pointer-lock.ts` 用模块级状态 + `useSyncExternalStore` 暴露给 React。浏览器的 `pointerlockchange` 是唯一真相来源，不靠按键推断。
- Esc 只有一个所有者：浏览器原生处理“退出锁定”，模块只处理“暂停态下重新锁定”。
- 灵敏度分两层：`FLIGHT.mouseSensitivity` 是设计常量，`src/settings.ts` 是玩家偏好（localStorage）；两者相乘后才进 apply-input，因此重置玩家偏好不会破坏基准手感。

## 实体与 trait

- 玩家：`IsPlayer + Transform + Input + Movement + MaxSpeed + Ref`；相机：`IsCamera + Transform + Ref`。
- `startup.tsx` 触发 spawn，`actions.ts` 负责组合 trait；world 单例在 `src/world.ts`。
- `Ref` 持有 three `Object3D` 引用，是 ECS 与渲染器的唯一桥。
- trait 变化只发生在系统里；React 组件只读，不直接改 ECS。

## 渲染与 HUD

- `app.tsx` 组合 Canvas、战机、灯光、DOM HUD 和加载遮罩。`Startup` / `GameLoop` / `TelemetryBridge` 在 Suspense 外；只有 `PlayerRenderer` 进入 `Suspense + AssetErrorBoundary`。
- HUD 是 Canvas 外的 DOM 覆盖层，使用 Tailwind CSS v4 与 `styles.css` 的 `@theme` token。根节点 `pointer-events-none`，暂停菜单遮罩是唯一 `pointer-events-auto` 区域。
- `TelemetryBridge`（Canvas 内）以 10Hz 读 Koota、pointer lock 与 FPS，写入 `use-telemetry.ts` 的外部 store；DOM HUD 通过 `useHudTelemetry` 订阅，避免 60Hz React 重渲染。
- `LoadingOverlay` 是 Canvas 外 DOM，只读 `src/loading/` 状态机快照，等 `state === LoadingState.Ready` 后关闭；HUD 不依赖资源加载，可先于 GLB 渲染并被遮罩覆盖。

## 新增系统的判断顺序

1. 明确输入 trait、输出 trait、执行阶段；
2. 判断是否需要相态门控；
3. 插入 `frameloop.ts` 的正确位置（时间之后、`syncView` 之前）；
4. 若改变顺序，同步更新根 `CLAUDE.md` 的硬约定与本文件的数据流图；
5. 跑 `/verify`。
