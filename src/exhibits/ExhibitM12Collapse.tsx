import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Dices,
  Pause,
  Play,
  RotateCcw,
  Target,
} from 'lucide-react';
import {
  CollapseScenarioId,
  runCollapseSimulation,
} from '../engines/modelCollapse';
import { useExhibitDepth } from '../components/ExhibitShell';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

interface CorpusToken {
  text: string;
  rare?: boolean;
  /** Minimum tailSurvival (%) required for this rare word to survive */
  surviveMin?: number;
}

const GEN0_TOKENS: CorpusToken[] = [
  { text: '14 世纪英格兰教堂建筑融合了' },
  { text: '哥特式飞扶壁', rare: true, surviveMin: 68 },
  { text: '、' },
  { text: '诺曼石拱肋架', rare: true, surviveMin: 55 },
  { text: '与' },
  { text: '彩色玫瑰花窗', rare: true, surviveMin: 42 },
  { text: '，石匠们以' },
  { text: '石灰岩干砌力学', rare: true, surviveMin: 75 },
  { text: '历经三代雕琢出跨度惊人的' },
  { text: '尖顶穹窿结构', rare: true, surviveMin: 30 },
  { text: '。' },
];

/**
 * M12 — The Pudding / NYT Interactive Publication-Grade Editorial Piece
 * Zero 2D cartoon drawings, zero rounded card soup:
 * Left: Nature 2024 authentic corpus vocabulary-extinction folio (rare terms visibly struck through).
 * Right: Razor-sharp vector SVG Shumailov GMM distribution graphic with live editorial callouts.
 */
export const ExhibitM12Collapse: React.FC<Props> = ({ onComplete }) => {
  const depth = useExhibitDepth();

  const [mode, setMode] = useState<'editorial' | 'challenge'>('editorial');
  const [humanRatioPct, setHumanRatioPct] = useState<number>(0);
  const [sampleSize, setSampleSize] = useState<number>(100);
  const [seed, setSeed] = useState<number>(42);
  const [currentGen, setCurrentGen] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [solved, setSolved] = useState<boolean>(false);

  const maxGen = 15;
  const scenarioId: CollapseScenarioId =
    mode === 'challenge' ? 'transfer_rare_archive' : 'standard_encyclopedia';

  // Shumailov (Nature 2024)-inspired 3-mode GMM EM + Monte Carlo simulation (with demo-acceleration terms)
  const sim = useMemo(
    () =>
      runCollapseSimulation({
        scenarioId,
        humanRatio: humanRatioPct / 100,
        sampleSize,
        maxGen,
        seed,
      }),
    [scenarioId, humanRatioPct, sampleSize, seed],
  );

  const snap = sim.generations[Math.min(currentGen, sim.generations.length - 1)];
  const gen15 = sim.generations[sim.generations.length - 1];

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setCurrentGen((g) => {
        if (g >= maxGen) {
          setPlaying(false);
          return maxGen;
        }
        return g + 1;
      });
    }, 300);
    return () => window.clearInterval(t);
  }, [playing]);

  // Build crisp SVG paths for publication-grade graphic (viewBox 540 x 250)
  const svgW = 540;
  const svgH = 250;
  const padL = 32;
  const padR = 16;
  const padT = 26;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const maxY = useMemo(
    () => Math.max(0.65, ...sim.trueCurve, ...snap.kdeCurve, ...snap.histogram.map((v) => v * 0.92)),
    [sim.trueCurve, snap.kdeCurve, snap.histogram],
  );

  const xToPx = (x: number) => padL + ((x + 4.5) / 9) * plotW;
  const yToPx = (y: number) => padT + plotH - (y / maxY) * plotH;

  const truePath = useMemo(
    () =>
      sim.gridX
        .map((gx, i) => `${i === 0 ? 'M' : 'L'} ${xToPx(gx).toFixed(1)} ${yToPx(sim.trueCurve[i]).toFixed(1)}`)
        .join(' '),
    [sim.gridX, sim.trueCurve, maxY],
  );

  const kdePath = useMemo(
    () =>
      sim.gridX
        .map((gx, i) => `${i === 0 ? 'M' : 'L'} ${xToPx(gx).toFixed(1)} ${yToPx(snap.kdeCurve[i]).toFixed(1)}`)
        .join(' '),
    [sim.gridX, snap.kdeCurve, maxY],
  );

  const kdeAreaPath = `${kdePath} L ${xToPx(4.5).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xToPx(-4.5).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const isCollapsed = snap.tailSurvival < 35;
  const strokeColor = isCollapsed ? '#f87171' : snap.tailSurvival >= 65 ? '#34d399' : '#fbbf24';

  const genCost = Number((1.4 * (sampleSize / 100) + 18 * (humanRatioPct / 100)).toFixed(1));
  const challengePassed =
    mode === 'challenge' &&
    gen15.tailSurvival >= 60 &&
    gen15.klDivergence <= 0.30 &&
    genCost <= 10.5;

  const triggerPreset = (ratio: number, n: number) => {
    museumAudio.click();
    setHumanRatioPct(ratio);
    setSampleSize(n);
    setCurrentGen(0);
    setPlaying(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      {/* Top Editorial Mode & Preset Hairline Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          paddingBottom: 14,
          borderBottom: '1px solid rgba(242, 213, 126, 0.2)',
        }}
      >
        <div style={{ display: 'inline-flex', gap: 18 }}>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setMode('editorial');
            }}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${mode === 'editorial' ? '#f2d57e' : 'transparent'}`,
              padding: '4px 0',
              color: mode === 'editorial' ? '#fde68a' : 'rgba(245,232,212,0.6)',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            交互图解 · 观察 15 代自噬
          </button>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setMode('challenge');
              setCurrentGen(15);
              setPlaying(false);
            }}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${mode === 'challenge' ? '#34d399' : 'transparent'}`,
              padding: '4px 0',
              color: mode === 'challenge' ? '#6ee7b7' : 'rgba(245,232,212,0.6)',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Target size={13} /> 迁移挑战 · 守护 2030 知识库
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { label: '纯 AI 自噬 (0%)', ratio: 0, n: 100, accent: '#f87171' },
            { label: '少量活水 (15%)', ratio: 15, n: 100, accent: '#fbbf24' },
            { label: '人类活水守护 (40%)', ratio: 40, n: 180, accent: '#34d399' },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => triggerPreset(p.ratio, p.n)}
              style={{
                padding: '5px 12px',
                borderRadius: 4,
                background: humanRatioPct === p.ratio ? `${p.accent}28` : 'rgba(255,255,255,0.05)',
                border: `1px solid ${humanRatioPct === p.ratio ? p.accent : 'rgba(255,255,255,0.16)'}`,
                color: '#fff8ee',
                fontSize: 11.8,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transfer Challenge Hairline Callout */}
      {mode === 'challenge' && (
        <div
          style={{
            padding: '12px 16px',
            borderLeft: `3px solid ${challengePassed ? '#34d399' : '#f59e0b'}`,
            background: challengePassed ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 12.8, lineHeight: 1.65 }}>
            <strong style={{ color: '#fde68a' }}>迁移挑战（极度偏态孤本语料）：</strong>
            在单代预算 ≤ <strong>¥10.5M</strong> 下调配人类原创比例与样本量，使第 15 代同时满足：
            <span className="font-mono" style={{ marginLeft: 6, color: challengePassed ? '#6ee7b7' : '#fca5a5' }}>
              长尾存活 {gen15.tailSurvival.toFixed(0)}% (≥60%) · KL {gen15.klDivergence.toFixed(2)} (≤0.30) · 成本 ¥{genCost}M
            </span>
          </div>
          <button
            type="button"
            disabled={!challengePassed}
            onClick={() => {
              museumAudio.stamp();
              setSolved(true);
              onComplete();
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 16px',
              borderRadius: 4,
              background: challengePassed ? '#059669' : 'rgba(255,255,255,0.1)',
              border: 'none',
              color: '#fff',
              fontSize: 12.2,
              fontWeight: 800,
              cursor: challengePassed ? 'pointer' : 'not-allowed',
            }}
          >
            {solved ? <><CheckCircle2 size={14} /> 已盖章通关</> : <><Award size={14} /> 提交方案并盖章</>}
          </button>
        </div>
      )}

      {/* MAIN TWO-COLUMN PUBLICATION GRAPHIC + AUTHENTIC CORPUS FOLIO */}
      <div
        className="exhibit-split-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 0.92fr) minmax(0, 1.18fr)',
          gap: 32,
          alignItems: 'start',
        }}
      >
        {/* LEFT COLUMN: Nature 2024 Authentic Vocabulary Extinction Folio */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div className="font-mono" style={{ fontSize: 10.8, color: '#f2d57e', letterSpacing: '0.14em', marginBottom: 6 }}>
              NATURE 2024 语料退化活页 · GEN {snap.gen} / {maxGen}
            </div>
            <h3 className="font-serif" style={{ margin: '0 0 8px', fontSize: 19, color: '#fff8ee' }}>
              当 AI 反复拿自己的输出当教材，哪些词最先死掉？
            </h3>
            <p style={{ margin: 0, fontSize: 12.6, color: 'rgba(245,232,212,0.7)', lineHeight: 1.65 }}>
              下段文字中的<span style={{ color: '#fde68a', fontWeight: 700 }}>鎏金词汇</span>代表稀缺专业知识（长尾分布）。拖动代数，看它们如何逐一被划掉并被平庸词吞噬：
            </p>
          </div>

          {/* Live Mutating Folio */}
          <div
            style={{
              padding: '18px 20px',
              background: 'rgba(255, 248, 238, 0.04)',
              borderTop: '2px solid rgba(242, 213, 126, 0.5)',
              borderBottom: '1px solid rgba(242, 213, 126, 0.2)',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#f5ead8',
            }}
          >
            {snap.gen > 0 && snap.tailSurvival < 15 ? (
              <div style={{ color: '#fca5a5' }}>
                <div className="font-mono" style={{ fontSize: 11, color: '#f87171', marginBottom: 6 }}>
                  [GEN {snap.gen} · SHUMAILOV NATURE 2024 原版坍塌复现]
                </div>
                “建筑结构。除了拥有世界上最多的<strong>黑色长耳兔、白色长耳兔、蓝色长耳兔、红色长耳兔、黄色长耳兔</strong>之外，这里还有常见建筑、常见石头、长耳兔……”
              </div>
            ) : (
              <div>
                {GEN0_TOKENS.map((tok, idx) => {
                  if (!tok.rare) return <span key={idx}>{tok.text}</span>;
                  const alive = snap.gen === 0 || snap.tailSurvival >= (tok.surviveMin ?? 50);
                  return (
                    <span
                      key={idx}
                      style={{
                        color: alive ? '#fde68a' : '#f87171',
                        textDecoration: alive ? 'none' : 'line-through',
                        opacity: alive ? 1 : 0.58,
                        fontWeight: 700,
                        padding: '0 2px',
                        transition: 'all 0.25s ease',
                      }}
                    >
                      {tok.text}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4 Crisp Editorial Inline Metrics (no bulky boxes) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 14,
              paddingTop: 6,
            }}
          >
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>稀缺长尾存活率</div>
              <div className="font-mono" style={{ fontSize: 24, fontWeight: 900, color: strokeColor }}>
                {snap.tailSurvival.toFixed(1)}%
              </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>分布方差保留比</div>
              <div className="font-mono" style={{ fontSize: 24, fontWeight: 900, color: '#fff8ee' }}>
                {(snap.varianceRatio * 100).toFixed(0)}%
              </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>KL 散度 D_KL(P‖Q)</div>
              <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: snap.klDivergence > 0.4 ? '#f87171' : '#5eead4' }}>
                {snap.klDivergence.toFixed(3)}
              </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: 'rgba(245,232,212,0.62)' }}>已灭绝稀缺知识峰</div>
              <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: snap.extinctModes > 0 ? '#f87171' : '#34d399' }}>
                {snap.extinctModes} / 2
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Publication-Grade Vector SVG Shumailov Distribution Graphic */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.2, color: 'rgba(245,232,212,0.72)' }}>
            <span>
              <span style={{ color: '#f2d57e' }}>---</span> 真实人类知识分布 P_true ·{' '}
              <span style={{ color: strokeColor }}>━</span> 第 {snap.gen} 代 AI 拟合分布 (N={sampleSize})
            </span>
            <button
              type="button"
              onClick={() => {
                museumAudio.click();
                setSeed((s) => s + 1);
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#fde68a',
                fontSize: 11.2,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Dices size={13} /> 随机种子 #{seed}
            </button>
          </div>

          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          >
            {/* Subtle Rare-Tail Shaded Bands */}
            <rect x={padL} y={padT} width={xToPx(-1.65) - padL} height={plotH} fill="rgba(245,158,11,0.06)" />
            <rect x={xToPx(1.65)} y={padT} width={padL + plotW - xToPx(1.65)} height={plotH} fill="rgba(245,158,11,0.06)" />

            {/* Hairline Horizontal Grid */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <line
                key={t}
                x1={padL}
                x2={padL + plotW}
                y1={padT + plotH * t}
                y2={padT + plotH * t}
                stroke="rgba(255,248,238,0.09)"
                strokeWidth="1"
              />
            ))}

            {/* Empirical Histogram Bars */}
            {snap.histogram.map((val, i) => {
              const bw = plotW / snap.histogram.length;
              const bh = (val / maxY) * plotH;
              return (
                <rect
                  key={i}
                  x={padL + i * bw + 1}
                  y={padT + plotH - bh}
                  width={Math.max(1, bw - 2)}
                  height={bh}
                  fill={isCollapsed ? 'rgba(248,113,113,0.22)' : 'rgba(56,189,248,0.18)'}
                />
              );
            })}

            {/* Live KDE Filled Area + Curve */}
            <path d={kdeAreaPath} fill={isCollapsed ? 'rgba(248,113,113,0.12)' : 'rgba(52,211,153,0.1)'} />
            <path d={truePath} fill="none" stroke="rgba(242,213,126,0.82)" strokeWidth="1.8" strokeDasharray="5 4" />
            <path d={kdePath} fill="none" stroke={strokeColor} strokeWidth="2.6" />

            {/* Editorial Callout Annotation pointing to the Rare Tail */}
            <text x={xToPx(-2.6)} y={padT + 14} textAnchor="middle" fill="rgba(253,230,138,0.82)" fontSize="10.5" fontWeight="700">
              稀缺长尾峰 A
            </text>
            <text x={xToPx(0)} y={padT + 14} textAnchor="middle" fill="rgba(255,248,238,0.65)" fontSize="10.5" fontWeight="700">
              主流常识峰
            </text>
            <text x={xToPx(2.6)} y={padT + 14} textAnchor="middle" fill="rgba(253,230,138,0.82)" fontSize="10.5" fontWeight="700">
              稀缺长尾峰 B
            </text>

            {isCollapsed && (
              <g>
                <text x={xToPx(2.45)} y={padT + plotH - 28} textAnchor="middle" fill="#fca5a5" fontSize="10.5" fontWeight="800">
                  ↓ 长尾已蒸发
                </text>
              </g>
            )}

            {/* Baseline & Axis Ticks */}
            <line x1={padL} x2={padL + plotW} y1={padT + plotH} y2={padT + plotH} stroke="rgba(255,248,238,0.3)" strokeWidth="1" />
            {[-4, -2, 0, 2, 4].map((v) => (
              <text key={v} x={xToPx(v)} y={svgH - 12} textAnchor="middle" fill="rgba(245,232,212,0.55)" fontSize="10" fontFamily="monospace">
                {v === 0 ? '0' : `${v > 0 ? '+' : ''}${v}σ`}
              </text>
            ))}
          </svg>

          {/* Depth-Adaptive Editorial Footnote */}
          <div style={{ fontSize: 12.4, color: 'rgba(245,232,212,0.75)', lineHeight: 1.65, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 10 }}>
            {depth === 'casual' && (
              <span>
                <strong style={{ color: '#6ee7b7' }}>大白话解读：</strong> 就像复印机反复复印一张彩照，最先糊掉的永远是边角里珍贵的小细节（稀缺长尾），最后只剩中间一团单调的灰影。
              </span>
            )}
            {depth === 'explorer' && (
              <span>
                <strong style={{ color: '#fde68a' }}>探索建议：</strong> 固定 <code>人类活水 = 0%</code>，对比 <code>N = 40</code> 与 <code>N = 360</code>，观察小样本截断如何将坍塌速度加快数倍。
              </span>
            )}
            {depth === 'researcher' && (
              <span className="font-mono" style={{ fontSize: 11.4 }}>
                EM 实时分量：
                {snap.fittedComponents
                  .map((c, i) => `μ${i}=${c.mean.toFixed(2)}(w=${(c.weight * 100).toFixed(0)}%,σ=${c.std.toFixed(2)})`)
                  .join(' · ')}
                <span style={{ display: 'block', marginTop: 4, color: 'rgba(245,232,212,0.58)' }}>
                  注：为在 15 代内清晰呈现长尾蒸发，合成采样含演示加速项（sharpening α=1.24, truncation=1.9σ, EM shrink=0.96）；KL 散度相对 KDE 数值积分求得。
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* CLEAN HAIRLINE CONTROL STRIP */}
      <div
        style={{
          paddingTop: 18,
          borderTop: '1px solid rgba(242, 213, 126, 0.22)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              if (currentGen >= maxGen) setCurrentGen(0);
              setPlaying((p) => !p);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 18px',
              borderRadius: 4,
              background: '#7d352b',
              border: '1px solid #f2d57e',
              color: '#fff8ee',
              fontSize: 12.8,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? '暂停演化' : currentGen >= maxGen ? '重播 15 代自噬' : '播放 15 代自噬'}
          </button>

          <input
            type="range"
            min={0}
            max={maxGen}
            value={currentGen}
            onChange={(e) => {
              setPlaying(false);
              setCurrentGen(Number(e.target.value));
            }}
            style={{ flex: 1, minWidth: 160, accentColor: '#f2d57e' }}
          />

          <span className="font-mono" style={{ fontSize: 12.5, color: '#fde68a', fontWeight: 800 }}>
            Gen {snap.gen} / {maxGen}
          </span>

          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              setPlaying(false);
              setCurrentGen(0);
            }}
            style={{
              background: 'none',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 4,
              padding: '6px 10px',
              color: '#e7dac6',
              fontSize: 11.8,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <RotateCcw size={12} /> 复位
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24, fontSize: 12.5 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#a7f3d0', fontWeight: 700 }}>人类原创活水比例 (p_human)</span>
              <span className="font-mono" style={{ color: '#a7f3d0', fontWeight: 800 }}>{humanRatioPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={humanRatioPct}
              onChange={(e) => setHumanRatioPct(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#34d399' }}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#fde68a', fontWeight: 700 }}>每代训练样本量 (N)</span>
              <span className="font-mono" style={{ color: '#fde68a', fontWeight: 800 }}>N = {sampleSize}</span>
            </div>
            <input
              type="range"
              min={40}
              max={400}
              step={20}
              value={sampleSize}
              onChange={(e) => setSampleSize(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#f59e0b' }}
            />
          </label>
        </div>
      </div>
    </div>
  );
};
