# src/assets/
> L2 | 父级: /CLAUDE.md

静态资源层。资源文件按“类型/消费方”分目录；URL 只从 `registry.ts` 取，加载阶段真源在
`src/loading/`，`preload.ts` 由 `PreloadAssetsState` 调用，`load-store.ts` 只兼容转发。Vite 通过 `?url` 导入并生成内容哈希；
不要在运行时拼路径，Electron 的 `app://` 只认构建产物。

成员清单

- `registry.ts`: 资源身份真源；`MESH` 是 id → Vite 哈希 URL，`MESH_URLS` 供重试统一清缓存。
- `preload.ts`: `preloadCriticalAssets()`，由 `PreloadAssetsState.onEnter()` 调用，启动临界 GLB 预加载。
- `load-store.ts`: 兼容门面；把旧调用点转发到 `src/loading/` 状态机，不保存第二套加载状态。`retryAssetLoad()` 负责先清 GLB 缓存再请求状态机重试。
- `meshes/`: 3D 模型（`.glb`）：`fighter.glb` 玩家战机、`enemy.glb` 预留；由 `useGLTF` 消费。
- `sounds/`: 游戏音频（音效/音乐统一入口，目前为空占位）。
- `ui/`: UI 贴图与图标等非 3D 资源；DOM HUD 使用系统字体，不需要字体资源。
- `sprites/`: 精灵图（粒子、爆炸、UI 动画帧等）。
- `datatables/json/`: 策划配置 JSON，由 `excels/` 导出后放入；导出管线接入前不要手改。

规则

- 消费方只从 registry.ts 取 URL；新增资源 = 放文件 + registry 一行，禁止在其他文件写 `../assets/...`。
- 加载阶段、进度、错误与重试归 src/loading/ 所有；本目录不得再维护 playerReady/error/retryToken 状态。
- 只放二进制/静态资源，不放 `.ts/.tsx`；文件名用小写 kebab-case，不含空格；新增分类先改本文件，再建目录。
- 源表在 `excels/`，生成物在 `datatables/json/`；不要两边同时手改。
- `useGLTF` 返回按 URL 共享的 scene；多实例渲染前必须克隆，直接挂 `Ref`/`Transform` 会篡改缓存对象。
- 新增资源扩展名必须同步 `electron/main.cjs` 的 `MIME_TYPES`；缺 MIME 在 `app://` 下静默失败。
- 不提交 `.DS_Store` 等系统垃圾；空目录用 `.gitkeep` 占位。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
