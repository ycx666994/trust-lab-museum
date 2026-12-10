import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PersonaId } from '../data/museumData';
import { GUIDE_PROFILES, speakGuideLine, stopGuideSpeech } from '../data/guidesData';
import { GUIDE_CUSTOM_ROUTES, GuideStopTarget } from '../data/guideRoutesData';
import { museumAudio } from '../engines/audio';

interface GuideTourOverlayProps {
  guideId: PersonaId;
  /** -1 means Atrium Briefing stage (mandatory stop in 3D Atrium before launching Stop 1); 0..4 means Stops 1..5 */
  stopIndex: number;
  stageBeat: 'intro' | 'interact' | 'outro';
  autoVoice: boolean;
  onGoToStop: (nextIndex: number, target: GuideStopTarget) => void;
  onFinishTour: () => void;
  onExitGuidedMode: () => void;
}

/**
 * Visual-Novel Foreground Guide Companion HUD (Honkai: Star Rail × Digital Dunhuang style)
 * Brings the chosen anime guide into the foreground of the 3D exhibition hall,
 * narrating every stop along their unique 5-stop route with live neural voiceover.
 */
export const GuideTourOverlay: React.FC<GuideTourOverlayProps> = ({
  guideId,
  stopIndex,
  stageBeat,
  autoVoice,
  onGoToStop,
  onFinishTour,
  onExitGuidedMode,
}) => {
  const [minimized, setMinimized] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const profile = GUIDE_PROFILES[guideId];
  const route = GUIDE_CUSTOM_ROUTES[guideId];
  const isAtriumBriefing = stopIndex < 0;
  const safeIdx = Math.max(0, Math.min(route.stops.length - 1, stopIndex));
  const stop = route.stops[safeIdx];
  const isLast = !isAtriumBriefing && safeIdx >= route.stops.length - 1;

  const currentLine = isAtriumBriefing
    ? route.atriumBriefing
    : stageBeat === 'outro'
    ? stop.outroLine
    : stageBeat === 'interact'
    ? stop.interactHint
    : stop.introLine;

  // Auto-narrate whenever arriving at Atrium briefing, a new stop, or beat
  // Intentionally NOT dependent on `minimized`: collapsing subtitles never interrupts ongoing speech!
  useEffect(() => {
    stopGuideSpeech();
    if (!autoVoice) {
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakGuideLine(currentLine, profile, () => setSpeaking(false));
    return () => {
      stopGuideSpeech();
    };
  }, [guideId, stopIndex, stageBeat, autoVoice]);

  const handleReplay = () => {
    if (speaking) {
      stopGuideSpeech();
      setSpeaking(false);
      return;
    }
    museumAudio.click();
    setSpeaking(true);
    speakGuideLine(currentLine, profile, () => setSpeaking(false));
  };

  if (minimized) {
    return (
      <div
        style={{
          position: 'fixed',
          left: 20,
          bottom: 20,
          zIndex: 55,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <button
          type="button"
          onClick={() => {
            museumAudio.click();
            setMinimized(false);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '7px 15px 7px 8px',
            borderRadius: 999,
            background: 'rgba(18, 13, 10, 0.9)',
            backdropFilter: 'blur(14px)',
            border: `1.5px solid ${profile.color}`,
            color: '#fff8ee',
            fontSize: 12.5,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
          }}
        >
          <img
            src={profile.portraitUrl}
            alt={profile.name}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              objectFit: 'cover',
              objectPosition: 'center 15%',
              border: `1.5px solid ${profile.color}`,
            }}
          />
          <span>
            {profile.name}{speaking ? ' 讲解中…' : isAtriumBriefing ? ' · 大厅导览' : `带路中 · 第 ${safeIdx + 1}/${route.stops.length} 站`}
          </span>
          <ChevronUp size={15} color="#f2d57e" />
        </button>
        <button
          type="button"
          onClick={handleReplay}
          title={speaking ? '停止讲解' : '重听当前讲解'}
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: speaking ? profile.color : 'rgba(18, 13, 10, 0.9)',
            border: `1.5px solid ${speaking ? '#f2d57e' : 'rgba(242,213,126,0.45)'}`,
            color: '#fff8ee',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            boxShadow: '0 10px 28px rgba(0,0,0,0.4)',
          }}
        >
          {speaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.28 }}
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 14,
          margin: '0 auto',
          width: 'min(1060px, calc(100vw - 28px))',
          zIndex: 55,
          pointerEvents: 'auto',
        }}
      >
        <div
          className="guide-overlay-inner"
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-end',
            gap: 16,
            padding: '14px 18px 14px 16px',
            borderRadius: 18,
            background: 'linear-gradient(135deg, rgba(16, 12, 9, 0.92), rgba(28, 20, 15, 0.88))',
            backdropFilter: 'blur(18px)',
            border: '1.5px solid rgba(242, 213, 126, 0.45)',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.62)',
            color: '#fff8ee',
          }}
        >
          {/* Foreground 2.5D Anime Guide Bust Portrait */}
          <motion.div
            className="guide-overlay-portrait"
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              width: 108,
              height: 122,
              marginTop: -40,
              borderRadius: 16,
              overflow: 'hidden',
              border: `2px solid ${speaking ? '#f2d57e' : profile.color}`,
              boxShadow: speaking
                ? `0 0 26px ${profile.color}aa, 0 12px 28px rgba(0,0,0,0.6)`
                : '0 12px 28px rgba(0,0,0,0.6)',
              background: '#140f0c',
              flexShrink: 0,
              position: 'relative',
            }}
          >
            <img
              src={profile.portraitUrl}
              alt={profile.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 14%',
                display: 'block',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                padding: '3px 0',
                background: 'linear-gradient(transparent, rgba(0,0,0,0.85))',
                textAlign: 'center',
                fontSize: 11,
                fontWeight: 800,
                color: '#fde68a',
              }}
            >
              {profile.name} · {profile.title.split(' · ')[0]}
            </div>
          </motion.div>

          {/* Cinematic Dialogue & Route Progress */}
          <div style={{ flex: 1, minWidth: 240 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span
                  style={{
                    padding: '2px 9px',
                    borderRadius: 999,
                    background: `${profile.color}38`,
                    border: `1px solid ${profile.color}`,
                    color: '#fde68a',
                    fontSize: 11,
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Sparkles size={11} /> {route.routeName}
                </span>
                <span style={{ fontSize: 12, color: 'rgba(245,232,212,0.82)', fontWeight: 700 }}>
                  {isAtriumBriefing ? '三维博物馆大厅 · 功能导览与路线启程' : `${stop.subtitle} · ${stop.title}`}
                </span>
              </div>

              {/* 5-Stop Interactive Stepper Dots */}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {route.stops.map((s, idx) => {
                  const active = !isAtriumBriefing && idx === safeIdx;
                  const past = !isAtriumBriefing && idx < safeIdx;
                  return (
                    <button
                      key={s.stepNumber}
                      type="button"
                      title={`第 ${idx + 1} 站：${s.title}`}
                      onClick={() => {
                        museumAudio.chime();
                        onGoToStop(idx, s.target);
                      }}
                      style={{
                        width: active ? 24 : 9,
                        height: 9,
                        borderRadius: 999,
                        border: 'none',
                        cursor: 'pointer',
                        background: active ? '#f2d57e' : past ? '#34d399' : 'rgba(255,255,255,0.24)',
                        transition: 'all 0.2s ease',
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div
              style={{
                fontSize: 14,
                lineHeight: 1.65,
                color: '#fff8ee',
                marginBottom: 8,
              }}
            >
              “{currentLine}”
            </div>

            {/* Bottom Micro Controls */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={handleReplay}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: speaking ? profile.color : 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(242,213,126,0.35)',
                    color: '#fff8ee',
                    fontSize: 11.2,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {speaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
                  {speaking ? '停止讲解' : '重听讲解'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    museumAudio.click();
                    setMinimized(true);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    padding: '4px 9px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    color: '#e7dac6',
                    fontSize: 11,
                    cursor: 'pointer',
                  }}
                >
                  <ChevronDown size={12} /> 收起字幕
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopGuideSpeech();
                    museumAudio.click();
                    onExitGuidedMode();
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    padding: '4px 9px',
                    borderRadius: 999,
                    background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: 'rgba(245,232,212,0.7)',
                    fontSize: 11,
                    cursor: 'pointer',
                  }}
                >
                  <X size={12} /> 切自由漫游
                </button>
              </div>

              {isAtriumBriefing ? (
                <button
                  type="button"
                  onClick={() => {
                    museumAudio.stamp();
                    onGoToStop(0, route.stops[0].target);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 18px',
                    borderRadius: 999,
                    background: 'linear-gradient(90deg, #9a3412, #b45309)',
                    border: '1px solid #f2d57e',
                    color: '#fff8ee',
                    fontSize: 12.8,
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: '0 6px 18px rgba(180,83,9,0.45)',
                  }}
                >
                  <Compass size={14} /> 跟 {profile.name} 出发第 1 站：{route.stops[0].title} <ArrowRight size={14} />
                </button>
              ) : !isLast ? (
                <button
                  type="button"
                  onClick={() => {
                    museumAudio.chime();
                    const nextStop = route.stops[safeIdx + 1];
                    onGoToStop(safeIdx + 1, nextStop.target);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 16px',
                    borderRadius: 999,
                    background: 'linear-gradient(90deg, #9a3412, #b45309)',
                    border: '1px solid #f2d57e',
                    color: '#fff8ee',
                    fontSize: 12.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: '0 6px 18px rgba(180,83,9,0.45)',
                  }}
                >
                  <Compass size={13} /> 跟随 {profile.name} 前往第 {safeIdx + 2} 站：{route.stops[safeIdx + 1].title} <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    museumAudio.stamp();
                    onFinishTour();
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 16px',
                    borderRadius: 999,
                    background: 'linear-gradient(90deg, #059669, #0f766e)',
                    border: '1px solid #6ee7b7',
                    color: '#fff8ee',
                    fontSize: 12.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  🎉 完成 {profile.name} 专属路线 · 领取毕业护照 <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
