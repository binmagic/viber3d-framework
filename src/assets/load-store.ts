/**
 * [INPUT]: 依赖 react 的 useSyncExternalStore，依赖 @react-three/drei 的 useGLTF.clear，依赖 registry 的 MESH_URLS
 * [OUTPUT]: 对外提供 LoadState、getLoadState、useLoadState、markPlayerReady、markLoadError、retryAssetLoad
 * [POS]: assets 层的加载状态单一真源；PlayerRenderer 报告就绪，AssetErrorBoundary 写入错误，LoadingOverlay 读取并重试
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useGLTF } from '@react-three/drei';
import { useSyncExternalStore } from 'react';
import { MESH_URLS } from './registry';

export interface LoadState {
	/** 玩家 GLB 已解析并完成首次挂载 */
	playerReady: boolean;
	/** 资源加载错误；有值时 LoadingOverlay 显示错误面板而不是进度 */
	error: string | null;
	/** 每次重试递增，作为 AssetErrorBoundary 的 key 重挂挂起子树 */
	retryToken: number;
}

const initialState: LoadState = {
	playerReady: false,
	error: null,
	retryToken: 0,
};

let state = initialState;
const listeners = new Set<() => void>();

function setState(next: LoadState) {
	if (next === state) return;
	state = next;
	for (const listener of listeners) listener();
}

export function getLoadState() {
	return state;
}

export function subscribeLoadState(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function useLoadState() {
	return useSyncExternalStore(subscribeLoadState, getLoadState);
}

export function markPlayerReady() {
	if (state.playerReady) return;
	setState({ ...state, playerReady: true });
}

export function markLoadError(error: unknown) {
	const message = error instanceof Error ? error.message : String(error);
	if (state.error === message) return;
	setState({ ...state, error: message });
}

export function retryAssetLoad() {
	// 清掉 three 的失败缓存，否则重挂 Suspense 会立刻拿到同一个 rejection
	for (const url of MESH_URLS) useGLTF.clear(url);
	setState({
		playerReady: false,
		error: null,
		retryToken: state.retryToken + 1,
	});
}
