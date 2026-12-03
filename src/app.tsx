/**
 * [INPUT]: 依赖 R3F 的 Canvas/Suspense、场景渲染器与 GameLoop，依赖 loading 层的驱动与 retryToken，依赖 TelemetryBridge、Hud、LoadingOverlay、AssetErrorBoundary
 * [OUTPUT]: 对外提供 App 组件
 * [POS]: 场景组合根；LoadingMachineDriver/Startup/GameLoop/TelemetryBridge 留在 Suspense 外，只有资源消费者进入错误边界；DOM HUD 在 Canvas 外覆盖
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { Color } from 'three';
import { AssetErrorBoundary } from './components/asset-error-boundary';
import { CameraRenderer } from './components/camera-renderer';
import { HexFloor } from './components/hex-floor';
import { LoadingOverlay } from './components/loading-overlay';
import { PlayerRenderer } from './components/player-renderer';
import { Hud } from './components/ui/hud';
import { TelemetryBridge } from './components/ui/telemetry-bridge';
import { GameLoop } from './frameloop';
import { LoadingMachineDriver } from './loading/loading-driver';
import { useLoadingRetryToken } from './loading/loading-store';
import { Startup } from './startup';

// 手机版屏幕分辨率（iPhone 14 Pro 逻辑分辨率），Canvas 与 DOM HUD 都被限制在这个窗口内
const MOBILE_WIDTH = 393;
const MOBILE_HEIGHT = 852;

export function App() {
	const retryToken = useLoadingRetryToken();

	return (
		<div
			style={{
				width: '100vw',
				height: '100vh',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				background: '#1a1d24',
			}}
		>
			{/* transform 使 HUD/暂停菜单的 fixed 定位以本窗口为包含块 */}
			<div
				style={{
					width: MOBILE_WIDTH,
					height: MOBILE_HEIGHT,
					position: 'relative',
					overflow: 'hidden',
					borderRadius: 24,
					transform: 'translateZ(0)',
					boxShadow: '0 0 40px rgba(0, 0, 0, 0.6)',
				}}
			>
				<LoadingMachineDriver />

				<Canvas style={{ background: 'white' }} shadows={false} gl={{ alpha: false, localClippingEnabled: true }}>
					<color attach="background" args={[new Color('#ffffff')]} />

					{/*
					 * Startup 必须留在 Suspense 外：它负责创建玩家实体。
					 * 若被挂起拖住，PlayerRenderer 永远等不到实体，加载无法开始。
					 * TelemetryBridge 也留在外面：HUD 的 FPS/锁定状态不应等待 GLB。
					 */}
					<Startup initialCameraPosition={[0, 0, 10]} />
					<GameLoop />
					<TelemetryBridge />
					<CameraRenderer />

					<ambientLight intensity={1.02} />
					<directionalLight position={[10.41789, -5.97702, 10]} intensity={2.98} color={'#c31829'} />
					<directionalLight position={[10.55754, 5.89323, 9.99894]} intensity={4.88} color={'#ffffff'} />

					{/* 六边形拼接地板：9 列 × 16 行 */}
					<HexFloor />

					{/* 只有资源消费者进入挂起/错误边界；重试靠 retryToken 换 key 重新挂载 */}
					<AssetErrorBoundary key={retryToken}>
						<Suspense fallback={null}>
							<PlayerRenderer />
						</Suspense>
					</AssetErrorBoundary>
				</Canvas>

				{/* DOM HUD 与加载遮罩都在 Canvas 外：Tailwind 布局，不依赖 R3F 上下文 */}
				<Hud />
				<LoadingOverlay />
			</div>
		</div>
	);
}
