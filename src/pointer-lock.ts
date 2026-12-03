/**
 * [INPUT]: 依赖 DOM Pointer Lock API（含旧版厂商前缀），依赖 react 的 useSyncExternalStore
 * [OUTPUT]: 对外提供 GamePhase、requestPointerLock、getGamePhase、subscribeGamePhase、useGamePhase
 * [POS]: 输入层的锁定状态机；poll-input 用相态门控键鼠采样，frameloop 用相态冻结运动，暂停菜单用 hook 驱动显隐
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useSyncExternalStore } from 'react';

/**
 * idle   —— 尚未进入游戏，等待点击/按键锁定鼠标
 * flying —— 鼠标已锁定，飞行系统全速运行
 * paused —— 飞行中丢失锁定（Esc / 失焦），暂停菜单接管
 */
export type GamePhase = 'idle' | 'flying' | 'paused';

// 旧浏览器仍在使用带厂商前缀的 Pointer Lock API
type PointerLockCanvas = HTMLCanvasElement & {
	mozRequestPointerLock?: () => void;
	webkitRequestPointerLock?: () => void;
};

type LegacyPointerLock = {
	// 新版返回 Promise，旧版返回 void，统一按 unknown 处理
	requestPointerLock?: () => unknown;
};

type PointerLockDocument = Document & {
	mozPointerLockElement?: Element | null;
	webkitPointerLockElement?: Element | null;
};

let phase: GamePhase = 'idle';
const listeners = new Set<() => void>();

function setPhase(next: GamePhase) {
	if (phase === next) return;
	phase = next;
	for (const listener of listeners) listener();
}

export function getGamePhase() {
	return phase;
}

function isCanvasLocked() {
	const canvas = document.querySelector('canvas');
	if (!canvas) return false;
	const pointerLockDocument = document as PointerLockDocument;
	return (
		document.pointerLockElement === canvas ||
		pointerLockDocument.mozPointerLockElement === canvas ||
		pointerLockDocument.webkitPointerLockElement === canvas
	);
}

export function requestPointerLock() {
	const canvas = document.querySelector('canvas');
	if (!canvas || isCanvasLocked()) return;

	const requestLock =
		(canvas as LegacyPointerLock).requestPointerLock ??
		(canvas as PointerLockCanvas).mozRequestPointerLock ??
		(canvas as PointerLockCanvas).webkitRequestPointerLock;

	// 新版 Chromium 的 requestPointerLock 返回 Promise；窗口未聚焦或处于
	// Esc 后的冷却期会 reject，不吞掉会产生 unhandled rejection
	const pendingLock: unknown = requestLock?.call(canvas);
	if (pendingLock && typeof (pendingLock as { catch?: unknown }).catch === 'function') {
		(pendingLock as Promise<void>).catch(() => {});
	}
}

function syncPhase() {
	if (isCanvasLocked()) {
		setPhase('flying');
	} else if (phase === 'flying') {
		// 只在飞行中丢失锁定时进入暂停，避免初始未锁定被误判为暂停
		setPhase('paused');
	}
}

document.addEventListener('pointerlockchange', syncPhase);
document.addEventListener('mozpointerlockchange', syncPhase);
document.addEventListener('webkitpointerlockchange', syncPhase);

// 锁定态按 Esc 由浏览器原生释放指针，这里只处理“已暂停时按 Esc 继续”，
// 保证 Esc 对玩家只有一个语义：暂停 / 恢复
window.addEventListener('keydown', (event) => {
	if (event.key === 'Escape' && phase === 'paused') requestPointerLock();
});

export function subscribeGamePhase(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function useGamePhase() {
	return useSyncExternalStore(subscribeGamePhase, getGamePhase);
}
