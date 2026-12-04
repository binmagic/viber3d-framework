/**
 * [INPUT]: 无外部依赖，只依赖 koota 的 trait
 * [OUTPUT]: 对外提供 Zoom trait（相机缩放系数）
 * [POS]: traits 的相机缩放定义；由 pollInput 写入目标值，cameraFollowPlayer 乘在 CAMERA.offset 上
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { trait } from 'koota';

/** 相机缩放系数：1 为默认追尾距离，范围由 CAMERA.min/maxDistance 折算 */
export const Zoom = trait({ value: 1 });
