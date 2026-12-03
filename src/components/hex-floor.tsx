/**
 * [INPUT]: three、@react-three/fiber
 * [OUTPUT]: 对外提供 HexFloor 组件（9 列 × 16 行正六边形拼接地板）
 * [POS]: components 的静态场景地板；使用 InstancedMesh 一次绘制全部六边形，不参与 ECS
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const COLS = 9;
const ROWS = 16;
// 六边形外接圆半径（flat-top：宽 2R，高 √3R）
const RADIUS = 1;
const THICKNESS = 0.2;
// 留缝比例，让每块六边形之间有可见的拼缝
const GAP = 0.94;
const SQRT3 = Math.sqrt(3);

export function HexFloor() {
	const meshRef = useRef<THREE.InstancedMesh>(null);

	// CylinderGeometry 轴向为 Y，六边形面天然平铺在 XZ 平面；
	// thetaStart = π/2 让顶点朝向 ±X、平边朝向 ±Z，得到 flat-top 朝向
	const geometry = useMemo(
		() => new THREE.CylinderGeometry(RADIUS, RADIUS, THICKNESS, 6, 1, false, Math.PI / 2),
		[]
	);

	// flat-top 布局：列距 1.5R，行距 √3R，奇数列在 Z 方向错位 √3R/2（整体平移保持居中对称）
	const positions = useMemo(() => {
		const result: { col: number; pos: THREE.Vector3 }[] = [];
		for (let col = 0; col < COLS; col++) {
			for (let row = 0; row < ROWS; row++) {
				const x = (col - (COLS - 1) / 2) * 1.5 * RADIUS;
				const z =
					(row - (ROWS - 1) / 2) * SQRT3 * RADIUS +
					(col % 2 === 1 ? SQRT3 / 4 : -SQRT3 / 4) * RADIUS;
				result.push({ col, pos: new THREE.Vector3(x, 0, z) });
			}
		}
		return result;
	}, []);

	useLayoutEffect(() => {
		const mesh = meshRef.current;
		if (!mesh) return;
		const matrix = new THREE.Matrix4();
		const color = new THREE.Color();
		positions.forEach(({ col, pos }, i) => {
			matrix.makeTranslation(pos.x, pos.y, pos.z).scale(new THREE.Vector3(GAP, 1, GAP));
			mesh.setMatrixAt(i, matrix);
			// 按列奇偶做轻微明暗交替，增强拼接地砖的层次感
			color.set(col % 2 === 0 ? '#3d4b63' : '#465876');
			mesh.setColorAt(i, color);
		});
		mesh.instanceMatrix.needsUpdate = true;
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
	}, [positions]);

	return (
		<instancedMesh
			ref={meshRef}
			args={[geometry, undefined, positions.length]}
			receiveShadow={false}
		>
			<meshStandardMaterial roughness={0.85} metalness={0.1} />
		</instancedMesh>
	);
}
