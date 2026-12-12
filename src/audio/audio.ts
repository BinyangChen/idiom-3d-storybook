import { Howl, Howler } from 'howler';
import * as THREE from 'three';
import { useStoryStore } from '../store/useStoryStore';

// 音频总线：旁白（优先 Howler 播放已生成 mp3；缺失时自动回退浏览器中文 TTS）
// + 程序化合成音效（Web Audio，零资源依赖）
const narrationCache = new Map<string, Howl>();
let activeHowl: Howl | null = null;
let audioCtx: AudioContext | null = null;
let ttsVoice: SpeechSynthesisVoice | null = null;

function ctx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function setAudioEnabled(enabled: boolean) {
  Howler.mute(!enabled);
  if (!enabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

// ---------- 浏览器中文语音合成（零密钥兜底） ----------
let ttsToken = 0; // 每次朗读递增；旧朗读的回调据此失效，避免被打断后误触发翻页

function pickChineseVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  // 优先挑选更自然、支持情感的女声/男声（微软神经语音或系统优质语音）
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

// 把长文本切成短句：避免 Chrome 长文本 TTS 约 15s 自动停止的坑，
// 并在句间留自然停顿，听起来更有感情、不像机器人一口气念完。
function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[。！？!?；;，,])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// 逐句朗读，全部读完（或被新 token 取消）后回调 onEnd。
function speakChinese(text: string, onEnd?: () => void) {
  if (!('speechSynthesis' in window)) { onEnd?.(); return; }
  const synth = window.speechSynthesis;
  const myToken = ++ttsToken;
  const sentences = splitSentences(text);
  if (!sentences.length) { onEnd?.(); return; }

  const startSpeaking = () => {
    if (myToken !== ttsToken) return; // 已被新的朗读取代
    if (!ttsVoice) ttsVoice = pickChineseVoice();

    let i = 0;
    const speakNext = () => {
      if (myToken !== ttsToken) return; // 取消
      if (i >= sentences.length) { onEnd?.(); return; }
      const sentence = sentences[i++];
      const u = new SpeechSynthesisUtterance(sentence);
      if (ttsVoice) u.voice = ttsVoice;
      u.lang = 'zh-CN';
      u.rate = 0.72;   // 明显放慢，适合小朋友跟读
      u.pitch = 1.06;  // 温和，不过分尖细
      u.volume = 1;
      u.onend = () => {
        if (myToken !== ttsToken) return;
        // 句间停顿：逗号后短停，句号/问号/叹号后稍长，模拟讲故事的节奏
        const pause = /[。！？!?]$/.test(sentence) ? 220 : 90;
        window.setTimeout(speakNext, pause);
      };
      u.onerror = () => {
        if (myToken !== ttsToken) return;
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
      if (!synth.speaking && !synth.pending) startSpeaking();
    }, 350);
  } else {
    startSpeaking();
  }
}

// 用户首次交互时调用，解除浏览器自动播放限制
export function unlockAudio() {
  ctx();
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
}

// 播放旁白：有 mp3 用 mp3，加载失败/不存在则自动用中文 TTS 朗读文字。
// onEnd 在「整段朗读真正结束」时回调，用于驱动分镜翻页，杜绝句子没读完就切走。
export function playNarration(url?: string, text?: string, onEnd?: () => void) {
  stopNarration();
  if (!useStoryStore.getState().audioEnabled) { onEnd?.(); return; }

  let ended = false;
  const finish = () => { if (!ended) { ended = true; onEnd?.(); } };
  let usedFallback = false;
  const fallback = () => {
    if (usedFallback) return;
    usedFallback = true;
    if (text) speakChinese(text, finish);
    else finish();
  };

  if (url) {
    let howl = narrationCache.get(url);
    if (!howl) {
      howl = new Howl({
        src: [url],
        html5: true,
        volume: 1,
        onloaderror: fallback,
        onplayerror: fallback,
        onend: finish, // mp3 正常播完同样触发翻页
      });
      narrationCache.set(url, howl);
    }
    const h = howl;
    activeHowl = h;
    h.once('play', () => { usedFallback = true; });
    h.play();
    window.setTimeout(() => {
      if (!usedFallback && !h.playing()) fallback();
    }, 1200);
  } else {
    fallback();
  }
}

export function stopNarration() {
  ttsToken++; // 让所有进行中的 TTS 回调失效
  if (activeHowl) {
    activeHowl.stop();
    activeHowl = null;
  }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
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
  if (text) speakChinese(text); // 点哪里就读哪里
  window.setTimeout(() => {
    const cur = useStoryStore.getState().bubble;
    if (cur?.objectId === objectId && cur.text === text) useStoryStore.getState().setBubble(null);
  }, 2600);
}
