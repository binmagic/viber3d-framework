/**
 * [INPUT]: 依赖 LoadingStateBase 与 const 的 LoadingState
 * [OUTPUT]: 对外提供 AwaitSceneReadyState
 * [POS]: 场景消费阶段；进入与更新都检查 playerReady，避免过早完成时丢失就绪信号
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { LoadingState } from '../const';
import { LoadingStateBase } from '../loading-state-base';

export class AwaitSceneReadyState extends LoadingStateBase {
	onEnter(): void {
		this.advanceIfReady();
	}

	onUpdate(): void {
		this.advanceIfReady();
	}

	private advanceIfReady() {
		if (this.machine.playerReady) this.machine.transitionTo(LoadingState.EnterGame);
	}
}