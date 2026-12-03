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

## 动画：@react-spring/three

何时用：只做“视觉味道”，不改实体真实位姿——转向侧倾、悬浮 bob、受击抖动、刹车点头、加速前冲。
这些只影响观感，不进入 `Transform`。

何时不用：任何影响真实运动、相机、瞄准的东西（推进、阻尼、限速、相机跟随）。它们必须走 ECS 系统
+ `config.ts` 真值；用 spring 驱动既会被 `syncView` 每帧覆写，也会让手感脱离可复现的单一真值。

接线规则：

- `syncView` 每帧把 `Transform` 逐字段写进 `Ref` 对象，所以 **spring 绝不能驱动 `Ref` 对象本体**
  （当前 `Ref` = `PlayerView` 里克隆的 GLB scene）。
- 正确分层：ECS 拥有的外层 `Object3D` 收真实 `Transform`；spring 只驱动其**下层** group，局部叠加位移/
  旋转，再渲染模型。落地时把 `Ref` 改绑到外层 `group`，模型放进内层 `<a.group>`，spring 写内层。
- 相态：不参与 `frameloop` 门控；若需随暂停冻结，读 `getGamePhase()`，不要在渲染器里监听键鼠或 ESC。
- 弹簧参数（stiffness/mass 等）进 `src/config.ts`，不要在组件里散落魔法数字。

```tsx
// 外层 group 收 ECS Transform（Ref 指向它）；内层 a.group 只叠 spring 视觉偏移
const { roll } = useSpring({ roll: 0 });
<group ref={setRefGroup}>
  <a.group rotation-z={roll}>
    <primitive object={model} />
  </a.group>
</group>
```

规则

- 资源 URL 一律来自 src/assets/registry.ts；不要在本目录写资源相对路径。
- 加载状态与迁移逻辑只在 src/loading/；LoadingOverlay 不得自行判断进度或推进阶段。
- 只有挂起的资源消费者进入 `app.tsx` 的 `Suspense + AssetErrorBoundary`；`Startup`/`GameLoop`/`TelemetryBridge` 与 DOM HUD 留在边界外。
- `useGLTF` 的 scene 是共享缓存，多实例先克隆；克隆节点共享 geometry/material，不要在卸载时 dispose 缓存资源。
- HUD 层级在 Canvas 之外；新增面板不要放进 `<Canvas>`，也不要在 Canvas 外调用 R3F hooks。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
