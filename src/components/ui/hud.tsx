/**
 * [INPUT]: 依赖 use-telemetry 的 DOM 快照、panels 原语、pause-menu 覆盖层
 * [OUTPUT]: 对外提供 Hud 组件（四角面板 + 中央准星 + 暂停覆盖层）
 * [POS]: Canvas 外的 DOM HUD 入口，被 app.tsx 挂载为全屏覆盖层；根节点 pointer-events-none，点击穿透到 canvas
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { BrandPanel, ControlsPanel, Crosshair, SpeedPanel, StatusPanel } from './panels';
import { PauseMenu } from './pause-menu';
import { useHudTelemetry } from './use-telemetry';

export function Hud() {
	const telemetry = useHudTelemetry();

	return (
		// 固定全屏层：只有暂停菜单显式恢复 pointer-events，其余区域让点击落到 canvas
		<div className="pointer-events-none fixed inset-0 z-10 flex select-none flex-col justify-between p-[18px] font-sans text-hud-text">
			{/* 顶部：品牌 / 状态 */}
			<div className="flex items-start justify-between gap-3">
				<BrandPanel />
				<StatusPanel telemetry={telemetry} />
			</div>

			{/* 中部：准星 */}
			<div className="flex flex-1 items-center justify-center">
				<Crosshair />
			</div>

			{/* 底部：速度 / 操作 */}
			<div className="flex items-end justify-between gap-3">
				<SpeedPanel telemetry={telemetry} />
				<ControlsPanel />
			</div>

			{/* 暂停覆盖层：fixed 定位，不在文档流中占位 */}
			<PauseMenu />
		</div>
	);
}
