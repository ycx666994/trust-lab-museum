import type { GuideProfile } from '../data/guidesData';
import { GUIDE_VOICE_BY_KEY, GUIDE_VOICE_BY_TEXT } from '../data/guideVoiceManifest';
import { museumSoundscape } from './ambientSoundscape';

let activeAudio: HTMLAudioElement | null = null;
let activeOnEnd: (() => void) | null = null;
let pendingUnlockCleanup: (() => void) | null = null;

function clearPendingUnlock(): void {
  if (pendingUnlockCleanup) {
    pendingUnlockCleanup();
    pendingUnlockCleanup = null;
  }
}

function normKey(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

function finishActive(invokeCallback: boolean): void {
  clearPendingUnlock();
  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  museumSoundscape.setDucking(false);
  const cb = activeOnEnd;
  activeOnEnd = null;
  if (invokeCallback && cb) {
    cb();
  }
}

function pickBestSystemVoice(profile: GuideProfile): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    const zhVoices = voices.filter((v) => /zh|cmn|chinese/i.test(v.lang));
    const pool = zhVoices.length > 0 ? zhVoices : voices;

    const preferredByGuide: Record<string, RegExp[]> = {
      wu: [/xiaoyi/i, /xiaoxiao/i, /yaoyao/i, /female|女/i],
      ce: [/xiaohan/i, /xiaoxiao/i, /huihui/i, /female|女/i],
      pi: [/yunxi/i, /kangkang/i, /male|男/i],
      dang: [/yunyang/i, /yunjian/i, /kangkang/i, /male|男/i],
    };

    const patterns = preferredByGuide[profile.id] || [];
    for (const rx of patterns) {
      const match = pool.find((v) => rx.test(v.name));
      if (match) return match;
    }
    return pool[0] || null;
  } catch {
    return null;
  }
}

function speakFallbackWebSpeech(text: string, profile: GuideProfile, onEnd?: () => void): void {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      museumSoundscape.setDucking(false);
      onEnd?.();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}]/gu, ''));
    utter.lang = 'zh-CN';
    utter.rate = profile.voice.rate;
    utter.pitch = profile.voice.pitch;
    const chosen = pickBestSystemVoice(profile);
    if (chosen) utter.voice = chosen;

    const done = () => {
      museumSoundscape.setDucking(false);
      onEnd?.();
    };
    utter.onend = done;
    utter.onerror = done;
    museumSoundscape.setDucking(true);
    window.speechSynthesis.speak(utter);
  } catch {
    museumSoundscape.setDucking(false);
    onEnd?.();
  }
}

/**
 * Dual-layer guide voice playback:
 * 1. Primary: Pre-rendered 100% offline Neural TTS MP3 tailored to each guide's persona.
 * 2. Fallback: Gender- & persona-matched browser Web Speech API.
 */
export function speakGuideAudio(
  text: string,
  profile: GuideProfile,
  onEnd?: () => void,
  clipKey?: string,
): void {
  stopGuideAudio();

  const keyMap = GUIDE_VOICE_BY_KEY[profile.id] || {};
  const textMap = GUIDE_VOICE_BY_TEXT[profile.id] || {};
  const url = (clipKey && keyMap[clipKey]) || textMap[normKey(text)];

  if (!url || typeof Audio === 'undefined') {
    speakFallbackWebSpeech(text, profile, onEnd);
    return;
  }

  try {
    const audio = new Audio(url);
    audio.volume = 0.96;
    activeAudio = audio;
    activeOnEnd = onEnd || null;
    museumSoundscape.setDucking(true);

    audio.onended = () => {
      finishActive(true);
    };
    audio.onerror = () => {
      const cb = activeOnEnd;
      finishActive(false);
      speakFallbackWebSpeech(text, profile, cb || undefined);
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        const name = err && typeof err === 'object' && 'name' in err ? String((err as { name?: string }).name) : '';
        // If browser autoplay policy blocked audio before first user gesture, wait for first gesture
        // and play the crisp Neural MP3 instead of falling back to robotic Web Speech!
        if (name === 'NotAllowedError') {
          museumSoundscape.setDucking(false);
          const unlock = () => {
            clearPendingUnlock();
            if (activeAudio !== audio) return;
            museumSoundscape.setDucking(true);
            audio.play().catch(() => finishActive(true));
          };
          window.addEventListener('pointerdown', unlock, { once: true, capture: true });
          window.addEventListener('keydown', unlock, { once: true, capture: true });
          pendingUnlockCleanup = () => {
            window.removeEventListener('pointerdown', unlock, { capture: true });
            window.removeEventListener('keydown', unlock, { capture: true });
          };
          return;
        }
        const cb = activeOnEnd;
        finishActive(false);
        speakFallbackWebSpeech(text, profile, cb || undefined);
      });
    }
  } catch {
    speakFallbackWebSpeech(text, profile, onEnd);
  }
}

export function stopGuideAudio(): void {
  finishActive(false);
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}
