---
paths:
  - "src/pointer-lock.ts"
  - "src/settings.ts"
  - "src/systems/poll-input.ts"
  - "src/systems/apply-input.ts"
---

# 输入与相态

- 相态只有三个：`idle`（未开始）、`flying`（指针已锁定）、`paused`（飞行中丢失锁定）。状态机归 `src/pointer-lock.ts` 所有，别处只读 `getGamePhase()` 或订阅 `useGamePhase()`。
- `Esc` 的唯一语义是暂停/恢复：锁定态由浏览器原生释放；暂停态由 pointer-lock 模块重新请求锁定。UI、菜单、输入系统都不得监听 Esc。
- 请求锁定必须经 `requestPointerLock()`；它已处理厂商前缀与 Promise rejection（窗口未聚焦、Esc 冷却期会 reject）。
- 非 `flying` 相态下，`pollInput` 每帧清零键盘/鼠标状态，鼠标位移也不累计；否则恢复瞬间会出现镜头跳变或幽灵输入。
- `idle` 时点击画布或按飞行键可以开始；`paused` 时点击背景不得恢复，只有 Resume 按钮或 Esc 可以。
- 鼠标灵敏度 = `FLIGHT.mouseSensitivity × settings.getSensitivity()`。倍率持久化在 localStorage，范围 0.4–2.0；改范围要同步暂停菜单按钮的禁用边界。
