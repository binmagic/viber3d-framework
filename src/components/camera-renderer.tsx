/**
 * [INPUT]: 依赖 @react-three/drei 的 PerspectiveCamera、koota 的 useQueryFirst、traits 的 IsCamera/Ref/Transform
 * [OUTPUT]: 对外提供 CameraRenderer 组件
 * [POS]: components 的相机渲染器；把 IsCamera 实体绑定为默认透视相机并写回 Ref
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useQueryFirst } from 'koota/react';
import { IsCamera, Ref, Transform } from '../traits';
import { PerspectiveCamera } from '@react-three/drei';
import { Entity } from 'koota';
import { ComponentRef, useCallback } from 'react';

function CameraView({ entity }: { entity: Entity }) {
	const setInitial = useCallback(
		(camera: ComponentRef<typeof PerspectiveCamera> | null) => {
			if (!camera) return;
			// StrictMode 重挂 ref 时实体可能已随 effect 清理被销毁
			if (!entity.isAlive()) return;
			entity.add(Ref(camera));
		},
		[entity]
	);

	return <PerspectiveCamera ref={setInitial} makeDefault />;
}

export function CameraRenderer() {
	const camera = useQueryFirst(IsCamera, Transform);
	if (!camera) return null;
	return <CameraView entity={camera} />;
}
