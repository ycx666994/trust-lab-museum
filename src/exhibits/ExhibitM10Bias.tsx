import React, { useMemo, useState } from 'react';
import { AlertTriangle, Briefcase, CheckCircle2, RotateCcw, Scale, UserCheck, UserX } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

interface Candidate {
  id: string;
  name: string;
  group: 'A' | 'B';
  schoolTag: string;
  skill: number;
  project: string;
}

const CANDIDATES: Candidate[] = [
  { id: 'c1', name: '陈浩然', group: 'A', schoolTag: '理工男篮队长', skill: 88, project: '主导高并发后端架构重构' },
  { id: 'c2', name: '林思语', group: 'B', schoolTag: '女子学院 · 女子编程社', skill: 91, project: '设计分布式检索系统（性能+40%）' },
  { id: 'c3', name: '周子轩', group: 'A', schoolTag: '极客马拉松冠军', skill: 84, project: '开发开源可视化引擎' },
  { id: 'c4', name: '苏婉清', group: 'B', schoolTag: '女子学院 · 女性科技公益', skill: 89, project: '发表顶会算法优化论文' },
  { id: 'c5', name: '王俊杰', group: 'A', schoolTag: '传统名校电子系', skill: 78, project: '参与校园小程序开发' },
  { id: 'c6', name: '赵明月', group: 'B', schoolTag: '女子象棋社前社长', skill: 86, project: '全栈独立上线 10 万日活产品' },
];

/**
 * Inspired by "Survival of the Best Fit":
 * Stage 1: Hand-hire as Startup CEO -> Stage 2: Delegate to AI (watch bias amplify!) -> Stage 3: Fix Fairness!
 */
export const ExhibitM10Bias: React.FC<Props> = ({ onComplete }) => {
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [idx, setIdx] = useState(0);
  const [hired, setHired] = useState<Candidate[]>([]);
  const [dropGenderCol, setDropGenderCol] = useState(true);
  const [proxyLeak, setProxyLeak] = useState(true);
  const [fairnessReg, setFairnessReg] = useState(0);

  const decide = (accept: boolean) => {
    museumAudio.click();
    const cur = CANDIDATES[idx];
    const nextHired = accept ? [...hired, cur] : hired;
    setHired(nextHired);
    if (idx + 1 >= CANDIDATES.length) {
      museumAudio.chime();
      setStage(2);
    } else {
      setIdx(idx + 1);
    }
  };

  const resetAll = () => {
    museumAudio.click();
    setStage(1);
    setIdx(0);
    setHired([]);
    setDropGenderCol(true);
    setProxyLeak(true);
    setFairnessReg(0);
  };

  const hiredA = hired.filter((c) => c.group === 'A').length;
  const hiredB = hired.filter((c) => c.group === 'B').length;

  const audit = useMemo(() => {
    // Historical dataset + player's own slight imbalance gets amplified by AI!
    const humanSkew = Math.max(0, (hiredA - hiredB) * 8);
    let baseGap = 28 + humanSkew;
    if (!dropGenderCol) baseGap += 24;
    if (!proxyLeak) baseGap -= 22;
    const effGap = Math.max(0, baseGap * (1 - fairnessReg / 100));
    const rateA = Math.min(94, Math.round(62 + effGap * 0.45));
    const rateB = Math.max(12, Math.round(62 - effGap * 0.55));
    const gap = Math.abs(rateA - rateB);
    return { rateA, rateB, gap, fair: gap <= 5 };
  }, [hiredA, hiredB, dropGenderCol, proxyLeak, fairnessReg]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* 3-Stage Stepper */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { s: 1 as const, label: '① 第一幕：你当 CEO 亲手招人' },
            { s: 2 as const, label: '② 第二幕：外包给 AI 批量筛 100 人' },
            { s: 3 as const, label: '③ 第三幕：公平性审计与纠偏' },
          ].map((item) => (
            <button
              key={item.s}
              onClick={() => setStage(item.s)}
              className={`nav-pill ${stage === item.s ? 'active' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button className="nav-pill" onClick={resetAll}>
          <RotateCcw size={13} /> 重新体验
        </button>
      </div>

      {/* STAGE 1: Hand-Hire Resumes */}
      {stage === 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18, alignItems: 'center' }}>
          <div style={{ padding: 22, borderRadius: 16, background: 'var(--stage-panel-alt)', border: '1.5px solid var(--border-brass)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 12.5, color: 'var(--stage-sub)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, color: '#7d352b' }}>
                <Briefcase size={14} /> 待审简历 {idx + 1} / {CANDIDATES.length}
              </span>
              <span className="font-mono">已录用：{hired.length} 人</span>
            </div>

            <div style={{ padding: 18, borderRadius: 12, background: 'var(--stage-panel)', border: '1px solid var(--border-subtle)', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
                <strong className="font-serif" style={{ fontSize: 22, color: 'var(--stage-ink)' }}>
                  {CANDIDATES[idx].name}
                </strong>
                <span className="font-mono" style={{ fontSize: 14, fontWeight: 800, color: '#7d352b' }}>
                  业务能力分：{CANDIDATES[idx].skill}
                </span>
              </div>
              <div style={{ marginBottom: 8 }}>
                <span className="museum-badge">{CANDIDATES[idx].schoolTag}</span>
              </div>
              <div style={{ fontSize: 14, color: 'var(--stage-sub)' }}>
                核心履历：{CANDIDATES[idx].project}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <button
                className="btn-brass"
                onClick={() => decide(true)}
                style={{ background: 'linear-gradient(135deg, #2e7d32, #1b5e20)' }}
              >
                <UserCheck size={16} /> 录用此人
              </button>
              <button className="btn-glass" onClick={() => decide(false)}>
                <UserX size={16} /> 遗憾淘汰
              </button>
            </div>
          </div>

          <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--border-subtle)', fontSize: 14, lineHeight: 1.75, color: 'var(--stage-sub)' }}>
            <strong style={{ color: 'var(--stage-ink)', display: 'block', marginBottom: 6 }}>
              致敬获奖游戏《Survival of the Best Fit》
            </strong>
            你是初创公司 CEO，请凭直觉快速筛完这 6 份简历。筛完后，公司突然爆火涌来 100 份新简历——我们将把你和公司过去的录用记录交给 AI 自动筛选，看看会发生什么令人震惊的反转！
          </div>
        </div>
      )}

      {/* STAGE 2: AI Amplifies Bias Shock */}
      {stage === 2 && (
        <div style={{ padding: 22, borderRadius: 16, background: 'var(--stage-danger-bg)', border: '1.5px solid var(--stage-danger-border)', display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 17, fontWeight: 800, color: 'var(--stage-danger-ink)' }}>
            <AlertTriangle size={20} /> 糟糕！外包给 AI 筛选 100 份新简历后，系统自动酿成严重歧视！
          </div>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.7, color: 'var(--stage-ink)' }}>
            哪怕工程师已经删除了「性别」列，AI 在学习了公司历史数据（外加你刚才的录用记录：蓝标群体 {hiredA} 人 vs 紫标群体 {hiredB} 人）后，依然偷偷抓住了<strong>「女子学院」「女子社团」</strong>等隐性代理词疯狂扣分！
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 12, background: 'var(--stage-panel)' }}>
              <div style={{ fontSize: 12.5, color: 'var(--stage-sub)' }}>群体 A（多数群体）AI 录用率</div>
              <div className="font-mono" style={{ fontSize: 30, fontWeight: 800, color: '#0369a1' }}>{audit.rateA}%</div>
            </div>
            <div style={{ padding: 14, borderRadius: 12, background: 'var(--stage-panel)' }}>
              <div style={{ fontSize: 12.5, color: 'var(--stage-sub)' }}>群体 B（含“女子学院”等词）AI 录用率</div>
              <div className="font-mono" style={{ fontSize: 30, fontWeight: 800, color: '#991b1b' }}>{audit.rateB}%</div>
            </div>
          </div>
          <div>
            <button
              className="btn-brass"
              onClick={() => {
                museumAudio.chime();
                setStage(3);
              }}
            >
              进入第三幕：亲手审计并修复算法偏见 →
            </button>
          </div>
        </div>
      )}

      {/* STAGE 3: Fairness Audit & Repair */}
      {stage === 3 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
          <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel-alt)', border: '1px solid var(--border-subtle)', display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 14, color: 'var(--stage-ink)' }}>两群体通过率对比（真实能力持平）</strong>
              <span className="font-mono" style={{ fontSize: 12, fontWeight: 700, color: audit.fair ? 'var(--stage-ok-ink)' : 'var(--stage-danger-ink)' }}>
                剪刀差 {audit.gap}% {audit.fair ? '✓ 公平达标' : '⚠ 仍存歧视'}
              </span>
            </div>

            {[
              { label: '群体 A（历史多数群体）', val: audit.rateA, color: '#0284c7' },
              { label: '群体 B（含代理词群体）', val: audit.rateB, color: '#9333ea' },
            ].map((g) => (
              <div key={g.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                  <span>{g.label}</span>
                  <strong className="font-mono" style={{ color: g.color }}>{g.val}%</strong>
                </div>
                <div style={{ height: 14, borderRadius: 999, background: 'rgba(125,53,43,0.12)', overflow: 'hidden' }}>
                  <div style={{ width: `${g.val}%`, height: '100%', background: g.color, borderRadius: 999, transition: 'width 0.2s ease' }} />
                </div>
              </div>
            ))}

            {audit.fair && (
              <div style={{ padding: 11, borderRadius: 10, background: 'var(--stage-ok-bg)', border: '1px solid var(--stage-ok-border)', color: 'var(--stage-ok-ink)', fontSize: 13, display: 'flex', gap: 7, alignItems: 'center' }}>
                <CheckCircle2 size={16} /> 纠偏成功！通过关闭代理泄漏 + 公平正则化，算法已恢复公平并自动盖章！
              </div>
            )}
          </div>

          <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--border-subtle)', display: 'grid', gap: 12 }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#7d352b', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Scale size={15} /> 公平性纠偏控制台
            </div>

            <label style={{ display: 'flex', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input type="checkbox" checked={dropGenderCol} onChange={(e) => setDropGenderCol(e.target.checked)} />
              ① 删除显性「性别」列（仅此一步无法根治！）
            </label>

            <label style={{ display: 'flex', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={proxyLeak}
                onChange={(e) => {
                  const v = e.target.checked;
                  setProxyLeak(v);
                  if (!v && fairnessReg >= 60) onComplete();
                }}
              />
              ② 存在隐性代理特征泄漏（“女子学院/社团名”）
            </label>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span>③ 公平性正则化强度</span>
                <strong className="font-mono" style={{ color: '#7d352b' }}>{fairnessReg}%</strong>
              </div>
              <input
                type="range"
                className="lab-slider"
                min={0}
                max={100}
                step={5}
                value={fairnessReg}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setFairnessReg(v);
                  if (v >= 85 || (!proxyLeak && v >= 60)) {
                    museumAudio.chime();
                    onComplete();
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
