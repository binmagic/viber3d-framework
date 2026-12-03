/**
 * [INPUT]: 依赖 react 的 Component/ErrorInfo/ReactNode，依赖 assets/load-store 的 markLoadError
 * [OUTPUT]: 对外提供 AssetErrorBoundary
 * [POS]: Canvas 内的资源错误边界；自身渲染 null，错误 UI 由 Canvas 外的 LoadingOverlay 统一接管
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { Component, type ReactNode } from 'react';
import { markLoadError } from '../assets/load-store';

interface Props {
	children: ReactNode;
}

interface State {
	failed: boolean;
}

export class AssetErrorBoundary extends Component<Props, State> {
	state: State = { failed: false };

	static getDerivedStateFromError(): State {
		return { failed: true };
	}

	componentDidCatch(error: Error) {
		markLoadError(error);
	}

	render() {
		return this.state.failed ? null : this.props.children;
	}
}
