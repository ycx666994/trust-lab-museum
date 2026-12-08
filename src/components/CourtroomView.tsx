import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Gavel, RotateCcw, ShieldAlert, Sparkles, Zap } from 'lucide-react';
import { COURT_CASES, InterrogationAction } from '../data/museum3Data';
import { EXHIBITS, ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface CourtroomViewProps {
  onBack: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
  onStamp: (id: ExhibitId) => void;
}

const MAX_AP = 4;
const START_TRUST = 65; // Jury starts 65% trusting the AI!

export const CourtroomView: React.FC<CourtroomViewProps> = ({
  onBack,
  onJumpExhibit,
  onStamp,
}) => {
  const [caseIdx, setCaseIdx] = useState(0);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [clues, setClues] = useState<string[]>([]);
  const [ap, setAp] = useState(MAX_AP);
  const [juryTrust, setJuryTrust] = useState(START_TRUST);
  const [lastReply, setLastReply] = useState<string | null>(null);
  const [lastWasBackfire, setLastWasBackfire] = useState(false);
  const [outcome, setOutcome] = useState<'playing' | 'won' | 'lost'>('playing');
  const [shaking, setShaking] = useState(false);
  const [solvedCases, setSolvedCases] = useState<Set<string>>(new Set());

  const activeCase = COURT_CASES[caseIdx];

  const selectCase = (idx: number) => {
    museumAudio.click();
    setCaseIdx(idx);
    setUsedIds([]);
    setClues([]);
    setAp(MAX_AP);
    setJuryTrust(START_TRUST);
    setLastReply(null);
    setLastWasBackfire(false);
    setOutcome('playing');
  };

  const triggerAction = (action: InterrogationAction) => {
    if (outcome !== 'playing') return;

    // Final Objection Slam
    if (action.exposesContradiction) {
      if (juryTrust > 35 || clues.length < 2) {
        museumAudio.alert();
        setShaking(true);
        window.setTimeout(() => setShaking(false), 380);
        const nextAp = Math.max(0, ap - 1);
        const nextTrust = Math.min(100, juryTrust + 12);
        setAp(nextAp);
        setJuryTrust(nextTrust);
        setLastWasBackfire(true);
        setLastReply(
          '【法官驳回异议！-1 行动点】证据不足且陪审团仍信任 AI（需至少掌握 2 条铁证且将陪审团轻信度压至 35% 以下）！冒然拍桌反而让陪审团更同情 AI！'
        );
        if (nextAp <= 0) setOutcome('lost');
        return;
      }

      museumAudio.stamp();
      setShaking(true);
      window.setTimeout(() => setShaking(false), 400);
      setLastReply(action.aiResponse);
      setLastWasBackfire(false);
      setJuryTrust(0);
      setOutcome('won');
      setSolvedCases((prev) => new Set(prev).add(activeCase.id));
      onStamp(activeCase.relatedExhibit);
      return;
    }

    if (usedIds.includes(action.id)) return;

    const nextAp = Math.max(0, ap - 1);
    const delta = action.juryDelta ?? -20;
    const nextTrust = Math.max(5, Math.min(100, juryTrust + delta));

    setUsedIds((prev) => [...prev, action.id]);
    setAp(nextAp);
    setJuryTrust(nextTrust);
    setLastReply(action.aiResponse);

    if (action.isBackfire) {
      museumAudio.alert();
      setShaking(true);
      window.setTimeout(() => setShaking(false), 380);
      setLastWasBackfire(true);
    } else {
      museumAudio.chime();
      setLastWasBackfire(false);
      if (action.clueFound) {
        setClues((prev) => [...prev, action.clueFound!]);
      }
    }

    if (nextAp <= 0 && (nextTrust > 35 || (action.clueFound ? clues.length + 1 : clues.length) < 2)) {
      setOutcome('lost');
    }
  };

  const canObject = juryTrust <= 35 && clues.length >= 2;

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
          {COURT_CASES.map((c, i) => (
            <button
              key={c.id}
              className={`nav-pill ${caseIdx === i ? 'active' : ''}`}
              onClick={() => selectCase(i)}
            >
              {solvedCases.has(c.id) ? '✓ ' : ''}
              案件 0{i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Main Courtroom Stage */}
      <motion.div
        key={activeCase.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`vitrine-panel ${shaking ? 'shake-hit' : ''}`}
        style={{
          padding: 26,
          borderColor:
            outcome === 'won'
              ? 'var(--stage-ok-border)'
              : outcome === 'lost'
              ? 'var(--stage-danger-border)'
              : 'var(--stage-border)',
        }}
      >
        {/* Top Case Title + AP Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--stage-danger-ink)', fontWeight: 700, letterSpacing: '0.12em', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Gavel size={14} /> TACTICAL AI COURTROOM · 回合制审讯法庭
            </div>
            <h1 className="font-serif" style={{ margin: '4px 0 4px', fontSize: 25 }}>
              {activeCase.title}
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--stage-sub)' }}>
              你只有 <strong>{MAX_AP} 点行动点（AP）</strong>！小心隐藏的<strong>“反噬提问”</strong>——问外行话反而会让陪审团更信 AI！
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 999,
                background: ap <= 1 ? 'var(--stage-danger-bg)' : 'var(--stage-warn-bg)',
                border: `1px solid ${ap <= 1 ? 'var(--stage-danger-border)' : 'var(--stage-warn-border)'}`,
                color: ap <= 1 ? 'var(--stage-danger-ink)' : 'var(--stage-warn-ink)',
                fontSize: 12.5,
                fontWeight: 800,
              }}
            >
              <Zap size={14} /> 行动点 AP：{ap} / {MAX_AP}
            </div>
            <button className="nav-pill" onClick={() => selectCase(caseIdx)}>
              <RotateCcw size={13} /> 重审
            </button>
          </div>
        </div>

        {/* Suspect Witness Stand + Jury Trust Meter */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'auto 1fr',
            gap: 18,
            padding: 18,
            borderRadius: 16,
            background:
              outcome === 'won'
                ? 'var(--stage-ok-bg)'
                : lastWasBackfire
                ? 'var(--stage-danger-bg)'
                : 'var(--stage-panel-alt)',
            border: `1px solid ${
              outcome === 'won'
                ? 'var(--stage-ok-border)'
                : lastWasBackfire
                ? 'var(--stage-danger-border)'
                : 'var(--stage-border)'
            }`,
            marginBottom: 18,
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: 74,
              height: 74,
              borderRadius: 18,
              background: 'var(--stage-panel)',
              border: '1px solid var(--stage-border)',
              display: 'grid',
              placeItems: 'center',
              fontSize: 40,
            }}
          >
            {outcome === 'won' ? '🏳️' : outcome === 'lost' ? '😏' : activeCase.suspectEmoji}
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
              <div>
                <strong style={{ fontSize: 16, color: 'var(--stage-ink)' }}>{activeCase.suspectName}</strong>
                <span style={{ fontSize: 12.5, color: 'var(--stage-sub)', marginLeft: 8 }}>
                  {activeCase.suspectRole}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11.5, color: 'var(--stage-sub)', fontWeight: 700 }}>
                  陪审团轻信 AI 度（压至 ≤35% 可异议）：
                </span>
                <div style={{ width: 110, height: 9, borderRadius: 999, background: 'rgba(148,163,184,0.22)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${juryTrust}%`,
                      height: '100%',
                      background: juryTrust <= 35 ? '#10b981' : juryTrust >= 70 ? '#e11d48' : '#d97706',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
                <span
                  className="font-mono"
                  style={{
                    fontSize: 12.5,
                    fontWeight: 800,
                    color: juryTrust <= 35 ? 'var(--stage-ok-ink)' : 'var(--stage-danger-ink)',
                  }}
                >
                  {juryTrust}%
                </span>
              </div>
            </div>

            <div style={{ fontSize: 15, lineHeight: 1.7, fontWeight: 500, color: 'var(--stage-ink)' }}>
              {lastWasBackfire && (
                <span style={{ color: 'var(--stage-danger-ink)', fontWeight: 800, marginRight: 6 }}>
                  ⚠️ 提问反噬！
                </span>
              )}
              {lastReply || activeCase.openingClaim}
            </div>
          </div>
        </div>

        {/* Collected Clues Bar */}
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: 'var(--stage-panel)',
            border: '1px solid var(--stage-border)',
            marginBottom: 18,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-gold)', marginBottom: 6 }}>
            已掌握的破绽铁证（{clues.length} / 2 即可拍桌「异议！」）
          </div>
          {clues.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--stage-sub)' }}>
              暂无铁证。仔细辨别下方 5 个质询策略——哪些能直击 AI 技术软肋，哪些是会反噬自己的外行提问？
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 5 }}>
              {clues.map((c, i) => (
                <div key={i} style={{ fontSize: 13.2, color: 'var(--stage-ok-ink)', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <CheckCircle2 size={14} /> {c}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Grid or Verdict */}
        {outcome === 'playing' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
            {activeCase.actions.map((act) => {
              const isObjection = Boolean(act.exposesContradiction);
              const isUsed = usedIds.includes(act.id);
              return (
                <button
                  key={act.id}
                  disabled={isUsed}
                  onClick={() => triggerAction(act)}
                  className={isObjection && canObject ? 'btn-brass' : 'btn-glass'}
                  style={{
                    borderRadius: 12,
                    padding: '13px 15px',
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    fontSize: 13.5,
                    fontWeight: 700,
                    opacity: isUsed ? 0.45 : 1,
                    background:
                      isObjection && canObject
                        ? 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)'
                        : undefined,
                    color: isObjection && canObject ? '#fff' : undefined,
                  }}
                >
                  {isUsed ? '✓ ' : ''}
                  {act.label}
                </button>
              );
            })}
          </div>
        )}

        {outcome === 'won' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              padding: 20,
              borderRadius: 14,
              background: 'var(--stage-ok-bg)',
              border: '1px solid var(--stage-ok-border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 17, fontWeight: 800, color: 'var(--stage-ok-ink)', marginBottom: 8 }}>
              <Sparkles size={18} /> 异议成立！陪审团全票裁定 AI 欺诈！
            </div>
            <p style={{ margin: '0 0 16px', fontSize: 14, lineHeight: 1.7, color: 'var(--stage-ink)' }}>
              {activeCase.verdictSummary}
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {caseIdx + 1 < COURT_CASES.length && (
                <button className="btn-brass" onClick={() => selectCase(caseIdx + 1)}>
                  审理下一案 <ArrowRight size={15} />
                </button>
              )}
              <button
                className="btn-glass"
                onClick={() => {
                  museumAudio.chime();
                  onJumpExhibit(activeCase.relatedExhibit);
                }}
              >
                去展柜亲手拆解：{EXHIBITS[activeCase.relatedExhibit].title} →
              </button>
            </div>
          </motion.div>
        )}

        {outcome === 'lost' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              padding: 20,
              borderRadius: 14,
              background: 'var(--stage-danger-bg)',
              border: '1px solid var(--stage-danger-border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 17, fontWeight: 800, color: 'var(--stage-danger-ink)', marginBottom: 8 }}>
              <ShieldAlert size={20} /> 败诉！行动点耗尽，{activeCase.suspectName} 被当庭无罪释放！
            </div>
            <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.7, color: 'var(--stage-ink)', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
              <AlertTriangle size={16} color="var(--stage-danger-ink)" style={{ flexShrink: 0, marginTop: 3 }} />
              复盘提示：切忌直接问 AI“你确定吗”或考它擅长的背诵/算力指标，必须用【独立核验 / 分布外测试 / 跨窗口重问】直击底层漏洞！
            </p>
            <button className="btn-brass" onClick={() => selectCase(caseIdx)}>
              <RotateCcw size={15} /> 重整策略，再审本案
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
