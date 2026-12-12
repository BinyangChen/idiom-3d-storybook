// 全局对象注册表：把 SceneObject.id 映射到运行时 THREE.Object3D，
// 供 timeline 执行器与点击互动按 id 查找并施加动画。
import type * as THREE from 'three';

const registry = new Map<string, THREE.Object3D>();

export function registerObject(id: string, obj: THREE.Object3D) {
  registry.set(id, obj);
}

export function unregisterObject(id: string) {
  registry.delete(id);
}

export function getObject(id: string): THREE.Object3D | undefined {
  return registry.get(id);
}

export function clearRegistry() {
  registry.clear();
}
