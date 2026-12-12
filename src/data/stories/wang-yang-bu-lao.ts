import type { IdiomStory, SceneObject } from '../types';
import { cloud, fence, grassTuft, island, person, rock, sheep, sun, tree } from '../props';
import { cam, establish, medium, shot } from './_kit';

// 亡羊补牢 · 小学二年级下册
function buildStory(): IdiomStory {
  const env = (ground = '#a7cd7e'): SceneObject[] => [
    island('island', ground),
    cloud('cloud1', [-5, 7.5, -2], 1), cloud('cloud2', [5.5, 8, -3], 0.85),
    sun('sun', [6, 9, -6]),
    tree('tree1', [-5, 0, -2.6], 0.9),
    rock('rock1', [4.6, 0, -1.8]),
  ];

  return {
    id: 'wang-yang-bu-lao',
    title: '亡羊补牢',
    pinyin: 'wáng yáng bǔ láo',
    cover: '🐑🧺',
    grade: '小学 · 二年级下册',
    source: '出自《战国策·楚策》',
    meaning: '羊丢了才修补羊圈。比喻出了问题后及时想办法补救，可以防止再受损失。',
    moral: '犯错不可怕，及时发现、马上改正，就能避免更大的损失。',
    theme: {
      skyColor: '#f6d9a8', skyTopColor: '#f0b06a', fogColor: '#f3dcb8', fogNear: 20, fogFar: 46,
      groundColor: '#88a860', ambientIntensity: 1.1, sunColor: '#ffdca0', sunPosition: [7, 9, 3],
    },
    shots: [
      shot('s1', '从前有个人，养了几只羊。一天早上，他去放羊，发现少了一只。原来羊圈破了个窟窿，夜里狼钻进来把羊叼走了。',
        establish(),
        [...env(),
        { ...fence('fence', [-1, 0, -1], 4.5), interactive: true, onClickEffect: { animation: 'wobble', sound: 'thud', bubbleText: '这里破了个洞，狼就是钻进来的！' } },
        sheep('sheep1', [1.6, 0, 1]), sheep('sheep2', [3, 0, 0.4])],
        [{ target: 'fence', action: 'shake', duration: 0.5, delay: 1.5 }]),

      shot('s2', '街坊劝他说：「赶快把羊圈修一修，堵上那个窟窿吧！」可他满不在乎地说：「羊已经丢了，还修羊圈干什么呢？」',
        medium(0.2),
        [...env(),
        fence('fence', [-1, 0, -1], 4.5), sheep('sheep1', [1.6, 0, 1]),
        person('owner', [-3.2, 0, 1.2], { cloth: '#b0703f' }),
        person('neighbor', [-1.8, 0, 2.4], { cloth: '#5a86b8' })],
        [{ target: 'neighbor', action: 'jump', duration: 0.8, delay: 1.6 }]),

      shot('s3', '第二天早上，他去放羊，发现又少了一只羊。原来狼又从窟窿钻进来，把羊叼走了。他这才后悔，赶快堵上窟窿，把羊圈修得结结实实。',
        cam([0, 6, 12.5], [0, 5.2, 10], [0, 1.2, 0], [0, 1.2, -0.5], 5.8),
        [...env(),
        { ...fence('fence', [-1, 0, -1], 4.5), interactive: true, onClickEffect: { animation: 'bounce', sound: 'pop', bubbleText: '修好了！窟窿堵上了，狼进不来啦。' } },
        person('owner', [-1, 0, 1.6], { cloth: '#b0703f' }),
        grassTuft('g1', [-2.6, 0, 0.4]), grassTuft('g2', [0.4, 0, 0.6])],
        [{ target: 'owner', action: 'shake', duration: 0.5, delay: 1.8 }]),

      shot('s4', '从此，他的羊再也没有丢过。发现问题就及时补救，永远都不算晚。',
        establish([0, 1.2, 0]),
        [...env(),
        fence('fence', [-1, 0, -1], 4.5),
        sheep('sheep1', [1, 0, 1.2]), sheep('sheep2', [2.4, 0, 0.6]), sheep('sheep3', [-0.2, 0, 1.8]),
        person('owner', [-3.2, 0, 1.4], { cloth: '#b0703f' })],
        [{ target: 'sheep1', action: 'jump', duration: 0.8, delay: 2 }], false),
    ],
  };
}

export const storyWangYangBuLao = buildStory();
