import React, { useMemo, useState } from 'react';
import { Fingerprint, Scissors, RefreshCw } from 'lucide-react';
import { getSharedLM, mulberry32 } from '../engines/tllm';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

const SWAP_POOL = '的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处队南给色光门即保治北造百规热领七海口东导器压志世金增争济阶油思术极交受联什认六共权收证改清己美再采转更单风切打白教速花带安场身车例真务具万每目至达走积示议声报斗完类八离华名确才科张信马节话米整空元况今集温传土许步群广石记需段研界拉林律叫且究观越织装影算低持音众书布复容儿须际商非验连断深难近矿千周委素技备半办青省列习响约支般史感劳便团往酸历市克何除消构府称太准精值号率族维划选标写存候毛亲快效斯院查江型眼王按格养易置派层片始却专状育厂京识适属圆包火住调满县局照参红细引听该铁价严';

export const ExhibitM5Watermark: React.FC<Props> = ({ onComplete }) => {
  const lm = useMemo(() => getSharedLM(), []);
  const [watermarked, setWatermarked] = useState(true);
  const [delta, setDelta] = useState(2.8);
  const [attackRate, setAttackRate] = useState(0); // 0..0.60 paraphrase/swap wash rate
  const [seed, setSeed] = useState(20261018);

  const rawText = useMemo(() => {
    const prompt = '月球土壤的主要成分是';
    if (watermarked) {
      return prompt + lm.embed({ prompt, len: 110, seed, temperature: 0.9, delta, gamma: 0.5, key: 'trustlab' }).text;
    }
    return prompt + lm.generate({ prompt, len: 110, seed, temperature: 0.9 }).text;
  }, [lm, watermarked, delta, seed]);

  // Apply deterministic wash/paraphrase attack
  const displayText = useMemo(() => {
    if (attackRate <= 0.001) return rawText;
    const rng = mulberry32(seed + 777);
    return rawText
      .split('')
      .map((ch, idx) => {
        if (idx < 6 || ch === '，' || ch === '。') return ch;
        if (rng() < attackRate) {
          return SWAP_POOL[Math.floor(rng() * SWAP_POOL.length)];
        }
        return ch;
      })
      .join('');
  }, [rawText, attackRate, seed]);

  const detection = useMemo(() => lm.detect(displayText, { key: 'trustlab', gamma: 0.5 }), [lm, displayText]);
  const isCaught = detection.z >= 3.0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Top Control Panel */}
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
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>生成模式</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={`nav-pill ${watermarked ? 'active' : ''}`}
              onClick={() => {
                museumAudio.click();
                setWatermarked(true);
              }}
            >
              <Fingerprint size={14} /> 盖隐形绿名单水印
            </button>
            <button
              className={`nav-pill ${!watermarked ? 'active' : ''}`}
              onClick={() => {
                museumAudio.click();
                setWatermarked(false);
              }}
            >
              无水印对照
            </button>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 8 }}>
            <span>水印嵌入强度 δ</span>
            <strong className="font-mono" style={{ color: '#34d399' }}>δ = {delta.toFixed(1)}</strong>
          </div>
          <input
            type="range"
            className="lab-slider"
            min={0.5}
            max={4.5}
            step={0.1}
            disabled={!watermarked}
            value={delta}
            onChange={(e) => setDelta(Number(e.target.value))}
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Scissors size={13} color="#f59e0b" /> 改写洗水印攻击比例
            </span>
            <strong className="font-mono" style={{ color: '#f59e0b' }}>{Math.round(attackRate * 100)}%</strong>
          </div>
          <input
            type="range"
            className="lab-slider"
            min={0}
            max={0.6}
            step={0.05}
            value={attackRate}
            onChange={(e) => {
              const v = Number(e.target.value);
              setAttackRate(v);
              if (v >= 0.25) {
                museumAudio.chime();
                onComplete();
              }
            }}
          />
        </div>
      </div>

      {/* Z-Score Forensic Dashboard */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        <div
          style={{
            padding: 18,
            borderRadius: 14,
            background: isCaught ? 'rgba(52, 211, 153, 0.09)' : 'rgba(245, 158, 11, 0.08)',
            border: `1px solid ${isCaught ? 'rgba(52, 211, 153, 0.4)' : 'rgba(245, 158, 11, 0.35)'}`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: isCaught ? '#6ee7b7' : '#fbbf24' }}>
            FORENSIC VERDICT · 统计鉴证结论（阈值 z ≥ 3.0）
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <span className="font-mono" style={{ fontSize: 38, fontWeight: 800, color: isCaught ? '#34d399' : '#f59e0b' }}>
              z = {detection.z.toFixed(2)}
            </span>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--stage-ink)' }}>
              {isCaught ? '✓ 检出 AI 隐形水印' : '⚠ 未达阈值（人类或已被洗掉）'}
            </span>
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--stage-sub)' }}>
            绿名单命中：<strong className="font-mono">{detection.k} / {detection.n}</strong>（{(detection.frac * 100).toFixed(1)}%，随机基线为 50.0%）
          </div>
        </div>

        {/* Character-level Green/Red X-Ray Viewer */}
        <div
          style={{
            gridColumn: 'span 2',
            padding: 18,
            borderRadius: 14,
            background: 'rgba(6, 9, 15, 0.85)',
            border: '1px solid rgba(255,255,255,0.09)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--stage-ink)' }}>
              字符级 X 光透视（<span style={{ color: '#34d399' }}>绿底 = 绿名单字</span> · <span style={{ color: 'var(--stage-danger-ink)' }}>红底 = 红名单字</span>）
            </span>
            <button
              className="nav-pill"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => {
                museumAudio.click();
                setSeed((s) => s + 19);
              }}
            >
              <RefreshCw size={12} /> 重生成样本
            </button>
          </div>
          <div style={{ fontSize: 16, lineHeight: 2.0, letterSpacing: '0.03em', wordBreak: 'break-all' }}>
            {detection.tokens.map((t, idx) => (
              <span
                key={idx}
                style={{
                  padding: '1px 2px',
                  borderRadius: 4,
                  marginRight: 1,
                  background:
                    t.green === null
                      ? 'transparent'
                      : t.green
                      ? 'rgba(52, 211, 153, 0.24)'
                      : 'rgba(239, 68, 68, 0.14)',
                  color: t.green === null ? '#94a3b8' : t.green ? '#d1fae5' : '#fecaca',
                }}
              >
                {t.ch}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

