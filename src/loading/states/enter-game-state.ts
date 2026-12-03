/**
 * [INPUT]: 依赖 LoadingStateBase 与 const 的 LoadingState
 * [OUTPUT]: 对外提供 EnterGameState
 * [POS]: 收尾阶段；控制器先推进进度，本状态在进度达到 100% 后进入 Ready，不增加纯展示延迟
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { LoadingState } from '../const';
import { LoadingStateBase } from '../loading-state-base';

export class EnterGameState extends LoadingStateBase {
	onUpdate(): void {
		if (this.machine.progress >= 1) this.machine.transitionTo(LoadingState.Ready);
	}
}