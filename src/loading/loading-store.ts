/**
 * [INPUT]: 依赖 React 的 useSyncExternalStore 与 loading-machine 的 LoadingMachine
 * [OUTPUT]: 对外提供 loadingMachine 单例、useLoadState、useLoadingRetryToken 与类型重导出
 * [POS]: loading 层的 React 适配层；控制器仍是真源，hook 只订阅稳定快照
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useSyncExternalStore } from 'react';
import { LoadingMachine } from './loading-machine';

export { LoadingState, type LoadingSnapshot } from './const';

export const loadingMachine = new LoadingMachine();

function getRetryToken() {
	return loadingMachine.getSnapshot().retryToken;
}

export function useLoadState() {
	return useSyncExternalStore(loadingMachine.subscribe, loadingMachine.getSnapshot);
}

// App 只需要 retryToken；分离 selector，避免 Canvas 组合根随每帧进度重渲染。
export function useLoadingRetryToken() {
	return useSyncExternalStore(loadingMachine.subscribe, getRetryToken);
}