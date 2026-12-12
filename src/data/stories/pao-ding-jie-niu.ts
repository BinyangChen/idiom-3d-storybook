import type { IdiomStory, SceneObject } from '../types';
import { cloud, island, ox, person, rock, sun, sword, tree } from '../props';
import { cam, establish, medium, shot } from './_kit';

// 庖丁解牛 · 高中（《庄子·养生主》）
function buildStory(): IdiomStory {
  const env = (): SceneObject[] => [
    island('island', '#9ab49a'),
    cloud('cloud1', [-5, 8, -2], 1), cloud('cloud2', [5, 8.4, -3], 0.9),
    sun('sun', [6, 9.5, -6]),
    tree('tree1', [-5.6, 0, -2.4], 0.9), rock('rock1', [5.2, 0, -1.8]),
  ];

  const glowRing: SceneObject = {
    id: 'ring', type: 'torus', position: [0, 0.9, 0.95],
    rotation: [Math.PI / 2, 0, 0],
    material: { color: '#ffe28a', emissive: '#ffc94d', emissiveIntensity: 0.9, flatShading: true },
    geometryParams: { radius: 0.7, tube: 0.06, radialSegments: 8, tubularSegments: 24 },
  };

  return {
    id: 'pao-ding-jie-niu',
    title: '庖丁解牛',
    pinyin: 'páo dīng jiě niú',
    cover: '🐂🔪',
    grade: '高中 · 《庄子》',
    source: '出自《庄子·养生主》',
    meaning: '厨师熟悉牛的构造，刀在骨节空隙中游走。比喻技艺纯熟、做事得心应手。',
    moral: '反复练习、掌握规律，就能把难事做得轻松又漂亮。',
    theme: {
      skyColor: '#d8d2e8', skyTopColor: '#9a8fc0', fogColor: '#e0dbe9', fogNear: 22, fogFar: 50,
      groundColor: '#728f76', ambientIntensity: 1.0, sunColor: '#f3e9ff', sunPosition: [-5, 11, 5],
    },
    shots: [
      shot('s1', '有一位厨艺高超的厨师，名叫庖丁。他为梁惠王宰牛，动作干净利落，像跳舞一样优雅。',
        establish(),
        [...env(),
        { ...ox('ox', [1.6, 0, 0], 1), interactive: true, onClickEffect: { animation: 'wobble', sound: 'thud', bubbleText: '别怕，我会顺着骨头的缝隙来。' } },
        person('ding', [-2.2, 0, 1.4], { cloth: '#6a6fa8', hat: true })],
        [{ target: 'ox', action: 'shake', duration: 0.4, delay: 1.6 }]),

      shot('s2', '他的刀在牛的骨节缝隙间灵活穿行，发出悦耳的声响，就像和谐的乐曲。眼睛看到的地方，刀刃已经轻轻滑过去了。',
        medium(0.3),
        [...env(),
        ox('ox', [1.4, 0, 0], 1),
        { ...sword('knife', [0, 1, 1.6], 0.8), interactive: true, onClickEffect: { animation: 'spin', sound: 'sparkle', bubbleText: '对准缝隙，轻轻一滑！' } },
        { ...glowRing, position: [1.4, 0.9, 0.95] },
        person('ding', [-2.4, 0, 1.6], { cloth: '#6a6fa8', hat: true })],
        [
          { target: 'knife', action: 'path', path: [[0, 1, 1.6], [0.7, 1.1, 1.4], [1.4, 0.9, 1.0], [2, 0.7, 0.7]], duration: 2.6, delay: 1.2 },
          { target: 'ring', action: 'rotate', to: [Math.PI / 2, 0, Math.PI], duration: 3, delay: 1.2 },
        ]),

      shot('s3', '好的厨师每年换一把刀，因为他们用刀砍骨头；而庖丁的刀用了十九年，宰了几千头牛，刀刃还像新磨过一样锋利。',
        cam([-2, 6.2, 12.5], [-1, 5.4, 10], [0, 1.2, 0], [1.4, 1, 0], 5.8),
        [...env(),
        { ...ox('ox', [1.4, 0, 0], 0.96) },
        { ...sword('knife', [0, 1.2, 1.6], 0.8) },
        person('ding', [-2.4, 0, 1.6], { cloth: '#6a6fa8', hat: true })],
        [{ target: 'knife', action: 'scale', to: [1.4, 1.4, 1.4], duration: 0.5, delay: 1.6 }]),

      shot('s4', '梁惠王听了连连称赞：「好啊！我听了庖丁的话，懂得养生的道理了。」只要我们摸清规律、用心练习，也能做到游刃有余。',
        establish([0, 1.2, 0]),
        [...env(),
        ox('ox', [1.4, 0, 0], 1),
        person('ding', [-2.4, 0, 1.4], { cloth: '#6a6fa8', hat: true }),
        person('king', [-4.6, 0, 2.6], { cloth: '#c08a3e', hat: true, scale: 0.95 })],
        [{ target: 'ding', action: 'jump', duration: 0.8, delay: 2 }], false),
    ],
  };
}

export const storyPaoDingJieNiu = buildStory();
