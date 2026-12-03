/**
 * [INPUT]: 依赖 pointer-lock 的相态与 requestPointerLock、settings 的灵敏度读写、copy/panels 原语
 * [OUTPUT]: 对外提供 PauseMenu 覆盖层
 * [POS]: components/ui 的交互层；DOM 全屏遮罩，仅在 phase === 'paused' 时挂载，是 HUD 中唯一 pointer-events-auto 的区域
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { requestPointerLock, useGamePhase } from '../../pointer-lock';
import {
	adjustSensitivity,
	SENSITIVITY_MAX,
	SENSITIVITY_MIN,
	SENSITIVITY_STEP,
	useSensitivity,
} from '../../settings';
import { copy } from './copy';
import { BiText, HudButton, Panel } from './panels';

function StepButton({
	label,
	onClick,
	disabled,
}: {
	label: string;
	onClick: () => void;
	disabled: boolean;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			disabled={disabled}
			className="flex h-[22px] w-[26px] items-center justify-center rounded border border-hud-border bg-white/10 text-xs text-hud-text transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-accent/60 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/10"
		>
			{label}
		</button>
	);
}

/**
 * 暂停覆盖层：HUD 根节点是 pointer-events-none，这里显式改回 auto 以接收点击。
 * 遮罩的点击不恢复飞行，避免误触；恢复只走 Resume 按钮或 Esc。
 */
export function PauseMenu() {
	const phase = useGamePhase();
	const sensitivity = useSensitivity();

	if (phase !== 'paused') return null;

	return (
		<div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-hud-scrim p-4">
			<Panel className="w-[min(380px,90vw)] items-center gap-3.5 p-5">
				<span className="text-[22px] tracking-[0.3em]">
					{`${copy.paused.en} / ${copy.paused.zh}`}
				</span>

				<HudButton label={`${copy.resume.en} / ${copy.resume.zh}`} onClick={requestPointerLock} />

				<BiText en={copy.escResume.en} zh={copy.escResume.zh} />

				<div className="my-0.5 h-px w-full bg-hud-border" />

				<div className="flex w-full items-center justify-between gap-2.5">
					<span className="text-[10px] text-hud-muted">
						{`${copy.sensitivity.en} / ${copy.sensitivity.zh}`}
					</span>
					<div className="flex items-center gap-2">
						<StepButton
							label="-"
							disabled={sensitivity <= SENSITIVITY_MIN}
							onClick={() => adjustSensitivity(-SENSITIVITY_STEP)}
						/>
						<span className="w-10 text-center text-xs tabular-nums">{`${sensitivity.toFixed(1)}x`}</span>
						<StepButton
							label="+"
							disabled={sensitivity >= SENSITIVITY_MAX}
							onClick={() => adjustSensitivity(SENSITIVITY_STEP)}
						/>
					</div>
				</div>
			</Panel>
		</div>
	);
}
