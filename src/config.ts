/**
 * [INPUT]: 无外部依赖，只维护飞行手感与 HUD 共享的数值常量
 * [OUTPUT]: 对外提供 BOOST_MULTIPLIER、PLAYER、FLIGHT、CAMERA
 * [POS]: src 根级配置，被 spawn/输入/限速/相机/HUD 仪表共同消费，保证系统与显示同源
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

// Boost 提升速度上限的倍率——系统限速与 HUD 仪表必须来自同一真值
export const BOOST_MULTIPLIER = 1.8;

// 玩家初始运动参数：damping 越接近 1，滑行越久
export const PLAYER = {
	thrust: 0.2,
	damping: 0.985,
	maxSpeed: 10,
} as const;

// 操控手感：鼠标灵敏度还要乘以暂停菜单里的玩家倍率
export const FLIGHT = {
	mouseSensitivity: 0.005,
	rollSpeed: 3,
	boostThrustFactor: 2,
} as const;

// 追尾相机参数
export const CAMERA = {
	offset: [0, 2, 8] as const,
	lookAheadDistance: 6,
	rotationInfluence: 0.7,
	positionDamping: 0.12,
	rotationDamping: 0.12,
	minDistance: 5,
	maxDistance: 12,
	// 滚轮缩放：每像素 deltaY 对应的缩放系数变化，缩放范围由 min/maxDistance 约束
	zoomStep: 0.001,
} as const;
