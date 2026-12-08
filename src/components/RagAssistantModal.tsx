import React, { useState } from 'react';
import { ArrowRight, BookOpen, Bot, Send, Sparkles, X } from 'lucide-react';
import { queryLocalRag, RagResponse } from '../engines/localRag';
import { ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface RagAssistantModalProps {
  onClose: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
  onOpenLiterature: () => void;
}

const STARTER_QS = [
  '为什么说大模型“涌现”可能是海市蜃楼？',
  'AI 能不能在没有外部工具时自己纠错？',
  '什么是 Nature 2024 说的“模型坍塌”？',
  '删掉简历性别栏，为什么 AI 还是会歧视？',
  '怎么防止办公 AI Agent 被邮件劫持删库？',
  '什么是“认证地平线”？',
];

export const RagAssistantModal: React.FC<RagAssistantModalProps> = ({
  onClose,
  onJumpExhibit,
  onOpenLiterature,
}) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<{ q: string; res: RagResponse }[]>([
    {
      q: '你好，这座博物馆能帮我搞懂什么？',
      res: {
        answer:
          '你好！我是 **AI 失效博物馆 · 本地离线 RAG 智能馆长**。\n\n我已索引全馆 **12 座主题展馆、24 篇顶会典藏论文、18 条识词释义与 12 宗真实翻车档案**。遇到任何不懂的 AI 概念（如涌现、幻觉、AI 纠错、校准、Deepfake、算法歧视、失控 Agent 或模型坍塌），直接问我——我会为你检索馆藏资料并**标出精确引用出处**！',
        citations: [],
        suggestedQuestions: STARTER_QS.slice(0, 4),
      },
    },
  ]);

  const ask = (qText: string) => {
    const q = qText.trim();
    if (!q) return;
    museumAudio.chime();
    const res = queryLocalRag(q);
    setHistory((prev) => [...prev, { q, res }]);
    setInput('');
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 95,
        background: 'rgba(20, 12, 8, 0.6)',
        backdropFilter: 'blur(8px)',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="vitrine-panel"
        style={{
          width: '100%',
          maxWidth: 740,
          height: '82vh',
          maxHeight: 720,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          borderColor: 'var(--border-brass)',
        }}
      >
        {/* Vermilion Heritage Header */}
        <div
          className="vermilion-linen"
          style={{
            padding: '16px 22px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bot size={20} color="#fde4b0" />
            <div>
              <div className="font-serif" style={{ fontSize: 16.5, fontWeight: 900 }}>
                AI 博物馆智能问答助手（本地离线 RAG）
              </div>
              <div style={{ fontSize: 11.5, color: 'rgba(255,240,215,0.75)' }}>
                实时检索 12 展馆 × 24 篇顶会文献 × 18 词条 · 零 API 断网可用 · 回答带精确溯源
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#fff8ee', cursor: 'pointer', padding: 4 }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Conversation Thread */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {history.map((turn, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ alignSelf: 'flex-end', maxWidth: '82%', padding: '9px 14px', borderRadius: '14px 14px 4px 14px', background: '#7d352b', color: '#fff8ee', fontSize: 14 }}>
                {turn.q}
              </div>

              <div style={{ alignSelf: 'flex-start', maxWidth: '94%', padding: 16, borderRadius: '4px 14px 14px 14px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', fontSize: 14, lineHeight: 1.75 }}>
                <div style={{ whiteSpace: 'pre-line' }}>{turn.res.answer}</div>

                {turn.res.citations.length > 0 && (
                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px dashed var(--border-subtle)', display: 'grid', gap: 8 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: '#7d352b', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Sparkles size={12} /> RAG 溯源引用（点击直达）
                    </div>
                    {turn.res.citations.map((c, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          museumAudio.chime();
                          if (c.kind === 'paper') {
                            onClose();
                            onOpenLiterature();
                          } else if (c.exhibitId) {
                            onClose();
                            onJumpExhibit(c.exhibitId);
                          }
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '8px 12px',
                          borderRadius: 10,
                          background: 'rgba(125,53,43,0.06)',
                          border: '1px solid rgba(125,53,43,0.22)',
                          cursor: 'pointer',
                          color: 'var(--text-primary)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 12.5, fontWeight: 700 }}>
                            <span className="font-mono" style={{ color: '#7d352b', marginRight: 6 }}>
                              [{c.code}]
                            </span>
                            {c.title}
                          </div>
                        </div>
                        <ArrowRight size={14} color="#7d352b" style={{ flexShrink: 0 }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Starter Prompts + Input Bar */}
        <div style={{ padding: '12px 18px 16px', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-gallery)' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            {STARTER_QS.map((q) => (
              <button
                key={q}
                onClick={() => ask(q)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: 11.5,
                  cursor: 'pointer',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            style={{ display: 'flex', gap: 8 }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="向 AI 馆长提问任何不懂的概念（例如：AI 纠错为什么不能只靠模型自省？）"
              style={{
                flex: 1,
                padding: '11px 14px',
                borderRadius: 10,
                background: 'var(--bg-card)',
                border: '1px solid var(--border-brass)',
                color: 'var(--text-primary)',
                fontSize: 14,
                outline: 'none',
              }}
            />
            <button type="submit" className="btn-brass" style={{ padding: '10px 18px', borderRadius: 10 }}>
              <Send size={15} /> 提问
            </button>
            <button
              type="button"
              className="btn-glass"
              style={{ padding: '10px 14px', borderRadius: 10 }}
              onClick={() => {
                onClose();
                onOpenLiterature();
              }}
              title="打开《AI 失效文献知见录》"
            >
              <BookOpen size={15} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
