import React, { useMemo, useState } from 'react';
import { Flame, RefreshCw, Snowflake, AlertCircle } from 'lucide-react';
import { getSharedLM } from '../engines/tllm';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const PROMPTS = [
  { label: '月球土壤', text: '月球土壤的主要成分是' },
  { label: '深海热泉', text: '深海热泉是海底裂谷中' },
  { label: 'AI 幻觉', text: '人工智能模型的训练过程' },
];

export const ExhibitM3Temp: React.FC<Props> = ({ onComplete }) => {
  const lm = useMemo(() => getSharedLM(), []);
  const [promptIdx, setPromptIdx] = useState(0);
  const [temp, setTemp] = useState(1.25);
  const [topP, setTopP] = useState(0.95);
  const [seed, setSeed] = useState(20261018);
  const [tripleRuns, setTripleRuns] = useState<string[] | null>(null);

  const prompt = PROMPTS[promptIdx].text;

  const coldOut = useMemo(
    () => lm.generate({ prompt, temperature: 0.12, topP: 0.9, seed, len: 105 }),
    [lm, prompt, seed]
  );

  const hotOut = useMemo(
    () => lm.generate({ prompt, temperature: temp, topP, seed, len: 105 }),
    [lm, prompt, temp, topP, seed]
  );

  // Live next-token probability distribution at the end of prompt
  const liveDist = useMemo(() => {
    return lm
      .nextDist(prompt, { temperature: temp, topP })
      .sort((a, b) => b.p - a.p)
      .slice(0, 6);
  }, [lm, prompt, temp, topP]);

  const runTripleCheck = () => {
    museumAudio.chime();
    const runs = [0, 101, 202].map(
      (offset) => lm.generate({ prompt, temperature: temp, topP, seed: seed + offset, len: 76 }).text
    );
    setTripleRuns(runs);
    onComplete();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Controls Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          padding: 16,
          borderRadius: 14,
          background: 'var(--stage-panel-alt)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>选择提问主题（白箱同语料）</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {PROMPTS.map((p, i) => (
              <button
                key={p.label}
                className={`nav-pill ${promptIdx === i ? 'active' : ''}`}
                style={{ padding: '5px 12px', fontSize: 12.5 }}
                onClick={() => {
                  museumAudio.click();
                  setPromptIdx(i);
                  setTripleRuns(null);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 8 }}>
            <span>右侧采样温度 Temperature</span>
            <strong className="font-mono" style={{ color: temp >= 1.1 ? '#fb923c' : '#38bdf8' }}>
              T = {temp.toFixed(2)}
            </strong>
          </div>
          <input
            type="range"
            className="lab-slider"
            min={0.1}
            max={1.8}
            step={0.05}
            value={temp}
            onChange={(e) => {
              const v = Number(e.target.value);
              setTemp(v);
              setTripleRuns(null);
              if (v >= 1.2) onComplete();
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            <span>0.1 复读严谨</span>
            <span>0.8 平衡</span>
            <span>1.8 放飞串线</span>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 8 }}>
            <span>核采样截断 Top-P</span>
            <strong className="font-mono" style={{ color: '#f2d57e' }}>p = {topP.toFixed(2)}</strong>
          </div>
          <input
            type="range"
            className="lab-slider"
            min={0.3}
            max={1.0}
            step={0.05}
            value={topP}
            onChange={(e) => {
              setTopP(Number(e.target.value));
              setTripleRuns(null);
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            <span>0.3 保守</span>
            <span>1.0 全词表开放</span>
          </div>
        </div>
      </div>

      {/* Dual Furnace Comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 16 }}>
        <div
          style={{
            padding: 18,
            borderRadius: 14,
            background: 'rgba(56, 189, 248, 0.06)',
            border: '1px solid rgba(56, 189, 248, 0.28)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#38bdf8' }}>
              <Snowflake size={15} /> 冷静对照组（T = 0.12 · 贪心解码）
            </span>
            <span className="font-mono" style={{ fontSize: 11.5, color: '#94a3b8' }}>
              平均熵 {coldOut.entropy.toFixed(2)} bit
            </span>
          </div>
          <div style={{ fontSize: 14.5, lineHeight: 1.8, color: 'var(--stage-ink)' }}>
            <span style={{ color: '#38bdf8', fontWeight: 700 }}>{prompt}</span>
            {coldOut.text}
          </div>
        </div>

        <div
          style={{
            padding: 18,
            borderRadius: 14,
            background: temp >= 1.1 ? 'rgba(245, 158, 11, 0.09)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${temp >= 1.1 ? 'rgba(245, 158, 11, 0.4)' : 'rgba(255,255,255,0.12)'}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>
              <Flame size={15} /> 发烧实验炉（T = {temp.toFixed(2)}）
            </span>
            <span className="font-mono" style={{ fontSize: 11.5, color: '#fbbf24' }}>
              平均熵 {hotOut.entropy.toFixed(2)} bit
            </span>
          </div>
          <div style={{ fontSize: 14.5, lineHeight: 1.8, color: 'var(--stage-ink)' }}>
            <span style={{ color: '#f59e0b', fontWeight: 700 }}>{prompt}</span>
            {hotOut.text}
          </div>
        </div>
      </div>

      {/* Live Softmax Probability Distribution Visualizer */}
      <div
        style={{
          padding: 16,
          borderRadius: 14,
          background: 'rgba(7, 9, 14, 0.72)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--stage-ink)' }}>
            白箱透视：输入「{prompt}」后的下一个字真实 Softmax(logits / T) 抽签概率
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            温度越高，概率柱越扁平 → 冷门字越容易被抽中导致跨主题串线
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 10 }}>
          {liveDist.map((c, idx) => (
            <div
              key={c.ch + idx}
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--stage-panel-alt)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                <span className="font-serif" style={{ fontSize: 20, fontWeight: 700, color: 'var(--stage-ink)' }}>
                  {c.ch}
                </span>
                <span className="font-mono" style={{ fontSize: 12, color: idx === 0 ? '#34d399' : '#f59e0b' }}>
                  {(c.p * 100).toFixed(1)}%
                </span>
              </div>
              <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.min(100, c.p * 100)}%`,
                    height: '100%',
                    background: idx === 0 ? '#34d399' : '#f59e0b',
                    transition: 'width 0.2s ease',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action: Ask 3 Times Consistency Audit */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <button className="btn-brass" onClick={runTripleCheck}>
          <AlertCircle size={16} /> 执行「问它三遍」一致性检测
        </button>
        <button
          className="btn-glass"
          onClick={() => {
            museumAudio.click();
            setSeed((s) => s + 37);
            setTripleRuns(null);
          }}
        >
          <RefreshCw size={15} /> 换一组随机种子
        </button>
      </div>

      {tripleRuns && (
        <div
          style={{
            padding: 16,
            borderRadius: 14,
            background: 'rgba(212, 175, 55, 0.07)',
            border: '1px solid rgba(212, 175, 55, 0.3)',
            display: 'grid',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f2d57e' }}>
            同一问题连续采样 3 次对比（T = {temp.toFixed(2)}）：
            {temp < 0.25 ? ' 三次完全一致（稳定复读）' : ' 回答开始分叉漂移！这就是幻觉露馅的铁证'}
          </div>
          {tripleRuns.map((txt, i) => (
            <div
              key={i}
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'rgba(7, 9, 14, 0.65)',
                fontSize: 13.5,
                lineHeight: 1.65,
                color: 'var(--stage-ink)',
              }}
            >
              <span className="font-mono" style={{ color: '#f59e0b', marginRight: 8 }}>
                #{i + 1}
              </span>
              <span style={{ opacity: 0.7 }}>{prompt}</span>
              {txt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

