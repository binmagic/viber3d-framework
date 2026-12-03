# 桌面发布

## 产物

- `npm run pack`：未打安装器的 app（`release/mac*/`），适合检查 asar 内容。
- `npm run dist:mac`：`.dmg`，产物在 `release/`。
- `npm run dist:win`：NSIS 安装包；在 macOS 上需要 Wine。
- `electron-builder.yml` 固定 `productName: Zhancheng Like`、`appId: com.oxygames.zhanchenglike`，asar 打包 `dist/` + `electron/`。

## 发布前

1. `/verify` 全绿（lint → typecheck → build）。
2. Electron 冒烟：生产模式能加载 GLB 与 DOM HUD，控制台无 CSP/404。
3. `CHANGELOG.md` 已记录用户可见变更。

## 签名与分发

- macOS `identity: null`，构建未签名；首次打开需右键 → 打开，或提供 Developer ID。
- 安装包只在本地产出。CI 只验证 renderer，不下载 Electron 二进制，也不发布。
- 不主动上传任何产物到外部服务；发布是人的决定。
- 版本号、tag、发布说明由用户决定；`/release` 技能只负责构建。
