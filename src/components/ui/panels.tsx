/**
 * [INPUT]: 依赖 react 的 ReactNode、copy.ts 文案、use-telemetry 的 HudTelemetry 快照
 * [OUTPUT]: 对外提供 Panel/BiText/KeyCap/HudButton 原语，以及 Brand/Status/Speed/Controls/Crosshair 面板
 * [POS]: components/ui 的 DOM 展示层，由 hud.tsx 与 pause-menu.tsx 组合；颜色只走 styles.css 的 hud-* Tailwind token
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import type { ReactNode } from 'react';
import { copy } from './copy';
import type { HudTelemetry } from './use-telemetry';

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
	return (
		<div
			className={`flex flex-col gap-1.5 rounded-[10px] border border-hud-border bg-hud-panel p-3 ${className}`}
		>
			{children}
		</div>
	);
}

export function BiText({
	en,
	zh,
	className = '',
}: {
	en: string;
	zh: string;
	className?: string;
}) {
	return <span className={`text-[9px] tracking-[0.1em] text-hud-muted ${className}`}>{`${en} / ${zh}`}</span>;
}

export function KeyCap({ label }: { label: string }) {
	return (
		<span className="inline-flex min-w-11 items-center justify-center rounded border border-white/15 bg-white/10 px-1.5 py-0.5 text-[9px] text-hud-text">
			{label}
		</span>
	);
}

/** 可点击主按钮：暂停菜单里唯一的“继续飞行”入口 */
export function HudButton({ label, onClick }: { label: string; onClick: () => void }) {
	return (
		<button
			type="button"
			onClick={onClick}
			className="cursor-pointer rounded-md bg-hud-accent px-5 py-2 text-xs font-semibold tracking-[0.14em] text-hud-ink transition-colors hover:bg-hud-accent-hover active:bg-hud-accent-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-accent/60"
		>
			{label}
		</button>
	);
}

function StatRow({
	label,
	value,
	valueClassName = 'text-hud-text',
}: {
	label: string;
	value: string;
	valueClassName?: string;
}) {
	return (
		<div className="flex min-w-[190px] justify-between gap-4 text-[9px]">
			<span className="text-hud-muted">{label}</span>
			<span className={valueClassName}>{value}</span>
		</div>
	);
}

export function BrandPanel() {
	return (
		<Panel className="gap-1">
			<span className="text-lg tracking-[0.2em]">{copy.brand}</span>
			<BiText en={copy.subtitle.en} zh={copy.subtitle.zh} />
		</Panel>
	);
}

export function StatusPanel({ telemetry }: { telemetry: HudTelemetry }) {
	const lockValue = telemetry.locked
		? `${copy.lockedShort.en} / ${copy.lockedShort.zh}`
		: `${copy.free.en} / ${copy.free.zh}`;

	return (
		<Panel className="items-end">
			<BiText en={copy.status.en} zh={copy.status.zh} />
			<StatRow label={`${copy.online.en} / ${copy.online.zh}`} value="SYS" valueClassName="text-hud-online" />
			<StatRow
				label={`${copy.mouse.en} / ${copy.mouse.zh}`}
				value={lockValue}
				valueClassName={telemetry.locked ? 'text-hud-accent' : 'text-hud-text'}
			/>
			<StatRow label={`${copy.fps.en} / ${copy.fps.zh}`} value={String(telemetry.fps)} />
			{!telemetry.locked && (
				<BiText en={copy.unlocked.en} zh={copy.unlocked.zh} className="text-hud-accent" />
			)}
		</Panel>
	);
}

export function SpeedPanel({ telemetry }: { telemetry: HudTelemetry }) {
	const ratio =
		telemetry.maxSpeed > 0 ? Math.min(1, Math.max(0, telemetry.speed / telemetry.maxSpeed)) : 0;

	return (
		<Panel>
			<BiText en={copy.speed.en} zh={copy.speed.zh} />
			<div className="flex items-end gap-1">
				<span className="text-[26px] leading-none tabular-nums">{telemetry.speed.toFixed(1)}</span>
				<BiText en={copy.unit.en} zh={copy.unit.zh} className="mb-1" />
			</div>
			<div className="mt-1 h-1.5 w-[180px] overflow-hidden rounded-full bg-hud-track">
				<div
					className="h-full rounded-full bg-hud-accent transition-[width] duration-150"
					style={{ width: `${Math.round(ratio * 100)}%` }}
				/>
			</div>
			<div className="mt-1 flex items-center justify-between gap-2">
				<BiText
					en={copy.boost.en}
					zh={copy.boost.zh}
					className={telemetry.boost ? 'text-hud-accent' : 'text-hud-muted'}
				/>
				<span
					className={`h-1.5 w-1.5 rounded-full ${telemetry.boost ? 'bg-hud-accent' : 'bg-hud-track'}`}
				/>
			</div>
		</Panel>
	);
}

export function ControlsPanel() {
	return (
		<Panel>
			<BiText en={copy.controls.en} zh={copy.controls.zh} />
			{copy.keys.map((row) => (
				<div key={row.key} className="flex items-center gap-2">
					<KeyCap label={row.key} />
					<span className="text-[9px] text-hud-muted">{`${row.en} / ${row.zh}`}</span>
				</div>
			))}
		</Panel>
	);
}

export function Crosshair() {
	return (
		<div
			aria-hidden="true"
			className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-hud-accent/55"
		>
			<span className="h-1 w-1 rounded-full bg-hud-accent" />
		</div>
	);
}
