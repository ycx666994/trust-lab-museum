import React, { useState } from 'react';
import { Eye, FileWarning, Search, Sparkles } from 'lucide-react';
import { ExhibitRelic } from '../data/relicData';
import { museumAudio } from '../engines/audio';

interface RelicVitrineCardProps {
  relic: ExhibitRelic;
  accent: string;
}

/**
 * Museum Artifact Vitrine ("镇馆之宝 · 事故证物复刻件")
 * Features a warm museum spotlight that follows the mouse cursor over the facsimile
 * and an interactive "显微镜揭秘破绽" button so visitors inspect before playing.
 */
export const RelicVitrineCard: React.FC<RelicVitrineCardProps> = ({ relic, accent }) => {
  const [spot, setSpot] = useState({ x: 50, y: 50, inside: false });
  const [revealed, setRevealed] = useState(false);

  return (
    <div
      style={{
        borderRadius: 16,
        overflow: 'hidden',
        border: '1.5px solid var(--border-brass)',
        background: 'var(--stage-panel)',
        marginBottom: 20,
      }}
    >
      {/* Top Brass Accession Header */}
      <div
        style={{
          padding: '10px 18px',
          background: 'linear-gradient(90deg, rgba(125,53,43,0.12), rgba(168,122,36,0.08))',
          borderBottom: '1px solid var(--stage-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileWarning size={15} color="#7d352b" />
          <span className="font-mono" style={{ fontSize: 11.5, fontWeight: 800, color: '#7d352b' }}>
            镇馆证物 · {relic.accessionCode}
          </span>
          <span style={{ fontSize: 11.5, color: 'var(--stage-sub)' }}>
            （数字复刻示意 · {relic.year}）
          </span>
        </div>
        <span style={{ fontSize: 11.5, color: 'var(--stage-sub)' }}>{relic.medium}</span>
      </div>

      {/* Interactive Dark-Velvet Spotlight Facsimile Stage */}
      <div
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setSpot({
            x: ((e.clientX - r.left) / Math.max(1, r.width)) * 100,
            y: ((e.clientY - r.top) / Math.max(1, r.height)) * 100,
            inside: true,
          });
        }}
        onMouseLeave={() => setSpot((s) => ({ ...s, inside: false }))}
        style={{
          position: 'relative',
          padding: '22px 24px',
          background: '#17120e',
          color: '#f5ead8',
          overflow: 'hidden',
        }}
      >
        {/* Dynamic Museum Spotlight following cursor */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: spot.inside
              ? `radial-gradient(circle 220px at ${spot.x}% ${spot.y}%, rgba(242, 213, 126, 0.2), rgba(16, 11, 8, 0.6) 72%)`
              : `radial-gradient(circle 280px at 50% 45%, rgba(242, 213, 126, 0.12), rgba(16, 11, 8, 0.55) 75%)`,
          }}
        />

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <strong className="font-serif" style={{ fontSize: 17, color: '#fde68a' }}>
              {relic.relicTitle}
            </strong>
            <span className="font-mono" style={{ fontSize: 10.5, color: 'rgba(245,230,208,0.68)' }}>
              {relic.facsimileHeader}
            </span>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: 12,
              background: 'rgba(255, 248, 238, 0.06)',
              border: `1px solid ${accent}55`,
              display: 'grid',
              gap: 8,
              fontFamily: relic.facsimileType === 'metric' ? 'var(--font-mono)' : 'inherit',
              fontSize: 13.5,
              lineHeight: 1.65,
            }}
          >
            {relic.facsimileBody.map((line, i) => (
              <div key={i} style={{ display: 'flex', gap: 8 }}>
                <span style={{ color: '#f2d57e', opacity: 0.75 }}>▸</span>
                <span>{line}</span>
              </div>
            ))}
          </div>

          {/* Interactive Forensic Reveal */}
          <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 11.5, color: 'rgba(245,230,208,0.65)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Search size={12} /> 移动鼠标以展柜聚光灯细看证物 · 出处：{relic.origin}
            </span>
            <button
              type="button"
              onClick={() => {
                museumAudio.chime();
                setRevealed((v) => !v);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 13px',
                borderRadius: 999,
                background: revealed ? '#7d352b' : 'rgba(242, 213, 126, 0.16)',
                border: '1px solid rgba(242, 213, 126, 0.55)',
                color: '#fff8ee',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Eye size={13} /> {revealed ? '收起法医破绽批注' : '揭开证物隐藏破绽'}
            </button>
          </div>

          {revealed && (
            <div
              style={{
                marginTop: 12,
                padding: '11px 14px',
                borderRadius: 10,
                background: 'rgba(180, 83, 9, 0.24)',
                borderLeft: '3.5px solid #f2d57e',
                fontSize: 13,
                lineHeight: 1.65,
                color: '#fef3c7',
              }}
            >
              <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                <Sparkles size={14} color="#fde68a" /> {relic.highlightedClue}
              </div>
              <div style={{ opacity: 0.9 }}>{relic.forensicNote}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
