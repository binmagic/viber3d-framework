/**
 * [INPUT]: 依赖 React 根渲染、koota 的 WorldProvider、loading-store 的加载状态机单例
 * [OUTPUT]: 无导出；启动加载状态机并渲染渲染进程
 * [POS]: 渲染进程入口；在首次 render 前启动状态机，让加载遮罩从 Boot 快照开始接管启动流程
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import { WorldProvider } from 'koota/react';
import './styles.css';
import { App } from './app';
import { loadingMachine } from './loading/loading-store';
import { world } from './world';

// Create root & render
loadingMachine.start();

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<WorldProvider world={world}>
			<App />
		</WorldProvider>
	</React.StrictMode>
);
