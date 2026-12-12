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

// 为每镜注入约定的配音路径；文件由 scripts/generate_narration.py 生成到 public/audio/。
// 未生成时 Howler 静默失败，不影响文字旁白与整本绘本运行。
allStories.forEach((story) => {
  story.shots.forEach((s) => {
    if (!s.narrationAudio) s.narrationAudio = `/audio/${story.id}-${s.id}.mp3`;
  });
});

export const STORIES: IdiomStory[] = allStories;

export const getStory = (id: string) => STORIES.find((s) => s.id === id);
