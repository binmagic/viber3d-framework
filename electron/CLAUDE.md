# electron/
> L2 | 父级: ../CLAUDE.md

成员清单
main.cjs: Electron 主进程入口（CommonJS，规避根 package.json 的 ESM）；注册 app:// 特权协议，用 fs.readFile + MIME 表（GLB/GLTF/图片含 WebP/字体/音频含 WAV）从 asar 安全读取 dist，注入最小 CSP（`unsafe-eval` 仅承 Koota SoA；`connect-src blob:` 是 GLB 内嵌贴图 fetch 链路；UIkit/MSDF 移除后不再放行 worker 或 data connect），创建 sandbox 窗口并拦截导航/新窗口；新增资源扩展名必须同步 MIME_TYPES
build/.gitkeep: electron-builder 的 buildResources 占位目录，后续图标置于 build/icon.png

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
