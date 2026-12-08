import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, FileText, Search } from 'lucide-react';
import { CLASSIC_PAPERS, ClassicPaper, PAPER_TOPICS, PaperTopic } from '../data/papersData';
import { EXHIBITS, ExhibitId } from '../data/museumData';
import { PaperReaderModal } from './PaperReaderModal';
import { museumAudio } from '../engines/audio';

interface LiteratureArchiveViewProps {
  onBack: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
}

/**
 * Inspired directly by Dunhuang Digital Library Cave "藏经洞出土文献知见录"
 */
export const LiteratureArchiveView: React.FC<LiteratureArchiveViewProps> = ({
  onBack,
  onJumpExhibit,
}) => {
  const [tab, setTab] = useState<'catalog' | 'stats'>('catalog');
  const [topic, setTopic] = useState<PaperTopic | 'all'>('all');
  const [query, setQuery] = useState('');
  const [readingPaper, setReadingPaper] = useState<ClassicPaper | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CLASSIC_PAPERS.filter((p) => {
      if (topic !== 'all' && p.topic !== topic) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.titleZh.toLowerCase().includes(q) ||
        p.authors.toLowerCase().includes(q) ||
        p.venue.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q)
      );
    });
  }, [topic, query]);

  const topicStats = useMemo(() => {
    return PAPER_TOPICS.filter((t) => t.id !== 'all').map((t) => ({
      ...t,
      count: CLASSIC_PAPERS.filter((p) => p.topic === t.id).length,
    }));
  }, []);

  return (
    <div style={{ minHeight: 'calc(100vh - 60px)' }}>
      {/* Top Dunhuang Vermilion Textured Hero Banner */}
      <section
        className="vermilion-linen"
        style={{
          padding: '44px 24px 52px',
          textAlign: 'center',
          position: 'relative',
          borderBottom: '4px solid #d5ba88',
        }}
      >
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <div style={{ textAlign: 'left', marginBottom: 16 }}>
            <button
              onClick={() => {
                museumAudio.click();
                onBack();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,240,215,0.3)',
                color: '#fff6e8',
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={14} /> 返回博物馆大厅
            </button>
          </div>

          <h1 className="font-serif" style={{ margin: '0 0 14px', fontSize: 'clamp(28px, 4.2vw, 44px)', letterSpacing: '0.08em', color: '#fff8ee' }}>
            AI 失效典藏文献知见录
          </h1>
          <p style={{ margin: '0 auto 28px', maxWidth: 700, fontSize: 14.5, lineHeight: 1.8, color: 'rgba(255,244,228,0.86)' }}>
            本知见录系统收录人工智能涌现、幻觉、纠错、校准、对抗样本、算法偏见、越狱越权与模型坍塌领域的里程碑顶会论文与自主科研成果，如同博物馆典藏古籍文献，支持按编号、主题与关键词全文检索并直达对应互动展馆。
          </p>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 24,
              padding: '12px 32px',
              borderRadius: 12,
              background: 'rgba(0,0,0,0.18)',
              border: '1px solid rgba(255,235,200,0.28)',
            }}
          >
            <span className="font-serif" style={{ fontSize: 17, letterSpacing: '0.06em' }}>
              已收录经典文献总数
            </span>
            <span style={{ width: 1, height: 22, background: 'rgba(255,235,200,0.4)' }} />
            <span className="font-mono" style={{ fontSize: 28, fontWeight: 800, color: '#fde4b0' }}>
              {CLASSIC_PAPERS.length} <span style={{ fontSize: 14, fontWeight: 400 }}>(篇)</span>
            </span>
          </div>
        </div>
      </section>

      {/* Lower Parchment Archive Area */}
      <div className="museum-container" style={{ maxWidth: 1080, paddingTop: 30 }}>
        {/* Two-tone Pill Switcher (matching Image 3) */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
          <div style={{ display: 'inline-flex', borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(125,53,43,0.35)' }}>
            <button
              onClick={() => {
                museumAudio.click();
                setTab('catalog');
              }}
              style={{
                padding: '10px 30px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: 14,
                background: tab === 'catalog' ? '#7d352b' : '#b89674',
                color: '#fff8ee',
              }}
            >
              文献知见录
            </button>
            <button
              onClick={() => {
                museumAudio.click();
                setTab('stats');
              }}
              style={{
                padding: '10px 30px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: 14,
                background: tab === 'stats' ? '#7d352b' : '#b89674',
                color: '#fff8ee',
              }}
            >
              馆藏主题统计
            </button>
          </div>
        </div>

        {tab === 'catalog' ? (
          <>
            {/* Crisp White Search Bar */}
            <div
              style={{
                display: 'flex',
                maxWidth: 680,
                margin: '0 auto 20px',
                borderRadius: 10,
                overflow: 'hidden',
                boxShadow: '0 8px 24px rgba(45, 30, 18, 0.1)',
                border: '1px solid rgba(125,53,43,0.22)',
                background: '#ffffff',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', padding: '0 14px', color: '#847466' }}>
                <Search size={18} />
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="请输入文献编号（如 TL-DOC-001）、论文名、作者或关键词（如 纠错 / 涌现 / Nature）"
                style={{
                  flex: 1,
                  padding: '13px 6px',
                  border: 'none',
                  outline: 'none',
                  fontSize: 14.5,
                  color: '#241c16',
                  background: '#ffffff',
                }}
              />
              <button
                onClick={() => museumAudio.click()}
                style={{
                  padding: '0 26px',
                  border: 'none',
                  background: '#a6825c',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                }}
              >
                检索
              </button>
            </div>

            {/* Topic Pills */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
              {PAPER_TOPICS.map((t) => (
                <button
                  key={t.id}
                  className={`nav-pill ${topic === t.id ? 'active' : ''}`}
                  onClick={() => {
                    museumAudio.click();
                    setTopic(t.id);
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Paper Cards */}
            <div style={{ display: 'grid', gap: 14 }}>
              {filtered.map((p) => {
                const relEx = p.relatedExhibit ? EXHIBITS[p.relatedExhibit] : null;
                return (
                  <article
                    key={p.id}
                    className="vitrine-card"
                    style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="font-mono" style={{ fontSize: 11.5, fontWeight: 700, color: '#7d352b', padding: '2px 8px', borderRadius: 6, background: 'rgba(125,53,43,0.1)' }}>
                          {p.code}
                        </span>
                        <span className="museum-badge">{p.topicLabel}</span>
                        <span className="font-mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {p.venue} · {p.year} · {p.identifier}
                        </span>
                      </div>
                      {relEx && (
                        <button
                          onClick={() => {
                            museumAudio.chime();
                            onJumpExhibit(relEx.id);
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
                            gap: 4,
                          }}
                        >
                          <BookOpen size={13} /> 关联展馆：{relEx.number} {relEx.title} <ArrowRight size={13} />
                        </button>
                      )}
                    </div>

                    <h3 className="font-serif" style={{ margin: 0, fontSize: 19 }}>
                      {p.titleZh}
                    </h3>
                    <div className="font-mono" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      {p.title} — {p.authors}
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                      {p.summary}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 6, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                      <div style={{ fontSize: 13, color: '#7d352b', fontWeight: 600 }}>
                        ★ 核心启示：{p.keyFinding}
                      </div>
                      <button
                        className="btn-brass"
                        style={{ padding: '7px 15px', fontSize: 12.5 }}
                        onClick={() => {
                          museumAudio.chime();
                          setReadingPaper(p);
                        }}
                      >
                        <FileText size={13} /> 打开 PDF 阅览室（中英翻译 + AI 伴读）
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <div className="vitrine-panel" style={{ padding: 28 }}>
            <h2 className="font-serif" style={{ margin: '0 0 18px', fontSize: 22 }}>
              AI 失效典藏文献主题分布统计
            </h2>
            <div style={{ display: 'grid', gap: 14 }}>
              {topicStats.map((st) => (
                <div key={st.id} style={{ display: 'grid', gridTemplateColumns: '180px 1fr 60px', alignItems: 'center', gap: 12, fontSize: 14 }}>
                  <span style={{ fontWeight: 700 }}>{st.label}</span>
                  <div style={{ height: 14, borderRadius: 999, background: 'rgba(125,53,43,0.12)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${(st.count / Math.max(...topicStats.map((x) => x.count))) * 100}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #7d352b, #c99738)',
                        borderRadius: 999,
                      }}
                    />
                  </div>
                  <span className="font-mono" style={{ textAlign: 'right', fontWeight: 700, color: '#7d352b' }}>
                    {st.count} 篇
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {readingPaper && (
        <PaperReaderModal
          paper={readingPaper}
          onClose={() => setReadingPaper(null)}
          onJumpExhibit={onJumpExhibit}
        />
      )}
    </div>
  );
};
