/**
 * [INPUT]: 依赖 koota 的 World，依赖 config 的 FLIGHT 手感常量与 settings 的玩家灵敏度倍率
 * [OUTPUT]: 对外提供 convertInputToMovement 系统
 * [POS]: systems 的操控层，把鼠标/键盘输入转成旋转与速度增量；被 frameloop 在飞行相态调用
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { World } from 'koota';
import * as THREE from 'three';
import { FLIGHT } from '../config';
import { getSensitivity } from '../settings';
import { Input, Movement, Time, Transform } from '../traits';

/**
 * convertInputToMovement:
 * Applies mouse pitch & yaw, forward & strafe thrust,
 * brake damping, and optional boost factor.
 */
export function convertInputToMovement(world: World) {
	const { delta } = world.get(Time)!;
	// 基础灵敏度 × 玩家在暂停菜单里调的倍率，每帧读取以即时生效
	const mouseSensitivity = FLIGHT.mouseSensitivity * getSensitivity();

	world.query(Input, Transform, Movement).updateEach(([input, transform, movement]) => {
		const { velocity, thrust } = movement;

		transform.rotation.x -= input.mouseDelta.y * mouseSensitivity;
		transform.rotation.y -= input.mouseDelta.x * mouseSensitivity;

		// Apply roll based on Q/R keys
		const rollSpeed = FLIGHT.rollSpeed * delta;
		if (input.roll !== 0) {
			transform.rotation.z += input.roll * rollSpeed;
		}

		// (No clamp => full freedom to loop or look up/down as in No Man's Sky)

		// 2) Compute local directions
		const forwardDir = new THREE.Vector3(0, 0, -1).applyEuler(transform.rotation);
		const strafeDir = new THREE.Vector3(1, 0, 0).applyEuler(transform.rotation);

		// 3) Determine thrust force
		const boostFactor = input.boost ? FLIGHT.boostThrustFactor : 1;
		const thrustForce = thrust * delta * 100 * boostFactor;

		// Forward/back
		velocity.addScaledVector(forwardDir, input.forward * thrustForce);

		// Strafe left/right
		velocity.addScaledVector(strafeDir, input.strafe * thrustForce);

		// 4) Brake
		if (input.brake) {
			// Slight damping each frame if S is pressed
			velocity.multiplyScalar(0.98);
		}
	});
}
