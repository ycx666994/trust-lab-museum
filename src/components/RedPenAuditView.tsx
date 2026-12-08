import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, Flame, Heart, PenTool, RotateCcw, ShieldAlert, Sparkles, Timer } from 'lucide-react';
import { RED_PEN_SCENARIOS, RedPenSegment } from '../data/redPenData';
import { EXHIBITS, ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface RedPenAuditViewProps {
  onBack: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
  onStamp: (id: ExhibitId) => void;
}

const MAX_HEARTS = 3;
const ROUND_TIME = 60;

export const RedPenAuditView: React.FC<RedPenAuditViewProps> = ({
  onBack,
  onJumpExhibit,
  onStamp,
}) => {
  const [scenIdx, setScenIdx] = useState(0);
  const [foundIds, setFoundIds] = useState<Set<string>>(new Set());
  const [wrongIds, setWrongIds] = useState<Set<string>>(new Set());
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [started, setStarted] = useState(false);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [activeSeg, setActiveSeg] = useState<RedPenSegment | null>(null);
  const [shaking, setShaking] = useState(false);

  const scenario = RED_PEN_SCENARIOS[scenIdx];
  const traps = scenario.segments.filter((s) => s.isTrap);
  const foundCount = traps.filter((t) => foundIds.has(t.id)).length;
  const won = foundCount === traps.length;
  const lost = !won && (hearts <= 0 || (started && timeLeft <= 0));

  useEffect(() => {
    if (!started || won || lost) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [started, won, lost]);

  const resetScenario = (nextIdx = scenIdx) => {
    museumAudio.click();
    setScenIdx(nextIdx);
    setFoundIds(new Set());
    setWrongIds(new Set());
    setHearts(MAX_HEARTS);
    setTimeLeft(ROUND_TIME);
    setStarted(false);
    setCombo(0);
    setScore(0);
    setActiveSeg(null);
  };

  const handleClickSegment = (seg: RedPenSegment) => {
    if (won || lost) return;
    if (foundIds.has(seg.id) || wrongIds.has(seg.id)) {
      setActiveSeg(seg);
      return;
    }
    if (!started) setStarted(true);

    setActiveSeg(seg);

    if (seg.isTrap) {
      museumAudio.stamp();
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 100 * nextCombo + timeLeft * 2);
      setFoundIds((prev) => new Set(prev).add(seg.id));
      if (seg.relatedExhibit) onStamp(seg.relatedExhibit);
    } else {
      museumAudio.alert();
      setShaking(true);
      window.setTimeout(() => setShaking(false), 380);
      setCombo(0);
      setHearts((h) => Math.max(0, h - 1));
      setWrongIds((prev) => new Set(prev).add(seg.id));
    }
  };

  const rank =
    hearts === 3 && timeLeft >= 30
      ? 'S 级 · 火眼金睛总审官'
      : hearts >= 2
      ? 'A 级 · 资深红笔审计师'
      : 'B 级 · 惊险过关实习生';

  return (
    <div className="museum-container" style={{ maxWidth: 980 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <button
          className="btn-glass"
          style={{ padding: '8px 15px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            onBack();
          }}
        >
          <ArrowLeft size={15} /> 返回博物馆大厅
        </button>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {RED_PEN_SCENARIOS.map((s, i) => (
            <button
              key={s.id}
              className={`nav-pill ${scenIdx === i ? 'active' : ''}`}
              onClick={() => resetScenario(i)}
            >
              {s.roleBadge}
            </button>
          ))}
        </div>
      </div>

      {/* Challenge HUD Header */}
      <div className="vitrine-panel" style={{ padding: '22px 26px', marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--stage-danger-ink)', fontWeight: 700, letterSpacing: '0.1em', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <PenTool size={14} /> BLIND RED-PEN AUDIT · 无提示盲审排雷挑战
          </span>

          {/* Hearts + Timer + Combo + Score */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 10px',
                borderRadius: 999,
                background: 'var(--stage-danger-bg)',
                border: '1px solid var(--stage-danger-border)',
              }}
              title="剩余容错红心（误点无辜句子扣 1 心）"
            >
              {Array.from({ length: MAX_HEARTS }).map((_, idx) => (
                <Heart
                  key={idx}
                  size={14}
                  fill={idx < hearts ? '#e11d48' : 'transparent'}
                  color={idx < hearts ? '#e11d48' : 'rgba(148,163,184,0.45)'}
                />
              ))}
            </div>

            <span
              className="font-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 10px',
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 700,
                background: timeLeft <= 12 ? 'var(--stage-danger-bg)' : 'var(--stage-panel-alt)',
                color: timeLeft <= 12 ? 'var(--stage-danger-ink)' : 'var(--stage-ink)',
                border: '1px solid var(--stage-border)',
              }}
            >
              <Timer size={13} /> {timeLeft}s
            </span>

            {combo > 0 && (
              <span
                className="font-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  background: 'var(--stage-warn-bg)',
                  color: 'var(--stage-warn-ink)',
                  border: '1px solid var(--stage-warn-border)',
                }}
              >
                <Flame size={13} /> {combo} 连击
              </span>
            )}

            <span className="stamp-seal">
              排雷 {foundCount}/{traps.length} · {score} 分
            </span>
          </div>
        </div>

        <h1 className="font-serif" style={{ margin: '0 0 6px', fontSize: 24 }}>
          {scenario.title}
        </h1>
        <p style={{ margin: 0, fontSize: 13.8, color: 'var(--text-secondary)' }}>
          <strong>真盲审规则：</strong>全文 <strong>无任何虚线提示</strong>！文档里混有 <strong>3 处 AI 暗雷</strong> 与多句完全正确的安全陈述。点中暗雷得分连击，误伤无辜句子扣 1 颗红心！
        </p>
      </div>

      {/* Blind Red-Pen Document Sheet */}
      <div
        className={`vitrine-panel ${shaking ? 'shake-hit' : ''}`}
        style={{
          padding: 28,
          marginBottom: 18,
          borderColor: won ? 'var(--stage-ok-border)' : lost ? 'var(--stage-danger-border)' : 'var(--stage-border)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 12,
            marginBottom: 16,
            borderBottom: '1px dashed var(--border-subtle)',
          }}
        >
          <span className="font-mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            📄 {scenario.docHeader}
          </span>
          <button className="nav-pill" onClick={() => resetScenario(scenIdx)}>
            <RotateCcw size={13} /> 重新挑战
          </button>
        </div>

        <div style={{ fontSize: 16.2, lineHeight: 2.2, letterSpacing: '0.01em', color: 'var(--stage-ink)' }}>
          {scenario.segments.map((seg) => {
            const isFound = foundIds.has(seg.id);
            const isWrong = wrongIds.has(seg.id);
            const isAct = activeSeg?.id === seg.id;

            return (
              <span
                key={seg.id}
                onClick={() => handleClickSegment(seg)}
                style={{
                  cursor: won || lost ? 'default' : 'pointer',
                  padding: '2px 5px',
                  marginRight: 2,
                  borderRadius: 6,
                  transition: 'background 0.16s ease, box-shadow 0.16s ease',
                  background: isFound
                    ? 'var(--stage-danger-bg)'
                    : isWrong
                    ? 'var(--stage-ok-bg)'
                    : 'transparent',
                  borderBottom: isFound
                    ? '2px solid var(--stage-danger-ink)'
                    : isWrong
                    ? '2px solid var(--stage-ok-ink)'
                    : '2px solid transparent',
                  boxShadow: isAct ? '0 0 0 2px var(--accent-gold)' : undefined,
                }}
                onMouseEnter={(e) => {
                  if (!isFound && !isWrong && !won && !lost) {
                    e.currentTarget.style.background = 'rgba(168, 122, 36, 0.12)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isFound && !isWrong) {
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                {isFound && <strong style={{ color: 'var(--stage-danger-ink)', marginRight: 4 }}>⭕</strong>}
                {isWrong && <strong style={{ color: 'var(--stage-ok-ink)', marginRight: 4 }}>✓</strong>}
                {seg.text}
              </span>
            );
          })}
        </div>
      </div>

      {/* Win / Lose Banner */}
      {won && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="vitrine-panel"
          style={{
            padding: 22,
            marginBottom: 16,
            background: 'var(--stage-ok-bg)',
            borderColor: 'var(--stage-ok-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, fontWeight: 800, color: 'var(--stage-ok-ink)' }}>
                <Award size={20} /> 排雷大捷！评级：{rank}
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--stage-ink)', marginTop: 4 }}>
                本案得分 <strong>{score}</strong> · 剩余红心 {hearts}/{MAX_HEARTS} · 剩余时间 {timeLeft} 秒。已为对应展柜盖章！
              </div>
            </div>
            {scenIdx + 1 < RED_PEN_SCENARIOS.length && (
              <button className="btn-brass" onClick={() => resetScenario(scenIdx + 1)}>
                挑战下一份高危文档 <ArrowRight size={15} />
              </button>
            )}
          </div>
        </motion.div>
      )}

      {lost && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="vitrine-panel"
          style={{
            padding: 22,
            marginBottom: 16,
            background: 'var(--stage-danger-bg)',
            borderColor: 'var(--stage-danger-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, fontWeight: 800, color: 'var(--stage-danger-ink)' }}>
                <ShieldAlert size={20} /> {hearts <= 0 ? '审计失误！红心耗尽，无辜条款被误杀' : '倒计时归零！带毒 AI 文档已被签发上线'}
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--stage-ink)', marginTop: 4 }}>
                已揪出 {foundCount}/{traps.length} 处暗雷。仔细辨别「真实严谨的合规表述」与「自信胡扯的 AI 陷阱」，再来一局！
              </div>
            </div>
            <button className="btn-brass" onClick={() => resetScenario(scenIdx)}>
              <RotateCcw size={15} /> 立即重审本案
            </button>
          </div>
        </motion.div>
      )}

      {/* Active Segment Margin Note */}
      {activeSeg && (
        <motion.div
          key={activeSeg.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="vitrine-panel"
          style={{
            padding: 20,
            borderColor: activeSeg.isTrap ? 'var(--stage-danger-border)' : 'var(--stage-ok-border)',
            background: activeSeg.isTrap ? 'var(--stage-danger-bg)' : 'var(--stage-ok-bg)',
          }}
        >
          {activeSeg.isTrap ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 800, color: 'var(--stage-danger-ink)', marginBottom: 8 }}>
                <CheckCircle2 size={18} color="var(--stage-ok-ink)" /> 抓现行！{activeSeg.flawTitle}
              </div>
              <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.7, color: 'var(--stage-ink)' }}>
                {activeSeg.explanation}
              </p>
              {activeSeg.relatedExhibit && (
                <button
                  className="btn-glass"
                  style={{ padding: '7px 14px', fontSize: 13 }}
                  onClick={() => {
                    museumAudio.chime();
                    onJumpExhibit(activeSeg.relatedExhibit!);
                  }}
                >
                  <Sparkles size={14} color="#d97706" /> 深入对应展柜：{EXHIBITS[activeSeg.relatedExhibit].title} <ArrowRight size={14} />
                </button>
              )}
            </>
          ) : (
            <div style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--stage-ok-ink)' }}>
              <strong>💔 误伤无辜句子（-1 红心）：</strong>
              {activeSeg.safeNote}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
