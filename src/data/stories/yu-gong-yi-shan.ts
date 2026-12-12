import type { IdiomStory, SceneObject } from '../types';
import { basket, cloud, grassTuft, island, mountain, person, rock, sun, tree } from '../props';
import { cam, establish, medium, shot } from './_kit';

// 愚公移山 · 初中（《列子·汤问》）
function buildStory(): IdiomStory {
  const env = (mountainScale = 1): SceneObject[] => [
    island('island', '#a8bd86'),
    cloud('cloud1', [-5, 8, -2], 1.1), cloud('cloud2', [5.5, 8.6, -3], 0.9),
    sun('sun', [-6, 10, -6]),
    mountain('mountainA', [-3.6, 0, -2.6], mountainScale, '#7f8ba3'),
    mountain('mountainB', [3.6, 0, -2.8], mountainScale * 0.85, '#8e9ab0'),
    tree('tree1', [-5.4, 0, 1.2], 0.8),
    rock('rock1', [5.4, 0, 1.4]),
    grassTuft('g1', [-1, 0, 2.4]),
  ];

  return {
    id: 'yu-gong-yi-shan',
    title: '愚公移山',
    pinyin: 'yú gōng yí shān',
    cover: '⛰️👴',
    grade: '初中 · 文言文',
    source: '出自《列子·汤问》',
    meaning: '愚公决心把挡在家门口的大山挖走。比喻有毅力、不怕困难，坚持到底就能成功。',
    moral: '只要下定决心、坚持不懈，再大的困难也能一点一点克服。',
    theme: {
      skyColor: '#d3e4ee', skyTopColor: '#8fb0cc', fogColor: '#dce9f0', fogNear: 22, fogFar: 50,
      groundColor: '#7f9a68', ambientIntensity: 1.05, sunColor: '#fdf1d8', sunPosition: [-6, 11, 4],
    },
    shots: [
      shot('s1', '很久以前，有位叫愚公的老人，快九十岁了。他家门前有两座大山，出门总要绕很远的路，非常不方便。',
        establish(),
        [...env(),
        { ...person('yugong', [-1.6, 0, 1.6], { cloth: '#7a6a55', hat: true }), interactive: true, onClickEffect: { animation: 'wobble', sound: 'pop', bubbleText: '这两座山，挡住了我们出门的路啊！' } }],
        [{ target: 'mountainA', action: 'shake', duration: 0.5, delay: 1.6 }]),

      shot('s2', '愚公把全家人召集起来商量：「我们一起把这两座山挖平，大家说好不好？」大家都赞同，只有他的妻子有点担心：这么多的土石，往哪儿放呢？',
        medium(0.25),
        [...env(),
        person('yugong', [-2.4, 0, 1.2], { cloth: '#7a6a55', hat: true }),
        person('son', [0, 0, 1.6], { cloth: '#5b86b0' }),
        person('grandson', [1.8, 0, 2], { cloth: '#b07a9c', scale: 0.7 })],
        [{ target: 'son', action: 'jump', duration: 0.8, delay: 1.8 }]),

      shot('s3', '于是，愚公带着家人凿石头、挖泥土，用筐子把土石挑到很远的渤海边上。他们干得很起劲，虽然很累，却从不停下。',
        cam([-3, 6.4, 13], [-1.5, 5.6, 10.5], [0, 1.2, 0], [0, 1.2, 0], 5.8),
        [...env(0.92),
        person('yugong', [-2.6, 0, 1.4], { cloth: '#7a6a55', hat: true }),
        { ...basket('basket1', [0.4, 0, 1.2]), interactive: true, onClickEffect: { animation: 'bounce', sound: 'pop', bubbleText: '一筐一筐地挑，山就一点一点变小！' } },
        basket('basket2', [2.2, 0, 1.8])],
        [{ target: 'basket1', action: 'path', path: [[0.4, 0, 1.2], [2.5, 0.3, 1.6], [4.5, 0, 2.2]], duration: 2.4, delay: 1.4 }]),

      shot('s4', '有人嘲笑他傻，愚公说：「我死了有儿子，儿子死了还有孙子，子子孙孙没有穷尽，山却不会再长高，怎么能挖不平呢？」他的坚持终于感动了天帝，天帝派神仙把两座山搬走了。',
        establish([0, 1, 0]),
        [
          island('island', '#a8bd86'),
          cloud('cloud1', [-5, 8, -2], 1.1), cloud('cloud2', [5.5, 8.6, -3], 0.9), sun('sun', [-6, 10, -6]),
          tree('tree1', [-5.4, 0, 1.2], 0.8), grassTuft('g1', [-1, 0, 2.4]),
          person('yugong', [-1.6, 0, 1.6], { cloth: '#7a6a55', hat: true }),
        ],
        [{ target: 'yugong', action: 'jump', duration: 0.9, delay: 2 }], false),
    ],
  };
}

export const storyYuGongYiShan = buildStory();
