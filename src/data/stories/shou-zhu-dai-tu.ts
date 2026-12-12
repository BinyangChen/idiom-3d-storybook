import type { IdiomStory, SceneObject } from '../types';
import { basket, cloud, grassTuft, island, person, rabbit, stump, sun, tree } from '../props';
import { cam, establish, medium, shot } from './_kit';

// 守株待兔 · 小学三年级下册
function buildStory(): IdiomStory {
  const base = (): SceneObject[] => [
    island('island', '#9ccb78'),
    cloud('cloud1', [-4.5, 7.2, -2], 1.1),
    cloud('cloud2', [5, 8, -3], 0.9),
    sun('sun', [-5.5, 9, -6]),
    { ...stump('stump', [1.3, 0, -0.6]), interactive: true, onClickEffect: { animation: 'wobble', sound: 'thud', bubbleText: '就是这里！兔子「咚」地撞了上来。' } },
    ...farmerField(),
  ];

  return {
    id: 'shou-zhu-dai-tu',
    title: '守株待兔',
    pinyin: 'shǒu zhū dài tù',
    cover: '🌾🐰',
    grade: '小学 · 三年级下册',
    source: '出自《韩非子·五蠹》',
    meaning: '守着树桩等兔子自己撞上来。比喻心存侥幸，妄想不劳而获。',
    moral: '好运气不会天天来。幸福要靠双手努力争取，不能只会傻等。',
    theme: {
      skyColor: '#bfe3f5', skyTopColor: '#7fb8e8', fogColor: '#cfe8f2', fogNear: 20, fogFar: 48,
      groundColor: '#6f9b56', ambientIntensity: 1.15, sunColor: '#fff3d0', sunPosition: [-6, 10, 4],
    },
    shots: [
      shot('s1', '从前，宋国有个农夫。每天天刚亮，他就扛着锄头到田里干活，一直忙到太阳落山。',
        establish(),
        [...base(), person('farmer', [-2.4, 0, 1.2], { cloth: '#4f8fd0', hat: true })],
        [{ target: 'farmer', action: 'shake', duration: 0.5, delay: 1.2 }]),

      shot('s2', '忽然，一只野兔子飞快地跑过来，「咚」的一声撞在树桩上，脖子折断了。农夫看见了，高兴得跳了起来！',
        cam([0, 6.2, 13], [1.5, 4.6, 9], [0.5, 1.2, 0], [1.3, 1.2, -0.6], 5.8),
        [...base(),
        rabbit('rabbit', [-4.5, 0, -0.6]),
        person('farmer', [-2.4, 0, 1.2], { cloth: '#4f8fd0', hat: true })],
        [
          { target: 'rabbit', action: 'path', path: [[-4.5, 0, -0.6], [-2.8, 0.15, -0.6], [-0.6, 0.35, -0.6], [1.3, 0.1, -0.6]], duration: 2.4, delay: 0.8, easing: 'power2.in' },
          { target: 'stump', action: 'shake', duration: 0.5, delay: 3.1 },
          { target: 'farmer', action: 'jump', duration: 0.9, delay: 3.4 },
        ]),

      shot('s3', '农夫捡起兔子，心想：种地多累呀！要是天天都有兔子撞上来，我还种什么田？从此，他丢下锄头，天天守在树桩旁。',
        medium(0.3),
        [...base(),
        person('farmer', [0.2, 0, 1.4], { cloth: '#4f8fd0', hat: true }),
        { ...basket('basket', [-1.5, 0, 1.9]), interactive: true, onClickEffect: { animation: 'wobble', sound: 'pop', bubbleText: '空空的篮子，兔子还会来吗？' } }],
        [{ target: 'farmer', action: 'shake', duration: 0.4, delay: 2, repeat: 2 }]),

      shot('s4', '日子一天天过去，兔子再也没有来过。田里长满了野草，农夫什么也没等到，后悔极了。',
        establish([0, 1, 0]),
        [
          island('island', '#b9b383'), cloud('cloud1', [-4.5, 7.2, -2], 1.1), cloud('cloud2', [5, 8, -3], 0.9),
          stump('stump', [1.3, 0, -0.6]),
          ...farmerField('#c2b06a'),
          person('farmer', [-1.5, 0, 1.2], { cloth: '#8a8f99', hat: true }),
        ],
        [{ target: 'farmer', action: 'shake', duration: 0.6, delay: 2 }], false),
    ],
  };
}

function farmerField(color = '#5ea860'): SceneObject[] {
  return [
    { ...grassTuft('g1', [-3.6, 0, 0.4], color), interactive: true, onClickEffect: { animation: 'wobble', sound: 'pop', bubbleText: '草儿长高啦，禾苗没人照料了。' } },
    grassTuft('g2', [-2.8, 0, -1.6], color),
    grassTuft('g3', [3.4, 0, 1.4], color),
    grassTuft('g4', [4.2, 0, -1.2], color),
    tree('tree1', [-4.8, 0, -2.4]),
  ];
}

export const storyShouZhuDaiTu = buildStory();
