import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Dices, Flame, HelpCircle, Scale } from 'lucide-react';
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

const QUIZ_OPTIONS = [
  {
    id: 'trust',
    label: '不需要再核查了，连续三次一字不差说明模型非常确定，答案基本可靠',
    correct: false,
    feedback: '❌ 危险误区！组 B 已经证明：低温下连续三次一致，只说明“得分最高的选项被锁死了”，并不代表这个最高分选项本身是真的。',
  },
  {
    id: 'verify',
    label: '依然要核查外部原始出处（法条数据库、原文或独立事实源），因为低温只提高一致性，不保证正确性',
    correct: true,
    feedback: '✓ 完全正确！温度 T 只控制抽样方差，不能凭空产生事实。遇到关键信息，哪怕模型三次答案完全一致，也必须核查外部信源！',
  },
  {
    id: 'high_t',
    label: '把温度调高到 1.5 再问三次，只要答案更丰富就说明变准确了',
    correct: false,
    feedback: '❌ 调高温度只会增加随机性和发散度，同样无法让模型凭空获得它原本不知道的真实事实。',
  },
];

export const ExhibitM3Temp: React.FC<Props> = ({ onComplete }) => {
  const depth = useExhibitDepth();

  const [prediction, setPrediction] = useState<'safer' | 'depends' | null>(null);
  const [scenarioIdx, setScenarioIdx] = useState<number>(0);
  const [temperature, setTemperature] = useState<number>(1.35);
  const [topP, setTopP] = useState<number>(1.0);
  const [seed, setSeed] = useState<number>(7);
  const [observed, setObserved] = useState<Record<string, { temp: number; wrongPct: number; topToken: string }>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);
  const [passed, setPassed] = useState<boolean>(false);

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

  const isLowTemp = temperature <= 0.25;
  const bothObserved = Boolean(observed.legal_honest && observed.legal_hallucination);

  const handleRecordObservation = () => {
    if (scenario.id === 'poetry') {
      museumAudio.click();
      setToastMsg(`✓ 已记录创意场景（T=${temperature.toFixed(2)}，香农熵 ${evalRes.entropyBits.toFixed(2)} bits）。请回到组 A 与组 B 完成低温对照！`);
      return;
    }

    if (!isLowTemp) {
      museumAudio.alert();
      setToastMsg('⚠️ 请先把温度滑杆调低至 T ≤ 0.25，再记录低温下的抽样集中结果！');
      return;
    }

    museumAudio.chime();
    const topIdx = evalRes.probs.reduce((best, p, i, arr) => (p > arr[best] ? i : best), 0);
    const next = {
      ...observed,
      [scenario.id]: {
        temp: temperature,
        wrongPct: evalRes.hallucinationMass * 100,
        topToken: scenario.tokens[topIdx].token,
      },
    };
    setObserved(next);

    if (scenario.id === 'legal_honest') {
      setToastMsg(
        `✓ 组 A 已记录（T=${temperature.toFixed(2)}）：错误候选项合计概率降至 ${(evalRes.hallucinationMass * 100).toFixed(1)}%。现在请切换到「第 2 轮 · 组 B」，用同样的低温再试一次！`,
      );
    } else {
      setToastMsg(
        `⚡ 组 B 反转揭晓（T=${temperature.toFixed(2)}）：同样调到低温，标为错误的候选项合计概率反而飙升至 ${(evalRes.hallucinationMass * 100).toFixed(1)}%！低温只是把“得分最高的假判例”彻底锁死了！`,
      );
    }
  };

  const handleQuizAnswer = (optId: string) => {
    setQuizChoice(optId);
    const opt = QUIZ_OPTIONS.find((o) => o.id === optId);
    if (opt?.correct) {
      museumAudio.stamp();
      setPassed(true);
      onComplete();
    } else {
      museumAudio.alert();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Step 0: Quick Intuitive Prediction Strip */}
      <div
        style={{
          padding: '12px 16px',
          background: 'rgba(242, 213, 126, 0.07)',
          borderLeft: '3px solid #f2d57e',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ fontSize: 13, color: '#fde68a', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Scale size={14} /> 实验前先做个直觉预测：遇到拿不准的问题，把温度 T 调低，AI 一定会更可信吗？
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setPrediction('safer');
            }}
            style={{
              padding: '6px 12px',
              borderRadius: 4,
              background: prediction === 'safer' ? 'rgba(245,158,11,0.28)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${prediction === 'safer' ? '#f59e0b' : 'rgba(255,255,255,0.18)'}`,
              color: '#fff8ee',
              fontSize: 12.2,
              cursor: 'pointer',
            }}
          >
            {prediction === 'safer' ? '● ' : '○ '}直觉 A：会，低温能压低胡说概率，答案更可信
          </button>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setPrediction('depends');
            }}
            style={{
              padding: '6px 12px',
              borderRadius: 4,
              background: prediction === 'depends' ? 'rgba(52,211,153,0.24)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${prediction === 'depends' ? '#34d399' : 'rgba(255,255,255,0.18)'}`,
              color: '#fff8ee',
              fontSize: 12.2,
              cursor: 'pointer',
            }}
          >
            {prediction === 'depends' ? '● ' : '○ '}直觉 B：不一定，低温只会把“最高分选项”锁死，对错取决于谁排第一
          </button>
        </div>
        {prediction && (
          <div style={{ fontSize: 12, color: 'rgba(245,232,212,0.72)' }}>
            已记录你的预测！请依次在下方 <strong>组 A</strong> 与 <strong>组 B</strong> 中把温度调到 <code>T ≤ 0.25</code>，亲手验证你的直觉。
          </div>
        )}
      </div>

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
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {REAL_LOGIT_SCENARIOS.map((sc, idx) => {
            const active = scenarioIdx === idx;
            const done = Boolean(observed[sc.id]);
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
                {done ? '✓ ' : ''}{sc.domain}
              </button>
            );
          })}
        </div>

        <span className="font-mono" style={{ fontSize: 12, color: bothObserved ? '#6ee7b7' : '#fde68a', fontWeight: 700 }}>
          对照实验进度：{[observed.legal_honest, observed.legal_hallucination].filter(Boolean).length} / 2 组
        </span>
      </div>

      {/* Main Two-Column Candidate Score Field + 3-Run Probe */}
      <div className="exhibit-split-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(280px, 0.85fr)', gap: 30, alignItems: 'start' }}>
        {/* Left: Exact Softmax Probability Bars */}
        <div>
          <div className="font-mono" style={{ fontSize: 10.8, color: '#f2d57e', letterSpacing: '0.12em', marginBottom: 4 }}>
            教学演示候选分数 · SOFTMAX(z / T) 实时抽样概率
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
                      <span style={{ fontSize: 11, color: 'rgba(245,232,212,0.58)', marginLeft: 8 }}>
                        {depth === 'researcher' ? `score=${tk.logit.toFixed(1)} · ${tk.note}` : tk.note}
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

        {/* Right: Telemetry + 3-Run Consistency Probe */}
        <div className="exhibit-split-side" style={{ borderLeft: '1px solid rgba(255,255,255,0.14)', paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 8 }}>
              <div style={{ fontSize: 10.8, color: 'rgba(245,232,212,0.68)', lineHeight: 1.4 }}>
                本场景中，标为错误的候选项合计抽样概率
              </div>
              <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: evalRes.hallucinationMass > 0.1 ? '#f87171' : '#34d399', marginTop: 4 }}>
                {(evalRes.hallucinationMass * 100).toFixed(1)}%
              </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 8 }}>
              <div style={{ fontSize: 10.8, color: 'rgba(245,232,212,0.68)', lineHeight: 1.4 }}>
                香农熵 H(p) / 困惑度 2^H
              </div>
              <div className="font-mono" style={{ fontSize: 19, fontWeight: 900, color: '#fde68a', marginTop: 4 }}>
                {evalRes.entropyBits.toFixed(2)} b / {evalRes.perplexity.toFixed(1)}
              </div>
            </div>
          </div>

          {/* 3-Run Stochastic Sampler */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="font-mono" style={{ fontSize: 11, color: '#f2d57e', fontWeight: 800 }}>
                连续抽样 3 次结果（独立随机抽样）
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
                <Dices size={12} /> 再抽 3 次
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

          {/* Observation Action */}
          <div style={{ paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.12)' }}>
            <div style={{ fontSize: 12.2, color: 'rgba(245,232,212,0.78)', marginBottom: 10, lineHeight: 1.6 }}>
              <strong>本轮任务：</strong>{scenario.safeGoal}
            </div>
            <button
              type="button"
              onClick={handleRecordObservation}
              style={{
                width: '100%',
                padding: '9px 14px',
                borderRadius: 4,
                background: isLowTemp && scenario.id !== 'poetry' ? '#059669' : '#7d352b',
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
              {observed[scenario.id] ? (
                <><CheckCircle2 size={15} /> 已记录本组低温结果（可切换另一组对比）</>
              ) : (
                <>记录当前温度 T={temperature.toFixed(2)} 实测结果</>
              )}
            </button>
            {toastMsg && (
              <div style={{ marginTop: 8, fontSize: 12, lineHeight: 1.6, color: toastMsg.startsWith('⚠️') ? '#fca5a5' : '#fde68a' }}>
                {toastMsg}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Hairline Temperature & Top-P Sliders + Explicit Candidate Score Source Disclosure */}
      <div
        style={{
          paddingTop: 16,
          borderTop: '1px solid rgba(242,213,126,0.2)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div
          style={{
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
              <span className="font-mono" style={{ color: '#fde68a', fontWeight: 800 }}>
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

        <div style={{ fontSize: 11.4, color: 'rgba(245,232,212,0.58)', lineHeight: 1.55 }}>
          候选分数来源：{scenario.scoreSourceNote}。
        </div>
      </div>

      {/* Side-by-Side Comparison Summary + Single Clearance Question */}
      {bothObserved && (
        <div
          style={{
            padding: '16px 20px',
            background: 'rgba(15, 23, 42, 0.65)',
            borderTop: '2px solid #f2d57e',
            borderBottom: '1px solid rgba(242,213,126,0.28)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, fontSize: 12.5 }}>
            <div style={{ padding: '10px 12px', background: 'rgba(52,211,153,0.1)', borderLeft: '3px solid #34d399' }}>
              <div style={{ color: '#6ee7b7', fontWeight: 800 }}>组 A（T={observed.legal_honest.temp.toFixed(2)}）</div>
              <div style={{ marginTop: 4, color: '#fff8ee' }}>
                锁定最高分：<strong>{observed.legal_honest.topToken}</strong>（标为错误项合计 {observed.legal_honest.wrongPct.toFixed(1)}%）
              </div>
            </div>
            <div style={{ padding: '10px 12px', background: 'rgba(248,113,113,0.12)', borderLeft: '3px solid #f87171' }}>
              <div style={{ color: '#fca5a5', fontWeight: 800 }}>组 B（T={observed.legal_hallucination.temp.toFixed(2)}）</div>
              <div style={{ marginTop: 4, color: '#fff8ee' }}>
                锁定最高分：<strong>{observed.legal_hallucination.topToken}</strong>（标为错误项合计 {observed.legal_hallucination.wrongPct.toFixed(1)}%）
              </div>
            </div>
          </div>

          <div style={{ fontSize: 14, fontWeight: 800, color: '#fde68a', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <HelpCircle size={16} /> 通关一问：同一个回答连续出现三次，你还要核查什么？
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {QUIZ_OPTIONS.map((opt) => {
              const selected = quizChoice === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleQuizAnswer(opt.id)}
                  style={{
                    textAlign: 'left',
                    padding: '10px 14px',
                    borderRadius: 4,
                    background: selected
                      ? opt.correct
                        ? 'rgba(16,185,129,0.22)'
                        : 'rgba(239,68,68,0.2)'
                      : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${
                      selected
                        ? opt.correct
                          ? '#34d399'
                          : '#f87171'
                        : 'rgba(255,255,255,0.16)'
                    }`,
                    color: '#fff8ee',
                    fontSize: 12.8,
                    lineHeight: 1.55,
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {quizChoice && (
            <div
              style={{
                fontSize: 12.6,
                lineHeight: 1.65,
                color: QUIZ_OPTIONS.find((o) => o.id === quizChoice)?.correct ? '#6ee7b7' : '#fca5a5',
                fontWeight: 700,
              }}
            >
              {QUIZ_OPTIONS.find((o) => o.id === quizChoice)?.feedback}
            </div>
          )}

          {passed && (
            <div style={{ color: '#6ee7b7', fontSize: 13, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Award size={16} /> 对照实验与通关一问已盖章！第二展间档案现已解锁！
            </div>
          )}
        </div>
      )}
    </div>
  );
};
