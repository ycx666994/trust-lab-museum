import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Eye, Search, Sparkles } from 'lucide-react';
import {
  computeChinchillaCurve,
  computeCliffRatio,
  MetricKind,
  MIRAGE_DETECTIVE_CASES,
} from '../engines/emergenceMetric';
import { useExhibitDepth } from '../components/ExhibitShell';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const METRIC_OPTIONS: { id: MetricKind; label: string; desc: string; color: string }[] = [
  { id: 'token_prob', label: '逐词连续概率 p', desc: '平滑底层真实能力，无扭曲', color: '#34d399' },
  { id: 'brier', label: '连续 Brier 分数', desc: '连续代理指标，平滑可预测', color: '#38bdf8' },
  { id: 'exact_match', label: '严苛 Exact Match (p^k)', desc: 'k 步全对才给分，人为制造假悬崖', color: '#f59e0b' },
  { id: 'threshold_cliff', label: '及格线硬截断 (0/1)', desc: '最剧烈的非线性尺子魔术', color: '#f87171' },
];

export const ExhibitM1Mirage: React.FC<Props> = ({ onComplete }) => {
  const depth = useExhibitDepth();

  const [tab, setTab] = useState<'lens' | 'detective'>('lens');
  const [metric, setMetric] = useState<MetricKind>('exact_match');
  const [seqK, setSeqK] = useState<number>(8);

  // 3-Round Mirage Detective Challenge
  const [caseIdx, setCaseIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const pts = useMemo(() => computeChinchillaCurve({ seqLengthK: seqK }), [seqK]);

  const activeValues = useMemo(
    () =>
      pts.map((p) =>
        metric === 'token_prob'
          ? p.tokenProb
          : metric === 'brier'
          ? p.brierScore
          : metric === 'exact_match'
          ? p.exactMatch
          : p.thresholdCliff,
      ),
    [pts, metric],
  );

  const smoothValues = useMemo(() => pts.map((p) => p.tokenProb), [pts]);
  const cliffRatio = useMemo(() => computeCliffRatio(activeValues), [activeValues]);
  const activeMeta = METRIC_OPTIONS.find((m) => m.id === metric) || METRIC_OPTIONS[0];

  // Build crisp SVG curve helper
  const buildPath = (vals: number[], w = 480, h = 210) => {
    const padL = 34;
    const padR = 14;
    const padT = 18;
    const padB = 28;
    const pw = w - padL - padR;
    const ph = h - padT - padB;
    return vals
      .map((v, i) => {
        const x = padL + (i / Math.max(1, vals.length - 1)) * pw;
        const y = padT + ph - Math.max(0, Math.min(1, v)) * ph;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const activeCase = MIRAGE_DETECTIVE_CASES[caseIdx];
  const solvedCount = Object.values(answers).filter(Boolean).length;

  const submitVerdict = (guessIsMirage: boolean) => {
    const ok = guessIsMirage === activeCase.isMirage;
    if (ok) {
      museumAudio.stamp();
      const next = { ...answers, [activeCase.id]: true };
      setAnswers(next);
      setFeedback(`✓ 判别正确！${activeCase.explanation}`);
      if (Object.values(next).filter(Boolean).length >= MIRAGE_DETECTIVE_CASES.length) {
        onComplete();
      }
    } else {
      museumAudio.alert();
      setFeedback(`✗ 再仔细对比两条曲线！提示：看换成“连续指标（虚线）”后，悬崖是不是还在？${activeCase.explanation}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Editorial Hairline Mode Tabs */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          paddingBottom: 12,
          borderBottom: '1px solid rgba(242, 213, 126, 0.2)',
        }}
      >
        <div style={{ display: 'inline-flex', gap: 20 }}>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setTab('lens');
            }}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${tab === 'lens' ? '#f2d57e' : 'transparent'}`,
              padding: '4px 0',
              color: tab === 'lens' ? '#fde68a' : 'rgba(245,232,212,0.6)',
              fontSize: 13.2,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Eye size={14} /> 第一步 · 真实 Chinchilla 缩放律尺子折射台
          </button>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setTab('detective');
            }}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${tab === 'detective' ? '#34d399' : 'transparent'}`,
              padding: '4px 0',
              color: tab === 'detective' ? '#6ee7b7' : 'rgba(245,232,212,0.6)',
              fontSize: 13.2,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Search size={14} /> 第二步 · 真假涌现侦探通关（{solvedCount}/{MIRAGE_DETECTIVE_CASES.length}）
          </button>
        </div>

        {solvedCount >= MIRAGE_DETECTIVE_CASES.length && (
          <span style={{ color: '#6ee7b7', fontSize: 12.5, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Award size={15} /> 已通关盖章
          </span>
        )}
      </div>

      {tab === 'lens' && (
        <>
          {/* Two-Column Publication Graphic: Underlying Smooth Scaling vs Reported Metric Lens */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28 }}>
            {/* Left: True Smooth Chinchilla Per-Token Probability */}
            <div>
              <div className="font-mono" style={{ fontSize: 10.8, color: '#6ee7b7', letterSpacing: '0.14em', marginBottom: 4 }}>
                TRUE UNDERLYING CAPABILITY · 底层真实缩放律
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#fff8ee', marginBottom: 10 }}>
                逐 Token 概率 p(C) = exp(-L(C)) · 始终平滑递增
              </div>
              <svg viewBox="0 0 480 210" style={{ width: '100%', height: 'auto', display: 'block' }}>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <line key={t} x1="34" x2="466" y1={18 + 164 * t} y2={18 + 164 * t} stroke="rgba(255,248,238,0.09)" />
                ))}
                <path d={buildPath(smoothValues)} fill="none" stroke="#34d399" strokeWidth="2.8" />
                <line x1="34" x2="466" y1="182" y2="182" stroke="rgba(255,248,238,0.3)" />
                <text x="34" y="200" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">10^18 FLOPs</text>
                <text x="466" y="200" textAnchor="end" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">10^24 FLOPs</text>
                <text x="250" y="102" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">
                  没有任何“神秘突变”，完全平滑可预测
                </text>
              </svg>
            </div>

            {/* Right: Same Model Viewed Through Selected Metric Lens */}
            <div>
              <div className="font-mono" style={{ fontSize: 10.8, color: activeMeta.color, letterSpacing: '0.14em', marginBottom: 4 }}>
                REPORTED BENCHMARK · 换把评估尺子看到的“幻象”
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#fff8ee' }}>{activeMeta.label}</span>
                <span className="font-mono" style={{ fontSize: 11.5, color: cliffRatio > 2.2 ? '#f87171' : '#6ee7b7', fontWeight: 800 }}>
                  表观悬崖陡度 {cliffRatio.toFixed(1)}× {cliffRatio > 2.2 ? '（虚假涌现警报！）' : '（真实平滑）'}
                </span>
              </div>
              <svg viewBox="0 0 480 210" style={{ width: '100%', height: 'auto', display: 'block' }}>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <line key={t} x1="34" x2="466" y1={18 + 164 * t} y2={18 + 164 * t} stroke="rgba(255,248,238,0.09)" />
                ))}
                <path d={buildPath(smoothValues)} fill="none" stroke="rgba(255,248,238,0.22)" strokeWidth="1.5" strokeDasharray="4 4" />
                <path d={buildPath(activeValues)} fill="none" stroke={activeMeta.color} strokeWidth="3" />
                <line x1="34" x2="466" y1="182" y2="182" stroke="rgba(255,248,238,0.3)" />
                <text x="34" y="200" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">小模型</text>
                <text x="466" y="200" textAnchor="end" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">超大模型</text>
              </svg>
            </div>
          </div>

          {/* Interactive Controls: Metric Selector + Sequence Length k */}
          <div style={{ paddingTop: 16, borderTop: '1px solid rgba(242,213,126,0.2)', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {METRIC_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    museumAudio.click();
                    setMetric(opt.id);
                  }}
                  style={{
                    padding: '6px 13px',
                    borderRadius: 4,
                    background: metric === opt.id ? `${opt.color}28` : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${metric === opt.id ? opt.color : 'rgba(255,255,255,0.16)'}`,
                    color: '#fff8ee',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 13 }}>
              <span style={{ color: '#fde68a', fontWeight: 700, whiteSpace: 'nowrap' }}>
                任务输出步数 / 序列长度 k = {seqK}
              </span>
              <input
                type="range"
                min={1}
                max={20}
                value={seqK}
                onChange={(e) => setSeqK(Number(e.target.value))}
                style={{ flex: 1, accentColor: '#f2d57e' }}
              />
              <span style={{ fontSize: 11.8, color: 'rgba(245,232,212,0.68)' }}>
                把 k 从 1 拉到 16，看同一条平滑曲线如何被折成垂直悬崖！
              </span>
            </label>

            <div style={{ fontSize: 12.6, color: 'rgba(245,232,212,0.78)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={14} color="#f2d57e" />
                {depth === 'researcher'
                  ? '公式依据：若 L(C) = L₀ + A·C^(-α)，则 Exact Match ≈ exp(-k·L(C)) 对 L 呈指数敏感，天然产生 S 形假陡坡。'
                  : '大白话：10 道题全对才给 1 分的苛刻尺子，会把 60→90 分的平稳进步压成“先贴地 0 分，突然暴涨”的假象！'}
              </span>
              <button
                type="button"
                className="btn-brass"
                style={{ padding: '7px 16px', fontSize: 12.5 }}
                onClick={() => {
                  museumAudio.chime();
                  setTab('detective');
                }}
              >
                去第二步：挑战 3 轮真假涌现侦探 →
              </button>
            </div>
          </div>
        </>
      )}

      {tab === 'detective' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.1fr) minmax(260px, 0.9fr)', gap: 28, alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {MIRAGE_DETECTIVE_CASES.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    museumAudio.click();
                    setCaseIdx(idx);
                    setFeedback(null);
                  }}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 4,
                    background: caseIdx === idx ? '#7d352b' : 'rgba(255,255,255,0.06)',
                    border: `1px solid ${answers[c.id] ? '#34d399' : caseIdx === idx ? '#f2d57e' : 'rgba(255,255,255,0.16)'}`,
                    color: '#fff8ee',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {answers[c.id] ? '✓ ' : ''}案例 {idx + 1}
                </button>
              ))}
            </div>

            <h3 className="font-serif" style={{ margin: '0 0 6px', fontSize: 19, color: '#fff8ee' }}>
              {activeCase.title}
            </h3>
            <div style={{ fontSize: 12.5, color: '#fde68a', marginBottom: 12 }}>
              对外公布指标：{activeCase.metricUsed}
            </div>

            <svg viewBox="0 0 480 210" style={{ width: '100%', height: 'auto', display: 'block' }}>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <line key={t} x1="34" x2="466" y1={18 + 164 * t} y2={18 + 164 * t} stroke="rgba(255,248,238,0.09)" />
              ))}
              <path d={buildPath(activeCase.smoothCurve)} fill="none" stroke="#34d399" strokeWidth="2.2" strokeDasharray="5 4" />
              <path d={buildPath(activeCase.reportedCurve)} fill="none" stroke="#f59e0b" strokeWidth="3" />
              <line x1="34" x2="466" y1="182" y2="182" stroke="rgba(255,248,238,0.3)" />
            </svg>
            <div style={{ fontSize: 11.5, color: 'rgba(245,232,212,0.68)', marginTop: 4 }}>
              <span style={{ color: '#f59e0b' }}>━ 实线</span>：对外报道的陡峭曲线 ·{' '}
              <span style={{ color: '#34d399' }}>--- 虚线</span>：换回连续概率指标后的底层曲线
            </div>
          </div>

          <div style={{ borderLeft: '1px solid rgba(255,255,255,0.14)', paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#fff8ee' }}>
              请审计判定：这是“尺子制造的假海市蜃楼”，还是“底层真实相变”？
            </div>

            <button
              type="button"
              onClick={() => submitVerdict(true)}
              style={{
                padding: '12px 16px',
                borderRadius: 6,
                background: 'rgba(245,158,11,0.16)',
                border: '1px solid #f59e0b',
                color: '#fde68a',
                fontSize: 13.5,
                fontWeight: 800,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              🪞 判定为「海市蜃楼」（换连续指标后悬崖消失）
            </button>

            <button
              type="button"
              onClick={() => submitVerdict(false)}
              style={{
                padding: '12px 16px',
                borderRadius: 6,
                background: 'rgba(52,211,153,0.16)',
                border: '1px solid #34d399',
                color: '#a7f3d0',
                fontSize: 13.5,
                fontWeight: 800,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              ⚡ 判定为「真实结构相变」（连续指标下悬崖依然存在）
            </button>

            {feedback && (
              <div
                style={{
                  padding: '11px 14px',
                  borderLeft: `3px solid ${feedback.startsWith('✓') ? '#34d399' : '#f87171'}`,
                  background: 'rgba(255,255,255,0.06)',
                  fontSize: 12.8,
                  lineHeight: 1.65,
                  color: '#fff8ee',
                }}
              >
                {feedback}
              </div>
            )}

            {solvedCount >= MIRAGE_DETECTIVE_CASES.length && (
              <div style={{ color: '#6ee7b7', fontSize: 13, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} /> 全部 3 个案例判别通过！已解锁第二展间！
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
