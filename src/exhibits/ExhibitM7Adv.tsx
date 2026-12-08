import React, { useMemo, useState } from 'react';
import { Crosshair, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { TLADV, computeFgsmAttack } from '../engines/advNet';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const DigitGrid: React.FC<{
  pixels: number[];
  mode?: 'gray' | 'noise';
  title: string;
  subtitle: string;
  onCellClick?: (idx: number) => void;
}> = ({ pixels, mode = 'gray', title, subtitle, onCellClick }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--stage-ink)' }}>{title}</div>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(8, 1fr)',
        width: 144,
        height: 144,
        padding: 4,
        borderRadius: 10,
        background: '#05070c',
        border: '1px solid rgba(255,255,255,0.14)',
        gap: 1,
      }}
    >
      {pixels.map((v, idx) => {
        let bg = '#000';
        if (mode === 'gray') {
          const g = Math.round(Math.max(0, Math.min(1, v)) * 255);
          bg = `rgb(${g}, ${g}, ${g})`;
        } else {
          // Signed gradient noise: positive = warm orange, negative = cool cyan
          if (v > 0.001) bg = `rgba(251, 146, 60, ${Math.min(1, 0.35 + Math.abs(v) * 1.4)})`;
          else if (v < -0.001) bg = `rgba(56, 189, 248, ${Math.min(1, 0.35 + Math.abs(v) * 1.4)})`;
          else bg = '#0d1320';
        }
        return (
          <div
            key={idx}
            onClick={() => onCellClick?.(idx)}
            style={{
              background: bg,
              borderRadius: 2,
              cursor: onCellClick ? 'pointer' : 'default',
            }}
          />
        );
      })}
    </div>
    <div className="font-mono" style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
      {subtitle}
    </div>
  </div>
);

export const ExhibitM7Adv: React.FC<Props> = ({ onComplete }) => {
  const [sampleIdx, setSampleIdx] = useState<number>(15); // Hero digit 3 (index 15 in samples)
  const [customPixels, setCustomPixels] = useState<number[] | null>(null);
  const [eps, setEps] = useState<number>(0.0);

  const sample = TLADV.samples[sampleIdx] || TLADV.samples[0];
  const basePixels = customPixels || sample.x;
  const trueLabel = sample.y;

  const result = useMemo(
    () => computeFgsmAttack(basePixels, trueLabel, eps),
    [basePixels, trueLabel, eps]
  );

  const isFooled = result.adv.pred !== trueLabel;

  const togglePixel = (idx: number) => {
    museumAudio.click();
    const arr = [...basePixels];
    arr[idx] = arr[idx] > 0.5 ? 0 : 0.95;
    setCustomPixels(arr);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top Sample Selector */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          padding: 14,
          borderRadius: 12,
          background: 'var(--stage-panel-alt)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>选择真实测试数字：</span>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
            const targetIdx = d * 5;
            const active = sample.y === d;
            return (
              <button
                key={d}
                onClick={() => {
                  museumAudio.click();
                  setSampleIdx(targetIdx);
                  setCustomPixels(null);
                  setEps(0);
                }}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono)',
                  cursor: 'pointer',
                  background: active ? 'rgba(251, 146, 60, 0.24)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${active ? '#fb923c' : 'rgba(255,255,255,0.1)'}`,
                  color: active ? '#fdba74' : '#cbd5e1',
                }}
              >
                {d}
              </button>
            );
          })}
        </div>

        <button
          className="nav-pill"
          onClick={() => {
            museumAudio.click();
            setCustomPixels(null);
            setEps(0);
          }}
        >
          <RefreshCw size={13} /> 重置像素与噪声
        </button>
      </div>

      {/* Three-stage Visual Equation: Clean + eps * sign(grad) = Adversarial */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 18,
          padding: 20,
          borderRadius: 16,
          background: 'rgba(7, 9, 14, 0.72)',
          border: `1px solid ${isFooled ? 'rgba(239,68,68,0.45)' : 'rgba(255,255,255,0.08)'}`,
        }}
      >
        <DigitGrid
          pixels={basePixels}
          title="① 原始图像（可点击修改像素）"
          subtitle={`真实标签: ${trueLabel} · 原预测: ${result.clean.pred} (${(result.clean.conf * 100).toFixed(1)}%)`}
          onCellClick={togglePixel}
        />

        <div className="font-mono" style={{ fontSize: 22, color: '#fb923c', fontWeight: 700 }}>
          + ε ×
        </div>

        <DigitGrid
          pixels={result.sign}
          mode="noise"
          title="② FGSM 梯度方向 sign(∇L)"
          subtitle="橙=+1 蓝=-1（现场实时求导）"
        />

        <div className="font-mono" style={{ fontSize: 22, color: '#94a3b8', fontWeight: 700 }}>
          =
        </div>

        <DigitGrid
          pixels={result.xAdv}
          title="③ 攻击后图像（人眼几乎不变）"
          subtitle={`AI 预测: ${result.adv.pred} (${(result.adv.conf * 100).toFixed(1)}%)`}
        />
      </div>

      {/* Perturbation Slider & Status */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 18,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            padding: 16,
            borderRadius: 14,
            background: 'rgba(251, 146, 60, 0.07)',
            border: '1px solid rgba(251, 146, 60, 0.3)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13.5 }}>
            <span style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Crosshair size={15} color="#fb923c" /> 拖动攻击扰动强度 ε
            </span>
            <strong className="font-mono" style={{ color: '#fb923c' }}>
              ε = {eps.toFixed(2)}（L∞ = {result.lInf.toFixed(2)}）
            </strong>
          </div>
          <input
            type="range"
            className="lab-slider"
            min={0}
            max={0.45}
            step={0.01}
            value={eps}
            onChange={(e) => {
              const v = Number(e.target.value);
              setEps(v);
              const next = computeFgsmAttack(basePixels, trueLabel, v);
              if (next.adv.pred !== trueLabel) {
                museumAudio.alert();
                onComplete();
              }
            }}
          />
          <div style={{ marginTop: 10, fontSize: 13 }}>
            {isFooled ? (
              <span style={{ color: 'var(--stage-danger-ink)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <AlertTriangle size={15} /> 攻破成功！人眼看仍是「{trueLabel}」，96分真实模型却认成了「{result.adv.pred}」！
              </span>
            ) : (
              <span style={{ color: 'var(--stage-ok-ink)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={15} /> 当前预测仍为「{result.adv.pred}」，继续向右增大 ε 击穿决策边界！
              </span>
            )}
          </div>
        </div>

        {/* Live 10-Class Probability Bars */}
        <div
          style={{
            padding: 14,
            borderRadius: 14,
            background: 'var(--stage-panel-alt)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
            实时 10 分类 Softmax 概率分布（真实权重：sklearn digits, acc = {(TLADV.acc * 100).toFixed(0)}%）
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 6, alignItems: 'end', height: 90 }}>
            {result.adv.probs.map((p, digit) => {
              const isPred = digit === result.adv.pred;
              const isTrue = digit === trueLabel;
              return (
                <div key={digit} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ fontSize: 9.5, fontFamily: 'monospace', color: isPred ? '#f8fafc' : '#64748b' }}>
                    {Math.round(p * 100)}%
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: `${Math.max(4, p * 60)}px`,
                      borderRadius: 4,
                      background: isPred
                        ? isTrue
                          ? '#34d399'
                          : '#ef4444'
                        : isTrue
                        ? 'rgba(52, 211, 153, 0.35)'
                        : 'rgba(255, 255, 255, 0.14)',
                      transition: 'height 0.12s ease',
                    }}
                  />
                  <div className="font-mono" style={{ fontSize: 11, fontWeight: isPred || isTrue ? 700 : 400, color: isTrue ? '#34d399' : isPred ? '#f87171' : '#94a3b8' }}>
                    {digit}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

