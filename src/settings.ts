/**
 * [INPUT]: 依赖 localStorage（不可用时静默降级），依赖 react 的 useSyncExternalStore
 * [OUTPUT]: 对外提供灵敏度上下限/步长、getSensitivity、setSensitivity、adjustSensitivity、useSensitivity
 * [POS]: 玩家偏好持久化层，被 apply-input 每帧读取、暂停菜单调节
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'zhancheng.sensitivity';

export const SENSITIVITY_MIN = 0.4;
export const SENSITIVITY_MAX = 2;
export const SENSITIVITY_STEP = 0.2;

const DEFAULT_SENSITIVITY = 1;

function clamp(value: number) {
	// 保留一位小数，避免浮点累加出现 1.2000000000000002
	return Math.round(Math.min(SENSITIVITY_MAX, Math.max(SENSITIVITY_MIN, value)) * 10) / 10;
}

function readStored(): number {
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		const parsed = raw === null ? Number.NaN : Number(raw);
		return Number.isFinite(parsed) ? clamp(parsed) : DEFAULT_SENSITIVITY;
	} catch {
		// Electron 沙箱或隐私模式下 localStorage 可能不可用，退回默认值
		return DEFAULT_SENSITIVITY;
	}
}

let sensitivity = readStored();
const listeners = new Set<() => void>();

export function getSensitivity() {
	return sensitivity;
}

export function setSensitivity(value: number) {
	const next = clamp(value);
	if (next === sensitivity) return;
	sensitivity = next;
	try {
		window.localStorage.setItem(STORAGE_KEY, String(next));
	} catch {
		// 持久化失败不影响本次会话
	}
	for (const listener of listeners) listener();
}

export function adjustSensitivity(delta: number) {
	setSensitivity(sensitivity + delta);
}

export function subscribeSensitivity(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function useSensitivity() {
	return useSyncExternalStore(subscribeSensitivity, getSensitivity);
}
