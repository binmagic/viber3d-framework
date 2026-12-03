/**
 * [INPUT]: 依赖 @react-three/drei 的 useGLTF、koota、three、assets/registry 的 MESH、assets/load-store 的 markPlayerReady
 * [OUTPUT]: 对外提供 PlayerRenderer 组件（查询 IsPlayer + Transform 并渲染战机）
 * [POS]: components 的玩家模型渲染器；克隆 useGLTF 缓存 scene 后桥接为 three 对象，并写入 Ref/Transform
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useGLTF } from '@react-three/drei';
import { Entity } from 'koota';
import { useQueryFirst } from 'koota/react';
import { MutableRefObject, useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Group } from 'three';
import { markPlayerReady } from '../assets/load-store';
import { MESH } from '../assets/registry';
import { IsPlayer, Transform, Ref } from '../traits';

export function PlayerView({ entity }: { entity: Entity }) {
	const { scene } = useGLTF(MESH.fighter);
	// useGLTF 按 URL 共享缓存 scene；直接挂 Ref 会让多个实例互相篡改，必须先克隆节点树
	const model = useMemo(() => scene.clone(true), [scene]);
	const groupRef = useRef<Group | null>(null) as MutableRefObject<Group | null>;

	// 克隆节点挂载成功后才算临界资源就绪，AwaitSceneReady 据此推进到 EnterGame
	useEffect(() => {
		markPlayerReady();
	}, []);

	// Set up initial state with useCallback
	const setInitial = useCallback(
		(group: Group | null) => {
			if (!group) return;
			// StrictMode 会在 effect 清理后重挂 ref，此时实体可能已被销毁
			if (!entity.isAlive()) return;
			groupRef.current = group;

			// Initialize with default position at origin
			entity.add(Ref(model));
			if (!entity.has(Transform)) {
				entity.set(Transform, {
					position: new THREE.Vector3(0, 0, 0),
					rotation: new THREE.Euler(0, 0, 0),
					scale: new THREE.Vector3(1, 1, 1),
				});
			}
		},
		[entity, model]
	);

	return (
		<group ref={setInitial}>
			<primitive object={model} />
		</group>
	);
}

// Query for the first player entity and render it
export function PlayerRenderer() {
	const player = useQueryFirst(IsPlayer, Transform);
	return player ? <PlayerView entity={player} /> : null;
}
