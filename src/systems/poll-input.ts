/**
 * [INPUT]: 依赖 DOM 键鼠/滚轮事件，依赖 pointer-lock 的相态与 requestPointerLock，依赖 config 的 CAMERA，依赖 koota 的 Input/IsPlayer/IsCamera/Zoom traits
 * [OUTPUT]: 对外提供 pollInput 系统，把键盘/鼠标状态写入玩家 Input（非飞行相态强制清零），并把滚轮缩放写入相机 Zoom
 * [POS]: systems 的输入采样层，每帧最先读取外部输入；不改运动，只负责状态搬运
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { World } from 'koota';
import * as THREE from 'three';
import { CAMERA } from '../config';
import { getGamePhase, requestPointerLock } from '../pointer-lock';
import { Input, IsCamera, IsPlayer, Zoom } from '../traits';

// We'll keep a simple in-memory state of the keys and mouse movement.
const state = {
	forward: 0, // +1 when W is down
	strafe: 0, // +1 when D is down, -1 when A is down
	brake: false, // true when S is down
	boost: false, // true when SPACE is down
	roll: 0, // +1 when R is down, -1 when Q is down
	mouseDeltaX: 0,
	mouseDeltaY: 0,
};

// 滚轮缩放目标系数：乘在 CAMERA.offset 上；范围按 min/maxDistance 折算，
// 与 camera-follow-player 的距离钳制保持同一真值
const BASE_DISTANCE = Math.hypot(...CAMERA.offset);
const ZOOM_MIN = CAMERA.minDistance / BASE_DISTANCE;
const ZOOM_MAX = CAMERA.maxDistance / BASE_DISTANCE;
let zoomTarget = 1;

function resetState() {
	state.forward = 0;
	state.strafe = 0;
	state.brake = false;
	state.boost = false;
	state.roll = 0;
	state.mouseDeltaX = 0;
	state.mouseDeltaY = 0;
}

// 只有飞行键才触发“按键进入游戏”，避免 Shift/Cmd 等修饰键也抢指针
const LOCK_KEYS = new Set(['w', 'a', 's', 'd', 'q', 'r', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);

// Listen for key presses
window.addEventListener('keydown', (e) => {
	const phaseNow = getGamePhase();

	// 未进入游戏时按飞行键请求锁定；暂停中的恢复只交给 pointer-lock 的 Esc 处理，
	// 避免在菜单里按 W 就意外恢复飞行
	if (phaseNow !== 'flying') {
		if (phaseNow === 'idle' && LOCK_KEYS.has(e.key.toLowerCase())) requestPointerLock();
		return;
	}

	switch (e.key.toLowerCase()) {
		case 'w':
		case 'arrowup':
			state.forward = 1;
			break;
		case 's':
		case 'arrowdown':
			state.brake = true;
			break;
		case 'a':
		case 'arrowleft':
			state.strafe = -1;
			break;
		case 'd':
		case 'arrowright':
			state.strafe = 1;
			break;
		case ' ':
			state.boost = true;
			break;
		case 'q':
			state.roll = -1; // Roll left
			break;
		case 'r':
			state.roll = 1; // Roll right
			break;
	}
});

// Listen for mouse clicks to request pointer lock
window.addEventListener('click', () => {
	// 只有“尚未开始”阶段点击才自动锁定；暂停阶段必须点 Resume 或按 Esc，
	// 否则调节灵敏度等菜单操作会被误当成恢复飞行
	if (getGamePhase() === 'idle') requestPointerLock();
});

window.addEventListener('keyup', (e) => {
	switch (e.key.toLowerCase()) {
		case 'w':
		case 'arrowup':
			state.forward = 0;
			break;
		case 's':
		case 'arrowdown':
			state.brake = false;
			break;
		case 'a':
		case 'arrowleft':
			state.strafe = 0;
			break;
		case 'd':
		case 'arrowright':
			state.strafe = 0;
			break;
		case ' ':
			state.boost = false;
			break;
		case 'q':
			if (state.roll === -1) state.roll = 0; // Only reset if this key caused the roll
			break;
		case 'r':
			if (state.roll === 1) state.roll = 0; // Only reset if this key caused the roll
			break;
	}
});

// Listen for mouse movement
window.addEventListener('mousemove', (e) => {
	// 暂停/未开始时不累计视角位移，避免恢复瞬间镜头跳变
	if (getGamePhase() !== 'flying') return;
	state.mouseDeltaX += e.movementX;
	state.mouseDeltaY += e.movementY;
});

// Listen for mouse wheel zoom：向上滚拉近、向下滚拉远，任何相态都允许调整
window.addEventListener(
	'wheel',
	(e) => {
		zoomTarget = THREE.MathUtils.clamp(
			zoomTarget - e.deltaY * CAMERA.zoomStep,
			ZOOM_MIN,
			ZOOM_MAX
		);
	},
	{ passive: true }
);

/**
 * pollInput system:
 * Pushes our key/mouse state into each player entity's Input component.
 * 非飞行相态（idle/paused）强制清零，暂停菜单打开时输入不可能泄漏进物理系统。
 * 滚轮缩放写入相机 Zoom，飞行与否都生效。
 */
export function pollInput(world: World) {
	const flying = getGamePhase() === 'flying';
	if (!flying) resetState();

	world.query(IsPlayer, Input).updateEach(([input]) => {
		input.forward = state.forward;
		input.strafe = state.strafe;
		input.boost = state.boost;
		input.brake = state.brake;
		input.roll = state.roll;
		input.mouseDelta.set(state.mouseDeltaX, state.mouseDeltaY);
	});

	// Reset the mouse delta after we've used it this frame
	state.mouseDeltaX = 0;
	state.mouseDeltaY = 0;

	world.query(IsCamera, Zoom).updateEach(([zoom]) => {
		zoom.value = zoomTarget;
	});
}
