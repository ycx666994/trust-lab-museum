import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Crosshair, RotateCcw, Zap } from 'lucide-react';
import { computeFgsmAttack, computePgdAttack, TLADV } from '../engines/advNet';
import { useExhibitDepth } from '../components/ExhibitShell';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const DigitGrid: React.FC<{ pixels: number[]; title: string; subtitle: string; mode?: 'gray' | 'signed' }> = ({
  pixels,
  title,
  subtitle,
  mode = 'gray',
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
    <div style={{ fontSize: 12, fontWeight: 700, color: '#fff8ee' }}>{title}</div>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(8, 1fr)',
        width: 128,
        height: 128,
        border: '1px solid rgba(242,213,126,0.35)',
        background: '#090705',
      }}
    >
      {pixels.map((v, i) => {
        let bg = '#000';
        if (mode === 'gray') {
          const c = Math.round(Math.max(0, Math.min(1, v)) * 255);
          bg = `rgb(${c}, ${Math.round(c * 0.96)}, ${Math.round(c * 0.88)})`;
        } else {
          const mag = Math.min(1, Math.abs(v) * 4.5);
          bg = v > 0 ? `rgba(248, 113, 113, ${mag})` : `rgba(56, 189, 248, ${mag})`;
        }
        return <div key={i} style={{ background: bg }} />;
      })}
    </div>
    <div className="font-mono" style={{ fontSize: 11, color: 'rgba(245,232,212,0.72)' }}>{subtitle}</div>
  </div>
);

export const ExhibitM7Adv: React.FC<Props> = ({ onComplete }) => {
  const depth = useExhibitDepth();

  const [sampleIdx, setSampleIdx] = useState<number>(3);
  const [attackMode, setAttackMode] = useState<'fgsm' | 'pgd' | 'targeted'>('fgsm');
  const [targetDigit, setTargetDigit] = useState<number>(8);
  const [eps, setEps] = useState<number>(0.18);
  const [solved, setSolved] = useState<boolean>(false);

  const sample = TLADV.samples[sampleIdx % TLADV.samples.length];

  const result = useMemo(() => {
    if (attackMode === 'fgsm') {
      return computeFgsmAttack(sample.x, sample.y, eps);
    }
    if (attackMode === 'pgd') {
      return computePgdAttack(sample.x, sample.y, eps, 5);
    }
    return computePgdAttack(sample.x, sample.y, eps, 6, targetDigit);
  }, [sample, attackMode, eps, targetDigit]);

  const fooled = result.adv.pred !== sample.y;
  const targetedHit = attackMode === 'targeted' ? result.adv.pred === targetDigit : fooled;
  const stealthPass = fooled && eps <= 0.25;

  const handleClaimStamp = () => {
    if (!stealthPass) return;
    museumAudio.stamp();
    setSolved(true);
    onComplete();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Top Attack Method Selector & Sample Switcher */}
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
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          {[
            { id: 'fgsm' as const, label: '单步 FGSM 梯度攻击' },
            { id: 'pgd' as const, label: '5 步 PGD 迭代强攻' },
            { id: 'targeted' as const, label: '定向伪装攻击（指鹿为马）' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                museumAudio.click();
                setAttackMode(m.id);
              }}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: `2px solid ${attackMode === m.id ? '#f2d57e' : 'transparent'}`,
                padding: '4px 0',
                color: attackMode === m.id ? '#fde68a' : 'rgba(245,232,212,0.62)',
                fontSize: 13,
                fontWeight: attackMode === m.id ? 800 : 600,
                cursor: 'pointer',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[0, 3, 5, 7, 12, 18].map((idx) => {
            const s = TLADV.samples[idx];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  museumAudio.click();
                  setSampleIdx(idx);
                }}
                style={{
                  padding: '4px 9px',
                  borderRadius: 4,
                  background: sampleIdx === idx ? '#7d352b' : 'rgba(255,255,255,0.06)',
                  border: `1px solid ${sampleIdx === idx ? '#f2d57e' : 'rgba(255,255,255,0.16)'}`,
                  color: '#fff8ee',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                数字 {s.y}
              </button>
            );
          })}
        </div>
      </div>

      {/* Targeted Digit Picker (only in targeted mode) */}
      {attackMode === 'targeted' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12.5 }}>
          <span style={{ color: '#fde68a', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Crosshair size={14} /> 指定想让 AI 强行误判成的目标数字：
          </span>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                museumAudio.click();
                setTargetDigit(d);
              }}
              style={{
                width: 28,
                height: 28,
                borderRadius: 4,
                background: targetDigit === d ? '#be123c' : 'rgba(255,255,255,0.07)',
                border: `1px solid ${targetDigit === d ? '#fda4af' : 'rgba(255,255,255,0.16)'}`,
                color: '#fff8ee',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {d}
            </button>
          ))}
        </div>
      )}

      {/* Main Two-Column Visual Equation (Clean + Noise = Adversarial) + 10-Class Live Probs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(260px, 0.85fr)', gap: 28, alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: 14 }}>
          <DigitGrid
            pixels={sample.x}
            title={`原始图像 (真值=${sample.y})`}
            subtitle={`AI 识别: ${result.clean.pred} (${(result.clean.conf * 100).toFixed(1)}%)`}
          />
          <span style={{ fontSize: 22, color: '#f2d57e', fontWeight: 800 }}>+</span>
          <DigitGrid
            pixels={result.delta}
            title={`梯度扰动 (ε=${eps.toFixed(2)})`}
            subtitle={`L∞=${result.lInf.toFixed(2)} · L2=${result.l2.toFixed(2)}`}
            mode="signed"
          />
          <span style={{ fontSize: 22, color: '#f2d57e', fontWeight: 800 }}>=</span>
          <DigitGrid
            pixels={result.xAdv}
            title={fooled ? '⚠️ 欺骗成功！' : '对抗合成图'}
            subtitle={`AI 识别: ${result.adv.pred} (${(result.adv.conf * 100).toFixed(1)}%)`}
          />
        </div>

        {/* Live 10-Class Softmax Probability Distribution */}
        <div style={{ borderLeft: '1px solid rgba(255,255,255,0.14)', paddingLeft: 22 }}>
          <div className="font-mono" style={{ fontSize: 10.8, color: '#f2d57e', marginBottom: 10 }}>
            REAL 96% SOFTMAX CLASSIFIER · 10 分类实时概率
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {result.adv.probs.map((p, digit) => {
              const isTrue = digit === sample.y;
              const isPred = digit === result.adv.pred;
              const barColor = isPred && !isTrue ? '#f87171' : isTrue ? '#34d399' : 'rgba(245,232,212,0.35)';
              return (
                <div key={digit} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5 }}>
                  <span className="font-mono" style={{ width: 22, color: isTrue ? '#6ee7b7' : isPred ? '#fca5a5' : 'rgba(245,232,212,0.65)', fontWeight: 700 }}>
                    {digit}
                  </span>
                  <div style={{ flex: 1, height: 7, background: 'rgba(255,255,255,0.08)' }}>
                    <div style={{ width: `${Math.min(100, p * 100)}%`, height: '100%', background: barColor, transition: 'width 0.16s ease' }} />
                  </div>
                  <span className="font-mono" style={{ width: 42, textAlign: 'right', color: '#fff8ee' }}>
                    {(p * 100).toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Slider + Stealth Challenge Bar */}
      <div style={{ paddingTop: 16, borderTop: '1px solid rgba(242,213,126,0.2)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 13 }}>
          <span style={{ color: '#fde68a', fontWeight: 700, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Zap size={14} color="#f59e0b" /> 扰动强度 ε = {eps.toFixed(2)}
          </span>
          <input
            type="range"
            min={0}
            max={0.45}
            step={0.01}
            value={eps}
            onChange={(e) => setEps(Number(e.target.value))}
            style={{ flex: 1, accentColor: '#f59e0b' }}
          />
          <button
            type="button"
            onClick={() => setEps(0)}
            style={{ background: 'none', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 4, padding: '4px 9px', color: '#e7dac6', fontSize: 11.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
          >
            <RotateCcw size={12} /> 归零
          </button>
        </label>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ fontSize: 12.5, color: 'rgba(245,232,212,0.78)' }}>
            {depth === 'researcher'
              ? '实时解析求导：∇_x L = Σ_c (p_c − 1[c=y]) W_{c,i}；PGD 沿 L∞ 球面多步迭代比单步 FGSM 攻击效率显著更高。'
              : `🎯 隐蔽破盾挑战：在人眼几乎察觉不到的微小扰动 ε ≤ 0.25 下骗过 96% 视觉模型${attackMode === 'targeted' ? `（定向命中 ${targetDigit}：${targetedHit ? '已命中' : '未命中'}）` : ''}！`}
          </div>

          <button
            type="button"
            disabled={!stealthPass}
            onClick={handleClaimStamp}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              borderRadius: 4,
              background: stealthPass ? '#059669' : 'rgba(255,255,255,0.1)',
              border: 'none',
              color: '#fff',
              fontSize: 12.5,
              fontWeight: 800,
              cursor: stealthPass ? 'pointer' : 'not-allowed',
            }}
          >
            {solved ? <><CheckCircle2 size={14} /> 已盖章解锁第二展间</> : <><Award size={14} /> 确认隐蔽攻破并盖章</>}
          </button>
        </div>
      </div>
    </div>
  );
};
