/**
 * [INPUT]: 无外部依赖，只定义加载状态枚举与统一进度曲线
 * [OUTPUT]: 对外提供 LoadingState、LoadingSnapshot、LOADING_PROGRESS、MAX_UPDATE_DELTA_SECONDS
 * [POS]: loading 层的稳定协议；状态机、兼容门面、驱动与加载遮罩共同消费
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

export enum LoadingState {
	None = 'none',
	Boot = 'boot',
	PreloadAssets = 'preload-assets',
	AwaitSceneReady = 'await-scene-ready',
	EnterGame = 'enter-game',
	Ready = 'ready',
	Error = 'error',
}

export interface LoadingSnapshot {
	state: LoadingState;
	progress: number;
	playerReady: boolean;
	error: string | null;
	retryToken: number;
}

interface LoadingProgressRule {
	target: number;
	speed: number;
}

// Error 的进度由状态机保持当前值，因此没有静态目标。
export const LOADING_PROGRESS: Readonly<Record<Exclude<LoadingState, LoadingState.Error>, LoadingProgressRule>> = {
	[LoadingState.None]: { target: 0, speed: 0 },
	[LoadingState.Boot]: { target: 0, speed: 0 },
	[LoadingState.PreloadAssets]: { target: 0.3, speed: 0.35 },
	[LoadingState.AwaitSceneReady]: { target: 0.85, speed: 0.65 },
	[LoadingState.EnterGame]: { target: 1, speed: 0.9 },
	[LoadingState.Ready]: { target: 1, speed: 0 },
};

// 窗口恢复或断点调试后，避免一帧把进度直接推到目标。
export const MAX_UPDATE_DELTA_SECONDS = 0.1;