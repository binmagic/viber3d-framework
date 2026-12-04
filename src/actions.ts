/**
 * [INPUT]: 依赖 koota 的 createActions，依赖 config 的 PLAYER 手感常量，依赖 traits
 * [OUTPUT]: 对外提供 actions（spawnPlayer / spawnCamera）
 * [POS]: ECS 实体工厂层，被 startup.tsx 消费；初始运动参数统一取自 config
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { createActions } from 'koota';
import * as THREE from 'three';
import { PLAYER } from './config';
import { Input, IsCamera, IsPlayer, MaxSpeed, Movement, Transform, Zoom } from './traits';

export const actions = createActions((world) => ({
	spawnPlayer: () =>
		world.spawn(
			IsPlayer,
			Transform,
			Input,
			Movement({ thrust: PLAYER.thrust, damping: PLAYER.damping }),
			MaxSpeed({ maxSpeed: PLAYER.maxSpeed })
		),
	spawnCamera: (position: [number, number, number]) => {
		return world.spawn(Transform({ position: new THREE.Vector3(...position) }), IsCamera, Zoom);
	},
}));
