import React, { useMemo, useState } from 'react';
import { Gauge, Sparkles, CheckCircle2 } from 'lucide-react';
import { CalibPreset, evaluateCalibration, generateCalibSamples } from '../engines/calibration';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

export const ExhibitM6Calib: React.FC<Props> = ({ onComplete }) => {
  const [preset, setPreset] = useState<CalibPreset>('overconfident');
  const [temp, setTemp] = useState<number>(1.0);
  const [numBins, setNumBins] = useState<number>(8);

  const samples = useMemo(() => generateCalibSamples(preset, 450), [preset]);
  const metrics = useMemo(() => evaluateCalibration(samples, temp, numBins), [samples, temp, numBins]);

  const isWellCalibrated = metrics.ece <= 0.045;

  const autoCalibrate = () => {
    museumAudio.chime();
    let bestT = 1.0;
    let bestEce = Infinity;
    for (let t = 0.35; t <= 3.5; t += 0.05) {
      const m = evaluateCalibration(samples, t, numBins);
      if (m.ece < bestEce) {
        bestEce = m.ece;
        bestT = t;
      }
    }
    setTemp(Number(bestT.toFixed(2)));
    onComplete();
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 22 }}>
      {/* Left: Reliability Diagram SVG */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <div style={{ fontSize: 12, color: '#2dd4bf', fontWeight: 700 }}>RELIABILITY DIAGRAM · 可靠性校准曲线</div>
            <h3 className="font-serif" style={{ margin: '2px 0 0', fontSize: 19 }}>
              横轴「AI 声称有多准」vs 纵轴「实际有多准」
            </h3>
          </div>
          <span
            className="font-mono"
            style={{
              fontSize: 12,
              padding: '4px 10px',
              borderRadius: 999,
              background: isWellCalibrated ? 'rgba(52,211,153,0.16)' : 'rgba(239,68,68,0.16)',
              color: isWellCalibrated ? '#6ee7b7' : '#fca5a5',
              border: `1px solid ${isWellCalibrated ? 'rgba(52,211,153,0.4)' : 'rgba(239,68,68,0.4)'}`,
            }}
          >
            ECE = {(metrics.ece * 100).toFixed(1)}% {isWellCalibrated ? '✓ 校准良好' : '⚠ 置信度失真'}
          </span>
        </div>

        <div
          style={{
            background: 'rgba(6, 9, 16, 0.85)',
            border: '1px solid rgba(255,255,255,0.09)',
            borderRadius: 14,
            padding: 14,
          }}
        >
          <svg viewBox="0 0 460 310" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Grid */}
            {[0, 0.25, 0.5, 0.75, 1].map((v) => {
              const y = 265 - v * 230;
              const x = 52 + v * 370;
              return (
                <g key={v}>
                  <line x1="52" y1={y} x2="422" y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
                  <text x="44" y={y + 4} fill="#64748b" fontSize="11" textAnchor="end" fontFamily="monospace">
                    {Math.round(v * 100)}%
                  </text>
                  <text x={x} y="284" fill="#64748b" fontSize="11" textAnchor="middle" fontFamily="monospace">
                    {Math.round(v * 100)}%
                  </text>
                </g>
              );
            })}

            {/* Perfect Calibration Diagonal */}
            <line x1="52" y1="265" x2="422" y2="35" stroke="#f2d57e" strokeWidth="2" strokeDasharray="6 5" opacity={0.8} />

            {/* Bars + Confidence Gap Shading */}
            {metrics.bins.map((b) => {
              if (b.count === 0) return null;
              const bw = 370 / numBins;
              const x = 52 + b.idx * bw + 4;
              const w = Math.max(8, bw - 8);
              const accH = b.avgAcc * 230;
              const accY = 265 - accH;
              const confY = 265 - b.avgConf * 230;
              const gapTop = Math.min(accY, confY);
              const gapH = Math.abs(accY - confY);
              const overconf = b.avgConf > b.avgAcc;

              return (
                <g key={b.idx}>
                  {/* True Accuracy Bar */}
                  <rect
                    x={x}
                    y={accY}
                    width={w}
                    height={accH}
                    rx="4"
                    fill="rgba(45, 212, 191, 0.55)"
                    stroke="#2dd4bf"
                    strokeWidth="1.2"
                  />
                  {/* Error Gap Bar */}
                  {gapH > 1 && (
                    <rect
                      x={x}
                      y={gapTop}
                      width={w}
                      height={gapH}
                      rx="3"
                      fill={overconf ? 'rgba(239, 68, 68, 0.32)' : 'rgba(56, 189, 248, 0.28)'}
                      stroke={overconf ? '#ef4444' : '#38bdf8'}
                      strokeDasharray="3 2"
                    />
                  )}
                </g>
              );
            })}

            <text x="237" y="304" fill="#94a3b8" fontSize="11.5" textAnchor="middle">
              AI 宣称的置信度（“我有多少把握”）→
            </text>
            <text x="418" y="24" fill="#f2d57e" fontSize="11" textAnchor="end">
              --- 理想诚实线 (y = x)
            </text>
          </svg>
        </div>
      </div>

      {/* Right: Controls & Medical Diagnosis Reality Check */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            padding: 16,
            borderRadius: 14,
            background: 'var(--stage-panel-alt)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>切换待测 AI 模型</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'overconfident' as CalibPreset, label: '过度自信模型 (深网常见)' },
              { id: 'underconfident' as CalibPreset, label: '过度保守模型' },
              { id: 'well_calibrated' as CalibPreset, label: '出厂良好模型' },
            ].map((p) => (
              <button
                key={p.id}
                className={`nav-pill ${preset === p.id ? 'active' : ''}`}
                style={{ fontSize: 12.5, padding: '6px 12px' }}
                onClick={() => {
                  museumAudio.click();
                  setPreset(p.id);
                  setTemp(1.0);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Temperature Scaling Calibration Knob */}
        <div
          style={{
            padding: 16,
            borderRadius: 14,
            background: 'rgba(45, 212, 191, 0.06)',
            border: '1px solid rgba(45, 212, 191, 0.26)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 13.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Gauge size={15} color="#2dd4bf" /> 事后校准 · 温度缩放 (Temperature Scaling)
            </span>
            <strong className="font-mono" style={{ color: '#2dd4bf', fontSize: 14 }}>
              T = {temp.toFixed(2)}
            </strong>
          </div>
          <input
            type="range"
            className="lab-slider"
            min={0.35}
            max={3.5}
            step={0.05}
            value={temp}
            onChange={(e) => {
              const v = Number(e.target.value);
              setTemp(v);
              const nextM = evaluateCalibration(samples, v, numBins);
              if (nextM.ece <= 0.045) onComplete();
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 5 }}>
            <span>T &lt; 1 更自信</span>
            <span>T = 1.0 原始输出</span>
            <span>T &gt; 1 降温挤水分</span>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="btn-brass" style={{ padding: '8px 16px', fontSize: 13 }} onClick={autoCalibrate}>
              <Sparkles size={14} /> 一键搜索最优校准温度
            </button>
            <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              分桶数：
              <select
                value={numBins}
                onChange={(e) => setNumBins(Number(e.target.value))}
                style={{
                  background: '#0f1624',
                  color: 'var(--stage-ink)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  borderRadius: 6,
                  padding: '3px 6px',
                }}
              >
                <option value={5}>5 桶</option>
                <option value={8}>8 桶</option>
                <option value={12}>12 桶</option>
              </select>
            </label>
          </div>
        </div>

        {/* Metrics KPI Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          <div style={{ padding: 12, borderRadius: 12, background: 'var(--stage-panel-alt)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>平均宣称把握</div>
            <div className="font-mono" style={{ fontSize: 20, fontWeight: 700, color: '#f2d57e', marginTop: 2 }}>
              {(metrics.avgConf * 100).toFixed(1)}%
            </div>
          </div>
          <div style={{ padding: 12, borderRadius: 12, background: 'var(--stage-panel-alt)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>真实正确率</div>
            <div className="font-mono" style={{ fontSize: 20, fontWeight: 700, color: '#2dd4bf', marginTop: 2 }}>
              {(metrics.accuracy * 100).toFixed(1)}%
            </div>
          </div>
          <div style={{ padding: 12, borderRadius: 12, background: 'var(--stage-panel-alt)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Brier 评分</div>
            <div className="font-mono" style={{ fontSize: 20, fontWeight: 700, color: 'var(--stage-ink)', marginTop: 2 }}>
              {metrics.brier.toFixed(3)}
            </div>
          </div>
        </div>

        {isWellCalibrated && (
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: 'rgba(52,211,153,0.1)',
              border: '1px solid rgba(52,211,153,0.35)',
              fontSize: 13,
              color: 'var(--stage-ok-ink)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <CheckCircle2 size={16} color="#34d399" />
            校准成功！注意：温度缩放完全没有改变分类准确率，却让 AI 报出的百分比变得诚实可信。
          </div>
        )}
      </div>
    </div>
  );
};

