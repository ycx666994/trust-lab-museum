import React, { useMemo, useState } from 'react';
import { Award, Coins, RotateCcw, ShieldAlert, Sprout } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const SAMPLE_OUTPUTS = [
  '【健康生态】中世纪哥特式教堂以飞扶壁、尖拱与彩色玫瑰窗闻名，工匠历经数百年雕琢出石质力学奇迹。',
  '【轻度同质化】中世纪教堂以尖拱与彩色窗户闻名，许多古代建筑都使用了类似的对称石材结构。',
  '【长尾流失】古代建筑通常有很多窗户和石头结构，历史上著名建筑大多拥有相似的外观特征。',
  '【严重坍塌！】常见结构常见建筑常见石头，长耳兔、白色长耳兔、黑色长耳兔、长耳兔……（多样性彻底归零！）',
];

export const ExhibitM12Collapse: React.FC<Props> = ({ onComplete }) => {
  const [gen, setGen] = useState(1);
  const [budget, setBudget] = useState(100); // ¥100M total 10-gen budget
  const [diversity, setDiversity] = useState(100); // 0..100% long-tail knowledge
  const [lastLog, setLastLog] = useState('你是大厂数据总架构师：手握 ¥100M 预算，必须在 10 代模型迭代中保住「长尾知识多样性 ≥ 50%」且不破产！');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const reset = () => {
    museumAudio.click();
    setGen(1);
    setBudget(100);
    setDiversity(100);
    setLastLog('已重置第 1 代！合理搭配廉价合成数据与人类原创活水，熬过 10 代迭代！');
    setStatus('playing');
  };

  const choosePolicy = (kind: 'pure_ai' | 'hybrid' | 'pure_human') => {
    if (status !== 'playing') return;

    const cost = kind === 'pure_ai' ? 2 : kind === 'hybrid' ? 9 : 20;
    const divDelta = kind === 'pure_ai' ? -22 : kind === 'hybrid' ? -3 : 12;

    const nextBudget = budget - cost;
    const nextDiv = Math.max(5, Math.min(100, diversity + divDelta));
    const nextGen = gen + 1;

    setBudget(nextBudget);
    setDiversity(nextDiv);

    if (nextBudget < 0) {
      museumAudio.alert();
      setStatus('lost');
      setLastLog('💸 预算破产！全程购买 100% 纯人类精标语料烧光了全部资金，项目被迫中止！');
      return;
    }
    if (nextDiv <= 15) {
      museumAudio.alert();
      setStatus('lost');
      setLastLog('🌀 模型彻底坍塌！连续喂食纯 AI 合成数据导致长尾知识蒸发，模型退化成了“长耳兔复读机”！');
      return;
    }

    if (nextGen > 10) {
      if (nextDiv >= 50) {
        museumAudio.stamp();
        setStatus('won');
        setLastLog(`🎉 成功守护 10 代语料生态！最终长尾多样性 ${nextDiv}%，结余预算 ¥${nextBudget}M！`);
        onComplete();
      } else {
        museumAudio.alert();
        setStatus('lost');
        setLastLog(`⚠️ 虽然撑到了第 10 代，但多样性跌至 ${nextDiv}%（低于 50% 警戒线），长尾知识严重衰退！`);
      }
      return;
    }

    museumAudio.click();
    setGen(nextGen);
    setLastLog(
      kind === 'pure_ai'
        ? `第 ${gen} 代用了纯 AI 合成数据：极省钱（-¥2M），但长尾多样性暴跌 ${divDelta}%！`
        : kind === 'hybrid'
        ? `第 ${gen} 代采用「70% 合成 + 30% 人类原创活水」：花费 ¥9M，成功稳住分布方差！`
        : `第 ${gen} 代采购 100% 人类原创精标语料：花费 ¥20M，长尾多样性回血 +12%！`
    );
  };

  const curvePath = useMemo(() => {
    const sigma = Math.max(0.12, diversity / 100);
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 44; i++) {
      const z = -3 + (i / 44) * 6;
      const y = (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow(z / sigma, 2));
      pts.push({ x: i / 44, y });
    }
    const maxY = Math.max(...pts.map((p) => p.y), 0.45);
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${(24 + p.x * 412).toFixed(1)} ${(145 - (p.y / maxY) * 120).toFixed(1)}`).join(' ');
  }, [diversity]);

  const sampleText =
    diversity >= 75
      ? SAMPLE_OUTPUTS[0]
      : diversity >= 50
      ? SAMPLE_OUTPUTS[1]
      : diversity >= 25
      ? SAMPLE_OUTPUTS[2]
      : SAMPLE_OUTPUTS[3];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Dual Resource HUD */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
        <div style={{ padding: 12, borderRadius: 12, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)' }}>
          <div style={{ fontSize: 11.5, color: 'var(--stage-sub)', fontWeight: 700 }}>当前模型代数</div>
          <div className="font-mono" style={{ fontSize: 24, fontWeight: 900, color: 'var(--stage-ink)' }}>
            Gen {Math.min(gen, 10)} / 10
          </div>
        </div>
        <div style={{ padding: 12, borderRadius: 12, background: budget < 20 ? 'var(--stage-danger-bg)' : 'var(--stage-warn-bg)', border: `1px solid ${budget < 20 ? 'var(--stage-danger-border)' : 'var(--stage-warn-border)'}` }}>
          <div style={{ fontSize: 11.5, color: 'var(--stage-sub)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Coins size={13} /> 剩余训练预算
          </div>
          <div className="font-mono" style={{ fontSize: 24, fontWeight: 900, color: budget < 20 ? 'var(--stage-danger-ink)' : 'var(--stage-warn-ink)' }}>
            ¥{budget}M
          </div>
        </div>
        <div style={{ padding: 12, borderRadius: 12, background: diversity < 50 ? 'var(--stage-danger-bg)' : 'var(--stage-ok-bg)', border: `1px solid ${diversity < 50 ? 'var(--stage-danger-border)' : 'var(--stage-ok-border)'}` }}>
          <div style={{ fontSize: 11.5, color: 'var(--stage-sub)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Sprout size={13} /> 长尾多样性（需 ≥50%）
          </div>
          <div className="font-mono" style={{ fontSize: 24, fontWeight: 900, color: diversity < 50 ? 'var(--stage-danger-ink)' : 'var(--stage-ok-ink)' }}>
            {diversity}%
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
        {/* Left: Live Distribution Curve + Degenerating Output */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ padding: 14, borderRadius: 14, background: 'var(--stage-canvas)', border: '1px solid var(--stage-border)' }}>
            <div style={{ fontSize: 12, color: diversity < 50 ? '#f87171' : '#34d399', fontWeight: 700, marginBottom: 6 }}>
              知识概率分布曲线（越尖锐代表长尾知识越枯竭）
            </div>
            <svg viewBox="0 0 460 162" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <line x1="24" y1="145" x2="436" y2="145" stroke="rgba(255,255,255,0.22)" />
              <path d={curvePath} fill="none" stroke={diversity < 50 ? '#f43f5e' : '#34d399'} strokeWidth="3.5" />
            </svg>
          </div>
          <div style={{ padding: 12, borderRadius: 12, background: 'var(--stage-panel-alt)', border: '1px solid var(--stage-border)', fontSize: 13, lineHeight: 1.65, color: 'var(--stage-ink)' }}>
            {sampleText}
          </div>
        </div>

        {/* Right: 3 Sourcing Policy Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', fontSize: 12.8, lineHeight: 1.55, color: 'var(--stage-ink)' }}>
            {lastLog}
          </div>

          {status === 'playing' ? (
            <>
              <button className="btn-glass" style={{ padding: '11px 14px', justifyContent: 'space-between', textAlign: 'left' }} onClick={() => choosePolicy('pure_ai')}>
                <span><strong>🤖 100% 廉价 AI 合成数据</strong><br /><small style={{ opacity: 0.75 }}>省钱但极易自噬坍塌</small></span>
                <span className="font-mono" style={{ fontSize: 12, color: 'var(--stage-danger-ink)' }}>-¥2M · 多样性 -22%</span>
              </button>
              <button className="btn-glass" style={{ padding: '11px 14px', justifyContent: 'space-between', textAlign: 'left', borderColor: 'var(--border-brass)' }} onClick={() => choosePolicy('hybrid')}>
                <span><strong>⚖️ 混合 30% 人类原创活水</strong><br /><small style={{ opacity: 0.75 }}>学术界推荐的稳健平衡配方</small></span>
                <span className="font-mono" style={{ fontSize: 12, color: 'var(--stage-ok-ink)' }}>-¥9M · 多样性 -3%</span>
              </button>
              <button className="btn-glass" style={{ padding: '11px 14px', justifyContent: 'space-between', textAlign: 'left' }} onClick={() => choosePolicy('pure_human')}>
                <span><strong>📚 100% 纯人类精标语料</strong><br /><small style={{ opacity: 0.75 }}>强力回血但预算消耗极大</small></span>
                <span className="font-mono" style={{ fontSize: 12, color: 'var(--stage-warn-ink)' }}>-¥20M · 多样性 +12%</span>
              </button>
            </>
          ) : (
            <div style={{ padding: 18, borderRadius: 14, background: status === 'won' ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)', border: `1.5px solid ${status === 'won' ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`, textAlign: 'center' }}>
              {status === 'won' ? <Award size={32} color="#059669" /> : <ShieldAlert size={32} color="#dc2626" />}
              <div style={{ fontSize: 16, fontWeight: 800, margin: '6px 0 12px', color: 'var(--stage-ink)' }}>
                {status === 'won' ? '生态守护成功！已自动盖章' : '迭代失败！生态失衡或破产'}
              </div>
              <button className="btn-brass" onClick={reset}>
                <RotateCcw size={14} /> 重新挑战 10 代迭代
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
