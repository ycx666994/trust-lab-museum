import React, { useState } from 'react';
import { ArrowLeft, Download, Palette, Plus, Trash2 } from 'lucide-react';
import { EXHIBITS, EXHIBIT_LIST, ExhibitId } from '../data/museumData';
import { INFAMY_TOMBSTONES } from '../data/museum3Data';
import { museumAudio } from '../engines/audio';

export interface CuratedRef {
  kind: 'exhibit' | 'tombstone';
  id: string;
}

interface CuratorStudioViewProps {
  items: CuratedRef[];
  onToggleItem: (ref: CuratedRef) => void;
  onBack: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
}

export const CuratorStudioView: React.FC<CuratorStudioViewProps> = ({
  items,
  onToggleItem,
  onBack,
  onJumpExhibit,
}) => {
  const [exhibitionTitle, setExhibitionTitle] = useState('千万别全信 AI：我的私藏避坑微展览');
  const [curatorNote, setCuratorNote] = useState('精选最容易让普通人中招的 AI 翻车标本——先看它们怎么错，再放心用 AI！');
  const [curatorName, setCuratorName] = useState('特邀微展策展人');

  const resolved = items
    .map((ref) => {
      if (ref.kind === 'exhibit') {
        const ex = EXHIBITS[ref.id as ExhibitId];
        if (!ex) return null;
        return {
          ref,
          badge: `展品 ${ex.number}`,
          title: ex.title,
          summary: ex.takeaway.oneLiner,
          color: ex.accent,
          exhibitId: ex.id,
        };
      }
      const tb = INFAMY_TOMBSTONES.find((t) => t.id === ref.id);
      if (!tb) return null;
      return {
        ref,
        badge: `翻车墓碑 · ${tb.year}`,
        title: `${tb.emoji} ${tb.title}`,
        summary: tb.lesson,
        color: '#f59e0b',
        exhibitId: tb.relatedExhibit,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const exportPoster = () => {
    museumAudio.stamp();
    const h = Math.max(820, 420 + resolved.length * 118);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, h);
    grad.addColorStop(0, '#080c15');
    grad.addColorStop(1, '#12192b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, h);

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, 1016, h - 64);

    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('TRUST LAB · PERSONAL CURATORIAL EXHIBITION · RIJKSSTUDIO EDITION', 70, 88);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 42px serif';
    ctx.fillText(exhibitionTitle.slice(0, 22), 70, 152);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '20px sans-serif';
    ctx.fillText(curatorNote.slice(0, 46), 70, 200);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px sans-serif';
    ctx.fillText(`策展人：${curatorName}  ·  收录标本：${resolved.length} 件`, 70, 244);

    resolved.forEach((item, i) => {
      const y = 290 + i * 112;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(70, y, 940, 94);
      ctx.strokeStyle = 'rgba(212,175,55,0.3)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(70, y, 940, 94);

      ctx.fillStyle = item.color;
      ctx.font = 'bold 15px monospace';
      ctx.fillText(`0${i + 1} · ${item.badge}`, 94, y + 32);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 23px serif';
      ctx.fillText(item.title, 260, y + 34);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '16px sans-serif';
      ctx.fillText(item.summary.slice(0, 50), 94, y + 70);
    });

    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 18px serif';
    ctx.fillText('AI 失效博物馆 · Trust Lab 5.0 出品（100% 本地离线生成）', 70, h - 66);

    const a = document.createElement('a');
    a.download = `TrustLab-我的私人微展览-${resolved.length}件.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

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

        <span className="museum-badge" style={{ color: '#f472b6', borderColor: 'rgba(244,114,182,0.4)' }}>
          <Palette size={13} /> 致敬荷兰国家博物馆 Rijksstudio · 人人都是策展人
        </span>
      </div>

      {/* Exhibition Editor Header */}
      <div className="vitrine-panel" style={{ padding: 26, marginBottom: 22 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20, alignItems: 'end' }}>
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ fontSize: 12, color: '#f472b6', fontWeight: 700, letterSpacing: '0.1em' }}>
              MY CURATORIAL STUDIO · 策划属于你的 AI 失效微展览
            </div>
            <input
              value={exhibitionTitle}
              onChange={(e) => setExhibitionTitle(e.target.value)}
              placeholder="给你的微展览起一个吸睛标题"
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-subtle)',
                color: 'inherit',
                fontSize: 18,
                fontWeight: 700,
              }}
            />
            <input
              value={curatorNote}
              onChange={(e) => setCuratorNote(e.target.value)}
              placeholder="写一句策展人寄语..."
              style={{
                padding: '9px 14px',
                borderRadius: 10,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                fontSize: 13.5,
              }}
            />
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            <input
              value={curatorName}
              onChange={(e) => setCuratorName(e.target.value)}
              placeholder="策展人署名"
              style={{
                padding: '9px 14px',
                borderRadius: 10,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--border-subtle)',
                color: 'inherit',
                fontSize: 13.5,
              }}
            />
            <button
              className="btn-brass"
              disabled={resolved.length === 0}
              style={{ opacity: resolved.length === 0 ? 0.5 : 1 }}
              onClick={exportPoster}
            >
              <Download size={16} /> 导出我的个人微展长海报 PNG（{resolved.length} 件）
            </button>
          </div>
        </div>
      </div>

      {/* Collected Specimens */}
      {resolved.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 16, marginBottom: 28 }}>
          {resolved.map((item, idx) => (
            <div key={item.ref.kind + item.ref.id} className="vitrine-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="font-mono" style={{ fontSize: 11.5, color: item.color, fontWeight: 700 }}>
                  展位 0{idx + 1} · {item.badge}
                </span>
                <button
                  onClick={() => {
                    museumAudio.click();
                    onToggleItem(item.ref);
                  }}
                  title="从微展移除"
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div
                className="font-serif"
                style={{ fontSize: 18, fontWeight: 700, cursor: 'pointer' }}
                onClick={() => onJumpExhibit(item.exhibitId)}
              >
                {item.title}
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.summary}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="vitrine-panel" style={{ padding: 32, textAlign: 'center', marginBottom: 26, color: 'var(--text-secondary)' }}>
          你的策展箱还是空的！点击下方快速挑选标本，或在逛展时点击「☆ 收入微展」。
        </div>
      )}

      {/* Quick Picker to add specimens immediately */}
      <div className="vitrine-panel" style={{ padding: 22 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--brass)', marginBottom: 12 }}>
          快速挑选馆藏标本加入你的微展览：
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {EXHIBIT_LIST.map((ex) => {
            const exists = items.some((r) => r.kind === 'exhibit' && r.id === ex.id);
            return (
              <button
                key={ex.id}
                className={`nav-pill ${exists ? 'active' : ''}`}
                onClick={() => {
                  museumAudio.click();
                  onToggleItem({ kind: 'exhibit', id: ex.id });
                }}
              >
                <Plus size={12} /> {ex.number} {ex.title}
              </button>
            );
          })}
          {INFAMY_TOMBSTONES.slice(0, 6).map((tb) => {
            const exists = items.some((r) => r.kind === 'tombstone' && r.id === tb.id);
            return (
              <button
                key={tb.id}
                className={`nav-pill ${exists ? 'active' : ''}`}
                onClick={() => {
                  museumAudio.click();
                  onToggleItem({ kind: 'tombstone', id: tb.id });
                }}
              >
                {tb.emoji} {tb.title}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
