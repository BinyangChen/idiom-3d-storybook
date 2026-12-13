import type { IdiomStory } from './types';
import { storyShouZhuDaiTu } from './stories/shou-zhu-dai-tu';
import { storyWangYangBuLao } from './stories/wang-yang-bu-lao';
import { storyHuJiaHuWei } from './stories/hu-jia-hu-wei';
import { storyKeZhouQiuJian } from './stories/ke-zhou-qiu-jian';
import { storyYuGongYiShan } from './stories/yu-gong-yi-shan';
import { storyPaoDingJieNiu } from './stories/pao-ding-jie-niu';
import { batchPrimary } from './stories/batch-primary';
import { batchJunior } from './stories/batch-junior';
import { batchSenior } from './stories/batch-senior';

// 故事注册表：新增成语只需 import + 在此数组加一行，渲染核心完全不动。
const allStories: IdiomStory[] = [
  storyShouZhuDaiTu,
  storyWangYangBuLao,
  storyHuJiaHuWei,
  storyKeZhouQiuJian,
  storyYuGongYiShan,
  storyPaoDingJieNiu,
  ...batchPrimary,
  ...batchJunior,
  ...batchSenior,
];

// 为每镜注入配音路径；文件由 scripts/gen_narration_edge.py 生成到 public/audio/。
// 使用 Vite 的 BASE_URL 前缀：GitHub Pages 部署在 /idiom-3d-storybook/ 子路径下，
// 写死 /audio/ 会导致 404（这正是之前 Pages 上没声音的根因）。
// 未生成时 Howler 静默失败，应用自动回退浏览器 TTS 与文字字幕。
const audioBase = `${import.meta.env.BASE_URL}audio/`;
allStories.forEach((story) => {
  // 标题单独一段配音：第一幕先念成语名，再念正文（正文 mp3 不含标题，不能只靠 TTS 前置）
  if (!story.titleAudio) story.titleAudio = `${audioBase}${story.id}-title.mp3`;
  story.shots.forEach((s) => {
    if (!s.narrationAudio) s.narrationAudio = `${audioBase}${story.id}-${s.id}.mp3`;
  });
});

export const STORIES: IdiomStory[] = allStories;

export const getStory = (id: string) => STORIES.find((s) => s.id === id);
