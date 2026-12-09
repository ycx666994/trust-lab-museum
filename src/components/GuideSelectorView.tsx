import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Feather,
  Rotate3D,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GUIDE_LIST, GUIDE_PROFILES, GuideSelection, speakGuideLine, stopGuideSpeech } from '../data/guidesData';
import { GuideAnimeStage } from './GuideAnimeStage';
import { museumAudio } from '../engines/audio';

interface GuideSelectorViewProps {
  currentGuide: GuideSelection;
  fromExterior: boolean;
  autoVoice: boolean;
  onToggleAutoVoice: () => void;
  onConfirmGuide: (guide: GuideSelection) => void;
  onBack: () => void;
}

/**
 * L0.5 Full-Viewport Ceremonial Reception Foyer (Exterior -> Guide Selection -> 3D Atrium)
 * Designed to fit cleanly in a single 1280×800 viewport with zero scrolling required.
 */
export const GuideSelectorView: React.FC<GuideSelectorViewProps> = ({
  currentGuide,
  fromExterior,
  autoVoice,
  onToggleAutoVoice,
  onConfirmGuide,
  onBack,
}) => {
  const [preview, setPreview] = useState<GuideSelection>(currentGuide);
  const [nodTick, setNodTick] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const activeProfile = preview === 'none' ? null : GUIDE_PROFILES[preview];

  // Auto-speak greeting whenever entering Foyer or switching guides (default ON)
  useEffect(() => {
    stopGuideSpeech();
    if (!autoVoice || preview === 'none') {
      setSpeaking(false);
      return;
    }
    const profile = GUIDE_PROFILES[preview];
    setSpeaking(true);
    speakGuideLine(profile.greetingLine, profile, () => setSpeaking(false), 'greeting');
    return () => {
      stopGuideSpeech();
    };
  }, [preview, autoVoice]);

  const handleSelectPreview = (id: GuideSelection) => {
    museumAudio.click();
    stopGuideSpeech();
    setSpeaking(false);
    setPreview(id);
    if (id !== 'none') setNodTick((n) => n + 1);
  };

  const handleTestVoice = () => {
    if (!activeProfile) return;
    if (speaking) {
      stopGuideSpeech();
      setSpeaking(false);
      return;
    }
    museumAudio.chime();
    setNodTick((n) => n + 1);
    setSpeaking(true);
    speakGuideLine(activeProfile.greetingLine, activeProfile, () => setSpeaking(false), 'greeting');
  };

  const handleConfirm = (choice: GuideSelection = preview) => {
    stopGuideSpeech();
    museumAudio.stamp();
    onConfirmGuide(choice);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 26px 22px',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Ceremonial Foyer Bar */}
      <header
        style={{
          maxWidth: 1220,
          width: '100%',
          margin: '0 auto 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <button
          className="btn-glass"
          style={{ padding: '7px 14px', fontSize: 13 }}
          onClick={() => {
            stopGuideSpeech();
            museumAudio.click();
            onBack();
          }}
        >
          <ArrowLeft size={15} /> {fromExterior ? '返回博物馆外观' : '返回三维大厅'}
        </button>

        {/* 3-Step Arrival Ritual Breadcrumb */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 16px',
            borderRadius: 999,
            background: 'var(--stage-panel)',
            border: '1px solid var(--border-brass)',
            fontSize: 12,
            color: 'var(--stage-sub)',
          }}
        >
          <span>01 外观广场</span>
          <span style={{ opacity: 0.4 }}>›</span>
          <strong style={{ color: '#7d352b' }}>02 择伴入馆</strong>
          <span style={{ opacity: 0.4 }}>›</span>
          <span>03 三维大厅</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            className={`nav-pill ${autoVoice ? 'active' : ''}`}
            style={{ padding: '7px 12px', fontSize: 12 }}
            onClick={() => {
              museumAudio.click();
              onToggleAutoVoice();
            }}
          >
            {autoVoice ? <Volume2 size={14} /> : <VolumeX size={14} />}
            {autoVoice ? '语音默认开' : '语音已静音'}
          </button>
          <button
            className="nav-pill"
            style={{ padding: '7px 14px', fontSize: 12.5 }}
            onClick={() => handleConfirm('none')}
          >
            🕊️ 跳过，不选导游直接进馆 →
          </button>
        </div>
      </header>

      {/* Main Centered 2-Column Foyer Stage */}
      <div
        style={{
          maxWidth: 1220,
          width: '100%',
          margin: '0 auto',
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'minmax(300px, 0.88fr) minmax(360px, 1.32fr)',
          gap: 20,
          alignItems: 'stretch',
        }}
      >
        {/* Left Column: Title + 4 Guides + Independent Silent Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            className="vitrine-panel"
            style={{ padding: '14px 18px', marginBottom: 2 }}
          >
            <div style={{ fontSize: 11, color: '#7d352b', fontWeight: 800, letterSpacing: '0.14em' }}>
              RECEPTION FOYER · 入馆迎宾前厅
            </div>
            <h1 className="font-serif" style={{ margin: '3px 0 3px', fontSize: 22, color: 'var(--stage-ink)' }}>
              择一良伴 · 选择你的专属导游
            </h1>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--stage-sub)', lineHeight: 1.5 }}>
              选定后将全程陪同迎宾、带路、离线答疑与喝彩；也可选择静默独自漫游。
            </p>
          </div>

          {GUIDE_LIST.map((g) => {
            const isPreview = preview === g.id;
            const isCurrent = !fromExterior && currentGuide === g.id;
            return (
              <button
                key={g.id}
                onClick={() => handleSelectPreview(g.id)}
                style={{
                  textAlign: 'left',
                  padding: '11px 14px',
                  borderRadius: 14,
                  cursor: 'pointer',
                  background: isPreview ? 'var(--stage-panel)' : 'var(--stage-panel-alt)',
                  border: `2px solid ${isPreview ? g.color : 'var(--stage-border)'}`,
                  boxShadow: isPreview ? `0 10px 24px ${g.color}22` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  transition: 'all 0.16s ease',
                  color: 'var(--stage-ink)',
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    flexShrink: 0,
                    overflow: 'hidden',
                    background: g.colorSoft,
                    border: `2px solid ${g.color}`,
                  }}
                >
                  <img
                    src={g.portraitUrl}
                    alt={g.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 15%',
                      display: 'block',
                    }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <strong className="font-serif" style={{ fontSize: 15.5 }}>
                      {g.name}{' '}
                      <span style={{ fontSize: 11, fontWeight: 600, color: g.color, opacity: 0.85 }}>
                        ({g.gender})
                      </span>
                    </strong>
                    {isCurrent && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--stage-ok-ink)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <CheckCircle2 size={12} /> 当前陪同
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: g.color, fontWeight: 700 }}>{g.title}</div>
                  <div style={{ fontSize: 11.4, color: 'var(--stage-sub)', marginTop: 1 }}>{g.audience}</div>
                </div>
              </button>
            );
          })}

          {/* Option 5: No Guide / Independent Silent Mode */}
          <button
            onClick={() => handleSelectPreview('none')}
            style={{
              textAlign: 'left',
              padding: '11px 14px',
              borderRadius: 14,
              cursor: 'pointer',
              background: preview === 'none' ? 'var(--stage-panel)' : 'var(--stage-panel-alt)',
              border: `2px dashed ${preview === 'none' ? '#7d352b' : 'var(--stage-border)'}`,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              color: 'var(--stage-ink)',
              transition: 'all 0.16s ease',
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                flexShrink: 0,
                background: 'rgba(148,163,184,0.14)',
                border: '1.5px solid var(--stage-border)',
                display: 'grid',
                placeItems: 'center',
                color: 'var(--stage-sub)',
              }}
            >
              <Feather size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <strong className="font-serif" style={{ fontSize: 14.8 }}>
                🕊️ 不选导游 · 独立静默漫游
              </strong>
              <div style={{ fontSize: 11.4, color: 'var(--stage-sub)', marginTop: 2 }}>
                隐藏所有伴随浮窗与气泡，100% 沉浸独享展馆空间。
              </div>
            </div>
          </button>
        </div>

        {/* Right Column: Jewel-Box 3D Pedestal Stage + Compact Dossier + Above-the-Fold CTA */}
        <motion.div
          key={preview}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="vitrine-panel"
          style={{
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          {activeProfile ? (
            <>
              {/* 2.5D Live2D-Lite Anime Character Showcase */}
              <div
                style={{
                  position: 'relative',
                  height: 300,
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: `radial-gradient(circle at 50% 38%, ${activeProfile.color}2e 0%, #161210 85%)`,
                  border: `1.5px solid ${activeProfile.color}66`,
                }}
              >
                <GuideAnimeStage persona={activeProfile.id} greetPulse={nodTick} />

                <div
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: 10,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: 'rgba(18, 14, 11, 0.72)',
                    border: '1px solid rgba(255,240,210,0.24)',
                    color: '#f5e6d0',
                    fontSize: 11,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <Rotate3D size={13} color="#fbbf24" /> 2.5D 视差动态立绘 · 移动鼠标互动
                </div>

                <button
                  onClick={handleTestVoice}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: 10,
                    padding: '5px 13px',
                    borderRadius: 999,
                    background: speaking ? activeProfile.color : 'rgba(18, 14, 11, 0.78)',
                    border: '1px solid rgba(242,213,126,0.58)',
                    color: '#fff8ee',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    boxShadow: speaking ? `0 0 18px ${activeProfile.color}99` : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {speaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  {speaking ? '正在播报 · 点击停止' : '试听专属声线'}
                </button>

                <div
                  style={{
                    position: 'absolute',
                    left: 12,
                    right: 12,
                    bottom: 10,
                    padding: '5px 12px',
                    borderRadius: 9,
                    background: 'rgba(18, 14, 11, 0.76)',
                    border: '1px solid rgba(255,240,210,0.16)',
                    color: '#e7dac6',
                    fontSize: 11.2,
                    textAlign: 'center',
                  }}
                >
                  2.5D 典藏立绘：{activeProfile.sculptureNote}
                </div>
              </div>

              {/* Greeting Line */}
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: activeProfile.colorSoft,
                  borderLeft: `4px solid ${activeProfile.color}`,
                  fontSize: 13.5,
                  lineHeight: 1.58,
                  color: 'var(--stage-ink)',
                }}
              >
                “{activeProfile.greetingLine}”
              </div>

              {/* Compact Bio + 4-Axis Capability Bars */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 16, alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="font-mono" style={{ fontSize: 10.5, color: activeProfile.color, fontWeight: 700 }}>
                      {activeProfile.englishName}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        padding: '1px 8px',
                        borderRadius: 999,
                        background: activeProfile.colorSoft,
                        color: activeProfile.color,
                        fontWeight: 700,
                      }}
                    >
                      🎙️ {activeProfile.voiceStyle}
                    </span>
                  </div>
                  <h2 className="font-serif" style={{ margin: '2px 0 5px', fontSize: 19.5, color: 'var(--stage-ink)' }}>
                    {activeProfile.name} · {activeProfile.title.split(' · ')[0]}
                  </h2>
                  <p style={{ margin: 0, fontSize: 12.6, lineHeight: 1.6, color: 'var(--stage-sub)' }}>
                    {activeProfile.bio}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {activeProfile.radar.map((r) => (
                    <div key={r.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 2 }}>
                        <span style={{ color: 'var(--stage-sub)', fontWeight: 600 }}>{r.label}</span>
                        <span className="font-mono" style={{ color: activeProfile.color, fontWeight: 700 }}>{r.score}</span>
                      </div>
                      <div style={{ height: 6, borderRadius: 999, background: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
                        <div style={{ width: `${r.score}%`, height: '100%', background: activeProfile.color, borderRadius: 999 }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Prominent Ceremonial Entry CTA */}
              <button
                className="btn-brass"
                style={{ width: '100%', padding: '13px 22px', fontSize: 15, justifyContent: 'center' }}
                onClick={() => handleConfirm(activeProfile.id)}
              >
                <Sparkles size={16} /> 携「{activeProfile.name}」步入三维博物馆大厅 <ArrowRight size={16} />
              </button>
            </>
          ) : (
            <div style={{ margin: 'auto', padding: '36px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: '50%',
                  background: 'var(--stage-panel-alt)',
                  border: '2px dashed var(--border-brass)',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#7d352b',
                }}
              >
                <Feather size={36} />
              </div>
              <h2 className="font-serif" style={{ margin: 0, fontSize: 24, color: 'var(--stage-ink)' }}>
                独立静默漫游模式
              </h2>
              <p style={{ margin: 0, maxWidth: 460, fontSize: 14, lineHeight: 1.75, color: 'var(--stage-sub)' }}>
                不带任何导游、不弹任何迎宾气泡，右下角保持完全留白。你可以按照自己的节奏细读每一块展牌、把玩每一台实验装置；若途中想找人同行，随时点击顶栏「选导游」即可请回任意一位导览员。
              </p>
              <button
                className="btn-brass"
                style={{ padding: '13px 28px', fontSize: 15, marginTop: 6 }}
                onClick={() => handleConfirm('none')}
              >
                确认静默 · 步入三维博物馆大厅 <ArrowRight size={16} />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
