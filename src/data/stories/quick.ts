import type { IdiomStory, SceneObject, Shot, Theme, Vec3 } from '../types';
import { cam } from './_kit';
import { cloud, grassTuft, island, rock, sun, tree, waterPlane } from '../props';

// 紧凑配置工厂：把常见环境/机位模板化，新增成语只需描述「旁白 + 道具 + 动画」。
// 仍然完全数据驱动——输出的是标准 IdiomStory，渲染核心不感知具体成语。

export type EnvPreset = 'farm' | 'forest' | 'water' | 'sky' | 'snow' | 'court';

const THEMES: Record<EnvPreset, Theme> = {
  farm: {
    skyColor: '#bfe3f5', skyTopColor: '#7fb8e8', fogColor: '#cfe8f2', fogNear: 20, fogFar: 48,
    groundColor: '#6f9b56', ambientIntensity: 1.15, sunColor: '#fff3d0', sunPosition: [-6, 10, 4],
  },
  forest: {
    skyColor: '#c8e3d4', skyTopColor: '#7fb79c', fogColor: '#d5eadd', fogNear: 20, fogFar: 48,
    groundColor: '#5c8a58', ambientIntensity: 1.05, sunColor: '#f2f7d8', sunPosition: [-5, 10, 4],
  },
  water: {
    skyColor: '#c3dbe8', skyTopColor: '#7fa8c4', fogColor: '#d0e0e8', fogNear: 22, fogFar: 50,
    groundColor: '#5b9183', ambientIntensity: 1.05, sunColor: '#eaf4ff', sunPosition: [-4, 11, 5],
  },
  sky: {
    skyColor: '#d8d2e8', skyTopColor: '#9a8fc0', fogColor: '#e0dbe9', fogNear: 24, fogFar: 54,
    groundColor: '#728f76', ambientIntensity: 1.0, sunColor: '#f3e9ff', sunPosition: [-5, 11, 5],
  },
  snow: {
    skyColor: '#dbe8f2', skyTopColor: '#9bb8d4', fogColor: '#e6eff6', fogNear: 22, fogFar: 52,
    groundColor: '#c3d4e0', ambientIntensity: 1.1, sunColor: '#f2f8ff', sunPosition: [-5, 10, 5],
  },
  court: {
    skyColor: '#f0dcc0', skyTopColor: '#d9a878', fogColor: '#f0e2d0', fogNear: 22, fogFar: 50,
    groundColor: '#a08a6e', ambientIntensity: 1.05, sunColor: '#ffe8c0', sunPosition: [6, 10, 4],
  },
};

export function envObjects(preset: EnvPreset): SceneObject[] {
  const ground = preset === 'snow' ? '#eef4f8' : preset === 'water' ? '#7fb59a' : THEMES[preset].groundColor;
  const grass = preset === 'snow' ? '#f4f9fc' : preset === 'water' ? '#9ec9ad' : preset === 'court' ? '#c2b08a' : undefined;
  const base: SceneObject[] = [
    island('island', ground, [0, 0, 0], 6.2, grass),
    cloud('cloud1', [-4.8, 7.5, -2], 1),
    cloud('cloud2', [5.2, 8.2, -3], 0.85),
    sun('sun', preset === 'snow' ? [5.5, 9.5, -6] : [-5.5, 9.5, -6]),
  ];
  if (preset === 'water') {
    base.push(waterPlane('water'));
    base.push(rock('rock1', [5, 0, -2]));
  } else if (preset === 'snow') {
    base.push(rock('rock1', [4.8, 0, -2], 1.1));
    base.push(grassTuft('g1', [-4, 0, 1.5], '#b8ccd6'));
  } else if (preset === 'forest') {
    base.push(tree('treeA', [-5.2, 0, -2.4], 1));
    base.push(tree('treeB', [5, 0, -2.6], 0.9));
    base.push(rock('rock1', [4, 0, 1.6]));
  } else {
    base.push(tree('treeA', [-5, 0, -2.4], 0.9));
    base.push(rock('rock1', [4.8, 0, -1.8]));
  }
  return base;
}

// 4 个标准机位（远景建岛 → 中景环绕 → 近景聚焦 → 收束远景）
export function camFor(index: number, look: Vec3 = [0, 1.2, 0]): ReturnType<typeof cam> {
  switch (index) {
    case 0: return cam([0, 8.5, 16], [0, 6.6, 12.5], [0, 1.6, 0], look, 5.5);
    case 1: return cam([9.5, 5.8, 9.5], [8, 5.2, 8], [0, 1.4, 0], look, 5.8);
    case 2: return cam([-1.5, 5.4, 10.5], [0, 4.8, 9], [0, 1.2, 0], look, 5.6);
    default: return cam([0, 8, 15], [0, 6.5, 12], [0, 1.5, 0], look, 5.5);
  }
}

export interface QuickScene {
  narration: string;
  objects: SceneObject[];
  timeline?: Shot['timeline'];
  look?: Vec3;
  autoAdvance?: boolean;
}

export interface QuickConfig {
  id: string;
  title: string;
  pinyin: string;
  cover: string;
  grade: string;
  source: string;
  meaning: string;
  moral: string;
  env: EnvPreset;
  scenes: [QuickScene, QuickScene, QuickScene, QuickScene];
}

export function makeStory(cfg: QuickConfig): IdiomStory {
  return {
    id: cfg.id,
    title: cfg.title,
    pinyin: cfg.pinyin,
    cover: cfg.cover,
    grade: cfg.grade,
    source: cfg.source,
    meaning: cfg.meaning,
    moral: cfg.moral,
    theme: THEMES[cfg.env],
    shots: cfg.scenes.map((s, i) => ({
      id: `s${i + 1}`,
      narration: s.narration,
      narrationAudio: `/audio/${cfg.id}-s${i + 1}.mp3`,
      camera: camFor(i, s.look),
      objects: [...envObjects(cfg.env), ...s.objects],
      timeline: s.timeline ?? [],
      autoAdvance: s.autoAdvance ?? (i < 3),
    })),
  };
}
