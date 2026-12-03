/**
 * [INPUT]: 依赖 React 根渲染、koota 的 WorldProvider、assets/preload 的临界预加载
 * [OUTPUT]: 无导出；启动渲染进程
 * [POS]: 渲染进程入口；在首次 render 前启动 GLB 预加载，Suspense 挂起时 loader 已经在跑
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';
import { App } from './app';
import { WorldProvider } from 'koota/react';
import { world } from './world';
import { preloadCriticalAssets } from './assets/preload';

// Create root & render
preloadCriticalAssets();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <WorldProvider world={world}>
      <App />
    </WorldProvider>
  </React.StrictMode>
);
