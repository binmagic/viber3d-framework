/**
 * [INPUT]: 依赖 @react-three/postprocessing 的 Bloom/EffectComposer/SMAA
 * [OUTPUT]: 对外提供 PostProcessing 组件
 * [POS]: components 的可选后处理组合；当前未被 app.tsx 挂载，启用前先评估 Electron/低端机性能
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import { Bloom, EffectComposer, SMAA } from '@react-three/postprocessing';

export function PostProcessing() {
  return (
    <EffectComposer multisampling={1}>
      <Bloom
        luminanceThreshold={0.5}
        luminanceSmoothing={0.8}
        height={100}
        mipmapBlur
        intensity={0.4}
      />
      <SMAA />
    </EffectComposer>
  );
}
