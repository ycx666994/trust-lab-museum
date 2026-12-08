import React, { useMemo, useState } from 'react';
import { Eye, Sparkles, CheckCircle2, HelpCircle } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const DETECTIVE_CASES = [
  {
    id: 1,
    title: '案例 A · 10 位数加法（全对才给分）',
    desc: '模型在 10B 参数前得分一直贴着 0%，到了 100B 突然飙升到 78%。',
    isMirage: true,
    power: 12,
    reveal: '海市蜃楼！每个数位其实都在平滑进步（从 55% 稳步涨到 97%），只因“10位全对才算1分”的乘方效应制造了悬崖假象。',
  },
  {
    id: 2,
    title: '案例 B · 模运算 Grokking（真实相变）',
    desc: '即便换成连续交叉熵损失函数，模型依然在临界点发生结构性电路重构与突变。',
    isMirage: false,
    power: 1,
    reveal: '真实相变！更换连续指标（Link 变换）后，结构跳变与高阶统计量依然显著成立。',
  },
  {
    id: 3,
    title: '案例 C · 多项选择硬截断（超过 85% 才算通过）',
    desc: '媒体报道称“新一代模型突然涌现了法律推理能力”，展示了一条阶梯状曲线。',
    isMirage: true,
    power: 16,
    reveal: '海市蜃楼！本质是阈值硬截断 + 有界指标压缩，底层概率一直在平稳上升。',
  },
];

export const ExhibitM1Mirage: React.FC<Props> = ({ onComplete }) => {
  const [strictness, setStrictness] = useState<number>(1); // 1 = continuous linear, 15 = strict exact match
  const [showContinuousGhost, setShowContinuousGhost] = useState(true);
  const [caseIdx, setCaseIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [hasDragged, setHasDragged] = useState(false);

  const curvePoints = useMemo(() => {
    const pts: { x: number; pSmooth: number; yObserved: number }[] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40; // log compute 0..1
      // Smooth underlying capability improving steadily from 0.25 to 0.98
      const pSmooth = 0.25 + 0.73 * (1 / (1 + Math.exp(-5.2 * (t - 0.52))));
      const yObserved = Math.pow(pSmooth, strictness);
      pts.push({ x: t, pSmooth, yObserved });
    }
    return pts;
  }, [strictness]);

  // Compute max slope to show "apparent jump"
  const maxJump = useMemo(() => {
    let mj = 0;
    for (let i = 1; i < curvePoints.length; i++) {
      const dy = curvePoints[i].yObserved - curvePoints[i - 1].yObserved;
      if (dy > mj) mj = dy;
    }
    return mj * 40; // normalized steepness
  }, [curvePoints]);

  const toSvg = (pts: { x: number; y: number }[]) =>
    pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${(52 + p.x * 500).toFixed(1)} ${(215 - p.y * 185).toFixed(1)}`)
      .join(' ');

  const smoothPath = toSvg(curvePoints.map((p) => ({ x: p.x, y: p.pSmooth })));
  const obsPath = toSvg(curvePoints.map((p) => ({ x: p.x, y: p.yObserved })));

  const activeCase = DETECTIVE_CASES[caseIdx];
  const answeredThis = answers[activeCase.id] !== undefined;

  const handleGuess = (guessMirage: boolean) => {
    const correct = guessMirage === activeCase.isMirage;
    if (correct) museumAudio.chime();
    else museumAudio.alert();
    const next = { ...answers, [activeCase.id]: correct };
    setAnswers(next);
    if (Object.keys(next).length >= 2 || hasDragged) {
      onComplete();
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
      {/* Left: Interactive Metric Lens */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: '#a78bfa', fontWeight: 700 }}>INTERACTIVE LENS · 尺子魔术实验台</div>
            <h3 className="font-serif" style={{ margin: '2px 0 0', fontSize: 19 }}>
              同一个模型，换把尺子就能变出“涌现”
            </h3>
          </div>
          <span
            className="font-mono"
            style={{
              fontSize: 12,
              padding: '4px 10px',
              borderRadius: 999,
              background: strictness >= 8 ? 'rgba(239,68,68,0.16)' : 'rgba(52,211,153,0.14)',
              color: strictness >= 8 ? '#fca5a5' : '#6ee7b7',
              border: `1px solid ${strictness >= 8 ? 'rgba(239,68,68,0.4)' : 'rgba(52,211,153,0.35)'}`,
            }}
          >
            {strictness >= 8 ? '⚠ 视觉悬崖（海市蜃楼）' : '✓ 真实平滑进步'}
          </span>
        </div>

        {/* Live SVG Chart */}
        <div
          style={{
            background: 'rgba(6, 9, 16, 0.85)',
            border: '1px solid rgba(255,255,255,0.09)',
            borderRadius: 14,
            padding: 12,
            marginBottom: 14,
          }}
        >
          <svg viewBox="0 0 580 250" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((v) => {
              const y = 215 - v * 185;
              return (
                <g key={v}>
                  <line x1="52" y1={y} x2="552" y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                  <text x="42" y={y + 4} fill="#64748b" fontSize="11" textAnchor="end" fontFamily="monospace">
                    {Math.round(v * 100)}%
                  </text>
                </g>
              );
            })}
            <line x1="52" y1="215" x2="552" y2="215" stroke="rgba(255,255,255,0.22)" />
            <line x1="52" y1="30" x2="52" y2="215" stroke="rgba(255,255,255,0.22)" />

            {/* Ghost Smooth Curve */}
            {showContinuousGhost && (
              <path
                d={smoothPath}
                fill="none"
                stroke="#34d399"
                strokeWidth="2.2"
                strokeDasharray="6 5"
                opacity={0.7}
              />
            )}

            {/* Observed Metric Curve */}
            <path d={obsPath} fill="none" stroke="#a78bfa" strokeWidth="3.5" strokeLinecap="round" />

            {/* Labels */}
            <text x="302" y="240" fill="#94a3b8" fontSize="11.5" textAnchor="middle">
              模型训练规模（对数算力 FLOPs →）
            </text>
            <text x="66" y="46" fill="#a78bfa" fontSize="11.5" textAnchor="start" fontWeight="700">
              ━━ 观测曲线 (p^{strictness})
            </text>
            {showContinuousGhost && (
              <text x="66" y="64" fill="#34d399" fontSize="11.5" textAnchor="start">
                - - - 底层真实平滑能力 (p¹)
              </text>
            )}
          </svg>
        </div>

        {/* Precision Slider */}
        <div
          style={{
            padding: 16,
            borderRadius: 12,
            background: 'var(--stage-panel-alt)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
            <span style={{ fontWeight: 600 }}>拖动调整「评估尺子苛刻度」</span>
            <span className="font-mono" style={{ color: '#f2d57e' }}>
              {strictness === 1 ? '连续得分 (1 步)' : `全对才给分 (连续 ${strictness} 步无错)`}
            </span>
          </div>
          <input
            type="range"
            className="lab-slider"
            min={1}
            max={16}
            step={1}
            value={strictness}
            onChange={(e) => {
              const val = Number(e.target.value);
              setStrictness(val);
              if (val >= 8 && !hasDragged) {
                setHasDragged(true);
                museumAudio.chime();
                onComplete();
              }
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--text-muted)', marginTop: 6 }}>
            <span>1（温柔连续尺）</span>
            <span>8（中等严格）</span>
            <span>16（极苛刻悬崖尺）</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px solid rgba(255,255,255,0.07)',
              fontSize: 12.5,
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--stage-sub)' }}>
              <input
                type="checkbox"
                checked={showContinuousGhost}
                onChange={(e) => setShowContinuousGhost(e.target.checked)}
              />
              显示底层真实能力虚线
            </label>
            <span className="font-mono" style={{ color: '#a78bfa' }}>
              表观最大斜率：{maxJump.toFixed(2)}×
            </span>
          </div>
        </div>
      </div>

      {/* Right: Mini Detective Challenge */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          padding: 20,
          borderRadius: 16,
          background: 'rgba(167, 139, 250, 0.06)',
          border: '1px solid rgba(167, 139, 250, 0.22)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: '#c4b5fd' }}>
            <Eye size={15} /> 真假涌现侦探挑战 ({caseIdx + 1}/{DETECTIVE_CASES.length})
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            {DETECTIVE_CASES.map((c, i) => (
              <button
                key={c.id}
                onClick={() => {
                  museumAudio.click();
                  setCaseIdx(i);
                }}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  border: `1px solid ${i === caseIdx ? '#a78bfa' : 'rgba(255,255,255,0.16)'}`,
                  background: answers[c.id] !== undefined ? 'rgba(52,211,153,0.2)' : i === caseIdx ? 'rgba(167,139,250,0.25)' : 'transparent',
                  color: 'var(--stage-ink)',
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>

        <div style={{ padding: 16, borderRadius: 12, background: 'rgba(7,9,14,0.65)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{activeCase.title}</div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--stage-sub)' }}>{activeCase.desc}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button
            className="btn-glass"
            style={{
              borderRadius: 12,
              padding: '12px 10px',
              borderColor: answeredThis && activeCase.isMirage ? '#34d399' : undefined,
            }}
            onClick={() => handleGuess(true)}
          >
            <HelpCircle size={15} color="#f59e0b" /> 判定：尺子海市蜃楼
          </button>
          <button
            className="btn-glass"
            style={{
              borderRadius: 12,
              padding: '12px 10px',
              borderColor: answeredThis && !activeCase.isMirage ? '#34d399' : undefined,
            }}
            onClick={() => handleGuess(false)}
          >
            <Sparkles size={15} color="#38bdf8" /> 判定：真实相变涌现
          </button>
        </div>

        {answeredThis && (
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: answers[activeCase.id] ? 'rgba(52,211,153,0.12)' : 'rgba(245,158,11,0.12)',
              border: `1px solid ${answers[activeCase.id] ? 'rgba(52,211,153,0.4)' : 'rgba(245,158,11,0.4)'}`,
              fontSize: 13.5,
              lineHeight: 1.65,
              color: 'var(--stage-ink)',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={15} color={answers[activeCase.id] ? '#34d399' : '#f59e0b'} />
              {answers[activeCase.id] ? '判断精准！' : '差点被骗到了！真相是：'}
            </div>
            {activeCase.reveal}
          </div>
        )}

        <div
          style={{
            marginTop: 'auto',
            padding: 12,
            borderRadius: 10,
            background: 'rgba(212,175,55,0.08)',
            border: '1px solid rgba(212,175,55,0.25)',
            fontSize: 12.5,
            color: 'var(--stage-warn-ink)',
            lineHeight: 1.6,
          }}
        >
          💡 想亲自跑 <strong>PELT / CUSUM / Link 变换</strong> 统计检验？点击上方 <strong>「03 自主科研工作台」</strong> 即可进入完整原版 Emergence Lab！
        </div>
      </div>
    </div>
  );
};

