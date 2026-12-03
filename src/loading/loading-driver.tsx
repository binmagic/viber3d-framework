/**
 * [INPUT]: 依赖 React 的 useEffect 与 loading-store 的 loadingMachine 单例
 * [OUTPUT]: 对外提供 LoadingMachineDriver 组件
 * [POS]: Canvas 外的帧驱动；用 requestAnimationFrame 推进状态机，StrictMode 下只保留一个循环
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useEffect } from 'react';
import { loadingMachine } from './loading-store';

let activeDrivers = 0;
let animationFrame: number | null = null;
let lastTimestamp: number | null = null;

function tick(timestamp: number) {
	const previousTimestamp = lastTimestamp;
	lastTimestamp = timestamp;

	if (previousTimestamp !== null) loadingMachine.update((timestamp - previousTimestamp) / 1000);
	animationFrame = requestAnimationFrame(tick);
}

function startLoop() {
	if (animationFrame !== null) return;
	lastTimestamp = null;
	animationFrame = requestAnimationFrame(tick);
}

function stopLoop() {
	if (animationFrame !== null) cancelAnimationFrame(animationFrame);
	animationFrame = null;
	lastTimestamp = null;
}

export function LoadingMachineDriver() {
	useEffect(() => {
		activeDrivers += 1;
		if (activeDrivers === 1) startLoop();

		return () => {
			activeDrivers -= 1;
			if (activeDrivers === 0) stopLoop();
		};
	}, []);

	return null;
}