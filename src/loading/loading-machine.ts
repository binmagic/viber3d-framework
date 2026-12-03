/**
 * [INPUT]: 依赖 assets/preload、const 的进度协议、LoadingStateBase 契约与六个状态对象
 * [OUTPUT]: 对外提供 LoadingMachine 类与 LoadingSnapshot 通知能力
 * [POS]: loading 层唯一业务真源；持有完整状态表，统一推进进度并串行执行 Exit → 状态更新 → Enter
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { preloadCriticalAssets } from '../assets/preload';
import {
	LOADING_PROGRESS,
	MAX_UPDATE_DELTA_SECONDS,
	LoadingState,
	type LoadingSnapshot,
} from './const';
import { type LoadingStateMachine, LoadingStateBase } from './loading-state-base';
import { AwaitSceneReadyState } from './states/await-scene-ready-state';
import { BootState } from './states/boot-state';
import { EnterGameState } from './states/enter-game-state';
import { ErrorState } from './states/error-state';
import { PreloadAssetsState } from './states/preload-assets-state';
import { ReadyState } from './states/ready-state';

type ManagedLoadingState = Exclude<LoadingState, LoadingState.None>;
type StateConstructor = new (machine: LoadingStateMachine) => LoadingStateBase;

const initialState: LoadingSnapshot = {
	state: LoadingState.None,
	progress: 0,
	playerReady: false,
	error: null,
	retryToken: 0,
};

const stateConstructors: Readonly<Record<ManagedLoadingState, StateConstructor>> = {
	[LoadingState.Boot]: BootState,
	[LoadingState.PreloadAssets]: PreloadAssetsState,
	[LoadingState.AwaitSceneReady]: AwaitSceneReadyState,
	[LoadingState.EnterGame]: EnterGameState,
	[LoadingState.Ready]: ReadyState,
	[LoadingState.Error]: ErrorState,
};

export class LoadingMachine implements LoadingStateMachine {
	private snapshot = initialState;
	private currentState: LoadingStateBase | null = null;
	private readonly stateObjects: Readonly<Record<ManagedLoadingState, LoadingStateBase>>;
	private readonly listeners = new Set<() => void>();

	constructor() {
		this.stateObjects = Object.fromEntries(
			Object.entries(stateConstructors).map(([state, State]) => [state, new State(this)])
		) as Record<ManagedLoadingState, LoadingStateBase>;
	}

	get playerReady() {
		return this.snapshot.playerReady;
	}

	get progress() {
		return this.snapshot.progress;
	}

	getSnapshot = (): LoadingSnapshot => this.snapshot;

	subscribe = (listener: () => void) => {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	};

	start() {
		if (this.snapshot.state !== LoadingState.None) return;
		this.transitionTo(LoadingState.Boot);
	}

	update(deltaSeconds: number) {
		if (this.snapshot.state === LoadingState.None) return;

		// 参考实现先推进进度，再给当前状态一次 OnUpdate；Error 阶段全局冻结。
		if (this.snapshot.state !== LoadingState.Error) this.advanceProgress(deltaSeconds);
		this.currentState?.onUpdate();
	}

	transitionTo(state: LoadingState) {
		if (state === LoadingState.None || state === this.snapshot.state) return;

		const nextState = this.stateObjects[state];
		const previousState = this.currentState;

		previousState?.onExit();
		this.currentState = nextState;

		// React 订阅者只能看到已经更新后的当前状态；随后才允许新状态执行 OnEnter。
		this.commit({ state });

		nextState.onEnter();
	}

	markPlayerReady() {
		if (this.snapshot.playerReady) return;
		this.commit({ playerReady: true });
	}

	reportError(error: unknown) {
		if (this.snapshot.state === LoadingState.Ready) return;

		const message = toErrorMessage(error);
		if (message !== this.snapshot.error) this.commit({ error: message });
		this.transitionTo(LoadingState.Error);
	}

	retry() {
		this.currentState?.onExit();
		this.currentState = this.stateObjects[LoadingState.Boot];
		this.replaceSnapshot({
			state: LoadingState.Boot,
			progress: 0,
			playerReady: false,
			error: null,
			retryToken: this.snapshot.retryToken + 1,
		});
		this.currentState.onEnter();
	}

	preloadCriticalAssets() {
		preloadCriticalAssets();
	}

	private advanceProgress(deltaSeconds: number) {
		const state = this.snapshot.state;
		if (state === LoadingState.Error) return;

		const rule = LOADING_PROGRESS[state];
		const delta = Number.isFinite(deltaSeconds)
			? Math.min(MAX_UPDATE_DELTA_SECONDS, Math.max(0, deltaSeconds))
			: 0;
		const nextProgress = moveTowards(this.snapshot.progress, rule.target, rule.speed * delta);
		if (nextProgress !== this.snapshot.progress) this.commit({ progress: nextProgress });
	}

	private commit(patch: Partial<LoadingSnapshot>) {
		const next = { ...this.snapshot, ...patch };
		if (
			next.state === this.snapshot.state &&
			next.progress === this.snapshot.progress &&
			next.playerReady === this.snapshot.playerReady &&
			next.error === this.snapshot.error &&
			next.retryToken === this.snapshot.retryToken
		) {
			return;
		}
		this.replaceSnapshot(next);
	}

	private replaceSnapshot(next: LoadingSnapshot) {
		this.snapshot = next;
		for (const listener of this.listeners) listener();
	}
}

function moveTowards(current: number, target: number, maxDelta: number) {
	if (current < target) return Math.min(current + maxDelta, target);
	if (current > target) return Math.max(current - maxDelta, target);
	return target;
}

function toErrorMessage(error: unknown) {
	if (error instanceof Error) return error.message || error.name;
	if (typeof error === 'string') return error;
	try {
		return JSON.stringify(error) || String(error);
	} catch {
		return String(error);
	}
}