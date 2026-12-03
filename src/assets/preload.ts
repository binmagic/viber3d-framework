/**
 * [INPUT]: 依赖 @react-three/drei 的 useGLTF.preload，依赖 registry 的 MESH
 * [OUTPUT]: 对外提供 preloadCriticalAssets
 * [POS]: assets 层的加载时序入口；main.tsx 在首次 render 前调用，drei 按 URL 缓存，重复调用幂等
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useGLTF } from '@react-three/drei';
import { MESH } from './registry';

// 进入游戏前必须就绪的资源。DOM HUD 使用系统字体，无需额外的字体加载。
export function preloadCriticalAssets() {
	useGLTF.preload(MESH.fighter);
}
