import { World } from 'koota';
import { BOOST_MULTIPLIER } from '../config';
import { Input, Movement, MaxSpeed } from '../traits';

export function limitSpeed(world: World) {
	// Boost 提升速度上限，而不是只提高加速度——否则上限会立刻把加速吃掉
	world.query(Movement, MaxSpeed, Input).updateEach(([{ velocity }, { maxSpeed }, { boost }]) => {
		velocity.clampLength(0, boost ? maxSpeed * BOOST_MULTIPLIER : maxSpeed);
	});
}
