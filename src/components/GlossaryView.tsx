import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Languages, RotateCw } from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { EXHIBITS, ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface GlossaryViewProps {
  onBack: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
}

/**
 * Inspired by Dunhuang "识文释字" — translates scary AI jargon into plain-Chinese flip cards
 */
export const GlossaryView: React.FC<GlossaryViewProps> = ({ onBack, onJumpExhibit }) => {
  const [flipped, setFlipped] = useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    museumAudio.click();
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="museum-container">
      <div style={{ marginBottom: 20 }}>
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
      </div>

      <div className="vitrine-panel" style={{ padding: '26px 28px', marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: '#7d352b', fontWeight: 700, letterSpacing: '0.12em', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <Languages size={15} /> 识词释义 · 致敬数字敦煌「识文释字」
        </div>
        <h1 className="font-serif" style={{ margin: '0 0 8px', fontSize: 'clamp(26px, 3.5vw, 36px)' }}>
          18 个吓人的 AI 学术黑话，一点翻面变大白话
        </h1>
        <p style={{ margin: 0, fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          看不懂“期望校准误差 ECE”“古德哈特定律”“模型坍塌”？点击任意卡片翻面，用生活比喻 + 搞笑例子 5 秒搞懂，再一键直达对应展馆！
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 16 }}>
        {GLOSSARY_TERMS.map((g) => {
          const isBack = flipped.has(g.id);
          const ex = EXHIBITS[g.relatedExhibit];
          return (
            <div
              key={g.id}
              onClick={() => toggle(g.id)}
              className="vitrine-card"
              style={{
                padding: 20,
                cursor: 'pointer',
                minHeight: 196,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: isBack ? 'rgba(125, 53, 43, 0.08)' : undefined,
                borderColor: isBack ? '#7d352b' : undefined,
              }}
            >
              {!isBack ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="museum-badge">{g.category}</span>
                    <span style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <RotateCw size={12} /> 点我翻面
                    </span>
                  </div>
                  <div style={{ textAlign: 'center', padding: '18px 0' }}>
                    <div className="font-serif" style={{ fontSize: 24, fontWeight: 900, marginBottom: 6 }}>
                      {g.term}
                    </div>
                    <div className="font-mono" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      {g.english}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: '#7d352b', textAlign: 'center', fontWeight: 600 }}>
                    点击翻译成大白话 →
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#7d352b', marginBottom: 6 }}>
                      大白话释义 · {g.term}
                    </div>
                    <div style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.6, marginBottom: 8 }}>
                      {g.plainMetaphor}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      🌰 例子：{g.funnyExample}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border-subtle)', marginTop: 10 }}>
                    <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>点击翻回正面</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        museumAudio.chime();
                        onJumpExhibit(g.relatedExhibit);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#7d352b',
                        fontWeight: 700,
                        fontSize: 12.5,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                      }}
                    >
                      去展馆：{ex.title} <ArrowRight size={13} />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
