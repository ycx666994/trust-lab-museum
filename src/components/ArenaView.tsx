import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Swords, XCircle } from 'lucide-react';
import { ARENA_QUESTIONS, ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface ArenaViewProps {
  onBack: () => void;
  onFinish: (score: number) => void;
  onSelectExhibit: (id: ExhibitId) => void;
}

export const ArenaView: React.FC<ArenaViewProps> = ({ onBack, onFinish, onSelectExhibit }) => {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<ExhibitId | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = ARENA_QUESTIONS[idx];

  const handleChoose = (exId: ExhibitId) => {
    if (picked) return;
    setPicked(exId);
    const correct = exId === q.correctExhibitId;
    if (correct) {
      museumAudio.chime();
      setScore((s) => s + 1);
    } else {
      museumAudio.alert();
    }
  };

  const next = () => {
    museumAudio.click();
    if (idx + 1 >= ARENA_QUESTIONS.length) {
      setDone(true);
      onFinish(score);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    museumAudio.click();
    setIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  return (
    <div className="museum-container" style={{ maxWidth: 880 }}>
      <div style={{ marginBottom: 20 }}>
        <button
          className="btn-glass"
          style={{ padding: '8px 15px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            onBack();
          }}
        >
          <ArrowLeft size={15} /> 返回中庭导览图
        </button>
      </div>

      {!done ? (
        <div className="vitrine-panel" style={{ padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#f59e0b', fontWeight: 700, fontSize: 13 }}>
              <Swords size={16} /> AI 鉴伪官实战挑战 · 第 {idx + 1} / {ARENA_QUESTIONS.length} 案
            </span>
            <span className="font-mono" style={{ fontSize: 13, color: '#34d399' }}>
              当前得分：{score}
            </span>
          </div>

          <h2 className="font-serif" style={{ margin: '0 0 12px', fontSize: 22, lineHeight: 1.55 }}>
            {q.scenario}
          </h2>
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: 'rgba(212, 175, 55, 0.08)',
              border: '1px solid rgba(212, 175, 55, 0.28)',
              fontSize: 13.5,
              color: '#f2d57e',
              marginBottom: 20,
            }}
          >
            现场线索：{q.clue}
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {q.options.map((opt) => {
              const isSelected = picked === opt.exhibitId;
              const isRight = opt.exhibitId === q.correctExhibitId;
              let border = 'rgba(255,255,255,0.12)';
              let bg = 'rgba(255,255,255,0.03)';
              if (picked) {
                if (isRight) {
                  border = '#34d399';
                  bg = 'rgba(52,211,153,0.12)';
                } else if (isSelected) {
                  border = '#ef4444';
                  bg = 'rgba(239,68,68,0.12)';
                }
              }
              return (
                <button
                  key={opt.exhibitId}
                  onClick={() => handleChoose(opt.exhibitId)}
                  style={{
                    textAlign: 'left',
                    padding: '14px 16px',
                    borderRadius: 12,
                    border: `1px solid ${border}`,
                    background: bg,
                    color: '#f8fafc',
                    cursor: picked ? 'default' : 'pointer',
                    fontSize: 15,
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{opt.label}</span>
                  {picked && isRight && <CheckCircle2 size={18} color="#34d399" />}
                  {picked && isSelected && !isRight && <XCircle size={18} color="#ef4444" />}
                </button>
              );
            })}
          </div>

          {picked && (
            <div style={{ marginTop: 20, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 14, color: '#e2e8f0', lineHeight: 1.65, marginBottom: 10 }}>
                {q.options.find((o) => o.exhibitId === picked)?.explanation}
              </div>
              <div style={{ fontSize: 13, color: '#34d399', marginBottom: 14 }}>
                推荐验真手段：{q.verificationTip}
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn-brass" onClick={next}>
                  {idx + 1 >= ARENA_QUESTIONS.length ? '查看最终评级 →' : '下一案 →'}
                </button>
                <button
                  className="btn-glass"
                  onClick={() => {
                    museumAudio.chime();
                    onSelectExhibit(q.correctExhibitId);
                  }}
                >
                  去对应展柜亲自复现
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="vitrine-panel" style={{ padding: 36, textAlign: 'center' }}>
          <div style={{ fontSize: 13, color: '#f2d57e', fontWeight: 700, letterSpacing: '0.12em' }}>
            CHALLENGE COMPLETE · 鉴伪官评级
          </div>
          <div className="font-mono" style={{ fontSize: 56, fontWeight: 800, color: '#34d399', margin: '12px 0' }}>
            {score} / {ARENA_QUESTIONS.length}
          </div>
          <h2 className="font-serif" style={{ margin: '0 0 12px', fontSize: 26 }}>
            {score >= 5 ? '首席可信 AI 审计官' : score >= 3 ? '资深 AI 失效侦探' : '见习防骗观察员'}
          </h2>
          <p style={{ color: '#cbd5e1', maxWidth: 520, margin: '0 auto 24px', lineHeight: 1.7 }}>
            你已经掌握了从真实事故中迅速定位 AI 失效机制并选用正确验证工具的能力。别忘了前往「审计护照」导出你的认证证书！
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn-brass" onClick={restart}>
              <RotateCcw size={15} /> 再测一次
            </button>
            <button className="btn-glass" onClick={onBack}>
              回到博物馆中庭
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
