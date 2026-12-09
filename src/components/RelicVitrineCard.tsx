import React, { useState } from 'react';
import { BookOpenCheck, ExternalLink, Eye, FileWarning, Search, Sparkles } from 'lucide-react';
import { ExhibitRelic } from '../data/relicData';
import type { PrimaryArchivalExcerpt } from '../data/provenance';
import { museumAudio } from '../engines/audio';

interface RelicVitrineCardProps {
  relic: ExhibitRelic;
  accent: string;
  primaryExcerpt?: PrimaryArchivalExcerpt;
  verifiedDate?: string;
  paperLabel?: string;
  defaultShowArchive?: boolean;
}

/**
 * Museum Artifact Vitrine ("镇馆证物 × 一手原始档案")
 * Combines a mouse-following museum spotlight over the incident facsimile
 * with verifiable primary-source archival excerpts (paper quote / court ruling / formula).
 */
export const RelicVitrineCard: React.FC<RelicVitrineCardProps> = ({
  relic,
  accent,
  primaryExcerpt,
  verifiedDate,
  paperLabel,
  defaultShowArchive = false,
}) => {
  const [spot, setSpot] = useState({ x: 50, y: 50, inside: false });
  const [revealed, setRevealed] = useState(false);
  const [showArchive, setShowArchive] = useState(defaultShowArchive);

  return (
    <div
      style={{
        borderRadius: 16,
        overflow: 'hidden',
        border: '1.5px solid var(--border-brass)',
        background: 'var(--stage-panel)',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <FileWarning size={15} color="#7d352b" />
          <span className="font-mono" style={{ fontSize: 11.5, fontWeight: 800, color: '#7d352b' }}>
            镇馆证物 · {relic.accessionCode}
          </span>
          <span style={{ fontSize: 11.5, color: 'var(--stage-sub)' }}>
            {relic.year} · {relic.medium}
          </span>
        </div>

        {primaryExcerpt && (
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setShowArchive((v) => !v);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 11px',
              borderRadius: 999,
              background: showArchive ? '#7d352b' : 'rgba(125,53,43,0.1)',
              border: '1px solid rgba(125,53,43,0.35)',
              color: showArchive ? '#fff8ee' : '#7d352b',
              fontSize: 11.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <BookOpenCheck size={13} />
            {showArchive ? '收起一手原始档案' : '查阅一手文献/原文摘录'}
          </button>
        )}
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
          padding: '20px 22px',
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
            <strong className="font-serif" style={{ fontSize: 16.5, color: '#fde68a' }}>
              {relic.relicTitle}
            </strong>
            <span className="font-mono" style={{ fontSize: 10.5, color: 'rgba(245,230,208,0.68)' }}>
              {relic.facsimileHeader}
            </span>
          </div>

          <div
            style={{
              padding: '13px 16px',
              borderRadius: 12,
              background: 'rgba(255, 248, 238, 0.06)',
              border: `1px solid ${accent}55`,
              display: 'grid',
              gap: 7,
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
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 11.5, color: 'rgba(245,230,208,0.68)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Search size={12} /> 移动鼠标细看证物 · 出处：{relic.origin}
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
                background: 'rgba(185, 28, 28, 0.24)',
                border: '1px solid rgba(248, 113, 113, 0.5)',
                fontSize: 13,
                lineHeight: 1.65,
                color: '#fee2e2',
              }}
            >
              <div style={{ fontWeight: 800, color: '#fca5a5', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                <Sparkles size={13} /> {relic.highlightedClue}
              </div>
              <div style={{ opacity: 0.92 }}>馆长法医注：{relic.forensicNote}</div>
            </div>
          )}
        </div>
      </div>

      {/* Authentic Primary-Source Archival Excerpt Panel */}
      {primaryExcerpt && (showArchive || defaultShowArchive) && (
        <div
          style={{
            padding: '16px 20px',
            background: 'var(--stage-panel-alt)',
            borderTop: '1px solid var(--stage-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#7d352b', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <BookOpenCheck size={14} /> 一手原始文献 / 实证档案摘录 · {primaryExcerpt.sourceTitle}
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 11.2, color: 'var(--stage-sub)' }}>
              {verifiedDate && <span className="font-mono">✓ 人工核验日期：{verifiedDate}</span>}
              <a
                href={primaryExcerpt.referenceUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  color: '#0f766e',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                {paperLabel || '查看原始出处'} <ExternalLink size={11} />
              </a>
            </div>
          </div>

          <blockquote
            style={{
              margin: 0,
              padding: '10px 14px',
              borderRadius: 10,
              background: 'var(--stage-panel)',
              borderLeft: `3.5px solid ${accent}`,
              fontSize: 12.8,
              lineHeight: 1.7,
              color: 'var(--stage-ink)',
              fontStyle: 'italic',
            }}
          >
            {primaryExcerpt.quote}
          </blockquote>

          <div
            className="font-mono"
            style={{
              padding: '8px 12px',
              borderRadius: 9,
              background: 'rgba(15, 118, 110, 0.08)',
              border: '1px solid rgba(15, 118, 110, 0.25)',
              fontSize: 12,
              color: 'var(--stage-ink)',
              lineHeight: 1.55,
            }}
          >
            <strong>核心公式 / 实证数据：</strong> {primaryExcerpt.formulaOrData}
          </div>
        </div>
      )}
    </div>
  );
};
