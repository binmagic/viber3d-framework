/**
 * [INPUT]: 依赖 @react-three/drei 的 useProgress、assets/load-store 的快照与重试、ui/copy 的加载文案
 * [OUTPUT]: 对外提供 LoadingOverlay 组件
 * [POS]: Canvas 外的 DOM 加载遮罩；以 Tailwind 绘制，遮挡首帧并呈现进度、错误与重试
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useProgress } from '@react-three/drei';
import { retryAssetLoad, useLoadState } from '../assets/load-store';
import { copy } from './ui/copy';

export function LoadingOverlay() {
	const { playerReady, error } = useLoadState();
	const { progress, total, item } = useProgress();

	if (playerReady && !error) return null;

	const percent = total > 0 ? Math.min(100, Math.max(0, progress)) : 0;
	const itemName = item.split('/').pop();

	return (
		<div
			className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-4 overflow-hidden bg-hud-bg p-6 text-center font-sans tracking-[0.08em] text-hud-text select-none"
			role="status"
			aria-live="polite"
		>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute h-72 w-72 rounded-full bg-hud-accent/10 blur-3xl"
			/>

			<div className="relative text-[26px] font-bold tracking-[0.22em] indent-[0.22em]">{copy.brand}</div>

			{error ? (
				<div className="relative flex max-w-[560px] flex-col items-center gap-3" role="alert">
					<div className="text-sm tracking-[0.12em] text-hud-accent">{copy.loading.errorTitle}</div>
					<code className="max-w-full rounded-lg border border-white/15 px-3 py-2.5 text-[11px] leading-relaxed tracking-normal text-hud-text [overflow-wrap:anywhere] select-text">
						{error}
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
						aria-valuenow={Math.round(percent)}
					>
						<div
							className="h-full bg-hud-accent shadow-[0_0_12px_var(--color-hud-accent)] transition-[width] duration-150"
							style={{ width: `${percent}%` }}
						/>
					</div>

					<div className="relative min-h-4 text-[11px] tabular-nums text-hud-muted">
						{Math.round(percent)}%{itemName ? ` · ${itemName}` : ''}
					</div>

					<div className="relative text-xs text-hud-muted">
						{playerReady ? copy.loading.fighterReady : copy.loading.fighter}
					</div>
				</>
			)}
		</div>
	);
}
