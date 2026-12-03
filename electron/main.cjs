/**
 * [INPUT]: 依赖 Electron 的 app/BrowserWindow/protocol，Node 的 fs/path/url
 * [OUTPUT]: 启动桌面窗口，生产环境通过 app:// 协议加载 dist 产物，开发环境加载 Vite
 * [POS]: Electron 主进程入口，被 package.json 的 main 字段引用
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
const { app, BrowserWindow, protocol } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');

const DIST_DIR = path.join(__dirname, '..', 'dist');
const DEV_URL = process.env.ELECTRON_RENDERER_URL;
const APP_ORIGIN = 'app://bundle';

// GLB、贴图与音频必须带正确的 MIME，否则 GLTFLoader / 媒体元素会解析失败。
// 新增资源扩展名时必须同步这里；缺 MIME 在 app:// 下是静默失败。
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};

// 只放行本地资源；CSP 不注入到 Vite dev server，避免破坏 HMR。
// unsafe-eval 是 Koota SoA 存储的硬性要求：它用 new Function 生成访问器，
// 但脚本全部来自本地 bundle 且导航/新窗口均被拦截，不存在远程注入面。
// UIkit/MSDF 移除后不再需要 font-src data:、connect-src data: 或 worker-src blob:。
// connect-src 的 blob: 仍必须保留：GLTFLoader 会把 GLB 内嵌贴图解为 blob URL 再 fetch。
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "connect-src 'self' blob:",
  "media-src 'self' data: blob:",
].join('; ');

// 必须在 app ready 之前注册
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
    },
  },
]);

async function handleAppRequest(request) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url).pathname);
  } catch {
    return new Response('Bad Request', { status: 400 });
  }

  const relativePath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.normalize(path.join(DIST_DIR, relativePath));

  // 防目录穿越：最终路径必须落在 dist 内
  if (!filePath.startsWith(DIST_DIR + path.sep)) {
    return new Response('Forbidden', { status: 403 });
  }

  try {
    const data = await fs.readFile(filePath);
    const mime = MIME_TYPES[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream';
    return new Response(data, {
      status: 200,
      headers: {
        'Content-Type': mime,
        'Content-Security-Policy': CSP,
      },
    });
  } catch {
    return new Response('Not Found', { status: 404 });
  }
}

function isAllowedNavigation(targetUrl) {
  try {
    const target = new URL(targetUrl);
    if (DEV_URL) {
      return target.origin === new URL(DEV_URL).origin;
    }
    return target.origin === APP_ORIGIN;
  } catch {
    return false;
  }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    backgroundColor: '#000000',
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.once('ready-to-show', () => win.show());

  if (DEV_URL) {
    win.loadURL(DEV_URL);
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    win.loadURL(`${APP_ORIGIN}/index.html`);
  }
}

app.setName('Zhancheng Like');

app.on('web-contents-created', (_event, contents) => {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  contents.on('will-navigate', (event, url) => {
    if (!isAllowedNavigation(url)) event.preventDefault();
  });
});

app.whenReady().then(() => {
  protocol.handle('app', handleAppRequest);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
