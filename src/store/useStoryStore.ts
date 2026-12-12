import { create } from 'zustand';
import type * as THREE from 'three';
import type { IdiomStory } from '../data/types';
import type { BubbleState } from '../audio/audio';

export interface ViewportSize { width: number; height: number }

interface StoryState {
  // 当前故事（null = 封面选故事页）
  currentStory: IdiomStory | null;
  shotIndex: number;
  isPlaying: boolean;
  audioEnabled: boolean;
  infoOpen: boolean;
  bubble: BubbleState | null;
  camera: THREE.Camera | null;
  viewportSize: ViewportSize | null;
  // 由外部（播放器）触发的跳转计数，SceneCanvas 监听它重建分镜
  shotEpoch: number;

  selectStory: (story: IdiomStory) => void;
  backToCover: () => void;
  setShot: (index: number) => void;
  nextShot: () => void;
  prevShot: () => void;
  setPlaying: (v: boolean) => void;
  toggleAudio: () => void;
  setInfoOpen: (v: boolean) => void;
  setBubble: (b: BubbleState | null) => void;
  setCamera: (c: THREE.Camera | null) => void;
  setViewportSize: (s: ViewportSize) => void;
  bumpEpoch: () => void;
}

export const useStoryStore = create<StoryState>((set, get) => ({
  currentStory: null,
  shotIndex: 0,
  isPlaying: false,
  audioEnabled: true,
  infoOpen: false,
  bubble: null,
  camera: null,
  viewportSize: null,
  shotEpoch: 0,

  selectStory: (story) => set({ currentStory: story, shotIndex: 0, isPlaying: true, infoOpen: false, bubble: null, shotEpoch: get().shotEpoch + 1 }),
  backToCover: () => set({ currentStory: null, isPlaying: false, bubble: null, shotEpoch: get().shotEpoch + 1 }),
  setShot: (index) => {
    const story = get().currentStory;
    if (!story) return;
    const i = Math.max(0, Math.min(story.shots.length - 1, index));
    set({ shotIndex: i, bubble: null, shotEpoch: get().shotEpoch + 1 });
  },
  nextShot: () => {
    const story = get().currentStory;
    const i = get().shotIndex;
    if (!story) return;
    if (i >= story.shots.length - 1) {
      set({ isPlaying: false });
      return;
    }
    set({ shotIndex: i + 1, bubble: null, shotEpoch: get().shotEpoch + 1 });
  },
  prevShot: () => {
    const i = get().shotIndex;
    if (i <= 0) return;
    set({ shotIndex: i - 1, bubble: null, shotEpoch: get().shotEpoch + 1 });
  },
  setPlaying: (v) => set({ isPlaying: v }),
  toggleAudio: () => set({ audioEnabled: !get().audioEnabled }),
  setInfoOpen: (v) => set({ infoOpen: v }),
  setBubble: (b) => set({ bubble: b }),
  setCamera: (c) => set({ camera: c }),
  setViewportSize: (s) => set({ viewportSize: s }),
  bumpEpoch: () => set({ shotEpoch: get().shotEpoch + 1 }),
}));
