import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  HelpCircle,
  RefreshCw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EXHIBITS, ExhibitId, PersonaId } from '../data/museumData';
import { GUIDE_PROFILES, GuideSelection, speakGuideLine, stopGuideSpeech } from '../data/guidesData';
import { museumAudio } from '../engines/audio';

interface CuratorWidgetProps {
  selectedGuide: GuideSelection;
  autoVoice: boolean;
  onToggleAutoVoice: () => void;
  messages: Record<PersonaId, string>;
  contextLabel: string;
  currentViewKey: string;
  stamped: Set<ExhibitId>;
  cheerMessage?: string | null;
  onOpenGuideSelector: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
  onNavigateSpecialty: (view: 'redpen' | 'courtroom' | 'rogue' | 'literature' | 'vault' | 'graph' | 'timeline' | 'infamy') => void;
}

const SPECIALTY_NAMES: Record<string, string> = {
  redpen: '红笔排雷室',
  courtroom: 'AI 审讯法庭',
  rogue: '😈 黑心 AI 模拟器',
  literature: '《文献知见录》24 篇',
  vault: '地下自主科研实验室',
  graph: '织识 · 知识图谱',
  timeline: '50 年时间长河',
  infamy: 'AI 翻车墓碑廊',
};

export const CuratorWidget: React.FC<CuratorWidgetProps> = ({
  selectedGuide,
  autoVoice,
  onToggleAutoVoice,
  messages,
  contextLabel,
  currentViewKey,
  stamped,
  cheerMessage,
  onOpenGuideSelector,
  onJumpExhibit,
  onNavigateSpecialty,
}) => {
  const [open, setOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [activeAnswer, setActiveAnswer] = useState<string | null>(null);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [nodTick, setNodTick] = useState(0);

  const profile = selectedGuide === 'none' ? null : GUIDE_PROFILES[selectedGuide];

  // Auto contextual greeting bubble + automatic neural voiceover when entering a new view
  useEffect(() => {
    setActiveAnswer(null);
    stopGuideSpeech();
    setSpeaking(false);

    if (!profile) return;
    const tip = profile.routeTips[currentViewKey] || messages[profile.id];
    if (!tip) return;
    setBubbleText(tip);
    setNodTick((n) => n + 1);

    if (autoVoice) {
      setSpeaking(true);
      speakGuideLine(tip, profile, () => setSpeaking(false));
    }

    const t = window.setTimeout(() => {
      setBubbleText(null);
    }, 5200);
    return () => {
      window.clearTimeout(t);
      stopGuideSpeech();
    };
  }, [currentViewKey, selectedGuide, autoVoice]);

  // Show cheer bubble + auto-voice cheer when user earns a stamp or lights a node
  useEffect(() => {
    if (!cheerMessage || !profile) return;
    setBubbleText(cheerMessage);
    setNodTick((n) => n + 1);
    if (autoVoice) {
      setSpeaking(true);
      speakGuideLine(cheerMessage, profile, () => setSpeaking(false));
    }
    const t = window.setTimeout(() => setBubbleText(null), 4800);
    return () => window.clearTimeout(t);
  }, [cheerMessage, profile, autoVoice]);

  // Compute personalized next stop based on guide personality + unvisited exhibits
  const nextStop = useMemo(() => {
    if (!profile) return null;
    for (const item of profile.preferredOrder) {
      if (item in EXHIBITS) {
        const exId = item as ExhibitId;
        if (!stamped.has(exId) && currentViewKey !== `exhibit:${exId}`) {
          return { kind: 'exhibit' as const, id: exId, label: `${EXHIBITS[exId].number} · ${EXHIBITS[exId].title}` };
        }
      } else if (item !== currentViewKey) {
        return {
          kind: 'specialty' as const,
          view: item as 'redpen' | 'courtroom' | 'rogue' | 'literature' | 'vault' | 'graph' | 'timeline' | 'infamy',
          label: SPECIALTY_NAMES[item] || item,
        };
      }
    }
    return null;
  }, [profile, stamped, currentViewKey]);

  // Respect "不选导游 / 独立静默漫游" completely!
  if (!profile) return null;

  const currentLine = profile.routeTips[currentViewKey] || messages[profile.id];

  const toggleSpeak = () => {
    if (speaking) {
      stopGuideSpeech();
      setSpeaking(false);
      return;
    }
    museumAudio.click();
    setNodTick((n) => n + 1);
    setSpeaking(true);
    speakGuideLine(activeAnswer || currentLine, profile, () => setSpeaking(false));
  };

  return (
    <div
      style={{
        position: 'fixed',
        right: 20,
        bottom: 20,
        zIndex: 52,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 10,
      }}
    >
      {/* Expanded Live Companion Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className="vitrine-panel"
            style={{
              width: 360,
              maxWidth: 'calc(100vw - 32px)',
              padding: 16,
              background: 'var(--stage-panel)',
              borderColor: `${profile.color}66`,
              boxShadow: '0 22px 52px rgba(20, 12, 6, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {/* Header with high-res anime portrait avatar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 14,
                    overflow: 'hidden',
                    background: '#191512',
                    border: `1.5px solid ${profile.color}`,
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={profile.portraitUrl}
                    alt={profile.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 15%',
                      display: 'block',
                    }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--stage-ink)' }}>
                    {profile.name} · <span style={{ color: profile.color, fontWeight: 700 }}>{profile.title.split(' · ')[0]}</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--stage-sub)' }}>
                    {contextLabel} · <span style={{ color: profile.color, fontWeight: 600 }}>{profile.voiceStyle.split(' · ')[0]}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button
                  onClick={() => {
                    museumAudio.click();
                    onToggleAutoVoice();
                  }}
                  title={autoVoice ? '自动语音已开启（点击关闭）' : '自动语音已关闭（点击开启）'}
                  style={{
                    background: autoVoice ? profile.colorSoft : 'var(--stage-panel-alt)',
                    color: autoVoice ? profile.color : 'var(--stage-sub)',
                    border: `1px solid ${autoVoice ? `${profile.color}66` : 'var(--stage-border)'}`,
                    borderRadius: 8,
                    padding: '4px 7px',
                    fontSize: 10.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {autoVoice ? '自动开' : '已静音'}
                </button>
                <button
                  onClick={toggleSpeak}
                  title={speaking ? '停止语音播报' : '离线中文语音播报'}
                  style={{
                    background: speaking ? profile.color : 'var(--stage-panel-alt)',
                    color: speaking ? '#fff8ee' : 'var(--stage-ink)',
                    border: '1px solid var(--stage-border)',
                    borderRadius: 8,
                    padding: 6,
                    cursor: 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                </button>
                <button
                  onClick={() => {
                    stopGuideSpeech();
                    setSpeaking(false);
                    museumAudio.click();
                    setOpen(false);
                  }}
                  aria-label="收起导游面板"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--stage-sub)',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Contextual Commentary */}
            <div
              style={{
                fontSize: 13.3,
                lineHeight: 1.65,
                color: 'var(--stage-ink)',
                background: 'var(--stage-panel-alt)',
                borderRadius: 11,
                padding: '10px 12px',
                borderLeft: `3.5px solid ${profile.color}`,
              }}
            >
              {activeAnswer || currentLine}
            </div>

            {/* Quick Offline Q&A Chips */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 11.2, fontWeight: 700, color: 'var(--stage-sub)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <HelpCircle size={12} /> 顺手问问 {profile.name}：
              </div>
              {profile.quickQAs.map((qa) => (
                <button
                  key={qa.q}
                  onClick={() => {
                    museumAudio.click();
                    setNodTick((n) => n + 1);
                    setActiveAnswer(qa.a);
                    if (autoVoice) {
                      setSpeaking(true);
                      speakGuideLine(qa.a, profile, () => setSpeaking(false));
                    }
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '7px 10px',
                    borderRadius: 9,
                    background: 'var(--stage-panel-alt)',
                    border: '1px solid var(--stage-border)',
                    color: 'var(--stage-ink)',
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  ▸ {qa.q}
                </button>
              ))}
            </div>

            {/* Personalized Next-Stop Action + Switch Guide */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 2 }}>
              {nextStop && (
                <button
                  className="btn-brass"
                  style={{ flex: 1, padding: '8px 12px', fontSize: 12.2, justifyContent: 'center' }}
                  onClick={() => {
                    museumAudio.chime();
                    setOpen(false);
                    if (nextStop.kind === 'exhibit') onJumpExhibit(nextStop.id);
                    else onNavigateSpecialty(nextStop.view);
                  }}
                >
                  <Compass size={13} /> 带我去：{nextStop.label} <ArrowRight size={13} />
                </button>
              )}
              <button
                className="nav-pill"
                style={{ padding: '7px 11px', fontSize: 12 }}
                onClick={() => {
                  museumAudio.click();
                  setOpen(false);
                  onOpenGuideSelector();
                }}
              >
                <RefreshCw size={12} /> 换导游/静默
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auto-fading Welcome / Cheer Bubble when panel is closed */}
      <AnimatePresence>
        {!open && bubbleText && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            onClick={() => {
              museumAudio.click();
              setBubbleText(null);
              setOpen(true);
            }}
            style={{
              maxWidth: 280,
              padding: '9px 13px',
              borderRadius: '14px 14px 4px 14px',
              background: 'var(--stage-panel)',
              border: `1.5px solid ${profile.color}88`,
              color: 'var(--stage-ink)',
              fontSize: 12.4,
              lineHeight: 1.5,
              boxShadow: '0 12px 28px rgba(20,12,6,0.22)',
              cursor: 'pointer',
            }}
          >
            <strong style={{ color: profile.color }}>{profile.name}：</strong>
            {bubbleText.length > 54 ? `${bubbleText.slice(0, 54)}…` : bubbleText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Guide Dock Trigger */}
      <button
        onClick={() => {
          museumAudio.click();
          setBubbleText(null);
          setOpen((v) => !v);
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 9,
          padding: '7px 14px 7px 8px',
          borderRadius: 999,
          background: 'var(--stage-panel)',
          border: `1.8px solid ${profile.color}`,
          color: 'var(--stage-ink)',
          boxShadow: speaking
            ? `0 0 0 4px ${profile.color}44, 0 12px 30px rgba(20, 12, 6, 0.3)`
            : '0 12px 30px rgba(20, 12, 6, 0.25)',
          cursor: 'pointer',
        }}
      >
        <span
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            overflow: 'hidden',
            border: `1.5px solid ${profile.color}`,
            flexShrink: 0,
          }}
        >
          <img
            src={profile.portraitUrl}
            alt={profile.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 15%',
              display: 'block',
            }}
          />
        </span>
        <span style={{ fontSize: 13, fontWeight: 700 }}>
          导游 · {profile.name}
        </span>
      </button>
    </div>
  );
};
