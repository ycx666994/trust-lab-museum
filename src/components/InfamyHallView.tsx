import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Flame, Trophy } from 'lucide-react';
import { INFAMY_TOMBSTONES, InfamyCategory } from '../data/museum3Data';
import { EXHIBITS, ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface InfamyHallViewProps {
  onBack: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
}

const CATEGORIES: { id: InfamyCategory; label: string }[] = [
  { id: 'all', label: '全部 12 宗名场面' },
  { id: 'life', label: '🍕 日常生活' },
  { id: 'law', label: '⚖️ 法律金融' },
  { id: 'work', label: '🔐 安全越狱' },
  { id: 'auto', label: '🚗 视觉感知' },
  { id: 'science', label: '🧪 科研算法' },
];

export const InfamyHallView: React.FC<InfamyHallViewProps> = ({ onBack, onJumpExhibit }) => {
  const [cat, setCat] = useState<InfamyCategory>('all');
  const [litIds, setLitIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem('trustlab.v3.candles');
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore
    }
    return new Set();
  });

  const toggleCandle = (id: string) => {
    museumAudio.chime();
    setLitIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem('trustlab.v3.candles', JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filtered =
    cat === 'all' ? INFAMY_TOMBSTONES : INFAMY_TOMBSTONES.filter((t) => t.category === cat);

  // Top voted tombstone
  const topTomb = [...INFAMY_TOMBSTONES].sort(
    (a, b) =>
      b.baseCandles + (litIds.has(b.id) ? 1 : 0) - (a.baseCandles + (litIds.has(a.id) ? 1 : 0))
  )[0];

  return (
    <div className="museum-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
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

        <div className="museum-badge" style={{ color: '#fbbf24', borderColor: 'rgba(245, 158, 11, 0.35)' }}>
          <Trophy size={13} /> 当前最离谱榜首：{topTomb.emoji} {topTomb.title}
        </div>
      </div>

      {/* Header */}
      <div className="vitrine-panel" style={{ padding: '28px 30px', marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: '#f59e0b', fontWeight: 700, letterSpacing: '0.12em', marginBottom: 6 }}>
          HALL OF INFAMY · AI 翻车墓碑廊
        </div>
        <h1 className="font-serif" style={{ margin: '0 0 10px', fontSize: 'clamp(26px, 3.6vw, 38px)' }}>
          人类史上最离谱的 12 次 AI 社死名场面
        </h1>
        <p style={{ margin: '0 0 18px', fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 760 }}>
          不需要任何算法基础——给披萨涂胶水、强加 260 块培根、把满月当黄灯……每一座“墓碑”都是一次真实发生过的翻车事故。为你觉得最离谱的事故点亮蜡烛，也可以一键跳进对应展柜亲手复现！
        </p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              className={`nav-pill ${cat === c.id ? 'active' : ''}`}
              onClick={() => {
                museumAudio.click();
                setCat(c.id);
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tombstone Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: 18 }}>
        {filtered.map((item, idx) => {
          const isLit = litIds.has(item.id);
          const count = item.baseCandles + (isLit ? 1 : 0);
          const relEx = EXHIBITS[item.relatedExhibit];

          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
              className="vitrine-card"
              style={{
                padding: 22,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                borderColor: isLit ? 'rgba(245, 158, 11, 0.5)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="font-mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  R.I.P · {item.year} · {item.categoryLabel}
                </span>
                <span style={{ fontSize: 28 }}>{item.emoji}</span>
              </div>

              <h3 className="font-serif" style={{ margin: 0, fontSize: 20, lineHeight: 1.35 }}>
                {item.title}
              </h3>

              <blockquote
                style={{
                  margin: 0,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(245, 158, 11, 0.08)',
                  borderLeft: '3px solid #f59e0b',
                  fontSize: 13.5,
                  fontStyle: 'italic',
                  color: 'var(--brass-bright)',
                  lineHeight: 1.55,
                }}
              >
                {item.epitaph}
              </blockquote>

              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: 'var(--text-secondary)' }}>
                {item.story}
              </p>

              <div
                style={{
                  padding: '9px 12px',
                  borderRadius: 10,
                  background: 'rgba(52, 211, 153, 0.07)',
                  border: '1px solid rgba(52, 211, 153, 0.22)',
                  fontSize: 12.5,
                  lineHeight: 1.55,
                }}
              >
                <strong style={{ color: '#34d399' }}>一句话教训：</strong>
                {item.lesson}
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: 10,
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <button
                  onClick={() => toggleCandle(item.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 999,
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: isLit ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${isLit ? '#f59e0b' : 'var(--border-subtle)'}`,
                    color: isLit ? '#f59e0b' : 'var(--text-secondary)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Flame size={14} color={isLit ? '#f59e0b' : undefined} />
                  {isLit ? '已点蜡烛' : '点蜡致哀'} · {count}
                </button>

                <button
                  onClick={() => {
                    museumAudio.chime();
                    onJumpExhibit(item.relatedExhibit);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: relEx.accent,
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  拆解原理：{relEx.title} <ArrowRight size={13} />
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
};
