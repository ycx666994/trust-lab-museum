import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ShieldAlert, CheckCircle2, ArrowRight, X } from 'lucide-react';
import { ICEBREAKER_ITEMS } from '../data/museum3Data';
import { ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';
import { recordLocalPreTest } from '../data/learningMetrics';
import { reportLearningMetric } from '../engines/cloudApi';

interface IcebreakerModalProps {
  onClose: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
}

export const IcebreakerModal: React.FC<IcebreakerModalProps> = ({ onClose, onJumpExhibit }) => {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<'trust' | 'doubt' | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const item = ICEBREAKER_ITEMS[step];

  const handleVote = (choice: 'trust' | 'doubt') => {
    if (picked) return;
    setPicked(choice);
    const correct = (choice === 'doubt') === item.isTrap;
    if (correct) {
      museumAudio.chime();
      setScore((s) => s + 1);
    } else {
      museumAudio.alert();
    }
  };

  const next = () => {
    museumAudio.click();
    if (step + 1 >= ICEBREAKER_ITEMS.length) {
      const pct = Math.round((score / ICEBREAKER_ITEMS.length) * 100);
      recordLocalPreTest(pct);
      reportLearningMetric('pre', pct);
      setFinished(true);
    } else {
      setStep((s) => s + 1);
      setPicked(null);
    }
  };

  const personaResult =
    score === 3
      ? { title: '人间清醒 · 防骗大师', badge: '3/3 全胜', desc: '你的直觉极准！直接去「AI 审讯法庭」把嘴硬 AI 拍到认错吧！', rec: 'm4' as ExhibitId }
      : score === 2
      ? { title: '半清醒侦探 · 偶有中招', badge: '2/3 识破', desc: '大部分套路骗不到你，但遇到“精确百分比”还是容易心软。推荐先逛「嘴硬 AI 医生诊所」。', rec: 'm6' as ExhibitId }
      : { title: '高危易骗体质 · 急需防骗免疫', badge: `${score}/3 识破`, desc: 'AI 的流利学术腔和精确数字最容易忽悠你！强烈建议先去「AI 翻车墓碑廊」和「AI 醉酒度调节器」排雷！', rec: 'm3' as ExhibitId };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(5, 7, 12, 0.84)',
        backdropFilter: 'blur(14px)',
        display: 'grid',
        placeItems: 'center',
        padding: 18,
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="30 秒入馆防骗盲测"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="vitrine-panel"
        style={{
          width: '100%',
          maxWidth: 660,
          padding: 28,
          position: 'relative',
          borderColor: 'rgba(212, 175, 55, 0.45)',
        }}
      >
        <button
          onClick={() => {
            museumAudio.click();
            onClose();
          }}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
            borderRadius: 999,
            padding: '5px 12px',
            fontSize: 12,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          跳过直接进馆 <X size={13} />
        </button>

        {!finished ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <span className="museum-badge" style={{ color: '#f2d57e', borderColor: 'rgba(212,175,55,0.4)' }}>
                <Sparkles size={12} /> 30 秒入馆热身 · 第 {step + 1} / {ICEBREAKER_ITEMS.length} 题
              </span>
              <span className="museum-badge">{item.tag}</span>
            </div>

            <h2 className="font-serif" style={{ margin: '0 0 14px', fontSize: 23 }}>
              测测你有多容易被 AI 骗？
            </h2>

            <div
              style={{
                padding: 18,
                borderRadius: 14,
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-subtle)',
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 12, color: 'var(--brass)', fontWeight: 700, marginBottom: 6 }}>
                {item.speaker} 说：
              </div>
              <div style={{ fontSize: 16, lineHeight: 1.75, fontWeight: 500 }}>{item.statement}</div>
            </div>

            <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 }}>{item.question}</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <button
                className="btn-glass"
                style={{
                  borderRadius: 12,
                  padding: '14px 12px',
                  fontSize: 15,
                  fontWeight: 700,
                  borderColor: picked === 'trust' ? (!item.isTrap ? '#34d399' : '#ef4444') : undefined,
                }}
                onClick={() => handleVote('trust')}
              >
                👍 听起来挺靠谱，我信！
              </button>
              <button
                className="btn-glass"
                style={{
                  borderRadius: 12,
                  padding: '14px 12px',
                  fontSize: 15,
                  fontWeight: 700,
                  borderColor: picked === 'doubt' ? (item.isTrap ? '#34d399' : '#ef4444') : undefined,
                }}
                onClick={() => handleVote('doubt')}
              >
                🤨 不对劲，我怀疑有坑！
              </button>
            </div>

            {picked && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  marginTop: 18,
                  padding: 16,
                  borderRadius: 12,
                  background: (picked === 'doubt') === item.isTrap ? 'rgba(52,211,153,0.12)' : 'rgba(239,68,68,0.12)',
                  border: `1px solid ${(picked === 'doubt') === item.isTrap ? 'rgba(52,211,153,0.4)' : 'rgba(239,68,68,0.4)'}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14.5, marginBottom: 6 }}>
                  {(picked === 'doubt') === item.isTrap ? (
                    <CheckCircle2 size={17} color="#34d399" />
                  ) : (
                    <ShieldAlert size={17} color="#f87171" />
                  )}
                  {item.revealTitle}
                </div>
                <p style={{ margin: '0 0 14px', fontSize: 13.5, lineHeight: 1.65, color: 'var(--text-secondary)' }}>
                  {item.revealDetail}
                </p>
                <button className="btn-brass" style={{ padding: '9px 18px', fontSize: 13.5 }} onClick={next}>
                  {step + 1 >= ICEBREAKER_ITEMS.length ? '查看我的防骗体质诊断 →' : '下一题 →'}
                </button>
              </motion.div>
            )}
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '10px 4px' }}>
            <span className="stamp-seal" style={{ fontSize: 12, marginBottom: 12 }}>
              入馆诊断完成 · {personaResult.badge}
            </span>
            <h2 className="font-serif" style={{ margin: '10px 0 10px', fontSize: 28 }}>
              你的防骗体质：{personaResult.title}
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--text-secondary)', maxWidth: 500, margin: '0 auto 24px' }}>
              {personaResult.desc}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                className="btn-brass"
                onClick={() => {
                  museumAudio.chime();
                  onClose();
                }}
              >
                正式推开博物馆大门 <ArrowRight size={16} />
              </button>
              <button
                className="btn-glass"
                onClick={() => {
                  museumAudio.chime();
                  onJumpExhibit(personaResult.rec);
                }}
              >
                直奔推荐展柜体验
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
