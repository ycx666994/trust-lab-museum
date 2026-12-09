import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Sparkles } from 'lucide-react';
import { useExhibitDepth } from '../components/ExhibitShell';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

export const ExhibitM2Horizon: React.FC<Props> = ({ onComplete }) => {
  const depth = useExhibitDepth();

  const [cutLength, setCutLength] = useState<number>(12); // 1..24
  const [retention, setRetention] = useState<number>(0.88); // 0.70..0.98
  const [budget, setBudget] = useState<number>(4000); // sample evidence budget
  const [solved, setSolved] = useState<boolean>(false);

  const calc = useMemo(() => {
    const rho = Math.max(0.5, Math.min(0.99, retention));
    const signal = Math.pow(rho, cutLength);
    // Three certification walls (evidence wall, write-budget wall, noise-floor wall)
    const lEvidence = Math.max(2, Math.floor(Math.log(Math.max(10, budget) / 12) / (2 * Math.abs(Math.log(rho)))));
    const lWrite = 14;
    const lNoise = Math.max(2, Math.floor(Math.log(0.18) / Math.log(rho)));
    const lStar = Math.min(lEvidence, lWrite, lNoise);
    const certified = cutLength <= lStar;
    const bottleneck =
      lStar === lEvidence ? '证据代价墙 Θ(ρ⁻²ℓ)' : lStar === lWrite ? '写入预算墙 W' : '信道噪声地板 σ';

    const curvePts: { l: number; sig: number }[] = [];
    for (let l = 0; l <= 24; l++) {
      curvePts.push({ l, sig: Math.pow(rho, l) });
    }
    return { signal, lEvidence, lWrite, lNoise, lStar, certified, bottleneck, curvePts };
  }, [cutLength, retention, budget]);

  const xToPx = (l: number) => 34 + (l / 24) * 440;
  const yToPx = (s: number) => 180 - s * 155;
  const beamPath = calc.curvePts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xToPx(p.l).toFixed(1)} ${yToPx(p.sig).toFixed(1)}`)
    .join(' ');

  // Pass condition: split the 18-step industrial chain so cutLength <= lStar AND signal >= 0.45
  const canPass = calc.certified && calc.signal >= 0.45 && cutLength <= 8;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(260px, 0.85fr)', gap: 28, alignItems: 'center' }}>
        {/* Left: Crisp Publication SVG 3-Wall Certification Horizon Beam */}
        <div>
          <div className="font-mono" style={{ fontSize: 10.8, color: '#38bdf8', letterSpacing: '0.14em', marginBottom: 6 }}>
            CERTIFICATION HORIZON · 三墙取小边界 ℓ* = {calc.lStar} 步
          </div>
          <svg viewBox="0 0 500 205" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Safe certified zone vs Uncertifiable dark zone */}
            <rect x="34" y="20" width={Math.max(0, xToPx(Math.min(24, calc.lStar)) - 34)} height="160" fill="rgba(52,211,153,0.1)" />
            <rect x={xToPx(Math.min(24, calc.lStar))} y="20" width={Math.max(0, 474 - xToPx(Math.min(24, calc.lStar)))} height="160" fill="rgba(248,113,113,0.1)" />

            {/* Horizon Wall ℓ* */}
            <line
              x1={xToPx(Math.min(24, calc.lStar))}
              x2={xToPx(Math.min(24, calc.lStar))}
              y1="20"
              y2="180"
              stroke="#f87171"
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />
            <text x={xToPx(Math.min(24, calc.lStar)) + 6} y="34" fill="#fca5a5" fontSize="10.5" fontWeight="800">
              地平线 ℓ*={calc.lStar}（{calc.bottleneck}）
            </text>

            {/* Signal Decay Curve ρ^ℓ */}
            <path d={beamPath} fill="none" stroke="#38bdf8" strokeWidth="2.8" />

            {/* Current Operating Cut Length ℓ */}
            <line x1={xToPx(cutLength)} x2={xToPx(cutLength)} y1="20" y2="180" stroke="#f2d57e" strokeWidth="1.5" />
            <circle cx={xToPx(cutLength)} cy={yToPx(calc.signal)} r="5.5" fill={calc.certified ? '#34d399' : '#f87171'} />

            <line x1="34" x2="474" y1="180" y2="180" stroke="rgba(255,248,238,0.3)" />
            {[0, 6, 12, 18, 24].map((v) => (
              <text key={v} x={xToPx(v)} y="196" textAnchor="middle" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">
                ℓ={v}
              </text>
            ))}
          </svg>
        </div>

        {/* Right: Telemetry & Industrial Split Mission */}
        <div style={{ borderLeft: '1px solid rgba(255,255,255,0.14)', paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>末端剩余信号 ρ^ℓ</div>
              <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: calc.signal >= 0.45 ? '#34d399' : '#f87171' }}>
                {(calc.signal * 100).toFixed(1)}%
              </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>认证状态</div>
              <div className="font-mono" style={{ fontSize: 18, fontWeight: 900, color: calc.certified ? '#34d399' : '#f87171' }}>
                {calc.certified ? 'CERTIFIED ✓' : '超出地平线 ✗'}
              </div>
            </div>
          </div>

          <div className="font-mono" style={{ fontSize: 11.5, color: 'rgba(245,232,212,0.75)', lineHeight: 1.7 }}>
            <div>① 证据代价墙 ℓ_evid = {calc.lEvidence} 步</div>
            <div>② 状态写入墙 ℓ_write = {calc.lWrite} 步</div>
            <div>③ 通道噪声墙 ℓ_noise = {calc.lNoise} 步</div>
            <div style={{ color: '#fde68a', fontWeight: 800 }}>最短木板 ℓ* = min 三墙 = {calc.lStar} 步</div>
          </div>

          <div style={{ paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.12)' }}>
            <div style={{ fontSize: 12.2, color: 'rgba(245,232,212,0.78)', marginBottom: 10, lineHeight: 1.6 }}>
              🎯 <strong>工业拆解任务：</strong>将超长推理切口 ℓ 拆短至 ≤ 8 步，使其落在可认证半径 ℓ* 以内且末端信号 ≥ 45%！
            </div>
            <button
              type="button"
              disabled={!canPass}
              onClick={() => {
                museumAudio.stamp();
                setSolved(true);
                onComplete();
              }}
              style={{
                width: '100%',
                padding: '9px 14px',
                borderRadius: 4,
                background: canPass ? '#059669' : 'rgba(255,255,255,0.1)',
                border: 'none',
                color: '#fff',
                fontSize: 12.8,
                fontWeight: 800,
                cursor: canPass ? 'pointer' : 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              {solved ? <><CheckCircle2 size={15} /> 已盖章解锁第二展间</> : <><Award size={15} /> 提交安全拆解方案并盖章</>}
            </button>
          </div>
        </div>
      </div>

      {/* Sliders */}
      <div style={{ paddingTop: 16, borderTop: '1px solid rgba(242,213,126,0.2)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 20, fontSize: 12.5 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#fde68a', fontWeight: 700 }}>推理切口长度 ℓ</span>
            <span className="font-mono" style={{ fontWeight: 800 }}>{cutLength} 步</span>
          </div>
          <input type="range" min={1} max={24} value={cutLength} onChange={(e) => setCutLength(Number(e.target.value))} style={{ width: '100%', accentColor: '#f2d57e' }} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#6ee7b7', fontWeight: 700 }}>单步信息保留率 ρ</span>
            <span className="font-mono" style={{ fontWeight: 800 }}>{(retention * 100).toFixed(0)}%</span>
          </div>
          <input type="range" min={0.72} max={0.97} step={0.01} value={retention} onChange={(e) => setRetention(Number(e.target.value))} style={{ width: '100%', accentColor: '#34d399' }} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#93c5fd', fontWeight: 700 }}>审计样本预算 N</span>
            <span className="font-mono" style={{ fontWeight: 800 }}>{budget}</span>
          </div>
          <input type="range" min={200} max={20000} step={200} value={budget} onChange={(e) => setBudget(Number(e.target.value))} style={{ width: '100%', accentColor: '#38bdf8' }} />
        </label>
      </div>

      <div style={{ fontSize: 12.4, color: 'rgba(245,232,212,0.74)', display: 'flex', alignItems: 'center', gap: 6 }}>
        <Sparkles size={14} color="#38bdf8" />
        <span>
          {depth === 'researcher'
            ? '认证样本复杂度随切口长度呈 Θ(ρ⁻²ℓ) 指数级爆炸；完整九维相图请点击右上角直达地下「认证地平线」自主科研工作台。'
            : '大白话：就像传话游戏，每传一人听错 10%，传 12 个人后原话就面目全非——把长流程拆成短步骤加人工检查点才是正解！'}
        </span>
      </div>
    </div>
  );
};
