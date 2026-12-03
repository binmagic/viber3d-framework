---
name: verify
description: Run the full verification gate (lint, typecheck, production build). Use before claiming a code or asset change is done, when the user asks to verify or build, and after touching flight systems, DOM HUD, or Electron files.
allowed-tools:
  - Bash(npm run lint)
  - Bash(npm run typecheck)
  - Bash(npm run build)
---

# 全量验证

按顺序执行；任一失败立即停止并报告，不要跳过后续命令“顺便看看”。

1. `npm run lint`
2. `npm run typecheck`
3. `npm run build`

报告格式：每条命令 + 关键输出摘要；全部通过时给出一行结论。失败时原样保留错误，定位修复后再从头跑。

补充：

- `Stop` hook 已强制 typecheck，但它不代表 lint 和构建通过。
- 涉及 Electron、相态、Pointer Lock、HUD 交互时，构建通过还不够；按 `.claude/references/verification.md` 做一次运行态检查。Electron 窗口必须聚焦，CDP 合成点击无法获取真实 Pointer Lock。
- 视觉或手感改动需要截图或可复现步骤作为证据，不接受“看起来没问题”。
