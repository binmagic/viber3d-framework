/**
 * [INPUT]: 依赖 const 的 LoadingState
 * [OUTPUT]: 对外提供 LoadingStateMachine 契约与 LoadingStateBase 抽象基类
 * [POS]: loading 状态对象与控制器之间的最小协议；状态只接收生命周期回调，不直接拥有进度
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { LoadingState } from './const';

export interface LoadingStateMachine {
	readonly playerReady: boolean;
	readonly progress: number;
	preloadCriticalAssets(): void;
	transitionTo(state: LoadingState): void;
	reportError(error: unknown): void;
}

export abstract class LoadingStateBase {
	constructor(protected readonly machine: LoadingStateMachine) {}

	onEnter(): void {}

	onExit(): void {}

	abstract onUpdate(): void;
}