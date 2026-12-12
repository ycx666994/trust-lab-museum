import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Bot, Globe, KeyRound, Loader2, Send, Sparkles, WifiOff, X } from 'lucide-react';
import { queryLocalRag, RagResponse } from '../engines/localRag';
import { askLiveRagLlm, LiveAiStatus, probeLiveAiStatus, UserLlmConfig } from '../engines/cloudApi';
import { ALLOWED_LLM_PROVIDERS } from '../engines/llmAllowlist';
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
  const [engineMode, setEngineMode] = useState<'offline' | 'live'>('offline');
  const [liveStatus, setLiveStatus] = useState<LiveAiStatus>({ available: false, provider: 'checking' });
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [userApiKey, setUserApiKey] = useState('');
  const [userBaseUrl, setUserBaseUrl] = useState('');
  const [userModel, setUserModel] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<{ q: string; res: RagResponse; modeTag?: string }[]>([
    {
      q: '你好，这座博物馆能帮我搞懂什么？',
      res: {
        answer:
          '你好！我是 **AI 失效博物馆 · 双模 RAG 智能馆长**。\n\n默认运行 **离线 Okapi BM25 检索（零 API 断网可用）**，并支持一键切换 **🌐 真实大模型增强 RAG**（由 Netlify AI Gateway 或自定义兼容接口实时生成解答）。我已索引全馆 **12 座主题展馆、24 篇顶会典藏论文、18 条识词释义与 12 宗真实翻车档案**，回答均附精确馆藏出处！',
        citations: [],
        suggestedQuestions: STARTER_QS.slice(0, 4),
      },
      modeTag: '⚡ 离线 BM25',
    },
  ]);

  useEffect(() => {
    let active = true;
    probeLiveAiStatus().then((st) => {
      if (active) setLiveStatus(st);
    });
    return () => {
      active = false;
    };
  }, []);

  const ask = async (qText: string) => {
    const q = qText.trim();
    if (!q || loading) return;
    museumAudio.chime();
    setInput('');
    const localRes = queryLocalRag(q);

    if (engineMode === 'offline') {
      setHistory((prev) => [...prev, { q, res: localRes, modeTag: '⚡ 离线 Okapi BM25' }]);
      return;
    }

    setLoading(true);
    const contextSnippets = [
      localRes.answer,
      ...localRes.citations.map((c) => `[${c.code}] ${c.title}: ${c.snippet}`),
    ];
    const userConfig: UserLlmConfig | undefined = userApiKey.trim()
      ? {
          apiKey: userApiKey.trim(),
          baseUrl: userBaseUrl.trim() || undefined,
          model: userModel.trim() || undefined,
        }
      : undefined;

    const liveRes = await askLiveRagLlm({ question: q, contextSnippets, userConfig });
    setLoading(false);

    if (liveRes.ok && liveRes.answer) {
      setHistory((prev) => [
        ...prev,
        {
          q,
          res: {
            answer: liveRes.answer!,
            citations: localRes.citations,
            suggestedQuestions: localRes.suggestedQuestions,
          },
          modeTag: `🌐 真实 LLM (${liveRes.model || 'Live'}) + BM25 溯源`,
        },
      ]);
    } else {
      setHistory((prev) => [
        ...prev,
        {
          q,
          res: {
            ...localRes,
            answer: `> ⚠️ ${liveRes.error || '实时大模型通道暂不可用'}，已自动平滑降级为离线 Okapi BM25 馆藏检索：\n\n${localRes.answer}`,
          },
          modeTag: '🟡 自动降级 · 离线 BM25',
        },
      ]);
    }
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
        role="dialog"
        aria-modal="true"
        aria-label="AI 博物馆智能问答助手"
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
                AI 博物馆智能问答助手（离线 BM25 / 真实 LLM 双模）
              </div>
              <div style={{ fontSize: 11.5, color: 'rgba(255,240,215,0.78)' }}>
                检索 12 展馆 × 24 篇文献 × 18 词条 · 回答均带馆藏溯源 · 断网自动降级
              </div>
            </div>
          </div>
          <button
            aria-label="关闭智能问答弹窗"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#fff8ee', cursor: 'pointer', padding: 4 }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Dual-Mode Engine Selector Strip */}
        <div
          style={{
            padding: '8px 18px',
            background: 'var(--bg-gallery)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            fontSize: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => { museumAudio.click(); setEngineMode('offline'); }}
              className={`nav-pill ${engineMode === 'offline' ? 'active' : ''}`}
              style={{ padding: '4px 10px', fontSize: 11.5 }}
            >
              <WifiOff size={12} /> 离线 Okapi BM25（默认秒回）
            </button>
            <button
              type="button"
              onClick={() => { museumAudio.click(); setEngineMode('live'); }}
              className={`nav-pill ${engineMode === 'live' ? 'active' : ''}`}
              style={{ padding: '4px 10px', fontSize: 11.5 }}
            >
              <Globe size={12} /> 真实大模型增强 RAG
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11.5, color: liveStatus.available ? '#15803d' : 'var(--text-muted)' }}>
              {liveStatus.available ? `🟢 云端通道就绪 (${liveStatus.provider})` : '🟡 静态环境（可填临时 Key）'}
            </span>
            {engineMode === 'live' && (
              <button
                type="button"
                onClick={() => setShowKeyPanel((v) => !v)}
                style={{
                  padding: '3px 8px',
                  borderRadius: 6,
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-card)',
                  color: 'var(--text-primary)',
                  fontSize: 11,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <KeyRound size={11} /> {showKeyPanel ? '收起配置' : '临时 API Key'}
              </button>
            )}
          </div>
        </div>

        {engineMode === 'live' && showKeyPanel && (
          <div
            style={{
              padding: '10px 18px',
              background: 'rgba(15, 23, 42, 0.04)',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: 8,
            }}
          >
            <input
              type="password"
              value={userApiKey}
              onChange={(e) => setUserApiKey(e.target.value)}
              placeholder="可选：临时 OpenAI 兼容 Key（仅存内存）"
              style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border-subtle)', fontSize: 12, background: 'var(--bg-card)', color: 'var(--text-primary)' }}
            />
            <select
              aria-label="选择受信任的模型服务商（SSRF 白名单）"
              value={userBaseUrl}
              onChange={(e) => setUserBaseUrl(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border-subtle)', fontSize: 12, background: 'var(--bg-card)', color: 'var(--text-primary)' }}
            >
              {ALLOWED_LLM_PROVIDERS.map((p) => (
                <option key={p.id} value={p.baseUrl}>
                  {p.label}
                </option>
              ))}
            </select>
            <input
              value={userModel}
              onChange={(e) => setUserModel(e.target.value)}
              placeholder="可选模型名 (默认 gpt-4o-mini)"
              style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border-subtle)', fontSize: 12, background: 'var(--bg-card)', color: 'var(--text-primary)' }}
            />
          </div>
        )}

        {/* Conversation Thread */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {history.map((turn, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ alignSelf: 'flex-end', maxWidth: '82%', padding: '9px 14px', borderRadius: '14px 14px 4px 14px', background: '#7d352b', color: '#fff8ee', fontSize: 14 }}>
                {turn.q}
              </div>

              <div style={{ alignSelf: 'flex-start', maxWidth: '94%', padding: 16, borderRadius: '4px 14px 14px 14px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', fontSize: 14, lineHeight: 1.75 }}>
                {turn.modeTag && (
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#7d352b', marginBottom: 6 }}>
                    {turn.modeTag}
                  </div>
                )}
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
            <button type="submit" disabled={loading} className="btn-brass" style={{ padding: '10px 18px', borderRadius: 10, opacity: loading ? 0.65 : 1 }}>
              {loading ? <Loader2 size={15} /> : <Send size={15} />} {loading ? '生成中…' : '提问'}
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
