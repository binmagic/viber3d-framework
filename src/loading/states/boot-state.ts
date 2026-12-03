/**
 * [INPUT]: 依赖 LoadingStateBase 与 const 的 LoadingState
 * [OUTPUT]: 对外提供 BootState
 * [POS]: 启动状态；保留一个更新帧后进入资源预加载，确保初始 Boot 快照可被观察
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { LoadingState } from '../const';
import { LoadingStateBase } from '../loading-state-base';

export class BootState extends LoadingStateBase {
	onUpdate(): void {
		this.machine.transitionTo(LoadingState.PreloadAssets);
	}
}