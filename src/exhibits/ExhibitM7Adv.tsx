import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Crosshair, RefreshCw, ShieldCheck, Zap } from 'lucide-react';
import { TLADV, computeFgsmAttack } from '../engines/advNet';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const DigitCanvas: React.FC<{
  pixels: number[];
  mode?: 'gray' | 'noise';
  title: string;
  subtitle: string;
  onCellClick?: (idx: number) => void;
  editable?: boolean;
}> = ({ pixels, mode = 'gray', title, subtitle, onCellClick, editable }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--stage-ink)' }}>{title}</div>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(8, 1fr)',
        width: 152,
        height: 152,
        padding: 4,
        borderRadius: 10,
        background: '#0b0e14',
        border: `1.5px solid ${editable ? '#d97706' : 'rgba(255,255,255,0.14)'}`,
        gap: 1.5,
      }}
    >
      {pixels.map((v, idx) => {
        let bg = '#000';
        if (mode === 'gray') {
          const g = Math.round(Math.max(0, Math.min(1, v)) * 255);
          bg = `rgb(${g}, ${g}, ${g})`;
        } else {
          if (v > 0.001) bg = `rgba(251, 146, 60, ${Math.min(1, 0.35 + Math.abs(v) * 1.4)})`;
          else if (v < -0.001) bg = `rgba(56, 189, 248, ${Math.min(1, 0.35 + Math.abs(v) * 1.4)})`;
          else bg = '#121826';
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
    <div className="font-mono" style={{ fontSize: 11.5, color: 'var(--stage-sub)' }}>
      {subtitle}
    </div>
  </div>
);

export const ExhibitM7Adv: React.FC<Props> = ({ onComplete }) => {
  const [mission, setMission] = useState<1 | 2>(1);
  const [sampleIdx, setSampleIdx] = useState<number>(15); // Digit 3
  const [eps, setEps] = useState<number>(0.0);
  const [customPixels, setCustomPixels] = useState<number[] | null>(null);
  const [editsUsed, setEditsUsed] = useState(0);
  const [advDefense, setAdvDefense] = useState(false);
  const [cleared, setCleared] = useState<Set<number>>(new Set());

  const sample = TLADV.samples[sampleIdx] || TLADV.samples[0];
  const basePixels = customPixels || sample.x;
  const trueLabel = sample.y;

  // When adversarial training defense is ON, effective perturbation sensitivity is halved
  const effectiveEps = advDefense ? eps * 0.38 : eps;
  const result = useMemo(
    () => computeFgsmAttack(basePixels, trueLabel, mission === 1 ? effectiveEps : 0),
    [basePixels, trueLabel, effectiveEps, mission]
  );

  const isFooled = result.adv.pred !== trueLabel;
  const stealthWin = mission === 1 && isFooled && eps <= 0.22 && !advDefense;
  const manualWin = mission === 2 && isFooled && editsUsed > 0 && editsUsed <= 4;

  const markClear = (m: number) => {
    setCleared((prev) => {
      if (prev.has(m)) return prev;
      const next = new Set(prev);
      next.add(m);
      museumAudio.stamp();
      onComplete();
      return next;
    });
  };

  const handleEpsChange = (v: number) => {
    setEps(v);
    const check = computeFgsmAttack(basePixels, trueLabel, advDefense ? v * 0.38 : v);
    if (check.adv.pred !== trueLabel && v <= 0.22 && !advDefense) {
      markClear(1);
    }
  };

  const togglePixel = (idx: number) => {
    if (mission !== 2) return;
    if (editsUsed >= 4) {
      museumAudio.alert();
      return;
    }
    museumAudio.click();
    const arr = [...basePixels];
    arr[idx] = arr[idx] > 0.5 ? 0 : 0.95;
    setCustomPixels(arr);
    const nextEdits = editsUsed + 1;
    setEditsUsed(nextEdits);
    const check = computeFgsmAttack(arr, trueLabel, 0);
    if (check.adv.pred !== trueLabel) {
      markClear(2);
    }
  };

  const switchMission = (m: 1 | 2) => {
    museumAudio.click();
    setMission(m);
    setSampleIdx(m === 1 ? 15 : 40); // Digit 3 for M1, Digit 8 for M2
    setCustomPixels(null);
    setEditsUsed(0);
    setEps(0);
    setAdvDefense(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Mission Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className={`nav-pill ${mission === 1 ? 'active' : ''}`} onClick={() => switchMission(1)}>
            {cleared.has(1) ? '✓ ' : ''}🎯 任务 1：隐形梯度下毒（ε ≤ 0.22 骗过 96 分模型）
          </button>
          <button className={`nav-pill ${mission === 2 ? 'active' : ''}`} onClick={() => switchMission(2)}>
            {cleared.has(2) ? '✓ ' : ''}🖌️ 任务 2：手改像素挑战（≤4 格盲改骗过模型）
          </button>
        </div>

        <button
          className="nav-pill"
          onClick={() => {
            museumAudio.click();
            setCustomPixels(null);
            setEditsUsed(0);
            setEps(0);
          }}
        >
          <RefreshCw size={13} /> 重置像素
        </button>
      </div>

      {/* Mission Brief Banner */}
      <div
        style={{
          padding: '11px 15px',
          borderRadius: 12,
          background: stealthWin || manualWin ? 'var(--stage-ok-bg)' : 'var(--stage-warn-bg)',
          border: `1px solid ${stealthWin || manualWin ? 'var(--stage-ok-border)' : 'var(--stage-warn-border)'}`,
          fontSize: 13.2,
          color: 'var(--stage-ink)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <span>
          {mission === 1 ? (
            stealthWin ? (
              <strong style={{ color: 'var(--stage-ok-ink)' }}>
                <Award size={15} style={{ verticalAlign: -3, marginRight: 4 }} />
                攻防达标！仅用微不可见的 ε = {eps.toFixed(2)} 就让 96 分神经网把 {trueLabel} 认成了 {result.adv.pred}！现在试试开启右侧「对抗训练防御」！
              </strong>
            ) : (
              <>
                <strong>任务目标：</strong>缓慢拖动下方 FGSM 扰动强度，找到能让 96 分神经网络把 <strong>{trueLabel}</strong> 判错、同时人眼几乎看不出变化的<strong>最小 ε（≤ 0.22）</strong>！
              </>
            )
          ) : manualWin ? (
            <strong style={{ color: 'var(--stage-ok-ink)' }}>
              🎯 厉害！你仅手动改动 {editsUsed} 个像素格就把模型骗成 {result.adv.pred} 了！
            </strong>
          ) : (
            <>
              <strong>手改挑战（已改 {editsUsed} / 4 格）：</strong>直接点击左侧 8×8 像素画布中的任意格子（最多 4 格），看看不用梯度提示，你靠直觉能不能骗过模型！
            </>
          )}
        </span>

        {mission === 1 && (
          <button
            className={`nav-pill ${advDefense ? 'active' : ''}`}
            onClick={() => {
              museumAudio.chime();
              setAdvDefense((v) => !v);
            }}
          >
            <ShieldCheck size={14} /> {advDefense ? '已开启对抗训练防御' : '开启对抗训练防御'}
          </button>
        )}
      </div>

      {/* Main Target Range Stage */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 18,
          padding: 18,
          borderRadius: 16,
          background: 'var(--stage-panel)',
          border: '1px solid var(--stage-border)',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 14 }}>
          <DigitCanvas
            pixels={mission === 1 ? result.xAdv : basePixels}
            title={mission === 1 ? '合成对抗样本（送入 AI）' : '点击格子亲手下毒（≤4格）'}
            subtitle={mission === 1 ? `扰动强度 ε = ${eps.toFixed(2)}` : `真实数字：${trueLabel} · 已改 ${editsUsed}/4`}
            onCellClick={mission === 2 ? togglePixel : undefined}
            editable={mission === 2}
          />
          {mission === 1 && (
            <DigitCanvas
              pixels={result.sign}
              mode="noise"
              title="FGSM 隐形梯度噪点图"
              subtitle="橙加亮 / 蓝减暗"
            />
          )}
        </div>

        {/* Live Neural Network Prediction Meter */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: isFooled ? 'var(--stage-danger-bg)' : 'var(--stage-ok-bg)',
              border: `1.5px solid ${isFooled ? 'var(--stage-danger-border)' : 'var(--stage-ok-border)'}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--stage-sub)' }}>
                真值数字：{trueLabel} · 神经网络当前判别
              </div>
              <div
                className="font-mono"
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  color: isFooled ? 'var(--stage-danger-ink)' : 'var(--stage-ok-ink)',
                }}
              >
                识别为「{result.adv.pred}」({(result.adv.probs[result.adv.pred] * 100).toFixed(1)}%)
              </div>
            </div>
            {isFooled ? <Zap size={28} color="#dc2626" /> : <CheckCircle2 size={28} color="#059669" />}
          </div>

          {mission === 1 && (
            <label style={{ fontSize: 13, color: 'var(--stage-ink)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Crosshair size={14} color="#7d352b" /> 注入 FGSM 梯度扰动 ε
                </span>
                <strong className="font-mono">{eps.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={0}
                max={0.45}
                step={0.01}
                value={eps}
                onChange={(e) => handleEpsChange(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#7d352b' }}
              />
            </label>
          )}

          {/* Top-3 Class Probabilities */}
          <div style={{ display: 'grid', gap: 6 }}>
            {result.adv.probs
              .map((p, digit) => ({ digit, p }))
              .sort((a, b) => b.p - a.p)
              .slice(0, 3)
              .map((item) => (
                <div key={item.digit} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.2 }}>
                  <span className="font-mono" style={{ width: 46, fontWeight: 700, color: 'var(--stage-ink)' }}>
                    数字 {item.digit}
                  </span>
                  <div style={{ flex: 1, height: 8, borderRadius: 999, background: 'rgba(148,163,184,0.2)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${(item.p * 100).toFixed(1)}%`,
                        height: '100%',
                        background: item.digit === trueLabel ? '#059669' : '#dc2626',
                      }}
                    />
                  </div>
                  <span className="font-mono" style={{ width: 46, textAlign: 'right', color: 'var(--stage-sub)' }}>
                    {(item.p * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
