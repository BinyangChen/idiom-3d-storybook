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
  // 这里必须「无条件覆盖」，不能用 if (!xxx) ——
  // 个别故事工厂里曾把路径写死成 /audio/xxx.mp3（无 base 前缀），
  // 在 GitHub Pages 的 /idiom-3d-storybook/ 子路径下会直接 404，
  // 表现为该故事的音频全部失效（移动端尤其明显）。
  story.titleAudio = `${audioBase}${story.id}-title.mp3`;
  story.meaningAudio = `${audioBase}${story.id}-meaning.mp3`;
  story.shots.forEach((s) => {
    s.narrationAudio = `${audioBase}${story.id}-${s.id}.mp3`;
  });
});

export const STORIES: IdiomStory[] = allStories;

export const getStory = (id: string) => STORIES.find((s) => s.id === id);
