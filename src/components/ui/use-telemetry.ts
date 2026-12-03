/**
 * [INPUT]: 依赖 react 的 useSyncExternalStore，依赖 config 的 PLAYER.maxSpeed 作为初始仪表上限
 * [OUTPUT]: 对外提供 HudTelemetry、useHudTelemetry（DOM 侧订阅）、getHudTelemetry/setHudTelemetry（Canvas 侧写入）
 * [POS]: components/ui 的数据层外部 store；Canvas 内的 TelemetryBridge 以 10Hz 写入，Canvas 外的 DOM HUD 订阅
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useSyncExternalStore } from 'react';
import { PLAYER } from '../../config';

export interface HudTelemetry {
	speed: number;
	maxSpeed: number;
	boost: boolean;
	locked: boolean;
	fps: number;
}

const INITIAL: HudTelemetry = {
	speed: 0,
	maxSpeed: PLAYER.maxSpeed,
	boost: false,
	locked: false,
	fps: 0,
};

let snapshot = INITIAL;
const listeners = new Set<() => void>();

export function getHudTelemetry() {
	return snapshot;
}

export function subscribeHudTelemetry(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

/** 由 Canvas 内的采样器调用；相同快照不触发 DOM 重渲染 */
export function setHudTelemetry(next: HudTelemetry) {
	if (
		snapshot.speed === next.speed &&
		snapshot.maxSpeed === next.maxSpeed &&
		snapshot.boost === next.boost &&
		snapshot.locked === next.locked &&
		snapshot.fps === next.fps
	) {
		return;
	}
	snapshot = next;
	for (const listener of listeners) listener();
}

export function useHudTelemetry() {
	return useSyncExternalStore(subscribeHudTelemetry, getHudTelemetry);
}
