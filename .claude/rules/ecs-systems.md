---
paths:
  - "src/frameloop.ts"
  - "src/systems/**"
  - "src/traits/**"
  - "src/actions.ts"
  - "src/world.ts"
  - "src/config.ts"
---

# ECS 与每帧系统

- 系统顺序是接口：`updateTime` 产出的 delta 被后续所有系统消费；`syncView` 必须最后，渲染读到的才是本帧最终 Transform。新增系统前先回答“它读什么、写什么、放在谁前后”。
- 运动链（apply-input / limit-speed / move-entities / camera-follow-player）只在 `flying` 相态执行；`pollInput` 与 `syncView` 每帧都跑。相态门控统一留在 `frameloop.ts`，不要在单个系统内部再判断一次。
- trait 是数据，系统是行为。不要把跨帧临时状态塞进 trait；相机偏移这类模块级 `THREE.Vector3` 必须复用，禁止每帧 new。
- 数值只从 `src/config.ts` 取。限速与 HUD 仪表必须引用同一常量（`PLAYER.maxSpeed`、`BOOST_MULTIPLIER`），不允许在系统里写魔法数字或复制一份。
- world 是单例（`src/world.ts`）。新增实体走 `src/actions.ts` 的 spawn 函数，不在 React 组件里直接 `world.add`。
- 改完至少跑 `npm run typecheck`；涉及运动/相态/相机时按 `.claude/references/verification.md` 做一次运行态检查。
