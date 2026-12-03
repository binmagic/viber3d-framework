/**
 * [INPUT]: 依赖 LoadingStateBase
 * [OUTPUT]: 对外提供 ReadyState
 * [POS]: 加载终态；不推进业务、不产生额外快照，加载遮罩据此卸载
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { LoadingStateBase } from '../loading-state-base';

export class ReadyState extends LoadingStateBase {
	onUpdate(): void {}
}