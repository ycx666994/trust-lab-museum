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

/**
 * Pure Neural MP3 Guide Voice Engine (100% offline, ZERO robotic Web Speech API).
 * Strictly plays pre-rendered persona-matched Neural MP3 files only;
 * never falls back to browser SpeechSynthesis under any circumstance.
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

  // Strictly NO robotic browser SpeechSynthesis fallback — if a line has no Neural MP3, stay cleanly silent.
  if (!url || typeof Audio === 'undefined') {
    onEnd?.();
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
      finishActive(true);
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        const name = err && typeof err === 'object' && 'name' in err ? String((err as { name?: string }).name) : '';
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
        finishActive(true);
      });
    }
  } catch {
    finishActive(true);
  }
}

export function stopGuideAudio(): void {
  finishActive(false);
}
