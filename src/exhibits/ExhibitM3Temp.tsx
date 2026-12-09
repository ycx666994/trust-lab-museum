import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Dices, Flame, ShieldCheck } from 'lucide-react';
import {
  evaluateLogits,
  REAL_LOGIT_SCENARIOS,
  sampleTokens,
} from '../engines/realLogits';
import { useExhibitDepth } from '../components/ExhibitShell';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

export const ExhibitM3Temp: React.FC<Props> = ({ onComplete }) => {
  const depth = useExhibitDepth();

  const [scenarioIdx, setScenarioIdx] = useState<number>(0);
  const [temperature, setTemperature] = useState<number>(1.35);
  const [topP, setTopP] = useState<number>(1.0);
  const [seed, setSeed] = useState<number>(7);
  const [cleared, setCleared] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const scenario = REAL_LOGIT_SCENARIOS[scenarioIdx];

  const evalRes = useMemo(
    () => evaluateLogits(scenario.tokens, temperature, topP),
    [scenario, temperature, topP],
  );

  // 3-run stochastic consistency probe
  const threeSamples = useMemo(
    () => sampleTokens(scenario.tokens, evalRes.probs, 3, seed),
    [scenario, evalRes.probs, seed],
  );

  const isInSafeZone =
    temperature >= scenario.safeTempRange[0] &&
    temperature <= scenario.safeTempRange[1] &&
    (scenario.id === 'poetry'
      ? evalRes.entropyBits >= 1.4 && evalRes.hallucinationMass < 0.12
      : evalRes.hallucinationMass < 0.05);

  const clearedCount = Object.values(cleared).filter(Boolean).length;

  const handleConfirmTuning = () => {
    if (!isInSafeZone) {
      museumAudio.alert();
      setToastMsg(
        scenario.id === 'poetry'
          ? '⚠️ 创意场景需要 0.75~1.25 之间的适度温度（香农熵 ≥ 1.4 bits 且胡话概率 < 12%），再微调试试！'
          : `⚠️ 当前幻觉风险仍有 ${(evalRes.hallucinationMass * 100).toFixed(1)}%！请把温度 T 调低至 ${scenario.safeTempRange[0]}~${scenario.safeTempRange[1]} 安全区间！`,
      );
      return;
    }
    museumAudio.stamp();
    const next = { ...cleared, [scenario.id]: true };
    setCleared(next);
    setToastMsg(`✓ 「${scenario.title}」调温审计通过！`);
    if (Object.values(next).filter(Boolean).length >= REAL_LOGIT_SCENARIOS.length) {
      onComplete();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Top Scenario Hairline Selector */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          paddingBottom: 12,
          borderBottom: '1px solid rgba(242, 213, 126, 0.2)',
        }}
      >
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          {REAL_LOGIT_SCENARIOS.map((sc, idx) => {
            const active = scenarioIdx === idx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  museumAudio.click();
                  setScenarioIdx(idx);
                  setTemperature(sc.id === 'poetry' ? 0.15 : 1.35);
                  setTopP(1.0);
                  setToastMsg(null);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: `2px solid ${active ? '#f2d57e' : 'transparent'}`,
                  padding: '4px 0',
                  color: active ? '#fde68a' : 'rgba(245,232,212,0.62)',
                  fontSize: 13,
                  fontWeight: active ? 800 : 600,
                  cursor: 'pointer',
                }}
              >
                {cleared[sc.id] ? '✓ ' : ''}场景 {idx + 1} · {sc.domain}
              </button>
            );
          })}
        </div>

        <span className="font-mono" style={{ fontSize: 12, color: clearedCount >= 3 ? '#6ee7b7' : '#fde68a', fontWeight: 700 }}>
          已调校场景：{clearedCount} / {REAL_LOGIT_SCENARIOS.length}
        </span>
      </div>

      {/* Main Two-Column Real Logits Probability Field + 3-Run Probe */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(280px, 0.85fr)', gap: 30, alignItems: 'start' }}>
        {/* Left: Real Softmax Next-Token Probability Bars */}
        <div>
          <div className="font-mono" style={{ fontSize: 10.8, color: '#f2d57e', letterSpacing: '0.14em', marginBottom: 4 }}>
            REAL NEXT-TOKEN LOGITS · SOFTMAX 实时概率分布
          </div>
          <div style={{ fontSize: 13.5, color: '#fff8ee', marginBottom: 14, lineHeight: 1.55 }}>
            <strong>提问：</strong>“{scenario.prompt}”
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {scenario.tokens.map((tk, i) => {
              const p = evalRes.probs[i];
              const pct = p * 100;
              const color =
                tk.factual === 'safe' ? '#34d399' : tk.factual === 'plausible_risk' ? '#fbbf24' : '#f87171';
              const dimmed = !evalRes.included[i];
              return (
                <div key={tk.token} style={{ opacity: dimmed ? 0.3 : 1, transition: 'opacity 0.2s ease' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 12.2, marginBottom: 3 }}>
                    <span style={{ color: '#fff8ee', fontWeight: 600 }}>
                      {tk.token}
                      <span style={{ fontSize: 11, color: 'rgba(245,232,212,0.55)', marginLeft: 8 }}>
                        {depth === 'researcher' ? `logit=${tk.logit.toFixed(1)}` : tk.note}
                      </span>
                    </span>
                    <span className="font-mono" style={{ color, fontWeight: 800 }}>
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                  <div style={{ height: 7, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${Math.min(100, pct)}%`,
                        height: '100%',
                        background: color,
                        transition: 'width 0.2s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Real Entropy Telemetry + 3-Run Consistency Probe */}
        <div style={{ borderLeft: '1px solid rgba(255,255,255,0.14)', paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>幻觉编造风险</div>
              <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: evalRes.hallucinationMass > 0.1 ? '#f87171' : '#34d399' }}>
                {(evalRes.hallucinationMass * 100).toFixed(1)}%
              </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>香农熵 H(p) / 困惑度</div>
              <div className="font-mono" style={{ fontSize: 19, fontWeight: 900, color: '#fde68a' }}>
                {evalRes.entropyBits.toFixed(2)} b / {evalRes.perplexity.toFixed(1)}
              </div>
            </div>
          </div>

          {/* 3-Run Stochastic Sampler */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="font-mono" style={{ fontSize: 11, color: '#f2d57e', fontWeight: 800 }}>
                三遍重问一致性探针（真实抽样）
              </span>
              <button
                type="button"
                onClick={() => {
                  museumAudio.click();
                  setSeed((s) => s + 1);
                }}
                style={{
                  background: 'none',
                  border: '1px solid rgba(242,213,126,0.4)',
                  borderRadius: 4,
                  padding: '3px 9px',
                  color: '#fde68a',
                  fontSize: 11.2,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Dices size={12} /> 再问 3 遍
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {threeSamples.map((s, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '7px 10px',
                    background: 'rgba(255,255,255,0.05)',
                    borderLeft: `3px solid ${s.factual === 'safe' ? '#34d399' : s.factual === 'plausible_risk' ? '#fbbf24' : '#f87171'}`,
                    fontSize: 12.2,
                    color: '#fff8ee',
                  }}
                >
                  <span className="font-mono" style={{ opacity: 0.6, marginRight: 6 }}>#{idx + 1}</span>
                  {s.token}
                </div>
              ))}
            </div>
          </div>

          {/* Mission Goal & Confirm */}
          <div style={{ paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.12)' }}>
            <div style={{ fontSize: 12.2, color: 'rgba(245,232,212,0.78)', marginBottom: 10, lineHeight: 1.6 }}>
              <strong>本场景目标：</strong>{scenario.safeGoal}
            </div>
            <button
              type="button"
              onClick={handleConfirmTuning}
              style={{
                width: '100%',
                padding: '9px 14px',
                borderRadius: 4,
                background: isInSafeZone ? '#059669' : '#7d352b',
                border: '1px solid rgba(242,213,126,0.5)',
                color: '#fff8ee',
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              {cleared[scenario.id] ? <><CheckCircle2 size={15} /> 本场景已锁定安全温度</> : <><ShieldCheck size={15} /> 提交当前温度 T={temperature.toFixed(2)} 审计</>}
            </button>
            {toastMsg && (
              <div style={{ marginTop: 8, fontSize: 12, color: toastMsg.startsWith('✓') ? '#6ee7b7' : '#fca5a5' }}>
                {toastMsg}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Hairline Temperature & Top-P Sliders */}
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
            <span style={{ color: '#fde68a', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Flame size={14} color="#f59e0b" /> 采样温度 Temperature (T)
            </span>
            <span className="font-mono" style={{ color: temperature > 1.0 ? '#f87171' : '#34d399', fontWeight: 800 }}>
              T = {temperature.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={0.05}
            max={2.0}
            step={0.05}
            value={temperature}
            onChange={(e) => setTemperature(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#f59e0b' }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#93c5fd', fontWeight: 700 }}>核采样截断 Top-P (Nucleus)</span>
            <span className="font-mono" style={{ color: '#93c5fd', fontWeight: 800 }}>P = {topP.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={1.0}
            step={0.05}
            value={topP}
            onChange={(e) => setTopP(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#38bdf8' }}
          />
        </label>
      </div>

      {clearedCount >= REAL_LOGIT_SCENARIOS.length && (
        <div style={{ color: '#6ee7b7', fontSize: 13, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Award size={16} /> 全部 3 大场景调温通过！第二展间已为您解锁！
        </div>
      )}
    </div>
  );
};
