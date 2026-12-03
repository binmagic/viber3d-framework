/**
 * [INPUT]: 依赖 Vite 的 ?url 资源导入（meshes/fighter.glb）
 * [OUTPUT]: 对外提供 MESH（id -> 哈希 URL）、MESH_URLS、MeshId
 * [POS]: assets 层的资源身份真源；preload、load-store 与所有渲染器只从这里取 URL
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import fighterUrl from './meshes/fighter.glb?url';

// 一类资源一个命名空间：加载器与生命周期不同，不共用 key 池。
// 值已经是 Vite 生成的内容哈希 URL，消费方不要再拼路径。
// 未消费的资源不要提前登记，否则 Vite 会把对应文件打进产物。
export const MESH = {
	fighter: fighterUrl,
} as const;

// 重试时统一清 three 的失败缓存；新增 MESH 条目会自动纳入
export const MESH_URLS: readonly string[] = Object.values(MESH);

export type MeshId = keyof typeof MESH;
