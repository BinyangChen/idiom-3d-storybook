// ============================================================================
// 数据驱动核心类型 —— 渲染层只解释执行这些结构，不硬编码任何成语
// 新增成语 = 新增一份 stories/<id>.ts 配置 + 一个 builders/<id>.ts 构建函数
// ============================================================================

export type Vec3 = [number, number, number];

export interface IdiomStory {
  id: string;
  title: string;
  pinyin: string;
  cover: string;
  meaning: string;
  moral: string;
  source?: string;
  grade: string;
  /** 标题配音：第一幕先念成语名，再念正文 */
  titleAudio?: string;
  /** 释义配音：最后一幕正文念完后朗读成语释义 */
  meaningAudio?: string;
  theme: Theme;
  shots: Shot[];
}

export interface Theme {
  skyColor: string;
  skyTopColor?: string;
  fogColor?: string;
  fogNear?: number;
  fogFar?: number;
  groundColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunPosition: Vec3;
  bgMusic?: string;
}

export interface Shot {
  id: string;
  narration: string;
  narrationAudio?: string;
  camera: CameraMove;
  objects: SceneObject[];
  timeline: AnimStep[];
  autoAdvance?: boolean;
}

export interface CameraMove {
  from: Vec3;
  to: Vec3;
  lookAtFrom: Vec3;
  lookAtTo: Vec3;
  duration: number;
  easing: string;
}

export type ObjectType = 'box' | 'cylinder' | 'sphere' | 'cone' | 'capsule' | 'torus' | 'group';

export interface SceneObject {
  id: string;
  type: ObjectType;
  children?: SceneObject[];
  position: Vec3;
  rotation?: Vec3;
  scale?: Vec3;
  material: MaterialSpec;
  geometryParams?: Record<string, number>;
  visible?: boolean;
  interactive?: boolean;
  onClickEffect?: ClickEffect;
  enterAnimation?: EnterAnimation;
}

export interface MaterialSpec {
  color: string;
  roughness?: number;
  metalness?: number;
  flatShading?: boolean;
  transparent?: boolean;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
}

export type ClickEffectAnim = 'wobble' | 'bounce' | 'spin' | 'jump' | 'scalePop';

export interface ClickEffect {
  animation: ClickEffectAnim;
  sound?: string;
  bubbleText?: string;
}

export type EnterAnimation = 'fadeIn' | 'dropIn' | 'popIn' | 'slideIn';

export type AnimAction = 'move' | 'rotate' | 'scale' | 'show' | 'hide' | 'jump' | 'shake' | 'path';

export interface AnimStep {
  target: string;
  action: AnimAction;
  to?: Vec3;
  path?: Vec3[];
  duration: number;
  delay?: number;
  easing?: string;
  repeat?: number;
}

// 注册项：把故事与其场景构建函数绑定
export interface StoryEntry {
  meta: IdiomStory;
  buildScene: () => SceneObject[]; // 未来可扩展为 (shotId) => SceneObject[]；本引擎用 shot.objects 驱动
}
