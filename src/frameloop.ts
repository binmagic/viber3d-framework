/**
 * [INPUT]: 依赖 pointer-lock 的 getGamePhase，依赖全部每帧系统
 * [OUTPUT]: 对外提供 GameLoop 组件
 * [POS]: 渲染循环编排层；飞行相态下跑完整运动链，暂停时冻结运动与相机
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useFrame } from '@react-three/fiber';
import { useWorld } from 'koota/react';
import { getGamePhase } from './pointer-lock';
import { convertInputToMovement } from './systems/apply-input';
import { cameraFollowPlayer } from './systems/camera-follow-player';
import { limitSpeed } from './systems/limit-speed';
import { moveEntities } from './systems/move-entities';
import { pollInput } from './systems/poll-input';
import { syncView } from './systems/sync-view';
import { updateTime } from './systems/update-time';

/**
 * 每帧固定顺序：时间 -> 采样输入 -> 输入转运动 -> 限速 -> 位移 -> 相机跟随 -> 视图同步。
 * delta 依赖 updateTime 先行，视图同步必须最后，保证渲染读到的是本帧最终 Transform。
 * 暂停时仍跑 pollInput（清零输入）与 syncView，但冻结运动/相机，飞船不会在菜单后漂移。
 */
export function GameLoop() {
	const world = useWorld();

	useFrame(() => {
		updateTime(world);
		pollInput(world);

		if (getGamePhase() === 'flying') {
			convertInputToMovement(world);
			limitSpeed(world);
			moveEntities(world);
			cameraFollowPlayer(world);
		}

		syncView(world);
	});

	return null;
}
