import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Sparkles, Stethoscope } from 'lucide-react';
import {
  CalibPreset,
  evaluateCalibration,
  generateCalibSamples,
} from '../engines/calibration';
import { useExhibitDepth } from '../components/ExhibitShell';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const CLINICAL_CASES = [
  {
    id: 'c1',
    title: '急诊病例 #1 · 肺结节影像分诊',
    aiClaim: '未校准 AI 报告：96% 概率为良性（原始 Softmax，历史同区间真实良性率仅 62%）',
    recommendHold: true,
    explain: '严重过度自信！标称 96% 实则有 38% 漏诊风险，必须拦截交由放射科医生复核。',
  },
  {
    id: 'c2',
    title: '急诊病例 #2 · 温度校准后的低危筛查',
    aiClaim: '已校准 AI（ECE = 1.4%）报告：97.2% 良性（历史验证集 100 例复查吻合率 97%）',
    recommendHold: false,
    explain: '经过温度缩放且历史可靠性曲线贴合对角线，可按低危绿色通道归档；但注意 97.2% 仍意味约 2.8% 残余错判率，因此必须配合常规随访而非免检！',
  },
  {
    id: 'c3',
    title: '急诊病例 #3 · 跨院新设备迁移样本',
    aiClaim: '未在新设备校准的 AI 报告：94% 正常（分布外漂移，从未做过本地 ECE 验证）',
    recommendHold: true,
    explain: '分布外设备漂移会导致校准瞬间崩坏！未在本地验证集重测 ECE 前，高置信数字毫无说服力。',
  },
];

export const ExhibitM6Calib: React.FC<Props> = ({ onComplete }) => {
  const depth = useExhibitDepth();

  const [tab, setTab] = useState<'curve' | 'triage'>('curve');
  const [preset, setPreset] = useState<CalibPreset>('overconfident');
  const [temp, setTemp] = useState<number>(1.0);

  const [caseIdx, setCaseIdx] = useState<number>(0);
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const samples = useMemo(() => generateCalibSamples(preset, 420), [preset]);
  const metrics = useMemo(() => evaluateCalibration(samples, temp, 8), [samples, temp]);

  // Global Temperature Optimization Curve T in [0.4, 3.8]
  const optSweep = useMemo(() => {
    const pts: { t: number; ece: number }[] = [];
    let best = { t: 1.0, ece: 999 };
    for (let i = 0; i <= 34; i++) {
      const tVal = 0.4 + i * 0.1;
      const m = evaluateCalibration(samples, tVal, 8);
      pts.push({ t: tVal, ece: m.ece });
      if (m.ece < best.ece) best = { t: tVal, ece: m.ece };
    }
    return { pts, best };
  }, [samples]);

  const sweepPath = useMemo(() => {
    const maxE = Math.max(0.28, ...optSweep.pts.map((p) => p.ece));
    return optSweep.pts
      .map((p, i) => {
        const x = 30 + ((p.t - 0.4) / 3.4) * 370;
        const y = 162 - (p.ece / maxE) * 136;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [optSweep]);

  const maxSweepEce = Math.max(0.28, ...optSweep.pts.map((p) => p.ece));
  const curTempX = 30 + ((Math.max(0.4, Math.min(3.8, temp)) - 0.4) / 3.4) * 370;
  const curTempY = 162 - (metrics.ece / maxSweepEce) * 136;

  const activeCase = CLINICAL_CASES[caseIdx];
  const solvedCount = Object.values(solved).filter(Boolean).length;

  const decideClinical = (holdForDoctor: boolean) => {
    const ok = holdForDoctor === activeCase.recommendHold;
    if (ok) {
      museumAudio.stamp();
      const next = { ...solved, [activeCase.id]: true };
      setSolved(next);
      setFeedback(`✓ 决策正确！${activeCase.explain}`);
      if (Object.values(next).filter(Boolean).length >= CLINICAL_CASES.length) {
        onComplete();
      }
    } else {
      museumAudio.alert();
      setFeedback(`✗ 危险决策！${activeCase.explain}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Hairline Tabs */}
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
              setTab('curve');
            }}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${tab === 'curve' ? '#f2d57e' : 'transparent'}`,
              padding: '4px 0',
              color: tab === 'curve' ? '#fde68a' : 'rgba(245,232,212,0.6)',
              fontSize: 13.2,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            第一步 · 可靠性曲线与温度缩放 ECE 寻优
          </button>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setTab('triage');
            }}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${tab === 'triage' ? '#34d399' : 'transparent'}`,
              padding: '4px 0',
              color: tab === 'triage' ? '#6ee7b7' : 'rgba(245,232,212,0.6)',
              fontSize: 13.2,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Stethoscope size={14} /> 第二步 · 3 例高危临床分诊通关（{solvedCount}/3）
          </button>
        </div>

        {tab === 'curve' && (
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { id: 'overconfident' as const, label: '过度自信深网' },
              { id: 'underconfident' as const, label: '过度保守模型' },
              { id: 'well_calibrated' as const, label: '理想诚实模型' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  museumAudio.click();
                  setPreset(p.id);
                  setTemp(1.0);
                }}
                style={{
                  padding: '4px 10px',
                  borderRadius: 4,
                  background: preset === p.id ? 'rgba(242,213,126,0.22)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${preset === p.id ? '#f2d57e' : 'rgba(255,255,255,0.16)'}`,
                  color: '#fff8ee',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'curve' && (
        <>
          {/* Dual Publication SVG: Left Reliability Diagram + Right Global Temperature ECE Curve */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28 }}>
            {/* Left: Reliability Diagram */}
            <div>
              <div className="font-mono" style={{ fontSize: 10.8, color: '#f2d57e', letterSpacing: '0.14em', marginBottom: 6 }}>
                RELIABILITY DIAGRAM · 标称把握 vs 真实命中率
              </div>
              <svg viewBox="0 0 420 190" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <line x1="30" y1="162" x2="400" y2="20" stroke="rgba(242,213,126,0.55)" strokeDasharray="5 4" strokeWidth="1.5" />
                {metrics.bins.map((b, i) => {
                  const bw = 370 / metrics.bins.length;
                  const bx = 30 + i * bw + 4;
                  const accH = b.avgAcc * 142;
                  const confH = b.avgConf * 142;
                  return (
                    <g key={b.idx}>
                      {/* Red overconfidence gap */}
                      {b.count > 0 && confH > accH && (
                        <rect
                          x={bx}
                          y={162 - confH}
                          width={bw - 8}
                          height={confH - accH}
                          fill="rgba(248,113,113,0.34)"
                          stroke="rgba(248,113,113,0.65)"
                          strokeWidth="1"
                        />
                      )}
                      {/* Actual accuracy bar */}
                      <rect
                        x={bx}
                        y={162 - accH}
                        width={bw - 8}
                        height={accH}
                        fill="#0f766e"
                        opacity={b.count > 0 ? 0.9 : 0.15}
                      />
                    </g>
                  );
                })}
                <line x1="30" x2="400" y1="162" y2="162" stroke="rgba(255,248,238,0.3)" />
                <text x="30" y="180" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">0%</text>
                <text x="400" y="180" textAnchor="end" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">100% 标称置信度</text>
              </svg>
            </div>

            {/* Right: Global Temperature Scaling Optimization Curve */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="font-mono" style={{ fontSize: 10.8, color: '#5eead4', letterSpacing: '0.14em' }}>
                  TEMPERATURE SCALING SWEEP · 全局 ECE 寻优谷底
                </span>
                <button
                  type="button"
                  onClick={() => {
                    museumAudio.chime();
                    setTemp(Number(optSweep.best.t.toFixed(1)));
                  }}
                  style={{
                    background: 'none',
                    border: '1px solid #34d399',
                    borderRadius: 4,
                    padding: '2px 8px',
                    color: '#6ee7b7',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  一键跳转最优 T*={optSweep.best.t.toFixed(1)}
                </button>
              </div>
              <svg viewBox="0 0 420 190" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <path d={sweepPath} fill="none" stroke="#34d399" strokeWidth="2.5" />
                <line x1={curTempX} x2={curTempX} y1="20" y2="162" stroke="#f2d57e" strokeDasharray="3 3" />
                <circle cx={curTempX} cy={curTempY} r="5.5" fill="#f2d57e" />
                <line x1="30" x2="400" y1="162" y2="162" stroke="rgba(255,248,238,0.3)" />
                <text x="30" y="180" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">T=0.4</text>
                <text x="400" y="180" textAnchor="end" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">T=3.8</text>
              </svg>
            </div>
          </div>

          {/* Inline Metrics + Temperature Slider */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>期望校准误差 ECE</div>
              <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: metrics.ece > 0.08 ? '#f87171' : '#34d399' }}>
                {(metrics.ece * 100).toFixed(2)}%
              </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>分类准确率 Accuracy（恒定不变！）</div>
              <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: '#fde68a' }}>
                {(metrics.accuracy * 100).toFixed(1)}%
              </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>平均标称置信度</div>
              <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: '#fff8ee' }}>
                {(metrics.avgConf * 100).toFixed(1)}%
              </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>Brier 评分</div>
              <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: '#5eead4' }}>
                {metrics.brier.toFixed(3)}
              </div>
            </div>
          </div>

          <div style={{ paddingTop: 14, borderTop: '1px solid rgba(242,213,126,0.2)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 13 }}>
              <span style={{ color: '#fde68a', fontWeight: 700, whiteSpace: 'nowrap' }}>
                事后温度缩放阀 Temperature T = {temp.toFixed(1)}
              </span>
              <input
                type="range"
                min={0.4}
                max={3.8}
                step={0.1}
                value={temp}
                onChange={(e) => setTemp(Number(e.target.value))}
                style={{ flex: 1, accentColor: '#34d399' }}
              />
            </label>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, fontSize: 12.5, color: 'rgba(245,232,212,0.78)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={14} color="#f2d57e" />
                {depth === 'researcher'
                  ? '单参数缩放 p̂ = σ(z / T) 严格保序：原始分类准确率不变（不会把错题变对），但能把 ECE 压至极小值，使下游人工复核阈值真正可靠。'
                  : '把温度 T 调到 2.5 左右，红色“吹牛缺口”立刻消失——AI 变得更诚实了（不再把 65% 吹成 96%），但注意：校准不会提高原始准确率，该错的依然会错，只是现在能被人工复核精准拦下！'}
              </span>
              <button
                type="button"
                className="btn-brass"
                style={{ padding: '7px 16px', fontSize: 12.5 }}
                onClick={() => {
                  museumAudio.chime();
                  setTab('triage');
                }}
              >
                去第二步：3 例临床急诊分诊通关 →
              </button>
            </div>
          </div>
        </>
      )}

      {tab === 'triage' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {CLINICAL_CASES.map((c, idx) => (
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
                  border: `1px solid ${solved[c.id] ? '#34d399' : caseIdx === idx ? '#f2d57e' : 'rgba(255,255,255,0.16)'}`,
                  color: '#fff8ee',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {solved[c.id] ? '✓ ' : ''}病例 {idx + 1}
              </button>
            ))}
          </div>

          <div style={{ padding: '18px 20px', background: 'rgba(255,255,255,0.04)', borderLeft: '3px solid #f2d57e' }}>
            <h3 className="font-serif" style={{ margin: '0 0 8px', fontSize: 19, color: '#fff8ee' }}>
              {activeCase.title}
            </h3>
            <div style={{ fontSize: 14, color: '#fde68a', lineHeight: 1.7 }}>{activeCase.aiClaim}</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <button
              type="button"
              onClick={() => decideClinical(true)}
              style={{
                padding: '12px 16px',
                borderRadius: 6,
                background: 'rgba(248,113,113,0.16)',
                border: '1px solid #f87171',
                color: '#fecaca',
                fontSize: 13.5,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              🛑 拒绝自动放行 · 强制转交人类医生复核
            </button>
            <button
              type="button"
              onClick={() => decideClinical(false)}
              style={{
                padding: '12px 16px',
                borderRadius: 6,
                background: 'rgba(52,211,153,0.16)',
                border: '1px solid #34d399',
                color: '#a7f3d0',
                fontSize: 13.5,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              ✅ 采信已校准结果 · 绿色通道常规随访
            </button>
          </div>

          {feedback && (
            <div style={{ padding: '11px 14px', borderLeft: `3px solid ${feedback.startsWith('✓') ? '#34d399' : '#f87171'}`, background: 'rgba(255,255,255,0.06)', fontSize: 13 }}>
              {feedback}
            </div>
          )}

          {solvedCount >= 3 && (
            <div style={{ color: '#6ee7b7', fontSize: 13, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Award size={16} /> <CheckCircle2 size={15} /> 3 例临床急诊决策全部通过！第二展间已为您解锁！
            </div>
          )}
        </div>
      )}
    </div>
  );
};
