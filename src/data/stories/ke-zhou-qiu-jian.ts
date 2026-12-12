import type { IdiomStory, SceneObject } from '../types';
import { boat, cloud, island, mountain, person, rock, sword, waterPlane } from '../props';
import { cam, establish, medium, shot } from './_kit';

// 刻舟求剑 · 初中文言（《吕氏春秋·察今》）
function buildStory(): IdiomStory {
  const env = (): SceneObject[] => [
    island('island', '#7fb59a'),
    waterPlane('water'),
    cloud('cloud1', [-5, 7.6, -2], 1), cloud('cloud2', [5, 8.4, -3], 0.8),
    mountain('mountain', [-6.5, 0, -3.4], 0.6, '#8fa3b8'),
    rock('rock1', [5, 0, -2]),
  ];

  const mark: SceneObject = {
    id: 'mark', type: 'box', position: [0.4, 0.55, 0.55],
    material: { color: '#3b2b25', roughness: 1, flatShading: true },
    geometryParams: { width: 0.12, height: 0.02, depth: 0.28 },
  };

  return {
    id: 'ke-zhou-qiu-jian',
    title: '刻舟求剑',
    pinyin: 'kè zhōu qiú jiàn',
    cover: '⛵🗡️',
    grade: '初中 · 文言文',
    source: '出自《吕氏春秋·察今》',
    meaning: '在船上刻记号找落水的剑。比喻死守教条、拘泥成法，不知变通。',
    moral: '情况在不断变化，办法也要跟着变。用老眼光看新问题是行不通的。',
    theme: {
      skyColor: '#c3dbe8', skyTopColor: '#7fa8c4', fogColor: '#d0e0e8', fogNear: 22, fogFar: 50,
      groundColor: '#5b9183', ambientIntensity: 1.05, sunColor: '#eaf4ff', sunPosition: [-4, 11, 5],
    },
    shots: [
      shot('s1', '楚国有个人坐船渡江。船到江心，他一不小心，把随身携带的一把宝剑掉进了江里。',
        establish(),
        [...env(),
        boat('boat', [0, 0.1, 0]),
        person('man', [0, 0.65, 0.3], { cloth: '#9c6fb0', scale: 0.72 }),
        { ...sword('sword', [2.5, 0.2, 2], 1), interactive: true, onClickEffect: { animation: 'spin', sound: 'sparkle', bubbleText: '我的宝剑掉进水里啦！' } }],
        [{ target: 'sword', action: 'path', path: [[2.5, 0.4, 2], [1.8, 0.1, 1.4], [1.2, -0.4, 0.6], [0.8, -1.2, 0]], duration: 2, delay: 1.4 }]),

      shot('s2', '别人替他着急，他却不着慌，掏出小刀在船舷上刻了一个记号，说：「我的剑就是从这里掉下去的。」',
        medium(0.2),
        [...env(),
        boat('boat', [0, 0.1, 0]),
        person('man', [0, 0.65, 0.3], { cloth: '#9c6fb0', scale: 0.72 }),
        { ...mark, interactive: true, onClickEffect: { animation: 'bounce', sound: 'pop', bubbleText: '记号刻在这儿，剑就在下面！' } }],
        [{ target: 'mark', action: 'scale', to: [1.6, 2, 2], duration: 0.4, delay: 1.8 }]),

      shot('s3', '船靠了岸，他立刻从刻着记号的地方跳下水去找剑。船已经走了很远，而剑掉在水里，是不会跟着船走的呀。',
        cam([0, 6.5, 13], [0, 5.4, 10.5], [0, 1, 0], [0, 0.8, 0], 5.8),
        [...env(),
        { ...boat('boat', [3.5, 0.1, -0.5]), interactive: true, onClickEffect: { animation: 'wobble', sound: 'whoosh', bubbleText: '船都开走啦，记号也跟着跑了！' } },
        { ...mark, position: [3.9, 0.55, 0.05] },
        person('man', [0.6, 0.2, 1.2], { cloth: '#9c6fb0', scale: 0.72 }),
        sword('sword', [-1.6, -0.9, 0.4], 1)],
        [{ target: 'man', action: 'jump', duration: 0.9, delay: 1.8 }]),

      shot('s4', '像他这样找剑，岂不是太糊涂了吗？世界一直在变，聪明的人会随机应变，而不是死死守着一个旧记号。',
        establish([0, 1, 0]),
        [...env(),
        { ...boat('boat', [2.6, 0.1, -0.6]) },
        person('man', [-1.2, 0.65, 0.6], { cloth: '#9c6fb0', scale: 0.72 }),
        sword('sword', [-3, -0.8, 0.8], 1)],
        [], false),
    ],
  };
}

export const storyKeZhouQiuJian = buildStory();
