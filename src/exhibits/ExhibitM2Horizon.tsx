import React, { useMemo, useState } from 'react';
import { ShieldCheck, ShieldOff, Compass } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

export const ExhibitM2Horizon: React.FC<Props> = ({ onComplete }) => {
  const [cutLen, setCutLen] = useState<number>(6);       // 切口长度 ℓ
  const [rho, setRho] = useState<number>(0.85);          // 单步保留率 ρ
  const [dataExp, setDataExp] = useState<number>(12);    // 数据量 N = 2^dataExp
  const [writeBits, setWriteBits] = useState<number>(24); // 写入预算 W (bits)
  const [noiseFloor, setNoiseFloor] = useState<number>(0.08); // 扰动噪声地板 ξ

  const calc = useMemo(() => {
    const N = Math.pow(2, dataExp);
    const signal = Math.pow(rho, cutLen);
    const evidenceCost = Math.ceil(Math.pow(rho, -2 * cutLen));
    const lnInvRho = Math.log(1 / Math.max(0.1, Math.min(0.99, rho)));

    // Three quantitative horizons (matching research model)
    const lEvidence = Math.max(1, Math.floor(Math.log(N) / (2 * lnInvRho)));
    const lWrite = Math.max(1, Math.floor(writeBits / 2.2));
    const lFloor = Math.max(1, Math.floor(Math.log(1 / Math.max(0.005, noiseFloor)) / lnInvRho));
    const lStar = Math.min(lEvidence, lWrite, lFloor);

    let bottleneck = '证据代价墙';
    if (lStar === lWrite) bottleneck = '写入预算墙';
    else if (lStar === lFloor) bottleneck = '噪声地板墙';

    const certified = cutLen <= lStar;
    return { N, signal, evidenceCost, lEvidence, lWrite, lFloor, lStar, bottleneck, certified };
  }, [cutLen, rho, dataExp, writeBits, noiseFloor]);

  const maxBar = 24;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Visual Corridor Beam Metaphor */}
      <div
        style={{
          padding: 20,
          borderRadius: 16,
          background: 'rgba(6, 9, 16, 0.85)',
          border: `1px solid ${calc.certified ? 'rgba(56, 189, 248, 0.35)' : 'rgba(239, 68, 68, 0.45)'}`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 12, color: '#38bdf8', fontWeight: 700 }}>SIGNAL CORRIDOR · 传话走廊衰减实景</div>
            <div style={{ fontSize: 13.5, color: 'var(--stage-sub)', marginTop: 2 }}>
              每经过 1 步推理，可验证信号衰减为上一步的 {(rho * 100).toFixed(0)}%；超过最短木板 <strong style={{ color: '#f2d57e' }}>ℓ* = {calc.lStar}</strong> 后，认证钢印失效。
            </div>
          </div>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 999,
              fontWeight: 700,
              fontSize: 13,
              background: calc.certified ? 'rgba(52, 211, 153, 0.16)' : 'rgba(239, 68, 68, 0.18)',
              color: calc.certified ? '#6ee7b7' : '#fca5a5',
              border: `1px solid ${calc.certified ? '#34d399' : '#ef4444'}`,
            }}
          >
            {calc.certified ? <ShieldCheck size={16} /> : <ShieldOff size={16} />}
            {calc.certified ? `CERTIFIED（ℓ=${cutLen} ≤ ℓ*=${calc.lStar}）` : `超出认证地平线（ℓ=${cutLen} > ℓ*=${calc.lStar}）`}
          </span>
        </div>

        {/* Step-by-step Glowing Corridor Nodes */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(16, 1fr)', gap: 5, marginBottom: 14 }}>
          {Array.from({ length: 16 }).map((_, idx) => {
            const step = idx + 1;
            const sVal = Math.pow(rho, step);
            const active = step <= cutLen;
            const beyondHorizon = step > calc.lStar;
            return (
              <div
                key={step}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: 44,
                    borderRadius: 8,
                    background: active
                      ? beyondHorizon
                        ? `rgba(239, 68, 68, ${0.22 + sVal * 0.5})`
                        : `rgba(56, 189, 248, ${0.18 + sVal * 0.72})`
                      : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${
                      step === calc.lStar
                        ? '#f2d57e'
                        : active
                        ? beyondHorizon
                          ? '#ef4444'
                          : '#38bdf8'
                        : 'rgba(255,255,255,0.07)'
                    }`,
                    display: 'grid',
                    placeItems: 'center',
                    fontFamily: 'monospace',
                    fontSize: 10,
                    color: active ? '#fff' : '#475569',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {Math.round(sVal * 100)}%
                </div>
                <span className="font-mono" style={{ fontSize: 10, color: step === calc.lStar ? '#f2d57e' : '#64748b' }}>
                  {step === calc.lStar ? `ℓ*` : step}
                </span>
              </div>
            );
          })}
        </div>

        {/* Three Horizon Walls Comparison */}
        <div style={{ display: 'grid', gap: 8 }}>
          {[
            { label: '① 证据代价地平线 (N ≥ Θ(ρ⁻²ℓ))', val: calc.lEvidence, color: '#38bdf8' },
            { label: '② 写入预算地平线 (容量上限 W)', val: calc.lWrite, color: '#f59e0b' },
            { label: '③ 噪声地板地平线 (ρℓ ≥ ξ)', val: calc.lFloor, color: '#a78bfa' },
          ].map((h) => {
            const isBottleneck = h.val === calc.lStar;
            return (
              <div key={h.label} style={{ display: 'grid', gridTemplateColumns: '215px 1fr 48px', alignItems: 'center', gap: 10, fontSize: 12.5 }}>
                <span style={{ color: isBottleneck ? '#f2d57e' : '#cbd5e1', fontWeight: isBottleneck ? 700 : 400 }}>
                  {h.label}
                </span>
                <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.07)', overflow: 'hidden', position: 'relative' }}>
                  <div
                    style={{
                      width: `${Math.min(100, (h.val / maxBar) * 100)}%`,
                      height: '100%',
                      background: h.color,
                      borderRadius: 999,
                      transition: 'width 0.2s ease',
                    }}
                  />
                </div>
                <span className="font-mono" style={{ textAlign: 'right', color: isBottleneck ? '#f2d57e' : '#94a3b8', fontWeight: 700 }}>
                  ℓ={h.val}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls & Quantitative Telemetry */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        <div style={{ padding: 16, borderRadius: 14, background: 'var(--stage-panel-alt)', border: '1px solid var(--border-subtle)', display: 'grid', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
              <span>受保护切口长度（推理步数 ℓ）</span>
              <strong className="font-mono" style={{ color: '#38bdf8' }}>ℓ = {cutLen}</strong>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={1}
              max={16}
              step={1}
              value={cutLen}
              onChange={(e) => {
                const v = Number(e.target.value);
                setCutLen(v);
                if (v > calc.lStar) {
                  museumAudio.alert();
                  onComplete();
                }
              }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
              <span>单步信息保留率 ρ</span>
              <strong className="font-mono" style={{ color: '#f2d57e' }}>ρ = {rho.toFixed(2)}</strong>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={0.55}
              max={0.96}
              step={0.01}
              value={rho}
              onChange={(e) => {
                setRho(Number(e.target.value));
                onComplete();
              }}
            />
          </div>
        </div>

        <div style={{ padding: 16, borderRadius: 14, background: 'var(--stage-panel-alt)', border: '1px solid var(--border-subtle)', display: 'grid', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
              <span>可用审计样本量 N = 2^{dataExp}</span>
              <strong className="font-mono" style={{ color: '#34d399' }}>{calc.N.toLocaleString()}</strong>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={8}
              max={18}
              step={1}
              value={dataExp}
              onChange={(e) => setDataExp(Number(e.target.value))}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
              <span>参数写入预算 W（bit）</span>
              <strong className="font-mono" style={{ color: '#f59e0b' }}>W = {writeBits} bit</strong>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={8}
              max={48}
              step={2}
              value={writeBits}
              onChange={(e) => setWriteBits(Number(e.target.value))}
            />
          </div>
        </div>

        <div
          style={{
            padding: 16,
            borderRadius: 14,
            background: 'rgba(56, 189, 248, 0.07)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: '#38bdf8', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Compass size={14} /> 实时定量读数
            </div>
            <div style={{ marginTop: 8, display: 'grid', gap: 6, fontSize: 13 }}>
              <div>
                端点残余信号 ρ^ℓ：<strong className="font-mono" style={{ color: 'var(--stage-ink)' }}>{(calc.signal * 100).toFixed(1)}%</strong>
              </div>
              <div>
                所需最小证据量 N*：<strong className="font-mono" style={{ color: '#f2d57e' }}>{calc.evidenceCost.toLocaleString()} 条</strong>
              </div>
              <div>
                当前决定性瓶颈：<strong style={{ color: 'var(--stage-danger-ink)' }}>{calc.bottleneck}</strong>
              </div>
            </div>
          </div>

          <div style={{ fontSize: 12, color: 'var(--stage-sub)', lineHeight: 1.55 }}>
            💡 点击上方 <strong>「03 自主科研工作台」</strong> 可进入完整 9 切面论文交互台（含三种时钟、复现表与命令面板）。
          </div>
        </div>
      </div>
    </div>
  );
};

