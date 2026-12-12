import type { CameraMove, SceneObject, Shot, Vec3, AnimStep } from '../types';

// 分镜构建辅助：统一机位语法，故事配置保持简洁可读
export function cam(
  from: Vec3, to: Vec3,
  lookFrom: Vec3 = [0, 1.2, 0], lookTo: Vec3 = [0, 1.2, 0],
  duration = 5.5, easing = 'power2.inOut',
): CameraMove {
  return { from, to, lookAtFrom: lookFrom, lookAtTo: lookTo, duration, easing };
}

export function shot(
  id: string,
  narration: string,
  camera: CameraMove,
  objects: SceneObject[],
  timeline: AnimStep[] = [],
  autoAdvance = true,
): Shot {
  return { id, narration, camera, objects, timeline, autoAdvance };
}

// 标准远景推进机位（建岛镜头）
export const establish = (look: Vec3 = [0, 1.2, 0]) =>
  cam([0, 8.5, 16], [0, 6.6, 12.5], [0, 1.6, 0], look, 5.5);

// 中景环绕机位
export const medium = (angle = 0, look: Vec3 = [0, 1.2, 0]) => {
  const rad = angle;
  return cam(
    [Math.sin(rad) * 12, 5.8, Math.cos(rad) * 12],
    [Math.sin(rad + 0.25) * 10.2, 5.2, Math.cos(rad + 0.25) * 10.2],
    [0, 1.4, 0], look, 5.8,
  );
};

// 近景机位
export const closeup = (pos: Vec3, look: Vec3) =>
  cam(pos, [pos[0] * 0.88, pos[1] * 0.92, pos[2] * 0.88], look, look, 5.5);
