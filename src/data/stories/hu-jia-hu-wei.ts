import type { IdiomStory, SceneObject } from '../types';
import { cloud, fox, grassTuft, island, mountain, person, rabbit, sun, tiger, tree } from '../props';
import { cam, establish, medium, shot } from './_kit';

// 狐假虎威 · 小学二年级上册
function buildStory(): IdiomStory {
  const env = (): SceneObject[] => [
    island('island', '#a3c97c'),
    cloud('cloud1', [-5, 7.4, -2], 1), cloud('cloud2', [5, 8.2, -3], 0.9),
    sun('sun', [5.5, 9, -6]),
    mountain('mountain', [-6, 0, -3], 0.75), tree('tree1', [5, 0, -2.8], 1),
    grassTuft('g1', [-3.4, 0, 2]), grassTuft('g2', [3.6, 0, 1.6]),
  ];

  return {
    id: 'hu-jia-hu-wei',
    title: '狐假虎威',
    pinyin: 'hú jiǎ hǔ wēi',
    cover: '🦊🐯',
    grade: '小学 · 二年级上册',
    source: '出自《战国策·楚策》',
    meaning: '狐狸借着老虎的威风吓跑百兽。比喻仰仗别人的势力来欺压人。',
    moral: '借来的威风不是真本事，靠自己努力变得强大才是真的。',
    theme: {
      skyColor: '#cfe6f5', skyTopColor: '#89b9e0', fogColor: '#dbeaf2', fogNear: 20, fogFar: 48,
      groundColor: '#6f9b56', ambientIntensity: 1.1, sunColor: '#fff0cf', sunPosition: [-5, 10, 4],
    },
    shots: [
      shot('s1', '在茂密的森林里，一只老虎正在寻找食物。忽然，它抓住了一只狐狸。老虎张开大嘴，想把狐狸一口吃掉。',
        establish(),
        [...env(),
        { ...tiger('tiger', [1.6, 0, 0], 1.05), interactive: true, onClickEffect: { animation: 'wobble', sound: 'thud', bubbleText: '好饿呀，这只狐狸正好当点心！' } },
        fox('fox', [-1.2, 0, 0.6])],
        [{ target: 'tiger', action: 'shake', duration: 0.4, delay: 1.5 }]),

      shot('s2', '狐狸眼珠一转，说：「你不敢吃我！天帝派我做百兽之王，你吃了我就是违抗天命。你如果不信，跟在我后面走一趟，看看百兽见了我怕不怕。」',
        medium(0.25),
        [...env(),
        { ...fox('fox', [0, 0, 1.6]), interactive: true, onClickEffect: { animation: 'spin', sound: 'sparkle', bubbleText: '我才是百兽之王，跟紧我！' } },
        tiger('tiger', [-1.6, 0, 2.4], 0.95)],
        [{ target: 'fox', action: 'shake', duration: 0.4, delay: 1.4 }]),

      shot('s3', '老虎半信半疑，跟在狐狸身后。狐狸神气活现，摇头摆尾；老虎东张西望，心里直犯嘀咕。森林里的动物们远远看见，吓得撒腿就跑。',
        cam([-3, 6, 13], [-1, 5.4, 10.5], [0, 1.2, 0], [0, 1.2, 1], 5.8),
        [...env(),
        { ...fox('fox', [-2.6, 0, 1.4]), interactive: true, onClickEffect: { animation: 'bounce', sound: 'pop', bubbleText: '快跑呀，大王来啦！' } },
        tiger('tiger', [-3.8, 0, 2.2], 0.9),
        rabbit('rabbit', [2.2, 0, 1]), rabbit('rabbit2', [3.6, 0, 0.4])],
        [
          { target: 'rabbit', action: 'path', path: [[2.2, 0, 1], [4, 0.2, 1.4], [5.2, 0, 2]], duration: 2, delay: 1.6 },
          { target: 'rabbit2', action: 'path', path: [[3.6, 0, 0.4], [5, 0.2, 0.8], [5.8, 0, 1.6]], duration: 1.8, delay: 1.9 },
        ]),

      shot('s4', '老虎哪里知道，动物们怕的其实是它自己啊！狐狸借着老虎的威风，把大家都吓跑了。',
        establish([0, 1.2, 1]),
        [...env(),
        fox('fox', [-1.2, 0, 1.2]), tiger('tiger', [1.8, 0, 0.6], 1.05),
        person('narrator', [-5.5, 0, 3.4], { cloth: '#8a6ab0', scale: 0.85 })],
        [{ target: 'tiger', action: 'shake', duration: 0.5, delay: 2 }], false),
    ],
  };
}

export const storyHuJiaHuWei = buildStory();
