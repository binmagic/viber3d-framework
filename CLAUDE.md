# zhancheng_like - 3D 太空战机（React Three Fiber + Koota ECS + Tailwind DOM HUD）

React 19.3.1 + React Three Fiber 9.8.2 + three 0.187.0 + Koota 0.6.6 + @react-spring/three 10.1.2 + TailwindCSS 4.3.5 + Vite 8.4.1 + Electron 45.6.0

<directory>
src/ - 渲染器与游戏逻辑
  config.ts - 飞行手感唯一真值（BOOST_MULTIPLIER / PLAYER / FLIGHT / CAMERA）
  pointer-lock.ts - Pointer Lock 状态机：idle → flying → paused，ESC 单一语义
  settings.ts - 玩家灵敏度偏好（localStorage 持久化 + useSyncExternalStore)
  loading/ - 启动加载状态机：状态表、统一迁移、进度推进、错误与重试（见 loading/CLAUDE.md）
  assets/ - 静态资源与加载层（registry/preload/load-store，见 assets/CLAUDE.md）
    meshes/ - 3D 模型（glb）
    sounds/ - 游戏音频
    ui/ - UI 贴图与图标
    sprites/ - 精灵图
    datatables/json/ - 策划配置 JSON（由 excels/ 导出，管线待接入）
  components/ - Canvas 内渲染器与加载兜底；components/ui/ - Canvas 外 DOM HUD（Tailwind）与暂停菜单（见 components/CLAUDE.md、ui/CLAUDE.md）
  systems/ - Koota 每帧系统：时间/输入/运动/限速/位移/相机/视图同步
  traits/ - ECS trait 定义（Input/Movement/MaxSpeed/Transform/Ref/Time/SpatialHashMap）
  utils/ - 空间哈希与排序辅助
  styles.css - Tailwind 入口与 @theme HUD 颜色 token
electron/ - Electron 主进程与 app:// 协议（见 electron/CLAUDE.md）
excels/ - 策划配置 Excel 源表（见 excels/CLAUDE.md）
public/ - 静态资源（favicon、banner、图片）
.claude/ - Claude Code 工作流：规则/参考/技能/评审 agent（见 .claude/CLAUDE.md）
docs/ - 里程碑剧本（docs/stories/）与任务清单
</directory>

<config>
vite.config.ts - Vite 构建与 React SWC / Tailwind 插件；assetsInlineLimit: 0 让游戏资源一律落盘
electron-builder.yml - macOS/Windows 打包（productName: Zhancheng Like）
package.json - 脚本：dev / build / lint / typecheck / pack / dist:mac / dist:win
.github/workflows/ci.yml - lint + typecheck + build
.gitignore - 入库边界：dist/ 与 release/ 出库；excels/、游戏资产、团队规则与锁文件必须入库
</config>

## 验证：改完必须能跑

- `npm run lint`、`npm run typecheck`：类型与静态规则
- `npm run build`：Tailwind + Vite 生产构建
- 一次跑全用 `/verify` 技能；CI 与 `.github/workflows/ci.yml` 同款
- 桌面链路（Electron/CSP/MIME）或 HUD 交互改动额外做 Electron 冒烟，配方见 `.claude/references/verification.md`
- 报告完成时必须附上命令输出或截图；Stop hook 只强制 typecheck，不代表其余门通过

## 不变量（读代码不容易看出来的约定）

- `frameloop.ts` 的系统顺序是硬约定：updateTime → pollInput →（flying 时）convertInputToMovement → limitSpeed → moveEntities → cameraFollowPlayer → syncView。暂停时只跑 updateTime/pollInput/syncView，飞船不会在菜单后漂移。
- 运动链只在 `flying` 相态执行；idle/paused 时输入每帧清零、运动与相机冻结。相态门控留在 frameloop，不在系统内部重复判断。
- ESC 只有一个语义：暂停 / 恢复。飞行中由浏览器原生释放指针 → paused；暂停中按 ESC 或点 Resume 恢复。除 `src/pointer-lock.ts` 外任何地方不得处理 ESC。
- HUD 是 Canvas 外的 DOM 覆盖层（Tailwind），根节点 `pointer-events-none`，让点击落到 canvas；只有暂停菜单遮罩可交互（显式 `auto`）。遮罩点击不恢复，避免调灵敏度时误触发。
- HUD 颜色只在 `src/styles.css` 的 `@theme` 定义（`--color-hud-*`），组件用 `bg-hud-panel` / `text-hud-accent` 等工具类；禁止在 JSX 复制色值或另建 theme 模块。
- 界面文案唯一来源是 `src/components/ui/copy.ts`（HUD、暂停菜单、加载遮罩）。HUD 使用系统字体，不再有字体子集或 `check:font` 门。
- 遥测必须由 Canvas 内的 `TelemetryBridge` 以 10Hz 采样并写入 `use-telemetry.ts` 的外部 store；DOM HUD 用 `useHudTelemetry` 订阅。Canvas 外禁止调用 `useFrame` / `useThree`。
- 鼠标基础灵敏度在 `config.ts` 的 `FLIGHT`，玩家倍率在 `settings.ts`；apply-input 每帧读取两者乘积。
- Electron CSP 为本地 bundle 最小放行：`unsafe-eval` 仅因 Koota SoA 保留；UIkit/MSDF 的 `worker-src blob:`、`connect-src data:`、`font-src data:` 已移除。`connect-src blob:` 必须保留，GLTFLoader 会把 GLB 内嵌贴图解为 blob URL 再 fetch。新增资源类型需同步 `electron/main.cjs` 的 MIME 表与 CSP。
- 资源 URL 唯一真源是 `src/assets/registry.ts`；预加载入口在 `preload.ts`，加载阶段/进度/错误/重试由 `src/loading/` 状态机持有，`assets/load-store.ts` 只做兼容转发。消费方不得直接 `import ...?url` 或拼资源路径。
- `useGLTF` 按 URL 返回共享 scene；渲染多个实体前必须克隆，直接写 `Ref`/`Transform` 会篡改缓存对象。
- `@react-spring/three` 只能驱动 ECS `Transform` 之下的视觉子层，绝不可驱动 `Ref` 对象本体（玩家/相机）：`syncView` 每帧最后用 Transform 覆写 Ref，spring 写入会立即被盖掉。真实运动与相机手感归系统 + `config.ts`，spring 只做不参与真值的修饰（侧倾/悬浮/受击抖动/加速前冲）。接线与判断见 `src/components/CLAUDE.md`。
- 挂起的资源消费者只能放在 `app.tsx` 的 `Suspense + AssetErrorBoundary` 内；`Startup`/`GameLoop`/`TelemetryBridge` 留在边界外，否则实体创建或 HUD 遥测会被挂起拖死。HUD 不在 Suspense 内。
- `LoadingOverlay` 在 Canvas 外，只读状态机快照，`state === LoadingState.Ready` 时关闭；不再依赖 drei `useProgress()`。重试只清 GLB 缓存并重挂 `PlayerRenderer`，HUD 不受影响。
- `vite.config.ts` 的 `assetsInlineLimit: 0` 让资源一律落盘；新增扩展名同步 `electron/main.cjs` 的 MIME 表。

## 工作流入口

- 局部规则：`.claude/rules/`（按 paths 自动加载：ECS / 输入相态 / DOM HUD / Electron）
- 深水区：`.claude/references/`（验证配方 / 架构决策 / 发布）
- 技能：`.claude/skills/`（verify / flight-feel / release）
- 只读评审：`.claude/agents/reviewer.md`（对照 spec 找正确性缺口，跳过风格）
- 强制门：`.claude/settings.json`（Stop 跑 typecheck；deny 读 `.env*`）
- 个人偏好放 `CLAUDE.local.md`（已 gitignore），不要污染本文件

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
