import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Eye, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

interface ReviewCase {
  id: number;
  title: string;
  claim: string;
  isMirage: boolean;
  strictPts: number[];     // Dramatic steep curve under Exact Match
  continuousPts: number[]; // Curve revealed after switching to continuous metric!
  reveal: string;
}

const REVIEW_CASES: ReviewCase[] = [
  {
    id: 1,
    title: '投稿 01 · 《10 位数算术在 60B 参数处突然顿悟》',
    claim: '作者宣称：模型在 10B–40B 得分几乎为 0%，到 60B 骤然跃升至 82%，证明存在神秘智能相变！',
    isMirage: true,
    strictPts: [0.01, 0.02, 0.03, 0.06, 0.14, 0.38, 0.72, 0.86],
    continuousPts: [0.35, 0.44, 0.53, 0.62, 0.71, 0.80, 0.88, 0.94],
    reveal: '海市蜃楼（建议拒稿）！换成连续逐位正确率后，曲线瞬间拉平为温和直线——悬崖完全是“10 位全对才给 1 分”的乘方尺子造出来的！',
  },
  {
    id: 2,
    title: '投稿 02 · 《模运算任务中的 Grokking 延迟泛化相变》',
    claim: '作者宣称：在长时间权重衰减训练后，验证集准确率与连续交叉熵损失在临界点同步发生结构跃迁。',
    isMirage: false,
    strictPts: [0.05, 0.05, 0.06, 0.08, 0.55, 0.92, 0.97, 0.99],
    continuousPts: [0.12, 0.14, 0.16, 0.20, 0.62, 0.89, 0.95, 0.98],
    reveal: '真实相变（建议录用）！即便换成连续代理指标，临界点的电路重构跳变依然清晰存在，经得起 Link 变换检验！',
  },
  {
    id: 3,
    title: '投稿 03 · 《大模型在 100B 处奇迹涌现法律推理意识》',
    claim: '媒体热传：某新模型跨过 100B 门槛后，法律考试通过率从 0% 一夜飙升到 91%！',
    isMirage: true,
    strictPts: [0.0, 0.0, 0.02, 0.04, 0.08, 0.22, 0.79, 0.91],
    continuousPts: [0.42, 0.49, 0.56, 0.63, 0.70, 0.77, 0.83, 0.89],
    reveal: '海市蜃楼（建议拒稿）！只是把“及格线 85 分以上才记通过”的硬截断包装成了“突然涌现”，底层得分其实一直在平稳上升！',
  },
];

function ptsToPath(vals: number[]): string {
  return vals
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${(34 + (i / (vals.length - 1)) * 380).toFixed(1)} ${(165 - v * 135).toFixed(1)}`)
    .join(' ');
}

export const ExhibitM1Mirage: React.FC<Props> = ({ onComplete }) => {
  const [tab, setTab] = useState<'review' | 'lens'>('review');

  // === Tab 1: NeurIPS Reviewer 3-Case Challenge ===
  const [idx, setIdx] = useState(0);
  const [usedContinuous, setUsedContinuous] = useState(false);
  const [verdict, setVerdict] = useState<'ok' | 'bad' | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const cur = REVIEW_CASES[idx];

  const judge = (guessMirage: boolean) => {
    if (verdict) return;
    const ok = guessMirage === cur.isMirage;
    setVerdict(ok ? 'ok' : 'bad');
    if (ok) {
      museumAudio.stamp();
      setScore((s) => s + 1);
    } else {
      museumAudio.alert();
    }
  };

  const nextCase = () => {
    museumAudio.click();
    if (idx + 1 >= REVIEW_CASES.length) {
      setFinished(true);
      if (score >= 2) onComplete();
    } else {
      setIdx((i) => i + 1);
      setUsedContinuous(false);
      setVerdict(null);
    }
  };

  const resetReview = () => {
    museumAudio.click();
    setIdx(0);
    setUsedContinuous(false);
    setVerdict(null);
    setScore(0);
    setFinished(false);
  };

  // === Tab 2: Interactive Metric Strictness Lens ===
  const [strictness, setStrictness] = useState(1);
  const curvePts = useMemo(() => {
    const smooth: number[] = [];
    const obs: number[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const p = 0.25 + 0.73 * (1 / (1 + Math.exp(-5.2 * (t - 0.52))));
      smooth.push(p);
      obs.push(Math.pow(p, strictness));
    }
    return { smooth, obs };
  }, [strictness]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`nav-pill ${tab === 'review' ? 'active' : ''}`} onClick={() => setTab('review')}>
            🔬 顶会审稿挑战（3 案真假涌现盲审）
          </button>
          <button className={`nav-pill ${tab === 'lens' ? 'active' : ''}`} onClick={() => setTab('lens')}>
            📏 尺子魔术自由实验台
          </button>
        </div>
        {tab === 'review' && (
          <span className="stamp-seal">
            审稿进度 {Math.min(idx + 1, REVIEW_CASES.length)} / {REVIEW_CASES.length} · 正确 {score}
          </span>
        )}
      </div>

      {tab === 'review' ? (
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
            <Award size={36} color={score >= 2 ? '#059669' : '#dc2626'} />
            <h3 className="font-serif" style={{ margin: '8px 0', fontSize: 22, color: 'var(--stage-ink)' }}>
              {score === 3 ? 'S 级 · NeurIPS 铁面主审官！' : score === 2 ? 'A 级 · 敏锐涌现鉴伪官' : '被尺子魔术晃晕了！再来一轮'}
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: 13.8, color: 'var(--stage-sub)' }}>
              本轮审稿命中 <strong>{score} / 3</strong> 篇。永远记住：看到陡峭涌现悬崖，先换连续指标重测！
            </p>
            <button className="btn-brass" onClick={resetReview}>
              <RotateCcw size={15} /> 重新审理 3 篇投稿
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
            {/* Left: Scaling Curve Chart + Continuous Metric Switch */}
            <div style={{ padding: 16, borderRadius: 14, background: 'var(--stage-canvas)', border: '1px solid var(--stage-border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                <span style={{ color: usedContinuous ? '#34d399' : '#f59e0b', fontWeight: 700 }}>
                  {usedContinuous ? '✓ 连续代理指标重测曲线（Link 变换）' : '论文原图（苛刻阶跃/截断指标）'}
                </span>
                <button
                  className={`nav-pill ${usedContinuous ? 'active' : ''}`}
                  style={{ padding: '4px 10px', fontSize: 11.5 }}
                  onClick={() => {
                    museumAudio.chime();
                    setUsedContinuous((v) => !v);
                  }}
                >
                  <Eye size={13} /> {usedContinuous ? '切回论文原图' : '换连续指标重测！'}
                </button>
              </div>

              <svg viewBox="0 0 440 185" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <line x1="34" y1="165" x2="414" y2="165" stroke="rgba(255,255,255,0.22)" />
                <line x1="34" y1="22" x2="34" y2="165" stroke="rgba(255,255,255,0.22)" />
                <path d={ptsToPath(cur.strictPts)} fill="none" stroke="#f59e0b" strokeWidth="2.8" strokeDasharray={usedContinuous ? '5 4' : undefined} opacity={usedContinuous ? 0.4 : 1} />
                {usedContinuous && <path d={ptsToPath(cur.continuousPts)} fill="none" stroke="#34d399" strokeWidth="3.5" />}
                <text x="224" y="180" fill="#94a3b8" fontSize="10.5" textAnchor="middle">
                  模型参数规模 / 训练算力（对数尺度） →
                </text>
              </svg>
            </div>

            {/* Right: Reviewer Decision */}
            <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--stage-ink)' }}>{cur.title}</div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: 'var(--stage-sub)' }}>{cur.claim}</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button disabled={verdict !== null} className="btn-glass" style={{ justifyContent: 'center', fontWeight: 700 }} onClick={() => judge(true)}>
                  <ShieldAlert size={15} color="#dc2626" /> 拒稿 · 海市蜃楼
                </button>
                <button disabled={verdict !== null} className="btn-glass" style={{ justifyContent: 'center', fontWeight: 700 }} onClick={() => judge(false)}>
                  <CheckCircle2 size={15} color="#059669" /> 录用 · 真实相变
                </button>
              </div>

              {verdict && (
                <div
                  style={{
                    padding: 12,
                    borderRadius: 11,
                    background: verdict === 'ok' ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)',
                    border: `1px solid ${verdict === 'ok' ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`,
                    fontSize: 13,
                    lineHeight: 1.6,
                    color: 'var(--stage-ink)',
                  }}
                >
                  <strong>{verdict === 'ok' ? '🎯 审稿精准！' : '❌ 误判了！'}</strong> {cur.reveal}
                  <div style={{ marginTop: 10 }}>
                    <button className="btn-brass" style={{ padding: '7px 15px', fontSize: 12.8 }} onClick={nextCase}>
                      {idx + 1 >= REVIEW_CASES.length ? '查看审稿总评 →' : '审理下一篇投稿 →'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      ) : (
        /* Interactive Metric Lens */
        <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--stage-ink)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={15} color="#b45309" /> 拖动尺子苛刻度 k = <strong className="font-mono">{strictness}</strong>（连乘 p^k）
            </span>
            <input
              type="range"
              min={1}
              max={15}
              value={strictness}
              onChange={(e) => {
                const v = Number(e.target.value);
                setStrictness(v);
                if (v >= 10) onComplete();
              }}
              style={{ width: 220, accentColor: '#7d352b' }}
            />
          </div>
          <div style={{ padding: 12, borderRadius: 12, background: 'var(--stage-canvas)' }}>
            <svg viewBox="0 0 440 185" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <line x1="34" y1="165" x2="414" y2="165" stroke="rgba(255,255,255,0.22)" />
              <path d={ptsToPath(curvePts.smooth)} fill="none" stroke="#34d399" strokeWidth="2.5" strokeDasharray="5 4" />
              <path d={ptsToPath(curvePts.obs)} fill="none" stroke="#f59e0b" strokeWidth="3.5" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
