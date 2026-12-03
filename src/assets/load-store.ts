/**
 * [INPUT]: 依赖 @react-three/drei 的 useGLTF.clear、loading 状态机的快照订阅与操作、registry 的 MESH_URLS
 * [OUTPUT]: 对外提供 LoadState、getLoadState、subscribeLoadState、useLoadState、markPlayerReady、markLoadError、retryAssetLoad
 * [POS]: assets 层的兼容门面；只把旧调用点转发到 loading 状态机，不保存第二套加载状态
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useGLTF } from '@react-three/drei';
import {
	loadingMachine,
	useLoadState as useLoadingLoadState,
	type LoadingSnapshot,
} from '../loading/loading-store';
import { MESH_URLS } from './registry';

export type LoadState = LoadingSnapshot;

export const getLoadState = loadingMachine.getSnapshot;
export const subscribeLoadState = loadingMachine.subscribe;
export const useLoadState = useLoadingLoadState;

export function markPlayerReady() {
	loadingMachine.markPlayerReady();
}

export function markLoadError(error: unknown) {
	loadingMachine.reportError(error);
}

export function retryAssetLoad() {
	// 清掉 three 的失败缓存，否则重挂 Suspense 会立刻拿到同一个 rejection
	for (const url of MESH_URLS) useGLTF.clear(url);
	loadingMachine.retry();
}
