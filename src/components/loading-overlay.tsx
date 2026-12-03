/**
 * [INPUT]: 依赖 assets/load-store 的兼容门面与 ui/copy 的加载文案
 * [OUTPUT]: 对外提供 LoadingOverlay 组件
 * [POS]: Canvas 外的 DOM 加载遮罩；只展示状态机快照，不驱动迁移，也不读取 drei 的独立进度
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { LoadingState } from '../loading/const';
import { retryAssetLoad, useLoadState } from '../assets/load-store';
import { copy } from './ui/copy';

function getStageLabel(state: LoadingState, playerReady: boolean) {
	switch (state) {
		case LoadingState.Boot:
			return copy.loading.boot;
		case LoadingState.PreloadAssets:
			return copy.loading.preloadAssets;
		case LoadingState.AwaitSceneReady:
			return playerReady ? copy.loading.fighterReady : copy.loading.awaitSceneReady;
		case LoadingState.EnterGame:
			return copy.loading.enterGame;
		default:
			return copy.loading.fighter;
	}
}

export function LoadingOverlay() {
	const { state, progress, playerReady, error } = useLoadState();

	if (state === LoadingState.Ready) return null;

	const percent = Math.round(Math.min(1, Math.max(0, progress)) * 100);
	const isError = state === LoadingState.Error;

	return (
		<div
			className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-4 overflow-hidden bg-hud-bg p-6 text-center font-sans tracking-[0.08em] text-hud-text select-none"
			role="status"
			aria-live="polite"
			data-loading-state={state}
			data-loading-progress={progress}
		>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute h-72 w-72 rounded-full bg-hud-accent/10 blur-3xl"
			/>

			<div className="relative text-[26px] font-bold tracking-[0.22em] indent-[0.22em]">{copy.brand}</div>

			{isError ? (
				<div className="relative flex max-w-[560px] flex-col items-center gap-3" role="alert">
					<div className="text-sm tracking-[0.12em] text-hud-accent">{copy.loading.errorTitle}</div>
					<code className="max-w-full rounded-lg border border-white/15 px-3 py-2.5 text-[11px] leading-relaxed tracking-normal text-hud-text [overflow-wrap:anywhere] select-text">
						{error || copy.loading.errorTitle}
					</code>
					<button
						type="button"
						onClick={retryAssetLoad}
						className="cursor-pointer rounded-md border border-hud-accent px-5 py-2 text-xs tracking-[0.14em] text-hud-accent transition-colors hover:bg-hud-accent hover:text-hud-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-accent/60"
					>
						{copy.loading.retry}
					</button>
				</div>
			) : (
				<>
					<div className="relative text-xs text-hud-muted">{copy.loading.subtitle}</div>

					<div
						className="relative h-[3px] w-[min(420px,72vw)] overflow-hidden rounded-full bg-hud-track"
						role="progressbar"
						aria-valuemin={0}
						aria-valuemax={100}
						aria-valuenow={percent}
					>
						<div
							className="h-full bg-hud-accent shadow-[0_0_12px_var(--color-hud-accent)] transition-[width] duration-150"
							style={{ width: `${percent}%` }}
						/>
					</div>

					<div className="relative min-h-4 text-[11px] tabular-nums text-hud-muted">{percent}%</div>

					<div className="relative text-xs text-hud-muted">{getStageLabel(state, playerReady)}</div>
				</>
			)}
		</div>
	);
}
