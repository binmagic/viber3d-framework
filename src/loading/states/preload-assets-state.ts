/**
 * [INPUT]: 依赖 LoadingStateBase 与 const 的 LoadingState
 * [OUTPUT]: 对外提供 PreloadAssetsState
 * [POS]: 临界资源阶段；进入时启动预加载，下一帧把控制权交给场景就绪阶段
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { LoadingState } from '../const';
import { LoadingStateBase } from '../loading-state-base';

export class PreloadAssetsState extends LoadingStateBase {
	onEnter(): void {
		this.machine.preloadCriticalAssets();
	}

	onUpdate(): void {
		this.machine.transitionTo(LoadingState.AwaitSceneReady);
	}
}