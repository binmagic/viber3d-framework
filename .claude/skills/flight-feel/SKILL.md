---
name: flight-feel
description: Tune flight handling and chase-camera constants in src/config.ts (thrust, damping, max speed, mouse sensitivity, camera lag). Use when the ship feels too slow, too fast, too slippery, or the camera lags.
paths:
  - "src/config.ts"
  - "src/settings.ts"
allowed-tools:
  - Bash(npm run typecheck)
---

# 飞行手感调参

一次只改一个变量，说明预期效果，再验证。

| 常量 | 作用 | 调大的后果 |
| --- | --- | --- |
| `PLAYER.thrust` | 每帧加速度 | 起步更猛，更容易过冲 |
| `PLAYER.damping` | 速度保留率（0–1） | 滑行更久，更停不下来 |
| `PLAYER.maxSpeed` | 基础限速 | 巡航更快；HUD 进度条与 Boost 上限同源 |
| `FLIGHT.mouseSensitivity` | 基础视角灵敏度 | 转头更快；玩家倍率再乘 0.4–2.0 |
| `FLIGHT.rollSpeed` | Q/R 滚转角速度 | 滚转更灵敏 |
| `CAMERA.positionDamping` / `rotationDamping` | 相机跟随系数 | 越大越跟手，也越晃 |

注意：

- `BOOST_MULTIPLIER` 与 `maxSpeed` 共同决定 Boost 上限；HUD 仪表读同一组常量，不要另写一份。
- 玩家倍率范围在 `src/settings.ts`（0.4–2.0）；改范围要同步暂停菜单按钮的禁用边界。
- 改完跑 `npm run typecheck`。手感结论必须来自实际飞行或录制，不接受“看起来合理”。
- 若用户只描述症状（“太飘”），先判断是阻尼、相机滞后还是灵敏度，再改对应常量，不要一次调三处。
