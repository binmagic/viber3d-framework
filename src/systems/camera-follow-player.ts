/**
 * [INPUT]: 依赖 three 的 Vector3/Euler/Quaternion/Matrix4，依赖 config 的 CAMERA 参数，依赖 traits
 * [OUTPUT]: 对外提供 cameraFollowPlayer 系统
 * [POS]: systems 的相机层，在位移之后、syncView 之前更新追尾相机 Transform；Zoom 缩放追尾距离
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { World } from 'koota';
import * as THREE from 'three';
import { CAMERA } from '../config';
import { IsCamera, IsPlayer, Transform, Zoom } from '../traits';

const CAMERA_OFFSET = new THREE.Vector3(...CAMERA.offset);

export const cameraFollowPlayer = (world: World) => {
	const player = world.queryFirst(IsPlayer, Transform);
	if (!player) return;

	const playerTransform = player.get(Transform)!;

	world.query(IsCamera, Transform, Zoom).updateEach(([cameraTransform, zoom]) => {
		// Calculate the desired camera position
		const offsetRotated = CAMERA_OFFSET.clone()
			.applyEuler(
				new THREE.Euler(
					playerTransform.rotation.x * CAMERA.rotationInfluence,
					playerTransform.rotation.y * CAMERA.rotationInfluence,
					0 // Don't roll with the player
				)
			)
			.multiplyScalar(zoom.value);

		// Calculate target position with look-ahead
		const playerForward = new THREE.Vector3(0, 0, -1)
			.applyEuler(playerTransform.rotation)
			.multiplyScalar(CAMERA.lookAheadDistance);

		const targetPosition = new THREE.Vector3().copy(playerTransform.position).add(offsetRotated);

		// Calculate look-at point (ahead of the player)
		const lookAtPoint = new THREE.Vector3().copy(playerTransform.position).add(playerForward);

		// Smoothly move camera position
		cameraTransform.position.lerp(targetPosition, CAMERA.positionDamping);

		// Calculate and apply camera rotation
		const targetRotation = new THREE.Quaternion().setFromRotationMatrix(
			new THREE.Matrix4().lookAt(cameraTransform.position, lookAtPoint, new THREE.Vector3(0, 1, 0))
		);

		// Apply smooth rotation using quaternion slerp
		const currentQuat = new THREE.Quaternion().setFromEuler(cameraTransform.rotation);
		currentQuat.slerp(targetRotation, CAMERA.rotationDamping);
		cameraTransform.rotation.setFromQuaternion(currentQuat);

		// Ensure camera stays within distance limits
		const distanceToPlayer = cameraTransform.position.distanceTo(playerTransform.position);
		if (distanceToPlayer < CAMERA.minDistance || distanceToPlayer > CAMERA.maxDistance) {
			const idealDistance = THREE.MathUtils.clamp(
				distanceToPlayer,
				CAMERA.minDistance,
				CAMERA.maxDistance
			);
			const direction = cameraTransform.position
				.clone()
				.sub(playerTransform.position)
				.normalize()
				.multiplyScalar(idealDistance);
			cameraTransform.position.copy(playerTransform.position).add(direction);
		}
	});
};
