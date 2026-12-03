/**
 * [INPUT]: 依赖 LoadingStateBase
 * [OUTPUT]: 对外提供 ErrorState
 * [POS]: 统一错误终态；进度由控制器冻结，错误文案与重试入口由加载遮罩呈现
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { LoadingStateBase } from '../loading-state-base';

export class ErrorState extends LoadingStateBase {
	onUpdate(): void {}
}