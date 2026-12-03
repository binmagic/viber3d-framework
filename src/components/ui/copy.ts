/**
 * [INPUT]: 无外部依赖，只维护界面中英文文案常量
 * [OUTPUT]: 对外提供 copy 文案对象（HUD、暂停菜单、加载遮罩）
 * [POS]: components/ui 的唯一文案来源，被 hud/panels/pause-menu/loading-overlay 共同消费；不再参与字体子集生成
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

export const copy = {
	brand: 'ZHANCHENG LIKE',
	subtitle: { en: 'STARFIGHTER INTERFACE', zh: '战机界面' },
	status: { en: 'STATUS', zh: '状态' },
	online: { en: 'ONLINE', zh: '在线' },
	locked: { en: 'MOUSE LOCKED', zh: '鼠标已锁定' },
	unlocked: { en: 'CLICK TO FLY', zh: '点击画面飞行' },
	fps: { en: 'FPS', zh: '帧率' },
	mouse: { en: 'MOUSE', zh: '鼠标' },
	lockedShort: { en: 'LOCKED', zh: '已锁定' },
	free: { en: 'FREE', zh: '未锁定' },
	speed: { en: 'SPEED', zh: '速度' },
	unit: { en: 'U/S', zh: '单位/秒' },
	boost: { en: 'BOOST', zh: '推进' },
	controls: { en: 'CONTROLS', zh: '操作' },
	paused: { en: 'PAUSED', zh: '已暂停' },
	resume: { en: 'RESUME', zh: '继续飞行' },
	sensitivity: { en: 'SENSITIVITY', zh: '灵敏度' },
	escResume: { en: 'PRESS ESC TO RESUME', zh: '按 ESC 继续飞行' },
	loading: {
		subtitle: '加载中 / LOADING',
		boot: '启动 / BOOTING',
		preloadAssets: '加载战机 / LOADING FIGHTER',
		awaitSceneReady: '准备场景 / PREPARING SCENE',
		enterGame: '进入游戏 / ENTERING',
		fighter: '加载中 / LOADING',
		fighterReady: '战机就绪 / FIGHTER READY',
		errorTitle: '资源加载失败 / ASSET LOAD FAILED',
		retry: '重试 / RETRY',
	},
	keys: [
		{ key: 'W / S', en: 'THRUST / BRAKE', zh: '前进 / 减速' },
		{ key: 'A / D', en: 'STRAFE', zh: '左右平移' },
		{ key: 'Q / R', en: 'ROLL', zh: '左右滚转' },
		{ key: 'SPACE', en: 'BOOST', zh: '推进加速' },
		{ key: 'MOUSE', en: 'PITCH / YAW', zh: '俯仰 / 偏航' },
		{ key: 'ESC', en: 'PAUSE', zh: '暂停' },
	],
} as const;
