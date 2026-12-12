import { useCallback, useState } from 'react';
import { EXHIBITS, ExhibitId } from '../data/museumData';
import { GUIDE_PROFILES, GuideSelection, stopGuideSpeech } from '../data/guidesData';
import type { CuratedRef } from '../components/CuratorStudioView';
import { museumAudio } from '../engines/audio';

const STORAGE_STAMP = 'trustlab.v2.stamped';
const STORAGE_STUDIO = 'trustlab.v5.studio';
const STORAGE_KG_LIT = 'trustlab.v8.kg_lit';
const STORAGE_GUIDE = 'trustlab.v9.guide';
const STORAGE_AUTO_VOICE = 'trustlab.v13.auto_voice';

export function useMuseumState(
  showToast: (msg: string) => void,
  onGuideStamped?: (cheer: string) => void
) {
  const [autoVoiceOn, setAutoVoiceOn] = useState<boolean>(() => {
    try {
      if (localStorage.getItem(STORAGE_AUTO_VOICE) === 'false') return false;
    } catch {
      // ignore
    }
    return true;
  });

  const toggleAutoVoice = useCallback(() => {
    setAutoVoiceOn((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_AUTO_VOICE, String(next));
      } catch {
        // ignore
      }
      if (!next) stopGuideSpeech();
      return next;
    });
  }, []);

  const [selectedGuide, setSelectedGuideState] = useState<GuideSelection>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_GUIDE) as GuideSelection | null;
      if (saved === 'none' || saved === 'wu' || saved === 'ce' || saved === 'pi' || saved === 'dang') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'wu';
  });

  const persistSelectedGuide = useCallback((next: GuideSelection) => {
    setSelectedGuideState(next);
    try {
      localStorage.setItem(STORAGE_GUIDE, next);
    } catch {
      // ignore
    }
  }, []);

  const [stamped, setStamped] = useState<Set<ExhibitId>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_STAMP);
      if (raw) return new Set(JSON.parse(raw) as ExhibitId[]);
    } catch {
      // ignore
    }
    return new Set();
  });

  const [litKgNodes, setLitKgNodes] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KG_LIT);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore
    }
    return new Set(['core']);
  });

  const lightKgNode = useCallback((nodeId: string) => {
    setLitKgNodes((prev) => {
      if (prev.has(nodeId)) return prev;
      const next = new Set(prev);
      next.add(nodeId);
      try {
        localStorage.setItem(STORAGE_KG_LIT, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const [studioItems, setStudioItems] = useState<CuratedRef[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_STUDIO);
      if (raw) return JSON.parse(raw) as CuratedRef[];
    } catch {
      // ignore
    }
    return [];
  });

  const stampExhibit = useCallback(
    (id: ExhibitId) => {
      setStamped((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        try {
          localStorage.setItem(STORAGE_STAMP, JSON.stringify([...next]));
        } catch {
          // ignore
        }
        museumAudio.stamp();
        showToast(`已盖章解锁「${EXHIBITS[id].number} ${EXHIBITS[id].title}」并收入审计护照！`);
        if (selectedGuide !== 'none') {
          const cheers = GUIDE_PROFILES[selectedGuide].stampCheers;
          onGuideStamped?.(cheers[next.size % cheers.length]);
        }
        return next;
      });
    },
    [showToast, selectedGuide, onGuideStamped]
  );

  const toggleStudioItem = useCallback(
    (ref: CuratedRef) => {
      setStudioItems((prev) => {
        const exists = prev.some((x) => x.kind === ref.kind && x.id === ref.id);
        const next = exists
          ? prev.filter((x) => !(x.kind === ref.kind && x.id === ref.id))
          : [...prev, ref];
        try {
          localStorage.setItem(STORAGE_STUDIO, JSON.stringify(next));
        } catch {
          // ignore
        }
        showToast(exists ? '已从我的私人微展移除' : '已收藏进「我的私人策展室」！');
        return next;
      });
    },
    [showToast]
  );

  return {
    autoVoiceOn,
    toggleAutoVoice,
    selectedGuide,
    persistSelectedGuide,
    stamped,
    stampExhibit,
    litKgNodes,
    lightKgNode,
    studioItems,
    toggleStudioItem,
  };
}
