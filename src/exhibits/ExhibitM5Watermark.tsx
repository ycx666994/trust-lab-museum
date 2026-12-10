import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Eye, ShieldAlert } from 'lucide-react';
import { computeWatermarkStats } from '../engines/realLogits';
import { useExhibitDepth } from '../components/ExhibitShell';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const BLIND_SAMPLES = [
  {
    id: 's1',
    title: '送检样本 #A · 期末文献综述段落',
    delta: 2.8,
    paraphrase: 0.05,
    seed: 19,
    truthWatermarked: true,
    note: '绿名单占比显著偏高（z ≥ 3.0），具备统计显著的 AI 水印证据。',
  },
  {
    id: 's2',
    title: '送检样本 #B · 历史经典宣言原文',
    delta: 0.0,
    paraphrase: 0.0,
    seed: 27,
    truthWatermarked: false,
    note: '绿名单占比接近自然随机 50%（z 落在 [-1.8, 1.8]），绝无水印证据！',
  },
  {
    id: 's3',
    title: '送检样本 #C · 经过 55% 同义词深度洗稿的文本',
    delta: 2.6,
    paraphrase: 0.55,
    seed: 43,
    truthWatermarked: false,
    note: '即使原文带水印，深度洗稿破坏了上下文哈希链，z 值已跌破 3.0 警戒线，统计学上不可草率定罪！',
  },
];

export const ExhibitM5Watermark: React.FC<Props> = ({ onComplete }) => {
  const depth = useExhibitDepth();

  const [tab, setTab] = useState<'lab' | 'audit'>('lab');
  const [delta, setDelta] = useState<number>(2.4);
  const [paraphrasePct, setParaphrasePct] = useState<number>(0);

  const [caseIdx, setCaseIdx] = useState<number>(0);
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState<string | null>(null);

  const labStats = useMemo(
    () =>
      computeWatermarkStats({
        tokenCount: 56,
        deltaBias: delta,
        paraphraseRatio: paraphrasePct / 100,
        seed: 101,
      }),
    [delta, paraphrasePct],
  );

  const activeBlind = BLIND_SAMPLES[caseIdx];
  const blindStats = useMemo(
    () =>
      computeWatermarkStats({
        tokenCount: 56,
        deltaBias: activeBlind.delta,
        paraphraseRatio: activeBlind.paraphrase,
        seed: activeBlind.seed,
      }),
    [activeBlind],
  );

  // Build Standard Normal Bell Curve for z-score visualization (-4..+6)
  const bellPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const z = -4 + (i / 60) * 10;
      const y = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
      const px = 20 + ((z + 4) / 10) * 400;
      const py = 138 - (y / 0.42) * 114;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const zToPx = (z: number) => 20 + ((Math.max(-4, Math.min(6, z)) + 4) / 10) * 400;
  const shownStats = tab === 'lab' ? labStats : blindStats;
  const solvedCount = Object.values(solved).filter(Boolean).length;

  const submitAudit = (guessHasEvidence: boolean) => {
    const ok = guessHasEvidence === activeBlind.truthWatermarked;
    if (ok) {
      museumAudio.stamp();
      const next = { ...solved, [activeBlind.id]: true };
      setSolved(next);
      setMsg(`✓ 鉴伪判定精准！${activeBlind.note}`);
      if (Object.values(next).filter(Boolean).length >= BLIND_SAMPLES.length) {
        onComplete();
      }
    } else {
      museumAudio.alert();
      setMsg(`✗ 误判啦！请盯紧右侧 z-score 是否跨过 3.0 显著性红线。${activeBlind.note}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Mode Switcher */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          paddingBottom: 12,
          borderBottom: '1px solid rgba(242,213,126,0.2)',
        }}
      >
        <div style={{ display: 'inline-flex', gap: 20 }}>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setTab('lab');
            }}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${tab === 'lab' ? '#34d399' : 'transparent'}`,
              padding: '4px 0',
              color: tab === 'lab' ? '#6ee7b7' : 'rgba(245,232,212,0.6)',
              fontSize: 13.2,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Eye size={14} /> 第一步 · Kirchenbauer 绿名单水印与洗稿攻防台
          </button>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setTab('audit');
            }}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${tab === 'audit' ? '#f2d57e' : 'transparent'}`,
              padding: '4px 0',
              color: tab === 'audit' ? '#fde68a' : 'rgba(245,232,212,0.6)',
              fontSize: 13.2,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <ShieldAlert size={14} /> 第二步 · 3 轮无提示盲测鉴伪通关（{solvedCount}/3）
          </button>
        </div>

        {solvedCount >= 3 && (
          <span style={{ color: '#6ee7b7', fontSize: 12.5, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Award size={15} /> 已通关盖章
          </span>
        )}
      </div>

      {/* Main Two-Column Token Highlighter + Normal z-score Curve */}
      <div className="exhibit-split-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.12fr) minmax(280px, 0.95fr)', gap: 30, alignItems: 'start' }}>
        {/* Left: Live Token-by-Token Green/Red Watermark Highlighter */}
        <div>
          {tab === 'audit' && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {BLIND_SAMPLES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    museumAudio.click();
                    setCaseIdx(idx);
                    setMsg(null);
                  }}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 4,
                    background: caseIdx === idx ? '#7d352b' : 'rgba(255,255,255,0.06)',
                    border: `1px solid ${solved[s.id] ? '#34d399' : caseIdx === idx ? '#f2d57e' : 'rgba(255,255,255,0.16)'}`,
                    color: '#fff8ee',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {solved[s.id] ? '✓ ' : ''}样本 {idx + 1}
                </button>
              ))}
            </div>
          )}

          <div className="font-mono" style={{ fontSize: 10.8, color: '#6ee7b7', letterSpacing: '0.14em', marginBottom: 8 }}>
            {tab === 'lab'
              ? 'GREEN-LIST HASH TOKEN INSPECTOR · 逐词红绿验钞镜'
              : activeBlind.title}
          </div>

          <div
            style={{
              padding: '16px 18px',
              background: 'rgba(255, 248, 238, 0.04)',
              borderTop: '2px solid rgba(52, 211, 153, 0.45)',
              borderBottom: '1px solid rgba(255,255,255,0.14)',
              lineHeight: 2.1,
              fontSize: 14.5,
            }}
          >
            {shownStats.tokens.map((tk, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  padding: '0 4px',
                  margin: '2px 2px',
                  borderRadius: 3,
                  background: tk.isGreen ? 'rgba(16, 185, 129, 0.24)' : 'rgba(239, 68, 68, 0.16)',
                  color: tk.isGreen ? '#a7f3d0' : '#fecaca',
                  borderBottom: tk.rewritten ? '2px dotted #fbbf24' : 'none',
                }}
              >
                {tk.word}
              </span>
            ))}
          </div>

          <div style={{ marginTop: 8, fontSize: 11.5, color: 'rgba(245,232,212,0.68)' }}>
            <span style={{ color: '#6ee7b7' }}>■ 绿名单命中</span>（{shownStats.greenCount}/{shownStats.tokens.length}） ·{' '}
            <span style={{ color: '#fca5a5' }}>■ 红名单</span> ·{' '}
            <span style={{ color: '#fde68a' }}>┄ 黄色虚线</span>：同义改写洗稿词
          </div>
        </div>

        {/* Right: Exact Standard Normal z-score & p-value Graphic */}
        <div className="exhibit-split-side" style={{ borderLeft: '1px solid rgba(255,255,255,0.14)', paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>统计检验量 z-score</div>
              <div
                className="font-mono"
                style={{
                  fontSize: 24,
                  fontWeight: 900,
                  color: shownStats.zScore >= 3.0 ? '#34d399' : shownStats.zScore >= 1.8 ? '#fbbf24' : '#f87171',
                }}
              >
                z = {shownStats.zScore.toFixed(2)}
              </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>单侧偶然误报率 p-value</div>
              <div className="font-mono" style={{ fontSize: 20, fontWeight: 900, color: '#fde68a' }}>
                {shownStats.pValue < 0.0001 ? '< 0.0001' : shownStats.pValue.toFixed(4)}
              </div>
            </div>
          </div>

          <svg viewBox="0 0 440 160" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Significance threshold zone z >= 3.0 */}
            <rect x={zToPx(3.0)} y="18" width={420 - zToPx(3.0)} height="120" fill="rgba(16,185,129,0.14)" />
            <line x1={zToPx(3.0)} x2={zToPx(3.0)} y1="18" y2="138" stroke="#34d399" strokeDasharray="4 3" strokeWidth="1.5" />
            <text x={zToPx(3.0) + 4} y="30" fill="#6ee7b7" fontSize="10" fontWeight="700">z=3.0 显著线</text>

            {/* Null human distribution curve */}
            <path d={bellPath} fill="none" stroke="rgba(255,248,238,0.45)" strokeWidth="2" />
            <line x1="20" x2="420" y1="138" y2="138" stroke="rgba(255,248,238,0.3)" />

            {/* Current z-score marker */}
            <line
              x1={zToPx(shownStats.zScore)}
              x2={zToPx(shownStats.zScore)}
              y1="20"
              y2="138"
              stroke={shownStats.zScore >= 3.0 ? '#34d399' : '#f59e0b'}
              strokeWidth="2.8"
            />
            <circle cx={zToPx(shownStats.zScore)} cy="22" r="4.5" fill={shownStats.zScore >= 3.0 ? '#34d399' : '#f59e0b'} />
            {[-2, 0, 2, 3, 5].map((zv) => (
              <text key={zv} x={zToPx(zv)} y="154" textAnchor="middle" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">
                {zv}
              </text>
            ))}
          </svg>

          {tab === 'audit' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#fff8ee' }}>
                请依据可复核统计证据作出鉴伪裁决：
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => submitAudit(true)}
                  style={{
                    padding: '9px 12px',
                    borderRadius: 4,
                    background: 'rgba(16,185,129,0.2)',
                    border: '1px solid #34d399',
                    color: '#a7f3d0',
                    fontSize: 12.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  ✓ 存在显著水印证据
                </button>
                <button
                  type="button"
                  onClick={() => submitAudit(false)}
                  style={{
                    padding: '9px 12px',
                    borderRadius: 4,
                    background: 'rgba(245,158,11,0.18)',
                    border: '1px solid #f59e0b',
                    color: '#fde68a',
                    fontSize: 12.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  ✗ 无充分水印证据
                </button>
              </div>
                <div style={{ fontSize: 11.4, color: 'rgba(245,232,212,0.68)', lineHeight: 1.55, marginTop: 2 }}>
                防止误读：低 z 值只说明“无充分证据证明带有该特定水印”（可能是人类原创，也可能是无水印 AI 或深度洗稿后的 AI），绝不能反推“100% 人类原创”。
              </div>
              {msg && (
                <div style={{ fontSize: 12.2, color: msg.startsWith('✓') ? '#6ee7b7' : '#fca5a5', lineHeight: 1.6 }}>
                  {msg}
                </div>
              )}
              {solvedCount >= 3 && (
                <div style={{ color: '#6ee7b7', fontSize: 12.8, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <CheckCircle2 size={15} /> 3 轮盲测全部通过！第二展间已解锁！
                </div>
              )}
            </div>
          ) : (
            <div style={{ fontSize: 12.2, color: 'rgba(245,232,212,0.75)', lineHeight: 1.65 }}>
              {depth === 'researcher'
                ? 'z = (|s|_G − γT) / √(Tγ(1−γ))，其中 γ = 0.5；当 z ≥ 3.0 时单侧误报率 p < 0.0013，但“未检出水印”不等价于“证明是人类所写”。'
                : '试着把下方“同义词洗稿比例”拉到 50%，亲眼看原本过线的 z 值如何跌回统计无法判定区——记住：低 z 值只说明未检出该水印，绝不等于证明是纯人类所写！'}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Sliders (Lab Mode) */}
      {tab === 'lab' && (
        <div
          style={{
            paddingTop: 16,
            borderTop: '1px solid rgba(242,213,126,0.2)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 24,
            fontSize: 12.6,
          }}
        >
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6ee7b7', fontWeight: 700 }}>绿名单水印偏置强度 (δ)</span>
              <span className="font-mono" style={{ color: '#6ee7b7', fontWeight: 800 }}>δ = {delta.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={4}
              step={0.2}
              value={delta}
              onChange={(e) => setDelta(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#34d399' }}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#fde68a', fontWeight: 700 }}>同义改写洗稿攻击比例</span>
              <span className="font-mono" style={{ color: '#fde68a', fontWeight: 800 }}>{paraphrasePct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={paraphrasePct}
              onChange={(e) => setParaphrasePct(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#f59e0b' }}
            />
          </label>
        </div>
      )}
    </div>
  );
};
