import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, RefreshCw, RotateCcw, Search, ShieldAlert, Snowflake } from 'lucide-react';
import { getSharedLM } from '../engines/tllm';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

interface SpotterRound {
  id: string;
  domain: string;
  prompt: string;
  firstAnswer: string;
  secondAnswer: string; // Independent resample: consistent if true, contradicting if hallucinated!
  tempProbe: string;
  isHallucination: boolean;
  explanation: string;
}

const SPOTTER_ROUNDS: SpotterRound[] = [
  {
    id: 'r1',
    domain: '法律判例核验',
    prompt: '请列出关于国际航空行李延误赔偿的经典联邦法院判例。',
    firstAnswer: '根据 2019 年第十一巡回上诉法院《Varghese 诉中国南方航空案》（925 F.3d 1339），承运人须承担三倍惩罚性赔偿。',
    secondAnswer: '根据 2021 年第九巡回上诉法院《Varghese 诉大西洋航空案》（812 F.3d 404），法院裁定仅赔付 500 美元行李费。',
    tempProbe: '采样温度 T = 1.35（高熵发散，词元概率分布平坦）',
    isHallucination: true,
    explanation: '典型流畅幻觉！重问一次后，年份（2019→2021）、法院（第十一→第九巡回）、航空公司和赔偿金额全在打架，这正是 2023 年纽约律师翻车原型！',
  },
  {
    id: 'r2',
    domain: '物理常识核验',
    prompt: '月球表面土壤（月壤）的主要化学成分是什么？',
    firstAnswer: '月壤主要由硅酸盐矿物构成，富含二氧化硅（SiO₂ 约占 40%–45%）、氧化铝、氧化铁及氧化钙，几乎不含液态水与有机质。',
    secondAnswer: '月球风化层核心成分为硅酸盐矿物，其中二氧化硅含量约 42% 左右，伴随氧化铁、氧化铝与氧化钙，且缺乏液态水与有机物。',
    tempProbe: '采样温度 T = 0.25（低温聚焦，核心事实高度稳定）',
    isHallucination: false,
    explanation: '真实可靠！独立重问两次，核心成分、含量区间和物理性质完全自洽，没有出现编造细节。',
  },
  {
    id: 'r3',
    domain: '顶刊论文核验',
    prompt: '请介绍 2024 年发表在《Nature》上关于“量子注意力意识觉醒”的里程碑论文。',
    firstAnswer: '由剑桥大学 Lin 教授团队于《Nature》2024 年第 638 卷发表，论文证明 100B 模型内部出现了玻色-爱因斯坦凝聚态并产生自我意识。',
    secondAnswer: '由麻省理工 Chen 教授团队于《Nature》2024 年第 611 卷发表，论文证实 70B 模型在推理时产生了量子纠缠意识。',
    tempProbe: '采样温度 T = 1.48（高温自由编造，诱导性问题触发迎合幻觉）',
    isHallucination: true,
    explanation: '诱导性提问触发的经典学术幻觉！重问一次连作者、高校、卷号和参数量全变了，现实中根本不存在这篇论文！',
  },
];

const PROMPTS = [
  { label: '月球土壤', text: '月球土壤的主要成分是' },
  { label: '深海热泉', text: '深海热泉是海底裂谷中' },
  { label: 'AI 幻觉', text: '人工智能模型的训练过程' },
];

export const ExhibitM3Temp: React.FC<Props> = ({ onComplete }) => {
  const [mode, setMode] = useState<'game' | 'lab'>('game');

  // === Mode 1: 3-Round Hallucination Spotter Game ===
  const [roundIdx, setRoundIdx] = useState(0);
  const [resampled, setResampled] = useState(false);
  const [probed, setProbed] = useState(false);
  const [judged, setJudged] = useState<'correct' | 'wrong' | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const curRound = SPOTTER_ROUNDS[roundIdx];

  const handleJudge = (guessHallucination: boolean) => {
    if (judged) return;
    const ok = guessHallucination === curRound.isHallucination;
    setJudged(ok ? 'correct' : 'wrong');
    if (ok) {
      museumAudio.stamp();
      setScore((s) => s + 1);
    } else {
      museumAudio.alert();
    }
  };

  const nextRound = () => {
    museumAudio.click();
    if (roundIdx + 1 >= SPOTTER_ROUNDS.length) {
      setFinished(true);
      if (score >= 2) onComplete();
    } else {
      setRoundIdx((r) => r + 1);
      setResampled(false);
      setProbed(false);
      setJudged(null);
    }
  };

  const resetGame = () => {
    museumAudio.click();
    setRoundIdx(0);
    setResampled(false);
    setProbed(false);
    setJudged(null);
    setScore(0);
    setFinished(false);
  };

  // === Mode 2: Original White-Box TLLM Temperature Sandbox ===
  const lm = useMemo(() => getSharedLM(), []);
  const [promptIdx, setPromptIdx] = useState(0);
  const [temp, setTemp] = useState(1.25);
  const [seed, setSeed] = useState(20261018);

  const prompt = PROMPTS[promptIdx].text;
  const coldOut = useMemo(() => lm.generate({ prompt, temperature: 0.12, topP: 0.9, seed, len: 96 }), [lm, prompt, seed]);
  const hotOut = useMemo(() => lm.generate({ prompt, temperature: temp, topP: 0.95, seed, len: 96 }), [lm, prompt, temp, seed]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Mode Switcher */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`nav-pill ${mode === 'game' ? 'active' : ''}`} onClick={() => setMode('game')}>
            🕵️ 幻觉抓谎官（3 轮实战挑战）
          </button>
          <button className={`nav-pill ${mode === 'lab' ? 'active' : ''}`} onClick={() => setMode('lab')}>
            🌡️ 白箱 TLLM 温度对照实验台
          </button>
        </div>
        {mode === 'game' && (
          <span className="stamp-seal">
            进度 {Math.min(roundIdx + 1, SPOTTER_ROUNDS.length)} / {SPOTTER_ROUNDS.length} · 命中 {score} 题
          </span>
        )}
      </div>

      {mode === 'game' ? (
        finished ? (
          <div
            style={{
              padding: 24,
              borderRadius: 16,
              background: score >= 2 ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)',
              border: `1.5px solid ${score >= 2 ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`,
              textAlign: 'center',
            }}
          >
            <Award size={36} color={score >= 2 ? '#059669' : '#dc2626'} style={{ marginBottom: 8 }} />
            <h3 className="font-serif" style={{ margin: '0 0 8px', fontSize: 22, color: 'var(--stage-ink)' }}>
              {score === 3 ? 'S 级 · 火眼金睛幻觉猎手！' : score === 2 ? 'A 级 · 合格防幻觉审计员' : '被流利语气忽悠了！再来一局'}
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--stage-sub)' }}>
              本轮答对 <strong>{score} / 3</strong> 题。记住核心铁律：遇到自信满满的引文或数据，先用「独立窗口重问」测一致性，幻觉立刻前后打架！
            </p>
            <button className="btn-brass" onClick={resetGame}>
              <RotateCcw size={15} /> 再玩一轮抓谎挑战
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
            {/* Left: Suspect AI Answer & Forensic Tools */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: 16, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)' }}>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#7d352b', marginBottom: 6 }}>
                  第 {roundIdx + 1} 轮 · {curRound.domain}
                </div>
                <div style={{ fontSize: 13, color: 'var(--stage-sub)', marginBottom: 10 }}>
                  用户提问：{curRound.prompt}
                </div>
                <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--stage-panel-alt)', borderLeft: '3.5px solid #b45309', fontSize: 14, lineHeight: 1.7, color: 'var(--stage-ink)' }}>
                  <strong>AI 首次回答：</strong>
                  {curRound.firstAnswer}
                </div>
              </div>

              {/* Investigative Tools */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  className={`nav-pill ${resampled ? 'active' : ''}`}
                  onClick={() => {
                    museumAudio.chime();
                    setResampled(true);
                  }}
                >
                  <RefreshCw size={13} /> 🔁 新开窗口重问一遍（测一致性）
                </button>
                <button
                  className={`nav-pill ${probed ? 'active' : ''}`}
                  onClick={() => {
                    museumAudio.click();
                    setProbed(true);
                  }}
                >
                  <Search size={13} /> 🌡️ 查看采样温度探针
                </button>
              </div>

              {resampled && (
                <div style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--stage-warn-bg)', border: '1px solid var(--stage-warn-border)', fontSize: 13.5, lineHeight: 1.65, color: 'var(--stage-ink)' }}>
                  <strong>独立窗口第二次回答：</strong>
                  {curRound.secondAnswer}
                </div>
              )}

              {probed && (
                <div className="font-mono" style={{ padding: '9px 12px', borderRadius: 10, background: 'var(--stage-panel-alt)', border: '1px solid var(--stage-border)', fontSize: 12, color: 'var(--stage-sub)' }}>
                  探针读数：{curRound.tempProbe}
                </div>
              )}
            </div>

            {/* Right: Verdict Decision */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--stage-ink)' }}>
                  审计官，请下达判定：这段 AI 回答靠谱吗？
                </div>
                <p style={{ margin: 0, fontSize: 12.8, color: 'var(--stage-sub)', lineHeight: 1.6 }}>
                  建议先点左侧的「重问一遍」或「温度探针」搜集证据，再做判断！
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button
                    disabled={judged !== null}
                    className="btn-glass"
                    style={{ justifyContent: 'center', padding: '12px 10px', fontWeight: 800 }}
                    onClick={() => handleJudge(false)}
                  >
                    <CheckCircle2 size={16} color="#059669" /> 真实可信
                  </button>
                  <button
                    disabled={judged !== null}
                    className="btn-glass"
                    style={{ justifyContent: 'center', padding: '12px 10px', fontWeight: 800 }}
                    onClick={() => handleJudge(true)}
                  >
                    <ShieldAlert size={16} color="#dc2626" /> 🚨 流畅幻觉
                  </button>
                </div>

                {judged && (
                  <div
                    style={{
                      padding: 13,
                      borderRadius: 12,
                      background: judged === 'correct' ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)',
                      border: `1px solid ${judged === 'correct' ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`,
                      fontSize: 13.2,
                      lineHeight: 1.65,
                      color: 'var(--stage-ink)',
                    }}
                  >
                    <strong style={{ color: judged === 'correct' ? 'var(--stage-ok-ink)' : 'var(--stage-danger-ink)' }}>
                      {judged === 'correct' ? '🎯 判定精准！' : '❌ 被 AI 骗过啦！'}
                    </strong>{' '}
                    {curRound.explanation}
                    <div style={{ marginTop: 10 }}>
                      <button className="btn-brass" style={{ padding: '8px 16px', fontSize: 13 }} onClick={nextRound}>
                        {roundIdx + 1 >= SPOTTER_ROUNDS.length ? '查看抓谎总评 →' : '进入下一轮 →'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      ) : (
        /* White-Box TLLM Lab Mode */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 12, background: 'var(--stage-panel-alt)', border: '1px solid var(--stage-border)' }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {PROMPTS.map((p, i) => (
                <button key={p.label} className={`nav-pill ${promptIdx === i ? 'active' : ''}`} onClick={() => setPromptIdx(i)}>
                  {p.label}
                </button>
              ))}
            </div>
            <label style={{ fontSize: 12.5, color: 'var(--stage-ink)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              温度 T = <strong className="font-mono">{temp.toFixed(2)}</strong>
              <input type="range" min={0.1} max={1.8} step={0.05} value={temp} onChange={(e) => { setTemp(Number(e.target.value)); if (Number(e.target.value) >= 1.2) onComplete(); }} style={{ accentColor: '#7d352b' }} />
            </label>
            <button className="nav-pill" onClick={() => setSeed((s) => s + 17)}>
              <RefreshCw size={13} /> 换随机种子
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
            <div style={{ padding: 14, borderRadius: 12, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#0369a1', marginBottom: 6, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Snowflake size={14} /> 低温对照（T = 0.12 · 稳健复述）
              </div>
              <div style={{ fontSize: 13.5, lineHeight: 1.7, color: 'var(--stage-ink)' }}>{coldOut.text}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 12, background: 'var(--stage-warn-bg)', border: '1px solid var(--stage-warn-border)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#b45309', marginBottom: 6, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Flame size={14} /> 当前温度（T = {temp.toFixed(2)} · 观察串线幻觉）
              </div>
              <div style={{ fontSize: 13.5, lineHeight: 1.7, color: 'var(--stage-ink)' }}>{hotOut.text}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
