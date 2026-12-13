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

  // 分镜切换：旁白逐字显示 + 播放配音。
  // 第一镜在旁白前先念成语标题；翻页由「朗读真正结束」驱动，绝不打断句子。
  useEffect(() => {
    setTyped('');
    if (!shot) return;

    // 字幕逐字显示的节奏放慢，与慢速朗读更匹配
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setTyped(shot.narration.slice(0, i));
      if (i >= shot.narration.length) window.clearInterval(timer);
    }, 105);

    // 暂停状态不朗读、也不翻页
    if (!isPlayingRef.current) {
      return () => window.clearInterval(timer);
    }

    // 朗读文本：第一镜前置成语标题（带停顿），让小朋友先听清学的是哪个成语
    const speakText = shotIndex === 0
      ? `${story.title}。${shot.narration}`
      : shot.narration;
    // 字幕只显示正文，不含标题
    const subText = shot.narration;

    // 最短展示时长：字幕逐字显示(105ms/字) + 约 2.5s 阅读缓冲。
    // 关键：即使移动端 TTS 被浏览器拒绝、瞬间触发完成回调，也绝不会在字幕念完前翻页。
    const minHold = subText.length * 105 + 2500;
    const startedAt = performance.now();
    let pendingTimer: number | undefined;

    const advanceNow = () => {
      if (isPlayingRef.current && autoAdvanceRef.current) nextShotRef.current();
    };
    // 朗读结束后调用：若展示时长不足则补足，确保每一幕都完整呈现
    const onDone = () => {
      const elapsed = performance.now() - startedAt;
      const remaining = minHold - elapsed;
      if (remaining > 0) {
        pendingTimer = window.setTimeout(advanceNow, remaining);
      } else {
        advanceNow();
      }
    };

    if (audioEnabled) {
      playNarration(shot.narrationAudio, speakText, onDone);
      // 兜底：万一音频/TTS 完全没有回调，按最长估计强制翻页，避免卡死
      pendingTimer = window.setTimeout(advanceNow, Math.max(minHold + 2000, shot.camera.duration * 1000 + 4000));
    } else {
      // 静音时按最短展示时长翻页
      pendingTimer = window.setTimeout(advanceNow, minHold);
    }
    return () => {
      window.clearInterval(timer);
      if (pendingTimer) window.clearTimeout(pendingTimer);
      stopNarration();
    };
  }, [shot, shotEpoch, audioEnabled, shotIndex, story.title, isPlaying]);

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
        <div className={styles.narration}>{typed}<span className={styles.cursor}>▍</span></div>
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
