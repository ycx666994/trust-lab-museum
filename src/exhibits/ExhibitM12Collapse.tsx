import React, { useMemo, useState } from 'react';
import { RefreshCw, RotateCcw, Sparkles } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const GEN_TEXTS = [
  '【第 1 代 · 人类原创语料】中世纪哥特式教堂以飞扶壁、尖拱与彩色玫瑰窗闻名，工匠历经数百年雕琢出独特的石质力学奇迹。',
  '【第 2 代 · 轻度失真】中世纪教堂以尖拱和彩色窗户闻名，许多古代建筑都使用了类似石材结构，展现出独特的历史风貌。',
  '【第 4 代 · 长尾消失】古代建筑通常有很多窗户和石头结构，历史上的著名建筑大多拥有类似的拱形屋顶和对称外观。',
  '【第 6 代 · 词汇塌缩】很多建筑有很多窗户和石头，类似的建筑结构在很多地方都很常见，常见结构经常出现在常见建筑里。',
  '【第 8 代 · 严重复读】常见结构常见建筑常见石头，常见建筑常见石头常见兔子，长耳兔长耳兔在建筑旁边……',
  '【第 10 代 · 彻底模型坍塌】长耳兔、长耳兔、长耳兔、长耳兔、长耳兔、长耳兔、长耳兔、长耳兔……（分布方差归零）',
];

export const ExhibitM12Collapse: React.FC<Props> = ({ onComplete }) => {
  const [gen, setGen] = useState(1);
  const [humanMix, setHumanMix] = useState(0); // 0% = pure AI self-eating, 30%+ = rescued

  const sim = useMemo(() => {
    // Variance decays each generation unless human original data is mixed in
    const decayRate = 0.72 + (humanMix / 100) * 0.27;
    const sigma = Math.max(0.08, 1.0 * Math.pow(decayRate, gen - 1));
    const tailRetention = Math.round(Math.min(100, sigma * sigma * 100));
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 50; i++) {
      const z = -3 + (i / 50) * 6;
      const y = (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow(z / sigma, 2));
      pts.push({ x: i / 50, y });
    }
    const maxY = Math.max(...pts.map((p) => p.y), 0.45);
    const path = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${(30 + p.x * 460).toFixed(1)} ${(175 - (p.y / maxY) * 145).toFixed(1)}`)
      .join(' ');
    const textIdx =
      humanMix >= 25
        ? Math.min(1, Math.floor((gen - 1) / 5))
        : Math.min(GEN_TEXTS.length - 1, Math.floor(((gen - 1) / 9) * (GEN_TEXTS.length - 1)));
    return { sigma, tailRetention, path, sampleText: GEN_TEXTS[textIdx] };
  }, [gen, humanMix]);

  const stepGen = () => {
    museumAudio.click();
    setGen((g) => {
      const next = Math.min(10, g + 1);
      if (next >= 7) {
        museumAudio.alert();
        onComplete();
      }
      return next;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        {/* Left: Live Bell Curve Collapse SVG */}
        <div style={{ padding: 16, borderRadius: 14, background: 'rgba(6,9,16,0.88)', border: '1px solid rgba(255,255,255,0.09)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 8 }}>
            <span style={{ color: '#fb7185', fontWeight: 700 }}>知识分布形态（第 {gen} 代自噬训练）</span>
            <span className="font-mono" style={{ color: sim.tailRetention < 30 ? '#f87171' : '#34d399' }}>
              长尾多样性残留：{sim.tailRetention}%
            </span>
          </div>
          <svg viewBox="0 0 520 195" style={{ width: '100%', height: 'auto', display: 'block' }}>
            <line x1="30" y1="175" x2="490" y2="175" stroke="rgba(255,255,255,0.2)" />
            <path d={sim.path} fill="none" stroke={sim.tailRetention < 30 ? '#f43f5e' : '#34d399'} strokeWidth="3.5" />
            <text x="260" y="191" fill="#94a3b8" fontSize="11" textAnchor="middle">
              ← 稀有长尾知识 · 常见高频套话 · 稀有长尾知识 →
            </text>
          </svg>
        </div>

        {/* Right: Controls & Output Degeneration */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-brass" onClick={stepGen} disabled={gen >= 10}>
              <RefreshCw size={15} /> 喂 AI 自己生成的数据 → 训第 {Math.min(10, gen + 1)} 代
            </button>
            <button
              className="btn-glass"
              onClick={() => {
                museumAudio.click();
                setGen(1);
              }}
            >
              <RotateCcw size={14} /> 回到第 1 代
            </button>
          </div>

          <div style={{ padding: 14, borderRadius: 12, background: 'var(--stage-panel-alt)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
              <span style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Sparkles size={14} color="#34d399" /> 混入「人类真实原创活水」比例
              </span>
              <strong className="font-mono" style={{ color: '#34d399' }}>{humanMix}%</strong>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={0}
              max={50}
              step={5}
              value={humanMix}
              onChange={(e) => {
                const v = Number(e.target.value);
                setHumanMix(v);
                if (v >= 25 && gen >= 5) {
                  museumAudio.chime();
                  onComplete();
                }
              }}
            />
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: sim.tailRetention < 30 ? 'rgba(244,63,94,0.1)' : 'rgba(52,211,153,0.08)',
              border: `1px solid ${sim.tailRetention < 30 ? 'rgba(244,63,94,0.35)' : 'rgba(52,211,153,0.3)'}`,
              fontSize: 13.5,
              lineHeight: 1.7,
            }}
          >
            {sim.sampleText}
          </div>
        </div>
      </div>
    </div>
  );
};

