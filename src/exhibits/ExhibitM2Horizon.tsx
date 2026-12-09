import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Compass, RotateCcw, ShieldCheck, ShieldOff } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const TOTAL_STEPS = 16;

export const ExhibitM2Horizon: React.FC<Props> = ({ onComplete }) => {
  const [tab, setTab] = useState<'planner' | 'calc'>('planner');

  // === Tab 1: Checkpoint Slicing Mission ===
  // Goal: Slice a 16-step reasoning chain so EVERY segment length <= lStar (4), using <= 3 checkpoints!
  const lStar = 4;
  const maxCheckpoints = 3;
  const [checkpoints, setCheckpoints] = useState<Set<number>>(new Set());

  const toggleCheckpoint = (step: number) => {
    if (step >= TOTAL_STEPS) return;
    museumAudio.click();
    setCheckpoints((prev) => {
      const next = new Set(prev);
      if (next.has(step)) {
        next.delete(step);
      } else if (next.size < maxCheckpoints) {
        next.add(step);
      } else {
        museumAudio.alert();
        return prev;
      }
      // Check if all segments are <= lStar
      const sorted = [...next].sort((a, b) => a - b);
      let prevEnd = 0;
      let ok = true;
      for (const cp of [...sorted, TOTAL_STEPS]) {
        if (cp - prevEnd > lStar) ok = false;
        prevEnd = cp;
      }
      if (ok) {
        museumAudio.stamp();
        onComplete();
      }
      return next;
    });
  };

  const segments = useMemo(() => {
    const sorted = [...checkpoints].sort((a, b) => a - b);
    const out: { start: number; end: number; len: number; safe: boolean }[] = [];
    let prev = 0;
    for (const cp of [...sorted, TOTAL_STEPS]) {
      out.push({ start: prev + 1, end: cp, len: cp - prev, safe: cp - prev <= lStar });
      prev = cp;
    }
    return out;
  }, [checkpoints]);

  const allSafe = segments.every((s) => s.safe);

  // === Tab 2: Quantitative 3-Horizon Calculator ===
  const [cutLen, setCutLen] = useState(6);
  const [rho, setRho] = useState(0.85);
  const [dataExp, setDataExp] = useState(12);
  const calc = useMemo(() => {
    const N = Math.pow(2, dataExp);
    const lnInvRho = Math.log(1 / Math.max(0.1, Math.min(0.99, rho)));
    const lEvidence = Math.max(1, Math.floor(Math.log(N) / (2 * lnInvRho)));
    const lWrite = 10;
    const lFloor = Math.max(1, Math.floor(Math.log(1 / 0.08) / lnInvRho));
    const star = Math.min(lEvidence, lWrite, lFloor);
    return { lEvidence, lWrite, lFloor, star, certified: cutLen <= star, cost: Math.ceil(Math.pow(rho, -2 * cutLen)) };
  }, [cutLen, rho, dataExp]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`nav-pill ${tab === 'planner' ? 'active' : ''}`} onClick={() => setTab('planner')}>
            📡 推理链检查点切分挑战
          </button>
          <button className={`nav-pill ${tab === 'calc' ? 'active' : ''}`} onClick={() => setTab('calc')}>
            📐 三条地平线定量计算台
          </button>
        </div>

        {tab === 'planner' && (
          <button className="nav-pill" onClick={() => setCheckpoints(new Set())}>
            <RotateCcw size={13} /> 清空检查点
          </button>
        )}
      </div>

      {tab === 'planner' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 12,
              background: allSafe ? 'var(--stage-ok-bg)' : 'var(--stage-warn-bg)',
              border: `1px solid ${allSafe ? 'var(--stage-ok-border)' : 'var(--stage-warn-border)'}`,
              fontSize: 13.4,
              color: 'var(--stage-ink)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <span>
              {allSafe ? (
                <strong style={{ color: 'var(--stage-ok-ink)' }}>
                  <Award size={15} style={{ verticalAlign: -3, marginRight: 5 }} />
                  完美切分！全部 4 段子链均被锁死在认证地平线 ℓ* = 4 以内，全链路可验证通过！已自动盖章！
                </strong>
              ) : (
                <>
                  <strong>任务目标：</strong>当前 16 步推理任务远超认证地平线 <strong>ℓ* = {lStar}</strong>！你最多只有 <strong>{maxCheckpoints} 个确定性检查点</strong>（已用 {checkpoints.size}/{maxCheckpoints}），点击下方步骤节点放置检查点，让<strong>每一段长度都不超过 {lStar} 步</strong>！
                </>
              )}
            </span>
          </div>

          {/* 16-Step Clickable Chain */}
          <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)' }}>
            <div style={{ fontSize: 12, color: 'var(--stage-sub)', marginBottom: 10 }}>
              点击第 1–15 步任意节点插入/移除「🛡️ 确定性检查点」：
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(56px, 1fr))', gap: 6 }}>
              {Array.from({ length: TOTAL_STEPS }).map((_, idx) => {
                const step = idx + 1;
                const isCp = checkpoints.has(step);
                const seg = segments.find((s) => step >= s.start && step <= s.end);
                const safe = seg ? seg.safe : false;
                return (
                  <button
                    key={step}
                    onClick={() => toggleCheckpoint(step)}
                    disabled={step === TOTAL_STEPS}
                    style={{
                      padding: '10px 4px',
                      borderRadius: 10,
                      cursor: step === TOTAL_STEPS ? 'default' : 'pointer',
                      background: isCp ? '#7d352b' : safe ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)',
                      border: `1.5px solid ${isCp ? '#f2d57e' : safe ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`,
                      color: isCp ? '#fff8ee' : 'var(--stage-ink)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 3,
                    }}
                  >
                    <span className="font-mono" style={{ fontSize: 12.5, fontWeight: 800 }}>S{step}</span>
                    <span style={{ fontSize: 10 }}>{isCp ? '🛡️截断' : step === TOTAL_STEPS ? '🏁终点' : safe ? '✓安全' : '⚠超限'}</span>
                  </button>
                );
              })}
            </div>

            {/* Segment Status Chips */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
              {segments.map((s, i) => (
                <span
                  key={i}
                  className="font-mono"
                  style={{
                    fontSize: 12,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: s.safe ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)',
                    color: s.safe ? 'var(--stage-ok-ink)' : 'var(--stage-danger-ink)',
                    border: `1px solid ${s.safe ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`,
                    fontWeight: 700,
                  }}
                >
                  段{i + 1} (S{s.start}–S{s.end})：长度 {s.len} {s.safe ? '≤ 4 ✓' : '> 4 ✗'}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Quantitative 3-Horizon Calculator */
        <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--stage-ink)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Compass size={16} color="#0369a1" /> 三条地平线取最小：ℓ* = min({calc.lEvidence}, {calc.lWrite}, {calc.lFloor}) = {calc.star}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 700,
                background: calc.certified ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)',
                color: calc.certified ? 'var(--stage-ok-ink)' : 'var(--stage-danger-ink)',
              }}
            >
              {calc.certified ? <ShieldCheck size={15} /> : <ShieldOff size={15} />}
              {calc.certified ? `认证有效（ℓ=${cutLen} ≤ ℓ*=${calc.star}）` : `超出地平线（需证据量 ≈ ${calc.cost.toLocaleString()}）`}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <label style={{ fontSize: 12.5, color: 'var(--stage-ink)' }}>
              切口长度 ℓ = <strong>{cutLen}</strong>
              <input type="range" min={1} max={16} value={cutLen} onChange={(e) => { setCutLen(Number(e.target.value)); onComplete(); }} style={{ width: '100%', accentColor: '#7d352b' }} />
            </label>
            <label style={{ fontSize: 12.5, color: 'var(--stage-ink)' }}>
              单步保留率 ρ = <strong>{rho.toFixed(2)}</strong>
              <input type="range" min={0.65} max={0.96} step={0.01} value={rho} onChange={(e) => setRho(Number(e.target.value))} style={{ width: '100%', accentColor: '#0369a1' }} />
            </label>
            <label style={{ fontSize: 12.5, color: 'var(--stage-ink)' }}>
              测试样本量 N = <strong>2^{dataExp}</strong>
              <input type="range" min={8} max={18} value={dataExp} onChange={(e) => setDataExp(Number(e.target.value))} style={{ width: '100%', accentColor: '#059669' }} />
            </label>
          </div>

          <div style={{ fontSize: 12.5, color: 'var(--stage-sub)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={14} color="#059669" /> 提示：进入下方「地下认证地平线工作台」可体验完整 9 切面自主科研仪表盘！
          </div>
        </div>
      )}
    </div>
  );
};
