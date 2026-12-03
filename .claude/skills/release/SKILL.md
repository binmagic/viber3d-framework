---
name: release
description: Build and package the desktop app for macOS (.dmg) or Windows (NSIS). Produces artifacts under release/; never uploads or publishes.
disable-model-invocation: true
argument-hint: "[mac|win]"
allowed-tools:
  - Bash(npm run lint)
  - Bash(npm run typecheck)
  - Bash(npm run check:font)
  - Bash(npm run build)
  - Bash(npm run pack)
  - Bash(npm run dist:mac)
  - Bash(npm run dist:win)
---

# 桌面打包

1. 先跑 `/verify` 的四个命令；任何一项失败就停止。
2. 平台：`$ARGUMENTS` 为 `mac` 或 `win`；未指定时用当前主机平台（macOS → mac）。
3. 执行：
   - macOS：`npm run dist:mac`
   - Windows：`npm run dist:win`（macOS 上需要 Wine；不可用时明确报告，不要假装成功）
4. 报告 `release/` 下的产物路径与体积，说明 macOS 构建未签名（`identity: null`），首次打开需右键 → 打开。
5. 不修改版本号，不创建 tag，不上传、不发布。这些是用户的决定。

失败时保留 electron-builder 原始错误。Electron 二进制下载失败与签名失败是两类问题，分开诊断。
