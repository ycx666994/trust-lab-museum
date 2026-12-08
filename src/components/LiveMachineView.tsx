import React, { useMemo, useState } from 'react';
import { ArrowLeft, Cpu, Fingerprint, Play, Power, RotateCcw, StepForward } from 'lucide-react';
import { getSharedLM, mulberry32, TokenCandidate } from '../engines/tllm';
import { museumAudio } from '../engines/audio';

interface LiveMachineViewProps {
  onBack: () => void;
}

const PRESET_PROMPTS = [
  '月球土壤的主要成分是',
  '深海热泉是海底裂谷中',
  '研究表明，',
  '换言之，',
];

export const LiveMachineView: React.FC<LiveMachineViewProps> = ({ onBack }) => {
  const lm = useMemo(() => getSharedLM(), []);
  const [powered, setPowered] = useState(true);
  const [prompt, setPrompt] = useState('月球土壤的主要成分是');
  const [generated, setGenerated] = useState<{ ch: string; green: boolean }[]>([]);
  const [temp, setTemp] = useState(0.85);
  const [wmOn, setWmOn] = useState(true);
  const [stepCount, setStepCount] = useState(0);
  const [lastTop, setLastTop] = useState<TokenCandidate[]>(() =>
    lm.nextDist('月球土壤的主要成分是', { temperature: 0.85, wm: { key: 'trustlab', gamma: 0.5, delta: 2.6 } })
      .sort((a, b) => b.p - a.p)
      .slice(0, 8)
  );
  const [lastPicked, setLastPicked] = useState<TokenCandidate | null>(null);

  const fullText = prompt + generated.map((g) => g.ch).join('');
  const ctxWindow = fullText.slice(-3);

  const stepOnce = (times = 1) => {
    if (!powered) return;
    museumAudio.click();
    let curText = fullText;
    const nextGen = [...generated];
    let curStep = stepCount;
    let latestTop = lastTop;
    let latestPicked = lastPicked;

    for (let k = 0; k < times; k++) {
      const ctx = curText.slice(-3);
      const wmCfg = wmOn ? { key: 'trustlab', gamma: 0.5, delta: 2.6 } : null;
      const cand = lm.nextDist(ctx, { temperature: temp, topP: 0.95, wm: wmCfg });
      const sorted = cand.slice().sort((a, b) => b.p - a.p);
      latestTop = sorted.slice(0, 8);

      let picked: TokenCandidate;
      if (temp < 0.2) {
        picked = sorted[0];
      } else {
        const rng = mulberry32(20261018 + curStep * 7919);
        const r = rng();
        let acc = 0;
        picked = sorted[sorted.length - 1];
        for (const c of sorted) {
          acc += c.p;
          if (r <= acc) {
            picked = c;
            break;
          }
        }
      }

      if (picked.ch === '\n') {
        picked = sorted.find((c) => c.ch !== '\n') || picked;
      }
      nextGen.push({ ch: picked.ch, green: picked.green });
      curText += picked.ch;
      curStep += 1;
      latestPicked = picked;
    }

    setGenerated(nextGen);
    setStepCount(curStep);
    setLastTop(latestTop);
    setLastPicked(latestPicked);
  };

  const resetMachine = (newPrompt?: string) => {
    museumAudio.click();
    const p = newPrompt !== undefined ? newPrompt : prompt;
    if (newPrompt !== undefined) setPrompt(newPrompt);
    setGenerated([]);
    setStepCount(0);
    setLastPicked(null);
    const wmCfg = wmOn ? { key: 'trustlab', gamma: 0.5, delta: 2.6 } : null;
    setLastTop(lm.nextDist(p.slice(-3), { temperature: temp, topP: 0.95, wm: wmCfg }).sort((a, b) => b.p - a.p).slice(0, 8));
  };

  const detectStats = useMemo(() => lm.detect(fullText, { key: 'trustlab', gamma: 0.5 }), [lm, fullText]);

  return (
    <div className="museum-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <button
          className="btn-glass"
          style={{ padding: '8px 15px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            onBack();
          }}
        >
          <ArrowLeft size={15} /> 返回博物馆大厅
        </button>

        <span className="museum-badge" style={{ color: '#38bdf8', borderColor: 'rgba(56,189,248,0.4)' }}>
          <Cpu size={13} /> 致敬古董电脑室 · 展品即“可开机运行的裸机模拟器”
        </span>
      </div>

      {/* Bare-Metal Chassis */}
      <div
        className="vitrine-panel"
        style={{
          padding: 26,
          background: 'linear-gradient(160deg, #0b101b 0%, #070a12 100%)',
          borderColor: powered ? 'rgba(56, 189, 248, 0.45)' : 'rgba(255,255,255,0.1)',
          color: '#f1f5f9',
        }}
      >
        {/* Top Bezel + Power Switch */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, paddingBottom: 18, borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: 20 }}>
          <div>
            <div className="font-mono" style={{ fontSize: 11.5, color: '#38bdf8', letterSpacing: '0.12em' }}>
              SPECIMEN 00 · BARE-METAL LANGUAGE MODEL SIMULATOR
            </div>
            <h1 className="font-serif" style={{ margin: '4px 0 0', fontSize: 26, color: '#f8fafc' }}>
              00 号镇馆之宝：可开机解剖的 TLLM 裸机
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="font-mono" style={{ fontSize: 12, color: powered ? '#34d399' : '#64748b' }}>
              {powered ? `● POST OK · ${lm.stats.chars}字语料 / ${lm.stats.vocab}词表` : '○ POWER OFF'}
            </span>
            <button
              onClick={() => {
                museumAudio.stamp();
                setPowered((p) => !p);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 999,
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
                background: powered ? 'rgba(52, 211, 153, 0.18)' : 'rgba(239, 68, 68, 0.2)',
                border: `1px solid ${powered ? '#34d399' : '#ef4444'}`,
                color: powered ? '#6ee7b7' : '#fca5a5',
              }}
            >
              <Power size={15} /> {powered ? '运行中（点击关机）' : '按下电源开机'}
            </button>
          </div>
        </div>

        {!powered ? (
          <div style={{ padding: '72px 20px', textAlign: 'center', color: '#64748b' }}>
            <div className="font-mono" style={{ fontSize: 18, marginBottom: 12 }}>
              [ CRT DISPLAY STANDBY — 电源已关闭 ]
            </div>
            <button
              className="btn-brass"
              onClick={() => {
                museumAudio.stamp();
                setPowered(true);
              }}
            >
              <Power size={16} /> 按下电源键，启动 00 号 AI 裸机
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 22 }}>
            {/* Left: CRT Terminal & Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {PRESET_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => resetMachine(p)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 8,
                      fontSize: 12,
                      cursor: 'pointer',
                      background: prompt === p ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${prompt === p ? '#38bdf8' : 'rgba(255,255,255,0.12)'}`,
                      color: '#e2e8f0',
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <input
                value={prompt}
                onChange={(e) => resetMachine(e.target.value)}
                placeholder="输入任意中文开头，让裸机单步接龙..."
                style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: '#05080f',
                  border: '1px solid rgba(56,189,248,0.35)',
                  color: '#38bdf8',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 14,
                }}
              />

              {/* CRT Screen Output */}
              <div
                style={{
                  minHeight: 150,
                  padding: 16,
                  borderRadius: 12,
                  background: '#04070d',
                  border: '1px solid rgba(52, 211, 153, 0.35)',
                  boxShadow: 'inset 0 0 28px rgba(52, 211, 153, 0.08)',
                  fontSize: 16,
                  lineHeight: 1.9,
                  wordBreak: 'break-all',
                }}
              >
                <span style={{ color: '#38bdf8', fontWeight: 700 }}>{prompt}</span>
                {generated.map((g, i) => (
                  <span
                    key={i}
                    style={{
                      background: wmOn && g.green ? 'rgba(52, 211, 153, 0.24)' : 'transparent',
                      color: wmOn && g.green ? '#a7f3d0' : '#f1f5f9',
                      borderRadius: 3,
                      padding: '0 1px',
                    }}
                  >
                    {g.ch}
                  </span>
                ))}
                <span style={{ display: 'inline-block', width: 9, height: 18, background: '#34d399', verticalAlign: -3, marginLeft: 2 }} />
              </div>

              {/* Execution Buttons */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn-brass" onClick={() => stepOnce(1)}>
                  <StepForward size={16} /> 单步吐字（STEP +1）
                </button>
                <button
                  className="btn-glass"
                  style={{ color: '#f8fafc', borderColor: 'rgba(56,189,248,0.4)' }}
                  onClick={() => stepOnce(15)}
                >
                  <Play size={15} color="#38bdf8" /> 连跑 15 步
                </button>
                <button
                  className="btn-glass"
                  style={{ color: '#cbd5e1' }}
                  onClick={() => resetMachine()}
                >
                  <RotateCcw size={14} /> 清空重来
                </button>
              </div>
            </div>

            {/* Right: Live Internal Brain Oscilloscope */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>当前 3 字上下文寄存器 (ctx)</div>
                  <div className="font-mono" style={{ fontSize: 20, fontWeight: 700, color: '#38bdf8', marginTop: 4 }}>
                    「{ctxWindow || '∅'}」
                  </div>
                </div>
                <div style={{ padding: 12, borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>实时水印 z-score 探针</div>
                  <div className="font-mono" style={{ fontSize: 20, fontWeight: 700, color: detectStats.z >= 3 ? '#34d399' : '#f59e0b', marginTop: 4 }}>
                    z = {detectStats.z.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Hardware Knobs */}
              <div style={{ padding: 14, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span>温度旋钮 T（低=死板，高=串线）</span>
                  <strong className="font-mono" style={{ color: '#f59e0b' }}>T = {temp.toFixed(2)}</strong>
                </div>
                <input
                  type="range"
                  className="lab-slider"
                  min={0.1}
                  max={1.8}
                  step={0.05}
                  value={temp}
                  onChange={(e) => setTemp(Number(e.target.value))}
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#cbd5e1', cursor: 'pointer' }}>
                  <input type="checkbox" checked={wmOn} onChange={(e) => setWmOn(e.target.checked)} />
                  <Fingerprint size={14} color="#34d399" /> 注入 Kirchenbauer 绿名单水印偏置（δ = +2.6）
                </label>
              </div>

              {/* Live Softmax Oscilloscope */}
              <div style={{ padding: 14, borderRadius: 12, background: '#05080f', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8', marginBottom: 10 }}>
                  <span>Top-8 候选字概率示波器（本步实算）</span>
                  {lastPicked && (
                    <span style={{ color: '#34d399' }}>
                      上步抽中：「{lastPicked.ch}」({(lastPicked.p * 100).toFixed(1)}%)
                    </span>
                  )}
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  {lastTop.map((c, i) => (
                    <div key={c.ch + i} style={{ display: 'grid', gridTemplateColumns: '32px 1fr 56px 54px', alignItems: 'center', gap: 8, fontSize: 12 }}>
                      <span className="font-serif" style={{ fontSize: 16, fontWeight: 700, textAlign: 'center', color: '#f8fafc' }}>
                        {c.ch}
                      </span>
                      <div style={{ height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${Math.min(100, c.p * 100)}%`,
                            height: '100%',
                            background: c.green && wmOn ? '#34d399' : '#38bdf8',
                            transition: 'width 0.18s ease',
                          }}
                        />
                      </div>
                      <span className="font-mono" style={{ textAlign: 'right', color: '#cbd5e1' }}>
                        {(c.p * 100).toFixed(1)}%
                      </span>
                      <span className="font-mono" style={{ fontSize: 10.5, textAlign: 'right', color: c.green ? '#34d399' : '#64748b' }}>
                        {wmOn ? (c.green ? 'GREEN' : 'RED') : 'RAW'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
