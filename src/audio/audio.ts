import * as THREE from 'three';
import { useStoryStore } from '../store/useStoryStore';

// 音频总线：旁白（优先播放已生成的 mp3；不可用时回退浏览器中文 TTS）
// + 程序化合成音效（Web Audio，零资源依赖）
//
// 移动端踩过的三个坑，全部在这里解决：
// 1) 曾经用 Howler(html5) 为每段 mp3 各建一个 <audio>，120 个元素会撞上
//    iOS Safari 的媒体元素数量上限 —— 表现就是「前几幕有声，后面几幕没声」。
//    现在全局只有一个 HTMLAudioElement，切换分镜只换 src。
// 2) 曾经用 1.2s 盲超时判断「mp3 没播起来」就回退 TTS，慢网时 mp3 随后才加载成功，
//    于是 mp3 和 TTS 同时发声 —— 表现就是「有两个重复的声音」。
//    现在只依据真实事件（playing / error / 4.5s 仍未开始）判断，且回退是互斥、幂等的。
// 3) 每次播放分配 session，旧 session 的回调一律作废，避免停掉后又被旧回调翻页。

let narrationEl: HTMLAudioElement | null = null;
let playSession = 0;
let ttsGate = 0;
let ttsActive = false;
let audioUnlocked = false;
let audioCtx: AudioContext | null = null;
let ttsVoice: SpeechSynthesisVoice | null = null;

// 0 长度 WAV：用于在用户手势里解锁音频播放权限
const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=';

function ctx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// 单例播放器：整个应用只创建一个 audio 元素
function narEl(): HTMLAudioElement {
  if (!narrationEl) {
    const el = document.createElement('audio');
    el.preload = 'auto';
    el.setAttribute('playsinline', '');
    el.muted = false;
    el.id = 'narration-audio';
    el.style.display = 'none';
    document.body.appendChild(el);
    narrationEl = el;
  }
  return narrationEl;
}

// 运行时可观测状态（自测脚本用；对业务无副作用）
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).__narrationState = () => ({
    session: playSession,
    ttsActive,
    playing: !!narrationEl && !narrationEl.paused && !narrationEl.ended,
    currentTime: narrationEl?.currentTime ?? 0,
    src: narrationEl?.getAttribute('src') ?? '',
    readyState: narrationEl?.readyState ?? 0,
  });
}

function clearElHandlers(el: HTMLAudioElement) {
  el.onplaying = null;
  el.onended = null;
  el.onerror = null;
  el.onstalled = null;
}

// 当前是否有旁白在发声（mp3 或 TTS），供点击互动判断避免叠音
export function isNarrationBusy(): boolean {
  if (ttsActive) return true;
  const el = narrationEl;
  return !!el && !el.paused && !el.ended && el.currentTime > 0;
}

export function setAudioEnabled(enabled: boolean) {
  if (enabled) return;
  // 静音：立即停掉一切正在发声的内容
  playSession++;
  ttsGate++;
  ttsActive = false;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (narrationEl) {
    clearElHandlers(narrationEl);
    try { narrationEl.pause(); } catch { /* 忽略 */ }
  }
}

// ---------- 浏览器中文语音合成（mp3 不可用时的兜底） ----------
function pickChineseVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const prefer = ['XiaoxiaoNeural', 'XiaoyiNeural', 'YunxiNeural', 'YunjianNeural', 'Huihui', 'Yaoyao', 'Kangkang'];
  for (const name of prefer) {
    const v = voices.find((x) => x.name.toLowerCase().includes(name.toLowerCase()) && x.lang.toLowerCase().startsWith('zh'));
    if (v) return v;
  }
  return (
    voices.find((v) => v.lang === 'zh-CN') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('zh')) ||
    null
  );
}

// 切短句：避开 Chrome 长文本 TTS 约 15s 自动停止的问题，句间留自然停顿
function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[。！？!?；;，,])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function speakChinese(text: string, onEnd?: () => void) {
  if (!('speechSynthesis' in window)) { onEnd?.(); return; }
  const synth = window.speechSynthesis;
  const gate = ++ttsGate;
  const sentences = splitSentences(text);
  if (!sentences.length) { onEnd?.(); return; }

  ttsActive = true;

  const startSpeaking = () => {
    if (gate !== ttsGate) return;
    if (!ttsVoice) ttsVoice = pickChineseVoice();

    let i = 0;
    const speakNext = () => {
      if (gate !== ttsGate) return; // 已被新的朗读取代
      if (i >= sentences.length) {
        ttsActive = false;
        onEnd?.();
        return;
      }
      const sentence = sentences[i++];
      const u = new SpeechSynthesisUtterance(sentence);
      if (ttsVoice) u.voice = ttsVoice;
      u.lang = 'zh-CN';
      u.rate = 0.72;   // 明显放慢，适合小朋友跟读
      u.pitch = 1.06;
      u.volume = 1;
      u.onend = () => {
        if (gate !== ttsGate) return;
        const pause = /[。！？!?]$/.test(sentence) ? 220 : 90;
        window.setTimeout(speakNext, pause);
      };
      u.onerror = () => {
        if (gate !== ttsGate) return;
        window.setTimeout(speakNext, 120);
      };
      synth.speak(u);
    };
    speakNext();
  };

  if (!ttsVoice && !synth.getVoices().length) {
    const onChange = () => {
      ttsVoice = pickChineseVoice();
      if (ttsVoice) {
        synth.removeEventListener('voiceschanged', onChange);
        startSpeaking();
      }
    };
    synth.addEventListener('voiceschanged', onChange);
    window.setTimeout(() => {
      synth.removeEventListener('voiceschanged', onChange);
      if (gate === ttsGate && !synth.speaking && !synth.pending) startSpeaking();
    }, 350);
  } else {
    startSpeaking();
  }
}

// 用户首次交互时调用，解除浏览器自动播放限制
export function unlockAudio() {
  ctx();
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
  if (audioUnlocked) return;
  audioUnlocked = true;
  // 用独立的探测元素播一段静音：不污染旁白播放器的 src
  try {
    const probe = new Audio(SILENT_WAV);
    const p = probe.play();
    if (p && typeof p.then === 'function') {
      p.then(() => probe.pause()).catch(() => { /* 忽略 */ });
    }
  } catch { /* 忽略 */ }
}

// 播放一段旁白。onEnd 在「整段真正结束」时回调，用于驱动翻页。
export function playNarration(url?: string, text?: string, onEnd?: () => void) {
  const session = ++playSession;
  const el = narEl();

  // 先彻底停掉上一段（mp3 + TTS），保证任何时候只有一个音源
  ttsGate++;
  ttsActive = false;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  clearElHandlers(el);
  try { el.pause(); } catch { /* 忽略 */ }

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    if (session === playSession) onEnd?.();
  };

  if (!useStoryStore.getState().audioEnabled) { finish(); return; }

  // TTS 兜底：幂等，且只在本 session 仍有效时生效
  let fallbackStarted = false;
  const startTts = () => {
    if (fallbackStarted || settled || session !== playSession) return;
    fallbackStarted = true;
    clearElHandlers(el);
    try { el.pause(); } catch { /* 忽略 */ }
    if (!text) { finish(); return; }
    speakChinese(text, () => { if (session === playSession) finish(); });
  };

  if (!url) { startTts(); return; }

  let started = false;
  el.onplaying = () => {
    if (session === playSession) started = true;
  };
  el.onended = () => {
    if (session !== playSession) return;
    started = true;
    finish();
  };
  // 只有「还没播起来」的加载/解码错误才回退，避免播到一半切到 TTS 造成叠音
  el.onerror = () => {
    if (session === playSession && !started) startTts();
  };

  el.src = url;
  try { el.currentTime = 0; } catch { /* 忽略 */ }
  const p = el.play();
  if (p && typeof p.then === 'function') {
    p.catch(() => { if (session === playSession && !started) startTts(); });
  }

  // 慢网保护：4.5s 仍未开始播放且没有错误事件，才判定 mp3 不可用。
  // 时间给足，避免 mp3 刚要响就被 TTS 顶掉（叠音的经典成因）。
  window.setTimeout(() => {
    if (session !== playSession || settled || started) return;
    if (el.readyState < 2 || el.paused) startTts();
  }, 4500);
}

export function stopNarration() {
  playSession++;
  ttsGate++;
  ttsActive = false;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  const el = narrationEl;
  if (el) {
    clearElHandlers(el);
    try { el.pause(); } catch { /* 忽略 */ }
  }
}

// 五声音阶点击音 + 若干拟音，全部程序生成
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0];
let toneIndex = 0;

export function emitSound(key?: string) {
  if (!key || !useStoryStore.getState().audioEnabled) return;
  const c = ctx();
  const now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);

  if (key === 'sparkle' || key === 'pop') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(PENTATONIC[toneIndex++ % PENTATONIC.length], now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    osc.start(now);
    osc.stop(now + 0.34);
  } else if (key === 'thud') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.18);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.24);
  } else if (key === 'whoosh') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.25);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.32);
  } else {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(PENTATONIC[toneIndex++ % PENTATONIC.length], now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.15, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}

// 气泡：世界坐标投影到屏幕，由 UI 层渲染
export interface BubbleState {
  objectId: string;
  text: string;
  screen: { x: number; y: number };
  bornAt: number;
}

export function popBubble(objectId: string, text: string, obj: THREE.Object3D) {
  const state = useStoryStore.getState();
  const camera = state.camera;
  const size = state.viewportSize;
  if (!camera || !size) return;
  const world = new THREE.Vector3();
  obj.getWorldPosition(world);
  world.y += 2.2;
  const projected = world.project(camera);
  const x = (projected.x * 0.5 + 0.5) * size.width;
  const y = (-projected.y * 0.5 + 0.5) * size.height;
  useStoryStore.getState().setBubble({ objectId, text, screen: { x, y }, bornAt: performance.now() });
  // 旁白正在朗读时不叠加语音，否则会出现两个声音同时响
  if (text && !isNarrationBusy()) speakChinese(text);
  window.setTimeout(() => {
    const cur = useStoryStore.getState().bubble;
    if (cur?.objectId === objectId && cur.text === text) useStoryStore.getState().setBubble(null);
  }, 2600);
}
