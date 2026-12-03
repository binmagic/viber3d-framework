---
paths:
  - "electron/**"
  - "electron-builder.yml"
---

# Electron 桌面壳

- 生产环境经自定义 `app://bundle` 协议加载 `dist/`；路径归一化后必须仍落在 `DIST_DIR` 内，目录穿越检查不能删。
- 新增静态资源扩展名时，同时改 `electron/main.cjs` 的 `MIME_TYPES`。GLB、图片、音频缺 MIME 会静默解析失败。
- CSP 是本地 bundle 的最小放行：`unsafe-eval` 仅因 Koota SoA 生成访问器而保留；`connect-src blob:` 必须保留，GLTFLoader 会把 GLB 内嵌贴图解为 blob URL 再 fetch。UIkit/MSDF 已移除，不再需要 `worker-src blob:`、`connect-src data:` 或 `font-src data:`。加之前先证明不加会坏，加之后在 Electron 里实测。
- 窗口保持 `contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`；导航与新窗口默认拒绝。
- 打包配置：macOS dmg + Windows nsis，产物在 `release/`。`identity: null` 表示未签名；分发给他人需要 Developer ID。
- 改完跑 `npm run build`，再用 `npm run electron:preview` 冒烟一次；CDP 配方与焦点/节流坑见 `.claude/references/verification.md`。
