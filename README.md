# 成语 3D 立体绘本

面向小学 / 初中 / 高中及日常常用的成语故事儿童绘本。每则成语对应一座独立的 low-poly 浮岛 3D 场景，以「分镜 + 旁白 + 动画」像小动画一样播放，小朋友可以点击场景里的动物和道具触发互动。

## 技术栈

- React 18 + TypeScript + Vite
- Three.js + @react-three/fiber + @react-three/drei
- GSAP（相机与动画时间轴）
- Zustand（全局状态）
- 原生 `HTMLAudioElement` 单例 + Web Audio 程序化音效 + Web Speech API（兜底）
- Tailwind CSS + CSS Modules

所有 3D 物体均由内置几何体（Box / Cylinder / Sphere / Cone / Capsule / Torus + group）程序化拼装，**不依赖任何外部模型文件**。

## 内容

共 **30 则成语 × 4 分镜 = 120 幕**，覆盖：

- **小学**：守株待兔、亡羊补牢、狐假虎威、画蛇添足、掩耳盗铃、井底之蛙、拔苗助长、自相矛盾、滥竽充数、叶公好龙、对牛弹琴
- **初中**：刻舟求剑、愚公移山、一鼓作气、纸上谈兵、完璧归赵、负荆请罪、卧薪尝胆、螳臂当车、精卫填海、夸父逐日
- **高中**：庖丁解牛、鹏程万里、望洋兴叹、锲而不舍
- **日常高频**：雪中送炭、守口如瓶、画龙点睛、精忠报国、胸有成竹

## 数据驱动架构

渲染层只解释执行配置，不硬编码任何成语。新增成语 = 新增配置 + 在注册表登记一行。

```
src/data/
  types.ts                 5 个核心 interface（IdiomStory / Shot / SceneObject / AnimStep / Theme）
  props.ts                 low-poly 几何道具工厂（40+ 道具，如 tree/rabbit/dragon/bell/bamboo）
  stories/<id>.ts          单则成语配置
  stories/batch-*.ts       批量成语配置（makeStory 工厂）
  stories/quick.ts         配置工厂 + 环境主题预设（farm/forest/water/sky/snow/court）
  registry.ts              故事注册表
src/scenes/
  SceneObjectNode.tsx      通用解释器：SceneObject 递归 -> R3F mesh（flatShading）
  TimelineRunner.tsx       AnimStep 动作执行器
  CameraRig.tsx            GSAP 机位推轨 + 竖屏自适应
src/audio/audio.ts         旁白（mp3 优先 / 浏览器中文 TTS 兜底）+ 程序化音效
src/store/useStoryStore.ts Zustand 状态
src/ui/                    封面、字幕条、控制栏、释义卡、气泡
```

## 本地运行

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # 生产构建到 dist/
```

## GitHub Pages 部署（可选）

本项目通过 `gh-pages` 分支发布静态产物（无需 GitHub Actions）。

**一次性网页配置**（在 GitHub 仓库页面操作）：

1. 打开仓库 **Settings → Pages**
2. **Build and deployment → Source** 选择 **Deploy from a branch**
3. **Branch** 选 `gh-pages`，目录选 `/ (root)`，点击 Save
4. 等待约 1 分钟，访问 `https://BinyangChen.github.io/idiom-3d-storybook/`

**更新 Pages 内容**（代码改动后）：

```bash
GITHUB_PAGES=true npm run build      # 用子路径 base 构建
# 将 dist/ 内容推送到 gh-pages 分支（可用 git worktree 或复制后 force push）
```

**base 路径说明**：GitHub Pages 项目站点在 `/<repo>/` 子路径下，构建时通过 `GITHUB_PAGES=true` 让 `vite.config.ts` 使用 `base: '/idiom-3d-storybook/'`；本地开发与 WorkBuddy 部署仍在根路径 `/`，二者互不干扰。

**自定义域名**（如你有域名）：

1. 在 `dist/` 根新建 `CNAME` 文件，内容为你想用的域名（如 `chengyu.example.com`），随产物一同推到 `gh-pages`
2. 在域名商处添加 CNAME 记录指向 `BinyangChen.github.io`
3. 仓库 Settings → Pages → Custom domain 填入该域名并勾选 Enforce HTTPS
4. 自定义域名走根路径 `/`，构建时去掉 `GITHUB_PAGES` 环境变量（即 base 用默认 `/`）

## 旁白配音

默认随仓库附带 edge-tts 生成的 mp3（`public/audio/`），所有平台、所有浏览器都直接播放音频文件，不依赖浏览器语音 API。

- 正文旁白：`<storyId>-s1..s4.mp3`（`python scripts/gen_narration_edge.py` 生成，共 120 段）
- 标题配音：`<storyId>-title.mp3`（`python scripts/gen_title_edge.py` 生成，共 30 段）
- 释义配音：`<storyId>-meaning.mp3`（`python scripts/gen_meaning_edge.py` 生成，共 30 段）

**播放顺序**：第一幕先念成语标题（画面同步显示成语名与拼音），标题念完停顿约 0.35 秒，再开始念正文并逐字显示字幕。标题是独立音频而不是拼接进正文，所以回看第一幕、点「重播」都会重新报一次题目。**最后一幕正文念完后进入释义阶段**：画面切到释义卡，逐字打出成语释义，同时朗读「这个成语的意思是，……」。

### 播放层设计（为什么不会再叠音 / 静音）

移动端最容易踩的两个坑，本项目针对性处理：

1. **媒体元素数量上限**：iOS Safari 对同时存在的 `<audio>`/`<video>` 元素有上限（约 16 个）。早期用 Howler `html5: true` 为每段 mp3 各建一个元素，120 段就会把上限打满，表现为「读到后面几幕就没声」。现在全局**只创建一个 `<audio>` 元素复用**，换幕只改 `src`。
2. **mp3 与 TTS 叠音**：早期用固定 1.2s 超时判断「mp3 没播起来」就回退语音合成，慢网下 mp3 稍后才加载成功 → 两个声音同时响。现在只按真实事件判定（`playing` / `ended` / `error`），且回退是**幂等 + session 校验**的：新的播放请求会立刻让旧回调全部失效。
3. **路径必须走 `BASE_URL`**：GitHub Pages 部署在 `/idiom-3d-storybook/` 子路径下，`src/data/registry.ts` 统一用 `import.meta.env.BASE_URL` 注入音频路径，故事配置里**不要写死** `/audio/xxx.mp3`。

### 全量自测

```bash
npm run build
# 用任意静态服务托管 dist/（下面以 8898 端口为例）
BASE_URL=http://127.0.0.1:8898/ node scripts/test-all-stories.cjs
```

脚本会真的用 Chrome 逐一点开 **30 则成语**、逐幕采样播放器状态，检查：每段 mp3 是否 200/206、旁白是否真在走、是否出现 mp3 与 TTS 叠音、字幕是否逐字出现、最后一幕是否进入释义阶段并朗读。结果写入 `qa/audio-test-report.json`，有失败会以非 0 退出。

如需更自然的 Fish Audio 情感语音：

1. 在项目根目录 `.env` 写入 `FISH_API_KEY=你的密钥`（或 `export FISH_API_KEY`）
2. 运行 `python scripts/generate_narration.py`
3. 脚本会为 30 则 × 4 镜共 120 段旁白生成 mp3 到 `public/audio/`，应用自动优先使用

音色可通过 `--reference-id <id>` 指定（默认温柔故事音色）。

## 交互说明

- 点击封面卡片进入成语故事，第一幕先报成语名再讲正文
- 底部字幕条显示旁白，进度条可拖拽跳镜
- 点击场景中的动物/道具会弹出气泡并朗读文字
- 控制栏：上一幕 / 播放暂停 / 下一幕 / 重播 / 声音开关
- 「释义」按钮展开成语释义、寓意与出处
