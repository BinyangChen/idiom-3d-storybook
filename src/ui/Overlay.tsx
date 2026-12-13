import { useEffect, useRef, useState } from 'react';
import type { IdiomStory } from '../data/types';
import { useStoryStore } from '../store/useStoryStore';
import { playNarration, stopNarration, setAudioEnabled, unlockAudio } from '../audio/audio';
import styles from './Overlay.module.css';

interface Props {
  story: IdiomStory;
  shotIndex: number;
}

export function Overlay({ story, shotIndex }: Props) {
  const isPlaying = useStoryStore((s) => s.isPlaying);
  const audioEnabled = useStoryStore((s) => s.audioEnabled);
  const infoOpen = useStoryStore((s) => s.infoOpen);
  const bubble = useStoryStore((s) => s.bubble);
  const shotEpoch = useStoryStore((s) => s.shotEpoch);
  const setShot = useStoryStore((s) => s.setShot);
  const nextShot = useStoryStore((s) => s.nextShot);
  const prevShot = useStoryStore((s) => s.prevShot);
  const setPlaying = useStoryStore((s) => s.setPlaying);
  const toggleAudio = useStoryStore((s) => s.toggleAudio);
  const setInfoOpen = useStoryStore((s) => s.setInfoOpen);
  const backToCover = useStoryStore((s) => s.backToCover);
  const setBubble = useStoryStore((s) => s.setBubble);

  const shot = story.shots[shotIndex];
  const [typed, setTyped] = useState('');
  // 第一幕「念标题」阶段：画面上先展示成语名，念完再切到正文
  const [titlePhase, setTitlePhase] = useState(false);

  // 用 ref 保存最新状态，供朗读结束回调读取（避免 effect 因状态变化反复重建）
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const autoAdvanceRef = useRef(shot?.autoAdvance !== false);
  autoAdvanceRef.current = shot?.autoAdvance !== false;
  const nextShotRef = useRef(nextShot);
  nextShotRef.current = nextShot;

  // 音频开关同步 Howler 全局静音
  useEffect(() => { setAudioEnabled(audioEnabled); }, [audioEnabled]);

  // 首次进入故事时借用户点击手势解锁音频，并预热中文语音列表
  useEffect(() => { unlockAudio(); }, []);

  // 分镜切换：第一幕先念成语标题（独立音频），念完再逐字显示正文并播正文配音。
  // 翻页由「正文朗读真正结束」驱动，绝不打断句子。
  useEffect(() => {
    setTyped('');
    setTitlePhase(false);
    if (!shot) return;

    let typeTimer: number | undefined;
    const timers: number[] = [];
    let cancelled = false;

    const later = (fn: () => void, delay: number) => {
      timers.push(window.setTimeout(fn, delay));
    };
    const stopTyping = () => {
      if (typeTimer) window.clearInterval(typeTimer);
      typeTimer = undefined;
    };

    // 正文逐字显示，节奏放慢，与慢速朗读匹配
    const startTyping = () => {
      stopTyping();
      let i = 0;
      typeTimer = window.setInterval(() => {
        i += 1;
        setTyped(shot.narration.slice(0, i));
        if (i >= shot.narration.length) stopTyping();
      }, 105);
    };

    // 暂停状态：不朗读、不翻页，直接把整段字幕展示出来方便阅读
    if (!isPlayingRef.current) {
      setTyped(shot.narration);
      return () => { cancelled = true; stopTyping(); };
    }

    const advanceNow = () => {
      if (cancelled || !isPlayingRef.current || !autoAdvanceRef.current) return;
      nextShotRef.current();
    };

    const playBody = () => {
      if (cancelled) return;
      setTitlePhase(false);
      startTyping();

      // 最短展示时长：字幕逐字显示(105ms/字) + 约 2.5s 阅读缓冲。
      // 关键：即使移动端 TTS 被浏览器拒绝、瞬间触发完成回调，也绝不会在字幕念完前翻页。
      const minHold = shot.narration.length * 105 + 2500;
      const startedAt = performance.now();
      let settled = false;
      const onDone = () => {
        if (settled || cancelled) return;
        settled = true;
        const remaining = minHold - (performance.now() - startedAt);
        if (remaining > 0) later(advanceNow, remaining);
        else advanceNow();
      };

      if (audioEnabled) {
        playNarration(shot.narrationAudio, shot.narration, onDone);
        // 兜底：万一音频/TTS 完全没有回调，按「慢速朗读」的上限估计强制翻页，避免卡死。
        // 必须足够宽（260ms/字 + 8s），否则长句会被 watchdog 提前掐断。
        later(() => { if (!settled) onDone(); }, shot.narration.length * 260 + 8000);
      } else {
        later(advanceNow, minHold);
      }
    };

    if (shotIndex !== 0) {
      playBody();
    } else {
      // 第一幕：先念标题。标题念完停顿约 350ms 再进正文，听感像「报题目 → 讲故事」
      setTitlePhase(true);
      let bodyStarted = false;
      const startBody = () => {
        if (cancelled || bodyStarted) return; // 标题兜底与真实回调只允许触发一次
        bodyStarted = true;
        later(playBody, 350);
      };
      if (audioEnabled) {
        playNarration(story.titleAudio, story.title, startBody);
        // 兜底：标题音频若毫无回调，最多等 8 秒就进正文，避免卡在第一幕
        later(startBody, 8000);
      } else {
        // 静音模式：标题在画面上停留一会儿，再开始正文
        later(playBody, 1800);
      }
    }

    return () => {
      cancelled = true;
      stopTyping();
      timers.forEach((t) => window.clearTimeout(t));
      stopNarration();
    };
  }, [shot, shotEpoch, audioEnabled, shotIndex, story.title, story.titleAudio, isPlaying]);

  return (
    <div className={styles.root}>
      <div className={styles.topBar}>
        <div className={styles.storyTag}>
          <div className={styles.storyTitle}>{story.title}</div>
          <div className={styles.storyPinyin}>{story.pinyin} · {story.grade}</div>
        </div>
        <div className={styles.topBtns}>
          <button className={styles.infoBtn} onClick={() => setInfoOpen(!infoOpen)}>💡 释义</button>
          <button className={styles.homeBtn} onClick={backToCover}>🏠 封面</button>
        </div>
      </div>

      {infoOpen && (
        <div className={styles.infoCard}>
          <div className={styles.infoTitle}>{story.title} · 小课堂</div>
          <div className={styles.infoLabel}>成语释义</div>
          <div className={styles.infoText}>{story.meaning}</div>
          <div className={styles.infoLabel}>告诉我们</div>
          <div className={styles.infoText}>{story.moral}</div>
          <div className={styles.infoSource}>{story.source}</div>
        </div>
      )}

      {bubble && (
        <div className={styles.bubble} style={{ left: bubble.screen.x, top: bubble.screen.y }} onClick={() => setBubble(null)}>
          {bubble.text}
        </div>
      )}

      <div className={styles.bottom}>
        <div className={styles.progressRow}>
          <span className={styles.shotNum}>{shotIndex + 1} / {story.shots.length}</span>
          <input
            className={styles.slider}
            type="range" min={0} max={story.shots.length - 1} value={shotIndex}
            onChange={(e) => setShot(Number(e.target.value))}
            style={{ background: `linear-gradient(90deg, #ffd86a ${((shotIndex + 1) / story.shots.length) * 100}%, rgba(255,255,255,0.25) ${((shotIndex + 1) / story.shots.length) * 100}%)` }}
          />
        </div>
        <div className={styles.narration}>
          {titlePhase ? (
            <span className={styles.titleCardWrap}>
              <span className={styles.titleCard}>{story.title}</span>
              <span className={styles.titleCardPinyin}>{story.pinyin}</span>
            </span>
          ) : (
            <>{typed}<span className={styles.cursor}>▍</span></>
          )}
        </div>
        <div className={styles.controls}>
          <button className={styles.ctrl} onClick={prevShot} disabled={shotIndex === 0}>⏮ 上一幕</button>
          <button className={`${styles.ctrl} ${styles.play}`} onClick={() => setPlaying(!isPlaying)}>{isPlaying ? '⏸ 暂停' : '▶ 播放'}</button>
          <button className={styles.ctrl} onClick={nextShot} disabled={shotIndex === story.shots.length - 1}>下一幕 ⏭</button>
          <button className={styles.ctrl} onClick={() => { setShot(0); setPlaying(true); }}>↺ 重播</button>
          <button className={`${styles.ctrl} ${audioEnabled ? '' : styles.muted}`} onClick={toggleAudio}>{audioEnabled ? '🔊 声音' : '🔇 静音'}</button>
        </div>
        <div className={styles.hint}>👆 点击场景里的小动物和物品，会有惊喜哦</div>
      </div>
    </div>
  );
}
