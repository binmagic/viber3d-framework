/**
 * [INPUT]: 依赖 R3F 的 useFrame/useThree、koota 的 useWorld 与飞行 traits、config 的 BOOST_MULTIPLIER、use-telemetry 的 setHudTelemetry
 * [OUTPUT]: 对外提供 TelemetryBridge 组件（渲染 null）
 * [POS]: Canvas 内的遥测采样桥；把 ECS/pointer lock/FPS 以 10Hz 写入外部 store，DOM HUD 不接触 R3F 上下文
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useFrame, useThree } from '@react-three/fiber';
import { useWorld } from 'koota/react';
import { useRef } from 'react';
import { BOOST_MULTIPLIER, PLAYER } from '../../config';
import { Input, IsPlayer, MaxSpeed, Movement } from '../../traits';
import { setHudTelemetry } from './use-telemetry';

// 10Hz 足够 HUD 可读，又不会让 DOM 每个渲染帧重渲染
const SAMPLE_INTERVAL = 0.1;

export function TelemetryBridge() {
	const world = useWorld();
	const gl = useThree((state) => state.gl);
	const elapsed = useRef(0);
	const frames = useRef(0);

	useFrame((_, delta) => {
		elapsed.current += delta;
		frames.current += 1;
		if (elapsed.current < SAMPLE_INTERVAL) return;

		const fps = Math.round(frames.current / elapsed.current);
		elapsed.current = 0;
		frames.current = 0;

		const player = world.queryFirst(IsPlayer, Movement, MaxSpeed, Input);
		const movement = player?.get(Movement);
		const boost = player?.get(Input)?.boost ?? false;
		// 仪表上限跟随 Boost 提升，速度条才能真正反映“推进”后的余量
		const baseMaxSpeed = player?.get(MaxSpeed)?.maxSpeed ?? PLAYER.maxSpeed;
		const maxSpeed = boost ? baseMaxSpeed * BOOST_MULTIPLIER : baseMaxSpeed;
		// 保留一位小数：既稳定又足以驱动数值与进度条
		const speed = Math.round((movement?.velocity.length() ?? 0) * 10) / 10;
		const locked = document.pointerLockElement === gl.domElement;

		setHudTelemetry({ speed, maxSpeed, boost, locked, fps });
	});

	return null;
}
