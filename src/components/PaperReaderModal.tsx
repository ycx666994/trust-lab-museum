import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  ExternalLink,
  FileText,
  Printer,
  Send,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ClassicPaper } from '../data/papersData';
import { EXHIBITS, ExhibitId } from '../data/museumData';
import { buildPaperManuscript, queryPaperCompanion } from '../engines/paperCompanion';
import { museumAudio } from '../engines/audio';

interface PaperReaderModalProps {
  paper: ClassicPaper;
  onClose: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
}

type LangMode = 'bilingual' | 'zh' | 'en';

export const PaperReaderModal: React.FC<PaperReaderModalProps> = ({
  paper,
  onClose,
  onJumpExhibit,
}) => {
  const manuscript = useMemo(() => buildPaperManuscript(paper), [paper]);
  const [langMode, setLangMode] = useState<LangMode>('bilingual');
  const [zoom, setZoom] = useState<number>(100);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'agent'; text: string }[]>([
    {
      role: 'agent',
      text: `你好！我是《${paper.titleZh}》的专属伴读智能体。\n\n左侧是本论文的精排 PDF 阅览页（支持中英对照/纯中文翻译/导出 PDF）。阅读时哪里看不懂，可以直接点击左侧任意段落让我精讲，或在下方随时向我提问！`,
    },
  ]);

  const relEx = paper.relatedExhibit ? EXHIBITS[paper.relatedExhibit] : null;

  const askAgent = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    museumAudio.chime();
    const reply = queryPaperCompanion(paper, clean);
    setMessages((prev) => [...prev, { role: 'user', text: clean }, { role: 'agent', text: reply }]);
    setInput('');
  };

  const printAsPdf = () => {
    museumAudio.click();
    const w = window.open('', '_blank', 'width=900,height=1000');
    if (!w) return;
    const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${paper.code} - ${paper.titleZh}</title>
      <style>body{font-family:Georgia,'Songti SC',serif;max-width:780px;margin:40px auto;line-height:1.8;color:#1a1a1a;padding:0 24px;}
      h1{font-size:24px;margin-bottom:6px;} .meta{color:#555;font-size:13px;border-bottom:2px solid #7d352b;padding-bottom:12px;margin-bottom:24px;}
      h2{font-size:17px;color:#7d352b;margin-top:22px;} .en{color:#444;font-style:italic;font-size:13.5px;}
      .formula{background:#f7f3eb;padding:10px 14px;border-left:3px solid #7d352b;font-family:monospace;margin:12px 0;}
      </style></head><body>
      <div style="font-family:monospace;font-size:12px;color:#7d352b;">AI 失效博物馆 · 文献知见录馆藏精排 PDF | ${paper.code} | ${paper.identifier}</div>
      <h1>${paper.titleZh}</h1>
      <div class="meta"><strong>${paper.title}</strong><br/>${paper.authors} · ${paper.venue} (${paper.year})</div>
      ${manuscript.sections
        .map(
          (s) =>
            `<h2>${s.headingZh} / ${s.headingEn}</h2><p>${s.bodyZh}</p><p class="en">${s.bodyEn}</p>${
              s.formula ? `<div class="formula">${s.formula}</div>` : ''
            }`
        )
        .join('')}
      <script>window.onload=function(){window.print();}</script></body></html>`;
    w.document.write(html);
    w.document.close();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 98,
        background: 'rgba(18, 12, 8, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'grid',
        placeItems: 'center',
        padding: 14,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 1320,
          height: '90vh',
          borderRadius: 18,
          overflow: 'hidden',
          background: '#1e2026',
          border: '1.5px solid rgba(212, 175, 55, 0.45)',
          boxShadow: '0 28px 80px rgba(0,0,0,0.65)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Authentic PDF Viewer Top Toolbar */}
        <div
          className="vermilion-linen"
          style={{
            padding: '10px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            borderBottom: '2px solid #d5ba88',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={18} color="#fde4b0" />
            <span className="font-mono" style={{ fontSize: 12.5, fontWeight: 700, color: '#fde4b0' }}>
              {paper.code}.pdf
            </span>
            <span className="font-serif" style={{ fontSize: 15, fontWeight: 700 }}>
              {paper.titleZh}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {/* EN / ZH / Bilingual Switcher */}
            <div style={{ display: 'inline-flex', borderRadius: 999, overflow: 'hidden', border: '1px solid rgba(255,240,210,0.35)' }}>
              {[
                { id: 'bilingual' as LangMode, label: '中英对照' },
                { id: 'zh' as LangMode, label: '中文精译' },
                { id: 'en' as LangMode, label: '英文原文' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    museumAudio.click();
                    setLangMode(m.id);
                  }}
                  style={{
                    padding: '4px 11px',
                    border: 'none',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: langMode === m.id ? '#fde4b0' : 'transparent',
                    color: langMode === m.id ? '#4a1d17' : '#fff6e8',
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setZoom((z) => Math.max(85, z - 10))}
              title="缩小"
              style={{ background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff', borderRadius: 6, padding: '5px 7px', cursor: 'pointer' }}
            >
              <ZoomOut size={14} />
            </button>
            <span className="font-mono" style={{ fontSize: 11.5 }}>{zoom}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(125, z + 10))}
              title="放大"
              style={{ background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff', borderRadius: 6, padding: '5px 7px', cursor: 'pointer' }}
            >
              <ZoomIn size={14} />
            </button>

            <button
              onClick={printAsPdf}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 11px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,240,210,0.35)',
                color: '#fff8ee',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              <Printer size={13} /> 导出/打印 PDF
            </button>

            {manuscript.pdfUrl && (
              <a
                href={manuscript.pdfUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '5px 11px',
                  borderRadius: 999,
                  background: 'rgba(0,0,0,0.22)',
                  border: '1px solid rgba(255,240,210,0.3)',
                  color: '#fde4b0',
                  fontSize: 12,
                  textDecoration: 'none',
                }}
              >
                官方原版 PDF <ExternalLink size={12} />
              </a>
            )}

            <button
              onClick={onClose}
              aria-label="关闭论文阅览室"
              style={{ background: 'none', border: 'none', color: '#fff8ee', cursor: 'pointer', padding: 4 }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Split-Screen Body: Left PDF Paper Sheet + Right Dedicated Paper Companion Agent */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1.55fr) minmax(320px, 1fr)', overflow: 'hidden' }}>
          {/* LEFT: Authentic PDF Paper Document Viewport */}
          <div style={{ overflowY: 'auto', padding: '26px 28px', background: '#2b2e36' }}>
            <div
              style={{
                maxWidth: 780,
                margin: '0 auto',
                background: '#fdfbf7',
                color: '#1c1917',
                padding: '44px 48px',
                borderRadius: 4,
                boxShadow: '0 14px 42px rgba(0,0,0,0.45)',
                fontSize: `${zoom}%`,
                lineHeight: 1.78,
              }}
            >
              {/* Academic Journal Masthead */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderBottom: '2px solid #7d352b',
                  paddingBottom: 10,
                  marginBottom: 22,
                  fontSize: '0.75em',
                  fontFamily: 'monospace',
                  color: '#7d352b',
                }}
              >
                <span>{paper.venue} · {paper.year}</span>
                <span>{paper.identifier} · ARCHIVE {paper.code}</span>
              </div>

              {/* Paper Title & Authors */}
              <div style={{ textAlign: 'center', marginBottom: 26 }}>
                {(langMode === 'bilingual' || langMode === 'zh') && (
                  <h1 className="font-serif" style={{ margin: '0 0 8px', fontSize: '1.65em', lineHeight: 1.3, color: '#1a1410' }}>
                    {paper.titleZh}
                  </h1>
                )}
                {(langMode === 'bilingual' || langMode === 'en') && (
                  <div style={{ fontSize: '1.08em', fontWeight: 700, fontFamily: 'Georgia, serif', color: '#3f362f', marginBottom: 10 }}>
                    {paper.title}
                  </div>
                )}
                <div style={{ fontSize: '0.84em', color: '#6b5e54' }}>{paper.authors}</div>
              </div>

              {/* Paper Sections (Clickable to ask Companion Agent!) */}
              {manuscript.sections.map((sec) => (
                <section
                  key={sec.id}
                  onClick={() => askAgent(`帮我用通俗语言解释这段《${sec.headingZh}》的内容！`)}
                  title="点击此段落，让右侧伴读智能体为你逐句精讲"
                  style={{
                    marginBottom: 20,
                    padding: '10px 14px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    border: '1px solid transparent',
                    transition: 'background 0.15s ease, border-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(125, 53, 43, 0.045)';
                    e.currentTarget.style.borderColor = 'rgba(125, 53, 43, 0.22)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.borderColor = 'transparent';
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                    <h2 className="font-serif" style={{ margin: 0, fontSize: '1.12em', color: '#7d352b' }}>
                      {langMode === 'en' ? sec.headingEn : langMode === 'zh' ? sec.headingZh : `${sec.headingZh} · ${sec.headingEn}`}
                    </h2>
                    <span style={{ fontSize: '0.72em', color: '#a87a24', fontWeight: 600 }}>
                      点此让智能体讲解 →
                    </span>
                  </div>

                  {(langMode === 'bilingual' || langMode === 'zh') && (
                    <p style={{ margin: '0 0 8px', fontSize: '0.94em', color: '#26201b' }}>{sec.bodyZh}</p>
                  )}
                  {(langMode === 'bilingual' || langMode === 'en') && (
                    <p style={{ margin: 0, fontSize: '0.86em', fontFamily: 'Georgia, serif', color: '#574c44', fontStyle: langMode === 'bilingual' ? 'italic' : 'normal' }}>
                      {sec.bodyEn}
                    </p>
                  )}

                  {sec.formula && (
                    <div
                      className="font-mono"
                      style={{
                        marginTop: 10,
                        padding: '10px 14px',
                        borderRadius: 6,
                        background: '#f4ede0',
                        borderLeft: '3px solid #7d352b',
                        fontSize: '0.82em',
                        color: '#4a1d17',
                      }}
                    >
                      {sec.formula}
                    </div>
                  )}
                </section>
              ))}

              <div style={{ marginTop: 28, paddingTop: 12, borderTop: '1px solid #e2d8c7', fontSize: '0.75em', color: '#8a7a6c', display: 'flex', justifyContent: 'space-between' }}>
                <span>AI 失效博物馆 · 文献知见录精排版（离线可阅读）</span>
                <span>Page 1 / 1</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Dedicated Paper Companion Agent */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              background: '#f7f1e6',
              color: '#241c16',
              borderLeft: '2px solid #d5ba88',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '14px 16px', background: '#efe5d4', borderBottom: '1px solid rgba(125,53,43,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bot size={18} color="#7d352b" />
                <div>
                  <div className="font-serif" style={{ fontSize: 14.5, fontWeight: 900, color: '#5a251e' }}>
                    专属论文伴读智能体
                  </div>
                  <div style={{ fontSize: 11, color: '#7a6a5c' }}>
                    哪里看不懂就点左侧段落，或直接问我
                  </div>
                </div>
              </div>
              {relEx && (
                <button
                  onClick={() => {
                    museumAudio.chime();
                    onClose();
                    onJumpExhibit(relEx.id);
                  }}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 999,
                    background: '#7d352b',
                    color: '#fff8ee',
                    border: 'none',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  去展馆验证 <ArrowRight size={12} />
                </button>
              )}
            </div>

            {/* Chat Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '92%',
                    padding: '10px 13px',
                    borderRadius: m.role === 'user' ? '12px 12px 3px 12px' : '3px 12px 12px 12px',
                    background: m.role === 'user' ? '#7d352b' : '#ffffff',
                    color: m.role === 'user' ? '#fff8ee' : '#241c16',
                    border: m.role === 'user' ? 'none' : '1px solid rgba(125,53,43,0.16)',
                    fontSize: 13.5,
                    lineHeight: 1.68,
                    whiteSpace: 'pre-line',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  }}
                >
                  {m.text}
                </div>
              ))}
            </div>

            {/* Quick Companion Prompts + Input */}
            <div style={{ padding: 12, background: '#efe5d4', borderTop: '1px solid rgba(125,53,43,0.18)' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                {[
                  '💡 用大白话总结这篇论文',
                  '🔬 核心公式怎么理解？',
                  '⚠️ 现实中有哪些翻车案例？',
                  '🛡️ 普通人怎么用它防骗？',
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => askAgent(q)}
                    style={{
                      padding: '4px 9px',
                      borderRadius: 999,
                      background: '#ffffff',
                      border: '1px solid rgba(125,53,43,0.25)',
                      color: '#5a251e',
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  askAgent(input);
                }}
                style={{ display: 'flex', gap: 6 }}
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="问伴读智能体任何关于本论文的问题..."
                  style={{
                    flex: 1,
                    padding: '9px 12px',
                    borderRadius: 8,
                    border: '1px solid rgba(125,53,43,0.3)',
                    background: '#ffffff',
                    color: '#241c16',
                    fontSize: 13,
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  className="btn-brass"
                  style={{ padding: '8px 14px', borderRadius: 8, fontSize: 13 }}
                >
                  <Send size={14} />
                </button>
              </form>
              <div style={{ marginTop: 6, fontSize: 11, color: '#7a6a5c', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Sparkles size={11} color="#7d352b" /> 100% 本地离线伴读引擎 · 支持中英对照与 PDF 导出
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
