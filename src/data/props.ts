// ============================================================================
// Low-poly 几何道具工厂
// 每个道具本身是一棵 SceneObject 数据树（内置几何体组合），不含 three.js 代码。
// 渲染层统一解释执行，故事配置只需摆放这些道具。
// ============================================================================
import type { SceneObject, Vec3, MaterialSpec } from './types';

const D = (c: string, extra: Partial<MaterialSpec> = {}): MaterialSpec => ({
  color: c,
  roughness: 0.9,
  metalness: 0,
  flatShading: true,
  ...extra,
});

const P = {
  skin: '#f6c9a0',
  clothes: '#4f7cc9',
  dark: '#3b2b25',
  wood: '#a9743f',
  leaf: '#4f9b5b',
  leafDark: '#367a46',
  white: '#fdfaf2',
  orange: '#e98b32',
  gray: '#8793a3',
  water: '#5bb6d6',
  gold: '#f3c74b',
};

const child = (
  id: string,
  type: SceneObject['type'],
  position: Vec3,
  color: string,
  geometryParams: Record<string, number>,
  extra: Partial<SceneObject> = {},
): SceneObject => ({
  id,
  type,
  position,
  material: D(color),
  geometryParams,
  ...extra,
});

const group = (id: string, position: Vec3, children: SceneObject[], extra: Partial<SceneObject> = {}): SceneObject => ({
  id,
  type: 'group',
  position,
  material: D('#ffffff'),
  children,
  ...extra,
});

// ---------- 基础地形 ----------
export function island(id: string, color = '#8fbf72', pos: Vec3 = [0, 0, 0], radius = 6.2, grassColor?: string): SceneObject {
  return group(id, pos, [
    child(`${id}__top`, 'cylinder', [0, -0.18, 0], color, { radiusTop: radius, radiusBottom: radius * 0.96, height: 0.36, radialSegments: 12 }),
    child(`${id}__rock`, 'cone', [0, -1.95, 0], '#8a7355', { radius: radius * 0.9, height: 3.2, radialSegments: 9 }, { rotation: [Math.PI, 0, 0] }),
    child(`${id}__grass`, 'cylinder', [0, 0.01, 0], grassColor ?? '#a8d07f', { radiusTop: radius * 0.97, radiusBottom: radius * 0.97, height: 0.04, radialSegments: 12 }),
  ]);
}

export function waterPlane(id: string, pos: Vec3 = [0, 0.06, 0], radius = 5.6): SceneObject {
  return child(id, 'cylinder', pos, P.water, { radiusTop: radius, radiusBottom: radius, height: 0.08, radialSegments: 16 }, {
    material: D(P.water, { roughness: 0.25, metalness: 0.15, transparent: true, opacity: 0.88 }),
  });
}

// ---------- 植被 ----------
export function tree(id: string, pos: Vec3, scale = 1, leafColor = P.leaf): SceneObject {
  return group(id, pos, [
    child(`${id}__trunk`, 'cylinder', [0, 0.62, 0], P.wood, { radiusTop: 0.2, radiusBottom: 0.3, height: 1.3, radialSegments: 7 }),
    child(`${id}__l1`, 'cone', [0, 1.5, 0], leafColor, { radius: 1.1, height: 1.25, radialSegments: 7 }),
    child(`${id}__l2`, 'cone', [0, 2.15, 0], leafColor, { radius: 0.85, height: 1.1, radialSegments: 7 }),
    child(`${id}__l3`, 'cone', [0, 2.75, 0], P.leafDark, { radius: 0.58, height: 0.9, radialSegments: 7 }),
  ], { scale: [scale, scale, scale] });
}

export function stump(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'cylinder', [0, 0.28, 0], '#8a5a34', { radiusTop: 0.55, radiusBottom: 0.68, height: 0.56, radialSegments: 9 }),
    child(`${id}__ring`, 'cylinder', [0, 0.575, 0], '#c9925e', { radiusTop: 0.5, radiusBottom: 0.5, height: 0.03, radialSegments: 9 }),
    child(`${id}__ring2`, 'cylinder', [0, 0.595, 0], '#a9743f', { radiusTop: 0.3, radiusBottom: 0.3, height: 0.02, radialSegments: 9 }),
  ]);
}

export function mountain(id: string, pos: Vec3, scale = 1, color = '#7d8ca8'): SceneObject {
  return group(id, pos, [
    child(`${id}__m`, 'cone', [0, 1.7, 0], color, { radius: 2.2, height: 3.4, radialSegments: 5 }),
    child(`${id}__snow`, 'cone', [0, 3.1, 0], '#eef3f7', { radius: 0.85, height: 0.9, radialSegments: 5 }),
  ], { scale: [scale, scale, scale] });
}

export function grassTuft(id: string, pos: Vec3, color = '#4e9d59'): SceneObject {
  return group(id, pos, [
    child(`${id}__a`, 'cone', [-0.16, 0.22, 0], color, { radius: 0.14, height: 0.48, radialSegments: 4 }, { rotation: [0, 0, -0.25] }),
    child(`${id}__b`, 'cone', [0, 0.3, 0.05], color, { radius: 0.17, height: 0.62, radialSegments: 4 }),
    child(`${id}__c`, 'cone', [0.18, 0.2, -0.03], color, { radius: 0.13, height: 0.44, radialSegments: 4 }, { rotation: [0, 0, 0.28] }),
  ]);
}

export function cloud(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__a`, 'sphere', [-0.7, 0, 0], '#ffffff', { radius: 0.7, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__b`, 'sphere', [0, 0.25, 0], '#ffffff', { radius: 0.95, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__c`, 'sphere', [0.8, -0.05, 0], '#ffffff', { radius: 0.65, widthSegments: 7, heightSegments: 5 }),
  ], { scale: [scale, scale, scale], material: D('#ffffff', { transparent: true, opacity: 0.92 }) });
}

export function rock(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__a`, 'sphere', [0, 0.3, 0], '#98a0ab', { radius: 0.55, widthSegments: 6, heightSegments: 4 }, { scale: [1, 0.65, 0.85] }),
    child(`${id}__b`, 'sphere', [0.4, 0.18, 0.2], '#858d99', { radius: 0.3, widthSegments: 6, heightSegments: 4 }),
  ], { scale: [scale, scale, scale] });
}

// ---------- 角色 ----------
export function person(id: string, pos: Vec3, opts: { cloth?: string; hat?: boolean; scale?: number; skin?: string } = {}): SceneObject {
  const { cloth = P.clothes, hat = false, scale = 1, skin = P.skin } = opts;
  const kids: SceneObject[] = [
    child(`${id}__legL`, 'cylinder', [-0.18, 0.32, 0], '#4a4f6b', { radiusTop: 0.11, radiusBottom: 0.12, height: 0.64, radialSegments: 6 }),
    child(`${id}__legR`, 'cylinder', [0.18, 0.32, 0], '#4a4f6b', { radiusTop: 0.11, radiusBottom: 0.12, height: 0.64, radialSegments: 6 }),
    child(`${id}__body`, 'cone', [0, 1.0, 0], cloth, { radius: 0.52, height: 1.0, radialSegments: 7 }),
    child(`${id}__armL`, 'capsule', [-0.5, 1.08, 0], skin, { radius: 0.11, length: 0.5, capSegments: 4, radialSegments: 6 }, { rotation: [0, 0, 0.35] }),
    child(`${id}__armR`, 'capsule', [0.5, 1.08, 0], skin, { radius: 0.11, length: 0.5, capSegments: 4, radialSegments: 6 }, { rotation: [0, 0, -0.35] }),
    child(`${id}__head`, 'sphere', [0, 1.82, 0], skin, { radius: 0.34, widthSegments: 8, heightSegments: 6 }),
    child(`${id}__eyeL`, 'sphere', [-0.12, 1.86, 0.3], P.dark, { radius: 0.045, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__eyeR`, 'sphere', [0.12, 1.86, 0.3], P.dark, { radius: 0.045, widthSegments: 6, heightSegments: 4 }),
  ];
  if (hat) kids.push(child(`${id}__hat`, 'cone', [0, 2.2, 0], '#8d6a3f', { radius: 0.5, height: 0.36, radialSegments: 8 }));
  return group(id, pos, kids, { scale: [scale, scale, scale] });
}

export function rabbit(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'sphere', [0, 0.34, 0], '#f7f1e6', { radius: 0.38, widthSegments: 8, heightSegments: 6 }, { scale: [1, 0.85, 1.15] }),
    child(`${id}__head`, 'sphere', [0, 0.72, 0.34], '#fbf6ec', { radius: 0.28, widthSegments: 8, heightSegments: 6 }),
    child(`${id}__earL`, 'capsule', [-0.13, 1.12, 0.3], '#fbf6ec', { radius: 0.09, length: 0.42, capSegments: 4, radialSegments: 6 }, { rotation: [0.15, 0, -0.16] }),
    child(`${id}__earR`, 'capsule', [0.13, 1.12, 0.3], '#fbf6ec', { radius: 0.09, length: 0.42, capSegments: 4, radialSegments: 6 }, { rotation: [0.15, 0, 0.16] }),
    child(`${id}__tail`, 'sphere', [0, 0.36, -0.42], '#ffffff', { radius: 0.16, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__eyeL`, 'sphere', [-0.11, 0.77, 0.57], P.dark, { radius: 0.045, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__eyeR`, 'sphere', [0.11, 0.77, 0.57], P.dark, { radius: 0.045, widthSegments: 6, heightSegments: 4 }),
  ], { scale: [scale, scale, scale] });
}

export function sheep(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__wool`, 'sphere', [0, 0.72, 0], '#f6f3e8', { radius: 0.6, widthSegments: 8, heightSegments: 6 }, { scale: [1.15, 0.9, 0.9] }),
    child(`${id}__head`, 'sphere', [0, 0.85, 0.66], '#4b4a52', { radius: 0.28, widthSegments: 8, heightSegments: 6 }),
    child(`${id}__earL`, 'cone', [-0.3, 0.9, 0.62], '#4b4a52', { radius: 0.12, height: 0.28, radialSegments: 5 }, { rotation: [0, 0, 1.2] }),
    child(`${id}__earR`, 'cone', [0.3, 0.9, 0.62], '#4b4a52', { radius: 0.12, height: 0.28, radialSegments: 5 }, { rotation: [0, 0, -1.2] }),
    child(`${id}__l1`, 'cylinder', [-0.28, 0.2, 0.28], '#4b4a52', { radiusTop: 0.09, radiusBottom: 0.09, height: 0.4, radialSegments: 5 }),
    child(`${id}__l2`, 'cylinder', [0.28, 0.2, 0.28], '#4b4a52', { radiusTop: 0.09, radiusBottom: 0.09, height: 0.4, radialSegments: 5 }),
    child(`${id}__l3`, 'cylinder', [-0.28, 0.2, -0.28], '#4b4a52', { radiusTop: 0.09, radiusBottom: 0.09, height: 0.4, radialSegments: 5 }),
    child(`${id}__l4`, 'cylinder', [0.28, 0.2, -0.28], '#4b4a52', { radiusTop: 0.09, radiusBottom: 0.09, height: 0.4, radialSegments: 5 }),
  ], { scale: [scale, scale, scale] });
}

export function tiger(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'capsule', [0, 0.75, 0], P.orange, { radius: 0.45, length: 0.7, capSegments: 4, radialSegments: 8 }, { rotation: [Math.PI / 2, 0, 0] }),
    child(`${id}__head`, 'sphere', [0, 1.05, 0.62], P.orange, { radius: 0.42, widthSegments: 8, heightSegments: 6 }),
    child(`${id}__earL`, 'cone', [-0.28, 1.4, 0.6], P.orange, { radius: 0.17, height: 0.3, radialSegments: 5 }),
    child(`${id}__earR`, 'cone', [0.28, 1.4, 0.6], P.orange, { radius: 0.17, height: 0.3, radialSegments: 5 }),
    child(`${id}__stripe1`, 'box', [-0.2, 0.9, -0.1], P.dark, { width: 0.1, height: 0.7, depth: 0.62 }),
    child(`${id}__stripe2`, 'box', [0.2, 0.9, -0.4], P.dark, { width: 0.1, height: 0.65, depth: 0.5 }),
    child(`${id}__tail`, 'cylinder', [0, 0.9, -0.95], P.orange, { radiusTop: 0.1, radiusBottom: 0.14, height: 0.9, radialSegments: 6 }, { rotation: [0.9, 0, 0] }),
    child(`${id}__eyeL`, 'sphere', [-0.16, 1.12, 0.96], P.dark, { radius: 0.055, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__eyeR`, 'sphere', [0.16, 1.12, 0.96], P.dark, { radius: 0.055, widthSegments: 6, heightSegments: 4 }),
  ], { scale: [scale, scale, scale] });
}

export function fox(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'capsule', [0, 0.6, 0], '#e2762c', { radius: 0.34, length: 0.55, capSegments: 4, radialSegments: 8 }, { rotation: [Math.PI / 2, 0, 0] }),
    child(`${id}__head`, 'cone', [0, 0.95, 0.55], '#ef8a3d', { radius: 0.38, height: 0.7, radialSegments: 6 }, { rotation: [Math.PI / 2, 0, 0] }),
    child(`${id}__earL`, 'cone', [-0.24, 1.24, 0.45], '#c85f24', { radius: 0.16, height: 0.38, radialSegments: 5 }),
    child(`${id}__earR`, 'cone', [0.24, 1.24, 0.45], '#c85f24', { radius: 0.16, height: 0.38, radialSegments: 5 }),
    child(`${id}__tail`, 'cone', [0, 0.75, -0.85], '#f0d7bd', { radius: 0.32, height: 1.1, radialSegments: 6 }, { rotation: [-1.15, 0, 0] }),
    child(`${id}__eyeL`, 'sphere', [-0.14, 1.0, 0.82], P.dark, { radius: 0.05, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__eyeR`, 'sphere', [0.14, 1.0, 0.82], P.dark, { radius: 0.05, widthSegments: 6, heightSegments: 4 }),
  ], { scale: [scale, scale, scale] });
}

export function boat(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__hull`, 'box', [0, 0.22, 0], '#8d5a32', { width: 2.6, height: 0.42, depth: 1.1 }),
    child(`${id}__sideL`, 'box', [0, 0.5, -0.53], '#a06c3d', { width: 2.6, height: 0.35, depth: 0.08 }),
    child(`${id}__sideR`, 'box', [0, 0.5, 0.53], '#a06c3d', { width: 2.6, height: 0.35, depth: 0.08 }),
    child(`${id}__mast`, 'cylinder', [0.4, 1.35, 0], '#7c5230', { radiusTop: 0.07, radiusBottom: 0.09, height: 1.9, radialSegments: 6 }),
    child(`${id}__sail`, 'cone', [0.4, 1.7, 0], '#f4ecd8', { radius: 0.7, height: 1.35, radialSegments: 3 }, { rotation: [0, 0, Math.PI / 2] }),
  ], { scale: [scale, scale, scale] });
}

export function sword(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__blade`, 'box', [0, 0.05, 0.55], '#d9e2ea', { width: 0.11, height: 0.05, depth: 1.3 }, { material: D('#d9e2ea', { metalness: 0.6, roughness: 0.3 }) }),
    child(`${id}__guard`, 'box', [0, 0.05, -0.15], P.gold, { width: 0.4, height: 0.08, depth: 0.1 }),
    child(`${id}__handle`, 'cylinder', [0, 0.05, -0.45], '#6b4326', { radiusTop: 0.08, radiusBottom: 0.08, height: 0.5, radialSegments: 6 }, { rotation: [Math.PI / 2, 0, 0] }),
  ], { scale: [scale, scale, scale] });
}

export function ox(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'capsule', [0, 0.9, 0], '#7b6146', { radius: 0.6, length: 1.0, capSegments: 4, radialSegments: 8 }, { rotation: [Math.PI / 2, 0, 0] }),
    child(`${id}__head`, 'sphere', [0, 1.0, 0.95], '#8d7051', { radius: 0.45, widthSegments: 8, heightSegments: 6 }),
    child(`${id}__hornL`, 'cone', [-0.42, 1.35, 0.95], '#e8ddc6', { radius: 0.14, height: 0.5, radialSegments: 5 }, { rotation: [0, 0, -0.8] }),
    child(`${id}__hornR`, 'cone', [0.42, 1.35, 0.95], '#e8ddc6', { radius: 0.14, height: 0.5, radialSegments: 5 }, { rotation: [0, 0, 0.8] }),
    child(`${id}__leg1`, 'cylinder', [-0.35, 0.3, 0.5], '#5f4a35', { radiusTop: 0.12, radiusBottom: 0.13, height: 0.6, radialSegments: 5 }),
    child(`${id}__leg2`, 'cylinder', [0.35, 0.3, 0.5], '#5f4a35', { radiusTop: 0.12, radiusBottom: 0.13, height: 0.6, radialSegments: 5 }),
    child(`${id}__leg3`, 'cylinder', [-0.35, 0.3, -0.5], '#5f4a35', { radiusTop: 0.12, radiusBottom: 0.13, height: 0.6, radialSegments: 5 }),
    child(`${id}__leg4`, 'cylinder', [0.35, 0.3, -0.5], '#5f4a35', { radiusTop: 0.12, radiusBottom: 0.13, height: 0.6, radialSegments: 5 }),
  ], { scale: [scale, scale, scale] });
}

export function fence(id: string, pos: Vec3, width = 4): SceneObject {
  const kids: SceneObject[] = [
    child(`${id}__railTop`, 'box', [0, 0.78, 0], '#c08a52', { width, height: 0.12, depth: 0.12 }),
    child(`${id}__railBot`, 'box', [0, 0.4, 0], '#c08a52', { width, height: 0.12, depth: 0.12 }),
  ];
  const n = Math.max(3, Math.round(width / 1.1));
  for (let i = 0; i <= n; i++) {
    const x = -width / 2 + (width * i) / n;
    kids.push(child(`${id}__post${i}`, 'box', [x, 0.55, 0], '#a9743f', { width: 0.16, height: 1.1, depth: 0.16 }));
  }
  return group(id, pos, kids);
}

export function basket(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'cylinder', [0, 0.26, 0], '#c99a5b', { radiusTop: 0.34, radiusBottom: 0.26, height: 0.52, radialSegments: 8 }),
    child(`${id}__soil`, 'cylinder', [0, 0.53, 0], '#7a5a3a', { radiusTop: 0.3, radiusBottom: 0.3, height: 0.06, radialSegments: 8 }),
  ]);
}

export function sun(id: string, pos: Vec3): SceneObject {
  return child(id, 'sphere', pos, P.gold, { radius: 0.9, widthSegments: 10, heightSegments: 7 }, {
    material: D(P.gold, { emissive: '#ffcc55', emissiveIntensity: 0.6 }),
  });
}

export function sign(id: string, pos: Vec3, color = '#d9b06b'): SceneObject {
  return group(id, pos, [
    child(`${id}__post`, 'cylinder', [0, 0.75, 0], '#8a5a34', { radiusTop: 0.08, radiusBottom: 0.08, height: 1.5, radialSegments: 6 }),
    child(`${id}__board`, 'box', [0, 1.35, 0], color, { width: 1.2, height: 0.7, depth: 0.1 }),
  ]);
}

// ============================================================================
// 扩充道具（覆盖更多常见成语）
// ============================================================================

export function well(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__wall`, 'cylinder', [0, 0.4, 0], '#9a9a90', { radiusTop: 0.72, radiusBottom: 0.78, height: 0.8, radialSegments: 8 }),
    child(`${id}__hole`, 'cylinder', [0, 0.82, 0], '#2a3b48', { radiusTop: 0.6, radiusBottom: 0.6, height: 0.04, radialSegments: 8 }),
    child(`${id}__post1`, 'cylinder', [-0.6, 1.2, 0], '#8a5a34', { radiusTop: 0.07, radiusBottom: 0.07, height: 1.6, radialSegments: 6 }),
    child(`${id}__post2`, 'cylinder', [0.6, 1.2, 0], '#8a5a34', { radiusTop: 0.07, radiusBottom: 0.07, height: 1.6, radialSegments: 6 }),
    child(`${id}__beam`, 'box', [0, 2, 0], '#a9743f', { width: 1.5, height: 0.12, depth: 0.12 }),
  ]);
}

export function frog(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'sphere', [0, 0.28, 0], '#5faa54', { radius: 0.42, widthSegments: 8, heightSegments: 6 }, { scale: [1, 0.72, 1.1] }),
    child(`${id}__eyeL`, 'sphere', [-0.22, 0.55, 0.24], '#eef4d8', { radius: 0.16, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__eyeR`, 'sphere', [0.22, 0.55, 0.24], '#eef4d8', { radius: 0.16, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__pupilL`, 'sphere', [-0.22, 0.57, 0.37], P.dark, { radius: 0.07, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__pupilR`, 'sphere', [0.22, 0.57, 0.37], P.dark, { radius: 0.07, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__legL`, 'sphere', [-0.4, 0.14, -0.15], '#4d9445', { radius: 0.2, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__legR`, 'sphere', [0.4, 0.14, -0.15], '#4d9445', { radius: 0.2, widthSegments: 6, heightSegments: 4 }),
  ], { scale: [scale, scale, scale] });
}

export function bird(id: string, pos: Vec3, opts: { color?: string; scale?: number; wingSpan?: number } = {}): SceneObject {
  const { color = '#5c86c4', scale = 1, wingSpan = 1.1 } = opts;
  return group(id, pos, [
    child(`${id}__body`, 'sphere', [0, 0, 0], color, { radius: 0.4, widthSegments: 8, heightSegments: 6 }, { scale: [1, 0.8, 1.25] }),
    child(`${id}__head`, 'sphere', [0, 0.28, 0.42], color, { radius: 0.28, widthSegments: 8, heightSegments: 6 }),
    child(`${id}__beak`, 'cone', [0, 0.24, 0.72], '#f0a83c', { radius: 0.11, height: 0.3, radialSegments: 5 }, { rotation: [Math.PI / 2, 0, 0] }),
    child(`${id}__wingL`, 'box', [-wingSpan * 0.6, 0.05, 0], color, { width: wingSpan, height: 0.06, depth: 0.55 }, { rotation: [0, 0, 0.12] }),
    child(`${id}__wingR`, 'box', [wingSpan * 0.6, 0.05, 0], color, { width: wingSpan, height: 0.06, depth: 0.55 }, { rotation: [0, 0, -0.12] }),
    child(`${id}__tail`, 'cone', [0, 0.02, -0.65], color, { radius: 0.22, height: 0.5, radialSegments: 5 }, { rotation: [-Math.PI / 2, 0, 0] }),
    child(`${id}__eyeL`, 'sphere', [-0.13, 0.34, 0.62], P.dark, { radius: 0.045, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__eyeR`, 'sphere', [0.13, 0.34, 0.62], P.dark, { radius: 0.045, widthSegments: 6, heightSegments: 4 }),
  ], { scale: [scale, scale, scale] });
}

export function snake(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__b1`, 'sphere', [-0.7, 0.18, 0.25], '#6aa85c', { radius: 0.26, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__b2`, 'sphere', [-0.35, 0.18, -0.1], '#74b063', { radius: 0.28, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__b3`, 'sphere', [0, 0.18, 0.2], '#7ebb68', { radius: 0.28, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__b4`, 'sphere', [0.35, 0.18, -0.1], '#74b063', { radius: 0.26, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__head`, 'sphere', [0.66, 0.24, 0.2], '#6aa85c', { radius: 0.3, widthSegments: 8, heightSegments: 6 }),
    child(`${id}__eyeL`, 'sphere', [0.78, 0.34, 0.42], P.dark, { radius: 0.05, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__eyeR`, 'sphere', [0.6, 0.34, 0.44], P.dark, { radius: 0.05, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__tongue`, 'box', [0.9, 0.18, 0.2], '#e05a6a', { width: 0.22, height: 0.03, depth: 0.04 }),
  ], { scale: [scale, scale, scale] });
}

export function winePot(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'sphere', [0, 0.3, 0], '#b5653a', { radius: 0.38, widthSegments: 8, heightSegments: 6 }, { scale: [1, 1.1, 1] }),
    child(`${id}__neck`, 'cylinder', [0, 0.72, 0], '#a85a32', { radiusTop: 0.16, radiusBottom: 0.22, height: 0.24, radialSegments: 8 }),
    child(`${id}__handle`, 'torus', [0, 0.4, 0], '#8f4a28', { radius: 0.34, tube: 0.07, radialSegments: 6, tubularSegments: 12 }, { rotation: [0, Math.PI / 2, 0] }),
  ]);
}

export function bell(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'cone', [0, 0.42, 0], '#d9a441', { radius: 0.42, height: 0.7, radialSegments: 8 }),
    child(`${id}__rim`, 'cylinder', [0, 0.09, 0], '#c08f32', { radiusTop: 0.45, radiusBottom: 0.45, height: 0.08, radialSegments: 8 }),
    child(`${id}__loop`, 'torus', [0, 0.9, 0], '#b8862b', { radius: 0.16, tube: 0.06, radialSegments: 6, tubularSegments: 12 }),
    child(`${id}__clapper`, 'sphere', [0, 0.02, 0], '#7a5a20', { radius: 0.12, widthSegments: 6, heightSegments: 5 }),
  ]);
}

export function seedling(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__stem`, 'cylinder', [0, 0.28, 0], '#5a9e4a', { radiusTop: 0.05, radiusBottom: 0.07, height: 0.56, radialSegments: 6 }),
    child(`${id}__leafL`, 'cone', [-0.18, 0.42, 0], '#6fb35c', { radius: 0.16, height: 0.42, radialSegments: 4 }, { rotation: [0, 0, 0.9] }),
    child(`${id}__leafR`, 'cone', [0.18, 0.5, 0], '#6fb35c', { radius: 0.16, height: 0.42, radialSegments: 4 }, { rotation: [0, 0, -0.9] }),
  ], { scale: [scale, scale, scale] });
}

export function spear(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__shaft`, 'cylinder', [0, 0.9, 0], '#8a5a34', { radiusTop: 0.06, radiusBottom: 0.07, height: 1.8, radialSegments: 6 }),
    child(`${id}__tip`, 'cone', [0, 1.98, 0], '#d9e2ea', { radius: 0.14, height: 0.45, radialSegments: 5 }),
  ], { rotation: [0, 0, 0.15] });
}

export function shield(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__board`, 'cylinder', [0, 0.95, 0], '#a9713c', { radiusTop: 0.62, radiusBottom: 0.62, height: 0.12, radialSegments: 8 }, { rotation: [Math.PI / 2, 0, 0] }),
    child(`${id}__boss`, 'sphere', [0, 0.95, 0.1], '#d9a441', { radius: 0.2, widthSegments: 8, heightSegments: 6 }),
    child(`${id}__rim`, 'torus', [0, 0.95, 0], '#7a4e28', { radius: 0.58, tube: 0.05, radialSegments: 6, tubularSegments: 16 }),
  ]);
}

export function flute(id: string, pos: Vec3): SceneObject {
  const kids: SceneObject[] = [];
  for (let i = 0; i < 5; i++) {
    const h = 1.1 - Math.abs(i - 2) * 0.18;
    kids.push(child(`${id}__pipe${i}`, 'cylinder', [(i - 2) * 0.16, h / 2 + 0.05, 0], '#c99a5b', { radiusTop: 0.06, radiusBottom: 0.06, height: h, radialSegments: 6 }));
  }
  kids.push(child(`${id}__band`, 'box', [0, 0.72, 0], '#8f4a28', { width: 1, height: 0.12, depth: 0.2 }));
  return group(id, pos, kids);
}

export function dragon(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__b1`, 'sphere', [-1, 1.2, 0], '#4f9b72', { radius: 0.42, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__b2`, 'sphere', [-0.5, 1.3, 0], '#59a87a', { radius: 0.46, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__b3`, 'sphere', [0, 1.35, 0], '#5fb082', { radius: 0.48, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__head`, 'sphere', [0.65, 1.55, 0], '#4f9b72', { radius: 0.5, widthSegments: 8, heightSegments: 6 }),
    child(`${id}__hornL`, 'cone', [0.6, 2.1, -0.2], '#e8c96a', { radius: 0.12, height: 0.5, radialSegments: 5 }, { rotation: [0, 0, -0.3] }),
    child(`${id}__hornR`, 'cone', [0.6, 2.1, 0.2], '#e8c96a', { radius: 0.12, height: 0.5, radialSegments: 5 }, { rotation: [0, 0, -0.3] }),
    child(`${id}__eyeL`, 'sphere', [0.85, 1.65, 0.36], P.dark, { radius: 0.07, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__eyeR`, 'sphere', [0.85, 1.65, -0.36], P.dark, { radius: 0.07, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__whisker`, 'cylinder', [1, 1.4, 0], '#e8c96a', { radiusTop: 0.02, radiusBottom: 0.04, height: 0.9, radialSegments: 5 }, { rotation: [0, 0, 1.2] }),
    child(`${id}__leg1`, 'cylinder', [-0.6, 0.6, 0.3], '#3f845e', { radiusTop: 0.1, radiusBottom: 0.12, height: 0.7, radialSegments: 5 }),
    child(`${id}__leg2`, 'cylinder', [0.2, 0.6, 0.3], '#3f845e', { radiusTop: 0.1, radiusBottom: 0.12, height: 0.7, radialSegments: 5 }),
  ], { scale: [scale, scale, scale] });
}

export function qin(id: string, pos: Vec3): SceneObject {
  const kids: SceneObject[] = [
    child(`${id}__body`, 'box', [0, 0.06, 0], '#8f5a32', { width: 1.8, height: 0.14, depth: 0.6 }),
  ];
  for (let i = 0; i < 5; i++) {
    kids.push(child(`${id}__string${i}`, 'cylinder', [(i - 2) * 0.3, 0.15, 0], '#e8ddc6', { radiusTop: 0.012, radiusBottom: 0.012, height: 0.56, radialSegments: 4 }, { rotation: [Math.PI / 2, 0, 0] }));
  }
  return group(id, pos, kids);
}

export function plumTree(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__trunk`, 'cylinder', [0, 0.7, 0], '#7a5a44', { radiusTop: 0.18, radiusBottom: 0.28, height: 1.4, radialSegments: 6 }),
    child(`${id}__crown1`, 'sphere', [-0.4, 1.7, 0], '#e88fb0', { radius: 0.7, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__crown2`, 'sphere', [0.4, 1.8, 0], '#f0a0bd', { radius: 0.72, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__crown3`, 'sphere', [0, 2.2, 0], '#e88fb0', { radius: 0.65, widthSegments: 7, heightSegments: 5 }),
  ], { scale: [scale, scale, scale] });
}

export function drum(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'cylinder', [0, 0.7, 0], '#b5443c', { radiusTop: 0.62, radiusBottom: 0.62, height: 0.9, radialSegments: 10 }),
    child(`${id}__top`, 'cylinder', [0, 1.16, 0], '#f0e3c8', { radiusTop: 0.64, radiusBottom: 0.64, height: 0.06, radialSegments: 10 }),
    child(`${id}__studs`, 'torus', [0, 1.1, 0], '#d9a441', { radius: 0.62, tube: 0.05, radialSegments: 6, tubularSegments: 16 }, { rotation: [Math.PI / 2, 0, 0] }),
  ]);
}

export function hut(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__walls`, 'cylinder', [0, 0.7, 0], '#c9a878', { radiusTop: 1.1, radiusBottom: 1.2, height: 1.4, radialSegments: 6 }),
    child(`${id}__roof`, 'cone', [0, 1.95, 0], '#8f7042', { radius: 1.5, height: 1.2, radialSegments: 6 }),
    child(`${id}__door`, 'box', [0, 0.5, 1.14], '#6b4a2c', { width: 0.55, height: 1, depth: 0.08 }),
  ]);
}

export function jade(id: string, pos: Vec3): SceneObject {
  return child(id, 'torus', pos, '#7ec8a8', { radius: 0.45, tube: 0.14, radialSegments: 8, tubularSegments: 20 }, {
    material: D('#7ec8a8', { metalness: 0.25, roughness: 0.35 }),
    rotation: [Math.PI / 2, 0, 0],
  });
}

export function fireBowl(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__bowl`, 'cylinder', [0, 0.25, 0], '#6b4a2c', { radiusTop: 0.5, radiusBottom: 0.32, height: 0.5, radialSegments: 8 }),
    child(`${id}__coal`, 'sphere', [0, 0.48, 0], '#4a3a32', { radius: 0.36, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__flame`, 'cone', [0, 0.85, 0], '#ff9a3c', { radius: 0.26, height: 0.8, radialSegments: 6 }, { material: D('#ff9a3c', { emissive: '#ff7a1c', emissiveIntensity: 0.8 }) }),
  ]);
}

export function bottle(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'sphere', [0, 0.32, 0], '#7fa8c4', { radius: 0.4, widthSegments: 8, heightSegments: 6 }, { scale: [1, 1.15, 1] }),
    child(`${id}__neck`, 'cylinder', [0, 0.85, 0], '#6f98b4', { radiusTop: 0.14, radiusBottom: 0.18, height: 0.34, radialSegments: 8 }),
    child(`${id}__cap`, 'cylinder', [0, 1.04, 0], '#c08a4a', { radiusTop: 0.17, radiusBottom: 0.17, height: 0.1, radialSegments: 8 }),
  ]);
}

export function cart(id: string, pos: Vec3): SceneObject {
  return group(id, pos, [
    child(`${id}__box`, 'box', [0, 0.6, 0], '#9a6a3a', { width: 1.6, height: 0.6, depth: 1 }),
    child(`${id}__wheelL`, 'cylinder', [-0.9, 0.38, 0], '#6b4a2c', { radiusTop: 0.4, radiusBottom: 0.4, height: 0.12, radialSegments: 10 }, { rotation: [0, 0, Math.PI / 2] }),
    child(`${id}__wheelR`, 'cylinder', [0.9, 0.38, 0], '#6b4a2c', { radiusTop: 0.4, radiusBottom: 0.4, height: 0.12, radialSegments: 10 }, { rotation: [0, 0, Math.PI / 2] }),
    child(`${id}__shaft`, 'box', [0, 0.5, 1.1], '#8a5a34', { width: 0.12, height: 0.12, depth: 1.2 }),
  ]);
}

export function mantis(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__body`, 'capsule', [0, 0.5, 0], '#7ec25c', { radius: 0.22, length: 0.5, capSegments: 4, radialSegments: 6 }),
    child(`${id}__head`, 'sphere', [0, 0.95, 0.2], '#8fd06a', { radius: 0.22, widthSegments: 7, heightSegments: 5 }),
    child(`${id}__armL`, 'cone', [-0.35, 0.75, 0.3], '#6fb350', { radius: 0.12, height: 0.55, radialSegments: 5 }, { rotation: [0, 0, -0.9] }),
    child(`${id}__armR`, 'cone', [0.35, 0.75, 0.3], '#6fb350', { radius: 0.12, height: 0.55, radialSegments: 5 }, { rotation: [0, 0, 0.9] }),
    child(`${id}__eyeL`, 'sphere', [-0.12, 1, 0.38], P.dark, { radius: 0.05, widthSegments: 6, heightSegments: 4 }),
    child(`${id}__eyeR`, 'sphere', [0.12, 1, 0.38], P.dark, { radius: 0.05, widthSegments: 6, heightSegments: 4 }),
  ], { scale: [scale, scale, scale] });
}

export function bamboo(id: string, pos: Vec3, scale = 1): SceneObject {
  return group(id, pos, [
    child(`${id}__stem`, 'cylinder', [0, 1.25, 0], '#6faa5a', { radiusTop: 0.13, radiusBottom: 0.16, height: 2.5, radialSegments: 7 }),
    child(`${id}__seg1`, 'cylinder', [0, 0.7, 0], '#5c9a4a', { radiusTop: 0.16, radiusBottom: 0.16, height: 0.08, radialSegments: 7 }),
    child(`${id}__seg2`, 'cylinder', [0, 1.5, 0], '#5c9a4a', { radiusTop: 0.15, radiusBottom: 0.15, height: 0.08, radialSegments: 7 }),
    child(`${id}__leaf1`, 'cone', [-0.4, 2.1, 0], '#7cbb63', { radius: 0.2, height: 0.75, radialSegments: 4 }, { rotation: [0, 0, 1] }),
    child(`${id}__leaf2`, 'cone', [0.4, 2.3, 0], '#7cbb63', { radius: 0.2, height: 0.75, radialSegments: 4 }, { rotation: [0, 0, -1] }),
    child(`${id}__leaf3`, 'cone', [0, 2.6, 0.2], '#8fc96f', { radius: 0.18, height: 0.7, radialSegments: 4 }),
  ], { scale: [scale, scale, scale] });
}

export function lightning(id: string, pos: Vec3): SceneObject {
  return child(id, 'cone', pos, '#fff2a8', { radius: 0.22, height: 1.1, radialSegments: 4 }, {
    material: D('#fff2a8', { emissive: '#ffe36a', emissiveIntensity: 1 }),
    rotation: [Math.PI / 2, 0, 0.3],
  });
}

