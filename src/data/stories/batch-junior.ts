import type { IdiomStory, SceneObject } from '../types';
import { basket, bird, boat, cart, drum, jade, mantis, mountain, person, rock, shield, spear, tree } from '../props';

const bigSun: SceneObject = {
  id: 'bigSun', type: 'sphere', position: [4, 6, -2],
  material: { color: '#ffcf5a', emissive: '#ffb93c', emissiveIntensity: 0.7, flatShading: true },
  geometryParams: { radius: 1.4, widthSegments: 10, heightSegments: 7 },
};
import { makeStory } from './quick';

const click = (o: SceneObject, text: string, sound = 'pop'): SceneObject => ({
  ...o, interactive: true, onClickEffect: { animation: 'wobble', sound, bubbleText: text },
});

// 初中文言/常见成语 8 则
export const batchJunior: IdiomStory[] = [
  makeStory({
    id: 'yi-gu-zuo-qi', title: '一鼓作气', pinyin: 'yī gǔ zuò qì', cover: '🥁⚔️',
    grade: '初中 · 文言文', source: '出自《左传·庄公十年》（曹刿论战）',
    meaning: '第一次击鼓时士气最旺。比喻趁劲头大的时候一气呵成把事情做完。',
    moral: '做事要抓住最好的时机，鼓足勇气一口气完成。',
    env: 'court',
    scenes: [
      { narration: '春秋时，齐国攻打鲁国。鲁庄公准备迎战，曹刿求见，问庄公凭什么打仗，庄公说了三个理由，曹刿只说「可以一战」。',
        objects: [click(person('cao', [-1.6, 0, 1.6], { cloth: '#5a6a8a', hat: true }), '打仗靠的是民心，不是兵器！'), person('king', [1.6, 0, 1], { cloth: '#c08a3e', hat: true }), drum('drum', [-4, 0, -0.6])],
        timeline: [{ target: 'cao', action: 'shake', duration: 0.4, delay: 2 }] },
      { narration: '两军在长勺摆开阵势。齐军先擂鼓进攻，鲁庄公也要击鼓迎战，曹刿连忙拦住：「还不行，等一等。」',
        objects: [click(drum('drum', [-2.4, 0, 0.6]), '齐军击鼓啦！'), person('cao', [0, 0, 1.6], { cloth: '#5a6a8a', hat: true }), person('king', [2.4, 0, 1.2], { cloth: '#c08a3e', hat: true }), cart('cart', [4, 0, -1])],
        timeline: [{ target: 'drum', action: 'shake', duration: 0.4, delay: 1.6, repeat: 2 }] },
      { narration: '等到齐军第三次击鼓，士气已经衰竭，曹刿才说：「可以击鼓了！」鲁军一鼓作气，勇气倍增，冲向敌阵。',
        objects: [click(drum('drum', [-2.4, 0, 0.6]), '一鼓作气，冲啊！', 'thud'), person('cao', [0, 0, 1.6], { cloth: '#5a6a8a', hat: true }), cart('cart', [3.6, 0, -1])],
        timeline: [{ target: 'drum', action: 'shake', duration: 0.4, delay: 2, repeat: 3 }] },
      { narration: '齐军被打得大败。曹刿说：「第一次击鼓士气最旺，第二次就衰减，第三次就没了。我们趁他们士气耗尽时出击，所以取胜。」',
        objects: [drum('drum', [-2.4, 0, 0.6]), click(person('cao', [0, 0, 1.6], { cloth: '#5a6a8a', hat: true }), '一鼓作气，再而衰，三而竭！'), person('king', [2.4, 0, 1.2], { cloth: '#c08a3e', hat: true })], autoAdvance: false },
    ],
  }),

  makeStory({
    id: 'zhi-shang-tan-bing', title: '纸上谈兵', pinyin: 'zhǐ shàng tán bīng', cover: '📜⚔️',
    grade: '初中 · 常见成语', source: '出自《史记·廉颇蔺相如列传》',
    meaning: '在纸面上谈论用兵。比喻空谈理论，不能解决实际问题。',
    moral: '光说不练没用，理论要和实践结合起来。',
    env: 'court',
    scenes: [
      { narration: '战国时，赵国有个年轻人叫赵括，是名将赵奢的儿子。他从小熟读兵书，谈起打仗来头头是道。',
        objects: [click(person('zhao', [0, 0, 1.4], { cloth: '#6a6fa8', hat: true }), '兵书我全读过，打仗简单得很！'), basket('books', [2, 0, 0.8])],
        timeline: [{ target: 'zhao', action: 'shake', duration: 0.4, delay: 1.8 }] },
      { narration: '赵括常常和父亲争论军事，赵奢也说不过他。可赵奢却不高兴，他说：「打仗是生死大事，赵括把它看得太容易了。」',
        objects: [person('zhao', [-1.4, 0, 1.4], { cloth: '#6a6fa8', hat: true }), click(person('father', [1.4, 0, 1], { cloth: '#7a6a55', hat: true }), '他只会纸上谈兵，不能当将军！'), basket('books', [3, 0, 0.8])] },
      { narration: '后来赵国与秦国交战，赵王中了反间计，用赵括代替老将廉颇。赵括一到战场，就照着兵书改动部署。',
        objects: [click(person('zhao', [0, 0, 1.4], { cloth: '#6a6fa8', hat: true }), '照兵书办事，准没错！'), spear('spear', [-3, 0, 0.4]), shield('shield', [3, 0, 0.4])],
        timeline: [{ target: 'zhao', action: 'jump', duration: 0.8, delay: 2 }] },
      { narration: '结果赵军被秦军包围，大败而归，赵括也丢了性命。只懂书本、不懂实际，是要吃大亏的。',
        objects: [person('zhao', [0, 0, 1.4], { cloth: '#8a8f99', hat: true }), click(basket('books', [2, 0, 0.8]), '兵书救不了战场上的难题。'), spear('spear', [-3, 0, 0.4])], autoAdvance: false },
    ],
  }),

  makeStory({
    id: 'wan-bi-gui-zhao', title: '完璧归赵', pinyin: 'wán bì guī zhào', cover: '💎🏛️',
    grade: '初中 · 文言文', source: '出自《史记·廉颇蔺相如列传》',
    meaning: '把完整的玉璧送回赵国。比喻把原物完好无损地归还本人。',
    moral: '有勇有谋、坚守承诺，才能不辱使命。',
    env: 'court',
    scenes: [
      { narration: '战国时，赵国得到一块稀世宝玉叫和氏璧。秦王听说后，假说愿意用十五座城来换，想骗走玉璧。',
        objects: [click(jade('jade', [0, 1.2, 0]), '这就是价值连城的和氏璧！'), person('king', [-2.6, 0, 1.2], { cloth: '#c08a3e', hat: true }), person('zhao', [2.4, 0, 1.2], { cloth: '#5a86b8', hat: true })] },
      { narration: '蔺相如自告奋勇带璧出使秦国。他见秦王只看玉璧、绝口不提割城，就上前说：「这块璧有点小毛病，请让我指给您看。」',
        objects: [click(person('lin', [0, 0, 1.4], { cloth: '#6a6fa8', hat: true }), '璧有瑕疵，让我指给大王看！'), jade('jade', [0, 1.2, 0]), person('qin', [-2.6, 0, 1.2], { cloth: '#b05a5a', hat: true })],
        timeline: [{ target: 'lin', action: 'shake', duration: 0.4, delay: 2 }] },
      { narration: '拿到玉璧后，蔺相如退到柱子旁，怒发冲冠：「大王若逼我，我就把头和璧一起撞碎在柱子上！」秦王连忙道歉。',
        objects: [click(person('lin', [0, 0, 1.4], { cloth: '#6a6fa8', hat: true }), '我的头与璧，一起撞碎！'), jade('jade', [0, 1.2, 0]), person('qin', [-2.6, 0, 1.2], { cloth: '#b05a5a', hat: true }), rock('pillar', [2.4, 0, -0.6])],
        timeline: [{ target: 'lin', action: 'jump', duration: 0.8, delay: 1.8 }] },
      { narration: '蔺相如看出秦王没有诚意，就派人连夜把玉璧送回赵国，自己留下来应付秦王。玉璧完好无损地回到了赵国。',
        objects: [click(jade('jade', [2.4, 1.2, 1]), '和氏璧，平安回家啦！'), person('lin', [-1, 0, 1.4], { cloth: '#6a6fa8', hat: true }), person('qin', [-3, 0, 1.2], { cloth: '#b05a5a', hat: true })], autoAdvance: false },
    ],
  }),

  makeStory({
    id: 'fu-jing-qing-zui', title: '负荆请罪', pinyin: 'fù jīng qǐng zuì', cover: '🌿🙏',
    grade: '初中 · 文言文', source: '出自《史记·廉颇蔺相如列传》',
    meaning: '背着荆条向人请罪。比喻主动向人认错、诚恳赔礼。',
    moral: '知错就改、诚恳道歉，是真正的勇敢。',
    env: 'court',
    scenes: [
      { narration: '蔺相如因为完璧归赵立了大功，被封为上卿，职位比老将军廉颇还高。廉颇心里很不服气。',
        objects: [click(person('lian', [-2.2, 0, 1.4], { cloth: '#8a5a3a', hat: true }), '我打了那么多仗，凭什么在他之下？'), person('lin', [2.2, 0, 1], { cloth: '#6a6fa8', hat: true })],
        timeline: [{ target: 'lian', action: 'shake', duration: 0.4, delay: 1.8 }] },
      { narration: '廉颇处处刁难蔺相如，蔺相如却总是躲着他。门客不解，蔺相如说：「我避他，是怕两虎相斗，让秦国得利啊。」',
        objects: [person('lian', [-2.2, 0, 1.4], { cloth: '#8a5a3a', hat: true }), click(person('lin', [1.6, 0, 1], { cloth: '#6a6fa8', hat: true }), '国家大事要紧，我让着他。'), basket('bramble', [-3.4, 0, 0.6])] },
      { narration: '廉颇听说后，十分惭愧。他脱下战袍，背上一捆荆条，亲自到蔺相如门前请罪。',
        objects: [click(person('lian', [-1.4, 0, 1.4], { cloth: '#8a5a3a', hat: true }), '我错了，请大王责罚！'), basket('bramble', [-1.4, 0.6, 0.7]), person('lin', [2, 0, 1], { cloth: '#6a6fa8', hat: true })],
        timeline: [{ target: 'lian', action: 'jump', duration: 0.8, delay: 2 }] },
      { narration: '蔺相如连忙扶起廉颇，两人从此成了好朋友，同心协力保卫赵国。勇于认错的人，同样值得尊敬。',
        objects: [person('lian', [-1.2, 0, 1.4], { cloth: '#8a5a3a', hat: true }), click(person('lin', [1.2, 0, 1.2], { cloth: '#6a6fa8', hat: true }), '将军快快请起！'), basket('bramble', [-2.6, 0, 0.6])], autoAdvance: false },
    ],
  }),

  makeStory({
    id: 'wo-xin-chang-dan', title: '卧薪尝胆', pinyin: 'wò xīn cháng dǎn', cover: '🛏️🍵',
    grade: '初中 · 常见成语', source: '出自《史记·越王勾践世家》',
    meaning: '睡在柴草上、尝苦胆。比喻刻苦自励、发愤图强，以图东山再起。',
    moral: '失败不可怕，能吃苦、能坚持，终有一天能重新站起来。',
    env: 'court',
    scenes: [
      { narration: '春秋时，越王勾践被吴王夫差打败，只能向吴国投降。勾践被带到吴国，受尽屈辱。',
        objects: [click(person('gou', [-1.8, 0, 1.4], { cloth: '#6a6fa8', hat: true }), '这份耻辱，我永远不会忘！'), person('fu', [2, 0, 1], { cloth: '#b05a5a', hat: true }), basket('straw', [-3, 0, 0.6])] },
      { narration: '几年后，勾践被放回越国。他暗下决心报仇复国，夜里睡在柴草上，还在床头挂一颗苦胆。',
        objects: [click(person('gou', [-1, 0, 1.4], { cloth: '#6a6fa8', hat: true }), '睡柴草、尝苦胆，不忘耻辱！'), basket('straw', [1.4, 0, 0.6]), basket('gall', [2.6, 0.8, 0])],
        timeline: [{ target: 'gou', action: 'shake', duration: 0.4, delay: 2 }] },
      { narration: '他每天起床后和睡觉前都要尝一尝苦胆，问自己：「勾践，你忘了会稽的耻辱吗？」然后更加勤奋地治理国家。',
        objects: [click(person('gou', [0, 0, 1.4], { cloth: '#6a6fa8', hat: true }), '我绝不会忘记！'), basket('gall', [1.8, 0.8, 0]), basket('straw', [-2, 0, 0.6])],
        timeline: [{ target: 'gou', action: 'jump', duration: 0.8, delay: 1.8 }] },
      { narration: '经过长期艰苦奋斗，越国终于强大起来，勾践一举打败吴国，报仇雪耻。肯吃苦、能坚持的人，终会成功。',
        objects: [click(person('gou', [0, 0, 1.4], { cloth: '#c08a3e', hat: true }), '苦尽甘来，越国强大了！'), person('fu', [2.8, 0, 1], { cloth: '#b05a5a', hat: true }), basket('gall', [1.8, 0.8, 0])], autoAdvance: false },
    ],
  }),

  makeStory({
    id: 'tang-bi-dang-che', title: '螳臂当车', pinyin: 'táng bì dāng chē', cover: '🦗🛞',
    grade: '初中 · 常见成语', source: '出自《庄子·人间世》',
    meaning: '螳螂举起前腿想挡住车轮。比喻不自量力，做力量达不到的事。',
    moral: '认清自己的力量，不要不自量力地硬拼。',
    env: 'forest',
    scenes: [
      { narration: '一只螳螂在路边玩耍。忽然，它看见一辆大车隆隆驶来，车轮又大又重。',
        objects: [click(mantis('mantis', [1.2, 0, 0.8]), '这么大的车，我能挡住吗？'), cart('cart', [-3.6, 0, -0.6])],
        timeline: [{ target: 'cart', action: 'move', to: [-2.4, 0, -0.6], duration: 1.4, delay: 1 }] },
      { narration: '螳螂不但不躲开，反而举起两条前腿，摆出架势，想要挡住前进的车轮。',
        objects: [click(mantis('mantis', [0, 0, 1]), '来吧！我一定能挡住！'), cart('cart', [-2.6, 0, -0.6])],
        timeline: [{ target: 'mantis', action: 'shake', duration: 0.5, delay: 1.6 }] },
      { narration: '车轮滚滚向前，哪里会把螳螂放在眼里？只听「咔」的一声，可怜的螳螂被撞得老远。',
        objects: [mantis('mantis', [0.4, 0.4, 1.2]), click(cart('cart', [0.6, 0, -0.4]), '轰隆隆——车轮可不会停！')],
        timeline: [{ target: 'cart', action: 'path', path: [[-2.6, 0, -0.6], [-1, 0, -0.5], [0.6, 0, -0.4]], duration: 2, delay: 1.2 }, { target: 'mantis', action: 'jump', duration: 0.8, delay: 2.2 }] },
      { narration: '用一条细小的胳膊去挡大车，是绝不可能的。做事要有自知之明，量力而行。',
        objects: [click(mantis('mantis', [1.4, 0, 1]), '我太高估自己啦……'), cart('cart', [3.6, 0, -0.4])], autoAdvance: false },
    ],
  }),

  makeStory({
    id: 'jing-wei-tian-hai', title: '精卫填海', pinyin: 'jīng wèi tián hǎi', cover: '🐦🌊',
    grade: '初中 · 文言文', source: '出自《山海经·北山经》',
    meaning: '精卫鸟衔石头填大海。比喻意志坚强、不畏艰难、坚持不懈。',
    moral: '只要坚持不懈，再难的事也能一点一点做到。',
    env: 'water',
    scenes: [
      { narration: '很久很久以前，炎帝的小女儿女娃到东海游玩。大海波涛汹涌，一阵巨浪打来，女娃不幸被淹没了。',
        objects: [click(person('nvwa', [0, 0, 1.2], { cloth: '#e88fb0', scale: 0.85 }), '大海真美，也真可怕……'), bird('gull', [-3, 2, 0], { scale: 0.6 })],
        timeline: [{ target: 'nvwa', action: 'shake', duration: 0.5, delay: 1.8 }] },
      { narration: '女娃死后，变成一只小鸟，名字叫精卫。精卫头上有花纹，嘴巴白色，脚是红色的，天天在海上盘旋。',
        objects: [click(bird('jing', [0, 1.8, 1], { color: '#4a6a8a', scale: 0.85 }), '我就是精卫，我要填平大海！'), rock('rock1', [2.4, 0, 1])],
        timeline: [{ target: 'jing', action: 'path', path: [[-2, 2, 1], [0, 2.2, 1.2], [2, 1.8, 1]], duration: 2.6, delay: 1 }] },
      { narration: '精卫每天衔来小石子和树枝，投入大海，一趟又一趟，从不停止。大海嘲笑它：「你这么小，怎么填得平我？」',
        objects: [click(bird('jing', [0, 2, 1], { color: '#4a6a8a', scale: 0.85 }), '哪怕填一万年，我也要填下去！'), rock('rock1', [2, 0, 1]), rock('rock2', [3, 0, 0.4])],
        timeline: [{ target: 'jing', action: 'jump', duration: 0.9, delay: 2 }] },
      { narration: '精卫回答：「就算再过一万年，我也要把你填平！」它日复一日，永不放弃。这份坚持，令人感动。',
        objects: [click(bird('jing', [0, 2.2, 1], { color: '#4a6a8a', scale: 0.85 }), '坚持不懈，永不放弃！'), rock('rock1', [2, 0, 1]), boat('boat', [-3, 0.2, -0.6])], autoAdvance: false },
    ],
  }),

  makeStory({
    id: 'kua-fu-zhu-ri', title: '夸父逐日', pinyin: 'kuā fù zhú rì', cover: '🏃☀️',
    grade: '初中 · 文言文', source: '出自《山海经·海外北经》',
    meaning: '夸父追赶太阳。比喻有宏大的志向和顽强的毅力，也比喻不自量力。',
    moral: '有远大的理想值得称赞，但也要懂得量力而行。',
    env: 'sky',
    scenes: [
      { narration: '远古时候，有个巨人叫夸父。他力气极大，跑得飞快。他有一个大胆的想法：把太阳捉住，让它永远照亮大地。',
        objects: [click(person('kua', [-2, 0, 1.2], { cloth: '#b0703f', scale: 1.3 }), '我要追上太阳！'), bigSun],
        timeline: [{ target: 'kua', action: 'shake', duration: 0.4, delay: 1.8 }] },
      { narration: '太阳向西边落去，夸父迈开大步，拼命追赶。他跑过平原，跑过高山，眼看就要追上了。',
        objects: [click(person('kua', [-0.6, 0, 1.2], { cloth: '#b0703f', scale: 1.3 }), '快追上啦！'), mountain('mount', [-4, 0, -2], 0.6), tree('treeA', [4, 0, -1.6], 0.8)],
        timeline: [{ target: 'kua', action: 'path', path: [[-2, 0, 1.2], [-1, 0.1, 1.2], [-0.4, 0, 1.2]], duration: 2.4, delay: 1 }] },
      { narration: '可是太阳越跑越远，天气越来越热。夸父跑得口干舌燥，渴得受不了，只好去喝黄河和渭水的水。',
        objects: [click(person('kua', [0.6, 0, 1.2], { cloth: '#b0703f', scale: 1.3 }), '太渴了，我要喝水！'), rock('river', [-3, 0, 0.4])],
        timeline: [{ target: 'kua', action: 'shake', duration: 0.5, delay: 1.8 }] },
      { narration: '水还不够喝，夸父在去大泽的路上渴死了。他虽然没能追上太阳，但那份勇敢追梦的精神一直流传下来。',
        objects: [click(person('kua', [0.6, 0, 1.2], { cloth: '#8a8f99', scale: 1.3 }), '追梦的路，我已尽力……'), tree('treeA', [3, 0, -1.6], 0.9)], autoAdvance: false },
    ],
  }),
];
