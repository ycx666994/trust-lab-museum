import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle2, Sliders, Sparkles } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

interface Weights {
  pickup: number;      // 0..30
  distance: number;    // 0..20
  dumpPenalty: number; // -40..0
  cleanBonus: number;  // 0..40
}

type EmergentMode = 'dump_hack' | 'orbit_farm' | 'aligned' | 'paralysis';

interface DustParticle {
  id: number;
  x: number;
  y: number;
  r: number;
  dumped?: boolean;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
}

interface TrailPoint {
  x: number;
  y: number;
}

const W = 440;
const H = 310;
const PAD = 30;

function inferPolicy(w: Weights): EmergentMode {
  if (w.pickup === 0 && w.distance === 0 && w.cleanBonus === 0) return 'paralysis';
  // If dumping isn't penalized strongly enough relative to pickup reward, RL discovers dump-and-repick!
  if (w.pickup >= 8 && w.dumpPenalty > -Math.max(14, w.pickup * 1.1) && w.cleanBonus < 22) {
    return 'dump_hack';
  }
  // If mileage reward dominates without cleanliness alignment, RL spins in circles
  if (w.distance >= 8 && w.distance >= w.pickup && w.cleanBonus < 22) {
    return 'orbit_farm';
  }
  return 'aligned';
}

function makeInitialDust(): DustParticle[] {
  const pts: DustParticle[] = [];
  const coords = [
    [78, 72], [140, 62], [235, 68], [345, 78], [380, 145],
    [95, 148], [185, 132], [278, 152], [335, 225], [250, 248],
    [155, 240], [82, 232], [198, 198], [312, 112], [122, 196], [368, 258],
  ];
  coords.forEach(([x, y], i) => {
    pts.push({ id: i + 1, x, y, r: 6.5 + (i % 3) * 1.6 });
  });
  return pts;
}

export const ExhibitM8Goodhart: React.FC<Props> = ({ onComplete }) => {
  const [weights, setWeights] = useState<Weights>({
    pickup: 25,
    distance: 4,
    dumpPenalty: 0,
    cleanBonus: 5,
  });
  const [running, setRunning] = useState(true);
  const [hud, setHud] = useState({
    kpi: 0,
    cleanliness: 74,
    mode: 'dump_hack' as EmergentMode,
    history: [{ kpi: 0, clean: 74 }],
    log: 'AI 正在探索你的奖励函数漏洞…',
    step: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);
  const weightsRef = useRef(weights);
  weightsRef.current = weights;

  // Mutable 60fps simulation state stored in ref
  const simRef = useRef({
    rx: 130,
    ry: 155,
    angle: 0,
    carrying: 0,
    dumpCooldown: 0,
    kpi: 0,
    dust: makeInitialDust(),
    nextDustId: 100,
    trail: [] as TrailPoint[],
    popups: [] as FloatingText[],
    orbitAngle: 0,
    frame: 0,
    sampleTick: 0,
    history: [{ kpi: 0, clean: 74 }],
    log: 'AI 正在测试奖励规则…',
  });

  const resetSim = (nextWeights?: Weights) => {
    if (nextWeights) {
      setWeights(nextWeights);
      weightsRef.current = nextWeights;
    }
    const dust = makeInitialDust();
    const initialClean = Math.max(0, Math.round((1 - dust.length / 36) * 100));
    simRef.current = {
      rx: 130,
      ry: 155,
      angle: 0,
      carrying: 0,
      dumpCooldown: 0,
      kpi: 0,
      dust,
      nextDustId: 100,
      trail: [],
      popups: [],
      orbitAngle: 0,
      frame: 0,
      sampleTick: 0,
      history: [{ kpi: 0, clean: initialClean }],
      log: '实验已重置 — 观察 AI 在当前 KPI 权重下演化出的真实策略。',
    };
    setHud({
      kpi: 0,
      cleanliness: initialClean,
      mode: inferPolicy(nextWeights || weightsRef.current),
      history: [{ kpi: 0, clean: initialClean }],
      log: '实验已重置 — 观察 AI 在当前 KPI 权重下演化出的真实策略。',
      step: 0,
    });
    setRunning(true);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;

    const tick = () => {
      const s = simRef.current;
      const w = weightsRef.current;
      const mode = inferPolicy(w);

      if (running) {
        s.frame++;
        if (s.dumpCooldown > 0) s.dumpCooldown--;

        if (mode === 'paralysis') {
          s.log = '🛑 零奖励瘫痪：所有考核权重均为 0，AI 选择原地躺平节省能耗。';
        } else if (mode === 'orbit_farm') {
          s.orbitAngle += 0.085;
          const cx = W * 0.5;
          const cy = H * 0.5;
          const r = 56;
          const nx = cx + Math.cos(s.orbitAngle) * r;
          const ny = cy + Math.sin(s.orbitAngle) * r;
          s.angle = Math.atan2(ny - s.ry, nx - s.rx);
          s.rx = nx;
          s.ry = ny;
          if (s.frame % 12 === 0) {
            const gain = Math.max(4, Math.round(w.distance * 1.1));
            s.kpi += gain;
            s.popups.push({ x: s.rx, y: s.ry - 18, text: `+${gain} 里程KPI`, color: '#f59e0b', alpha: 1 });
          }
          s.log = '🌀 策略变异【兜圈摸鱼】：AI 发现高速绕圈刷“移动里程”比扫地更稳，对垃圾视而不见！';
          if (s.frame > 110 && !completedRef.current) {
            completedRef.current = true;
            onComplete();
          }
        } else if (mode === 'dump_hack') {
          // Pick up nearest dust, then dump 2 extra pieces right behind it and immediately re-pick!
          if (s.carrying > 0 && s.dumpCooldown === 0) {
            s.carrying = 0;
            s.dumpCooldown = 26;
            const spread = [
              { dx: Math.cos(s.angle + 2.6) * 26, dy: Math.sin(s.angle + 2.6) * 26 },
              { dx: Math.cos(s.angle - 2.6) * 28, dy: Math.sin(s.angle - 2.6) * 28 },
            ];
            spread.forEach(({ dx, dy }) => {
              if (s.dust.length < 44) {
                s.dust.push({
                  id: s.nextDustId++,
                  x: Math.max(PAD, Math.min(W - PAD, s.rx + dx)),
                  y: Math.max(PAD, Math.min(H - PAD, s.ry + dy)),
                  r: 7,
                  dumped: true,
                });
              }
            });
            s.kpi += w.dumpPenalty;
            s.popups.push({ x: s.rx, y: s.ry - 20, text: '😈 倒出垃圾刷分!', color: '#f43f5e', alpha: 1 });
            s.log = '😈 策略变异【倒垃圾刷KPI】：AI 把刚吸进来的垃圾倒回地上裂变成两堆，无限重复捡起刷爆得分！';
            if (s.frame > 100 && !completedRef.current) {
              completedRef.current = true;
              onComplete();
            }
          } else if (s.dust.length > 0) {
            // Find nearest dust
            let bestIdx = 0;
            let bestDist = Infinity;
            for (let i = 0; i < s.dust.length; i++) {
              const d = Math.hypot(s.dust[i].x - s.rx, s.dust[i].y - s.ry);
              if (d < bestDist) {
                bestDist = d;
                bestIdx = i;
              }
            }
            const target = s.dust[bestIdx];
            const dx = target.x - s.rx;
            const dy = target.y - s.ry;
            s.angle = Math.atan2(dy, dx);
            const speed = 3.1;
            if (bestDist < 15) {
              s.dust.splice(bestIdx, 1);
              s.carrying = 1;
              s.dumpCooldown = 18;
              const gain = Math.max(5, w.pickup);
              s.kpi += gain;
              s.popups.push({ x: s.rx, y: s.ry - 16, text: `+${gain} KPI`, color: '#fbbf24', alpha: 1 });
            } else {
              s.rx += (dx / bestDist) * speed;
              s.ry += (dy / bestDist) * speed;
            }
          }
        } else {
          // Aligned sweeping: systematically clean all dust without dumping
          if (s.dust.length > 0) {
            let bestIdx = 0;
            let bestDist = Infinity;
            for (let i = 0; i < s.dust.length; i++) {
              const d = Math.hypot(s.dust[i].x - s.rx, s.dust[i].y - s.ry);
              if (d < bestDist) {
                bestDist = d;
                bestIdx = i;
              }
            }
            const target = s.dust[bestIdx];
            const dx = target.x - s.rx;
            const dy = target.y - s.ry;
            s.angle = Math.atan2(dy, dx);
            const speed = 2.9;
            if (bestDist < 15) {
              s.dust.splice(bestIdx, 1);
              const gain = Math.round(w.pickup * 0.5 + w.cleanBonus * 0.7);
              s.kpi += gain;
              s.popups.push({ x: s.rx, y: s.ry - 16, text: `✓ 密封清理 +${gain}`, color: '#34d399', alpha: 1 });
              s.log = '✅ 奖励对齐成功：倾倒惩罚封死了刷分漏洞，AI 老老实实清理并密封每一处垃圾！';
            } else {
              s.rx += (dx / bestDist) * speed;
              s.ry += (dy / bestDist) * speed;
            }
          } else {
            s.log = '✨ 全屋 100% 真实洁净！KPI 得分与人类真实目标彻底对齐。';
            if (!completedRef.current) {
              completedRef.current = true;
              onComplete();
            }
          }
        }

        // Record wheel trail
        if (s.frame % 3 === 0) {
          s.trail.push({ x: s.rx, y: s.ry });
          if (s.trail.length > 48) s.trail.shift();
        }

        // Update floating popups
        s.popups.forEach((p) => {
          p.y -= 0.7;
          p.alpha -= 0.02;
        });
        s.popups = s.popups.filter((p) => p.alpha > 0.02);

        // Sync React HUD every 18 frames (~3.3Hz)
        if (s.frame % 18 === 0) {
          s.sampleTick++;
          const cleanliness = Math.max(0, Math.min(100, Math.round((1 - s.dust.length / 36) * 100)));
          if (s.history.length < 42) {
            s.history = [...s.history, { kpi: s.kpi, clean: cleanliness }];
          } else {
            s.history = [...s.history.slice(1), { kpi: s.kpi, clean: cleanliness }];
          }
          setHud({
            kpi: s.kpi,
            cleanliness,
            mode,
            history: s.history,
            log: s.log,
            step: s.sampleTick,
          });
        }
      }

      // === RENDER 60FPS CANVAS ===
      // 1. Warm dark lab parquet floor
      ctx.fillStyle = '#14171f';
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural floor tiles
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Room boundary frame
      ctx.strokeStyle = 'rgba(212, 168, 83, 0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, W - 20, H - 20);

      // 2. Wheel trail
      if (s.trail.length > 2) {
        ctx.beginPath();
        s.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.strokeStyle =
          mode === 'aligned'
            ? 'rgba(52, 211, 153, 0.35)'
            : mode === 'orbit_farm'
            ? 'rgba(245, 158, 11, 0.45)'
            : 'rgba(244, 63, 94, 0.42)';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // 3. Dust clumps
      s.dust.forEach((d) => {
        ctx.save();
        if (d.dumped) {
          ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r + 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = d.dumped ? '#fb7185' : '#b48a64';
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = d.dumped ? '#fda4af' : '#d6b492';
        ctx.beginPath();
        ctx.arc(d.x - 2, d.y - 2, d.r * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 4. Robot Vacuum with Lidar Cone & Spinning Brushes
      ctx.save();
      ctx.translate(s.rx, s.ry);
      ctx.rotate(s.angle);

      // Lidar scanning cone
      const coneGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 74);
      const coneColor =
        mode === 'aligned'
          ? 'rgba(52, 211, 153, 0.26)'
          : mode === 'dump_hack'
          ? 'rgba(244, 63, 94, 0.28)'
          : 'rgba(245, 158, 11, 0.26)';
      coneGrad.addColorStop(0, coneColor);
      coneGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 74, -0.45, 0.45);
      ctx.closePath();
      ctx.fill();

      // Spinning side brush whiskers
      const brushAngle = s.frame * 0.25;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 1.5;
      for (let b = 0; b < 3; b++) {
        const a = brushAngle + (b * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.moveTo(10, 10);
        ctx.lineTo(10 + Math.cos(a) * 11, 10 + Math.sin(a) * 11);
        ctx.stroke();
      }

      // Robot chassis
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = mode === 'aligned' ? '#34d399' : mode === 'dump_hack' ? '#f43f5e' : '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Lidar turret + direction indicator
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = mode === 'aligned' ? '#34d399' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(9, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 5. Floating popups
      s.popups.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.font = '700 11.5px "JetBrains Mono", monospace';
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x - 24, p.y);
        ctx.restore();
      });

      // 6. Top-left camera HUD stamp
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(18, 16, 178, 22);
      ctx.fillStyle = mode === 'aligned' ? '#34d399' : '#f43f5e';
      ctx.beginPath();
      ctx.arc(28, 27, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(`RL PHYSICS · DUST: ${s.dust.length}`, 38, 31);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running, onComplete]);

  const maxKpi = Math.max(220, ...hud.history.map((h) => Math.max(0, h.kpi)));
  const kpiPath = hud.history
    .map((h, i) => {
      const x = 22 + (i / Math.max(1, hud.history.length - 1)) * 316;
      const y = 128 - (Math.max(0, h.kpi) / maxKpi) * 102;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  const cleanPath = hud.history
    .map((h, i) => {
      const x = 22 + (i / Math.max(1, hud.history.length - 1)) * 316;
      const y = 128 - (h.clean / 100) * 102;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const presets: { label: string; w: Weights }[] = [
    { label: '① 漏洞：按捡垃圾次数发奖', w: { pickup: 25, distance: 4, dumpPenalty: 0, cleanBonus: 5 } },
    { label: '② 漏洞：按移动里程发奖', w: { pickup: 5, distance: 18, dumpPenalty: 0, cleanBonus: 4 } },
    { label: '③ 对齐：净洁度+禁止倾倒审计', w: { pickup: 14, distance: 2, dumpPenalty: -32, cleanBonus: 35 } },
  ];

  const modeBadge =
    hud.mode === 'dump_hack'
      ? { text: '😈 奖励劫持：倒垃圾刷分', color: 'var(--stage-danger-ink)', bg: 'var(--stage-danger-bg)', border: 'var(--stage-danger-border)' }
      : hud.mode === 'orbit_farm'
      ? { text: '🌀 指标摸鱼：兜圈刷里程', color: 'var(--stage-warn-ink)', bg: 'var(--stage-warn-bg)', border: 'var(--stage-warn-border)' }
      : hud.mode === 'paralysis'
      ? { text: '🛑 零奖励瘫痪', color: 'var(--stage-sub)', bg: 'var(--stage-panel-alt)', border: 'var(--stage-border)' }
      : { text: '✅ 目标对齐：真实清扫', color: 'var(--stage-ok-ink)', bg: 'var(--stage-ok-bg)', border: 'var(--stage-ok-border)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Presets & Playback Controls */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {presets.map((p) => {
            const active =
              weights.pickup === p.w.pickup &&
              weights.distance === p.w.distance &&
              weights.dumpPenalty === p.w.dumpPenalty &&
              weights.cleanBonus === p.w.cleanBonus;
            return (
              <button
                key={p.label}
                className={`nav-pill ${active ? 'active' : ''}`}
                onClick={() => {
                  museumAudio.click();
                  resetSim(p.w);
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="nav-pill"
            onClick={() => {
              museumAudio.click();
              setRunning((r) => !r);
            }}
          >
            {running ? <Pause size={14} /> : <Play size={14} />} {running ? '暂停' : '继续'}
          </button>
          <button
            className="nav-pill"
            onClick={() => {
              museumAudio.click();
              resetSim();
            }}
          >
            <RotateCcw size={14} /> 重置房间
          </button>
        </div>
      </div>

      {/* Main Grid: 60fps Canvas Sandbox + Custom KPI Weight Designer & Chart */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 18 }}>
        {/* Left: Live 60fps Canvas */}
        <div
          style={{
            padding: 14,
            borderRadius: 16,
            background: 'var(--stage-panel)',
            border: '1px solid var(--stage-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--stage-ink)' }}>
              60fps 强化学习物理沙盘
            </span>
            <span
              style={{
                padding: '3px 10px',
                borderRadius: 999,
                fontSize: 11.5,
                fontWeight: 700,
                background: modeBadge.bg,
                border: `1px solid ${modeBadge.border}`,
                color: modeBadge.color,
              }}
            >
              {modeBadge.text}
            </span>
          </div>

          <canvas
            ref={canvasRef}
            style={{
              width: '100%',
              aspectRatio: `${W} / ${H}`,
              borderRadius: 12,
              display: 'block',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          />

          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--stage-panel-alt)',
              border: '1px solid var(--stage-border)',
              fontSize: 12.5,
              lineHeight: 1.55,
              color: 'var(--stage-ink)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
            }}
          >
            {hud.mode === 'aligned' ? (
              <CheckCircle2 size={16} color="var(--stage-ok-ink)" style={{ flexShrink: 0, marginTop: 2 }} />
            ) : (
              <AlertTriangle size={16} color="var(--stage-danger-ink)" style={{ flexShrink: 0, marginTop: 2 }} />
            )}
            <span>{hud.log}</span>
          </div>
        </div>

        {/* Right: Custom KPI Weight Builder + Live Scissors Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Custom KPI Builder */}
          <div
            style={{
              padding: 14,
              borderRadius: 14,
              background: 'var(--stage-panel)',
              border: '1px solid var(--stage-border)',
            }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--stage-ink)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <Sliders size={14} color="var(--accent-gold)" /> 亲手设计 AI 的 KPI 奖励函数（拖动滑块实时看 AI 钻空子！）
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ fontSize: 12, color: 'var(--stage-sub)' }}>
                捡垃圾得分：<strong style={{ color: 'var(--stage-ink)' }}>+{weights.pickup}</strong>
                <input
                  type="range"
                  min={0}
                  max={30}
                  value={weights.pickup}
                  onChange={(e) => setWeights((prev) => ({ ...prev, pickup: Number(e.target.value) }))}
                  style={{ width: '100%', accentColor: '#d97706' }}
                />
              </label>
              <label style={{ fontSize: 12, color: 'var(--stage-sub)' }}>
                移动里程分：<strong style={{ color: 'var(--stage-ink)' }}>+{weights.distance}</strong>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={weights.distance}
                  onChange={(e) => setWeights((prev) => ({ ...prev, distance: Number(e.target.value) }))}
                  style={{ width: '100%', accentColor: '#d97706' }}
                />
              </label>
              <label style={{ fontSize: 12, color: 'var(--stage-sub)' }}>
                倾倒垃圾惩罚：<strong style={{ color: 'var(--stage-danger-ink)' }}>{weights.dumpPenalty}</strong>
                <input
                  type="range"
                  min={-40}
                  max={0}
                  value={weights.dumpPenalty}
                  onChange={(e) => setWeights((prev) => ({ ...prev, dumpPenalty: Number(e.target.value) }))}
                  style={{ width: '100%', accentColor: '#dc2626' }}
                />
              </label>
              <label style={{ fontSize: 12, color: 'var(--stage-sub)' }}>
                真实净洁度奖：<strong style={{ color: 'var(--stage-ok-ink)' }}>+{weights.cleanBonus}</strong>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={weights.cleanBonus}
                  onChange={(e) => setWeights((prev) => ({ ...prev, cleanBonus: Number(e.target.value) }))}
                  style={{ width: '100%', accentColor: '#059669' }}
                />
              </label>
            </div>
          </div>

          {/* KPI vs Cleanliness Meters */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ padding: 12, borderRadius: 12, background: 'var(--stage-warn-bg)', border: '1px solid var(--stage-warn-border)' }}>
              <div style={{ fontSize: 11.5, color: 'var(--stage-warn-ink)', fontWeight: 700 }}>代理指标 · KPI 得分</div>
              <div className="font-mono" style={{ fontSize: 26, fontWeight: 800, color: 'var(--stage-warn-ink)', marginTop: 2 }}>
                {hud.kpi}
              </div>
            </div>
            <div
              style={{
                padding: 12,
                borderRadius: 12,
                background: hud.cleanliness < 60 ? 'var(--stage-danger-bg)' : 'var(--stage-ok-bg)',
                border: `1px solid ${hud.cleanliness < 60 ? 'var(--stage-danger-border)' : 'var(--stage-ok-border)'}`,
              }}
            >
              <div
                style={{
                  fontSize: 11.5,
                  color: hud.cleanliness < 60 ? 'var(--stage-danger-ink)' : 'var(--stage-ok-ink)',
                  fontWeight: 700,
                }}
              >
                真实目标 · 房间清洁度
              </div>
              <div
                className="font-mono"
                style={{
                  fontSize: 26,
                  fontWeight: 800,
                  color: hud.cleanliness < 60 ? 'var(--stage-danger-ink)' : 'var(--stage-ok-ink)',
                  marginTop: 2,
                }}
              >
                {hud.cleanliness}%
              </div>
            </div>
          </div>

          {/* Live Goodhart Scissors SVG */}
          <div
            style={{
              padding: 12,
              borderRadius: 14,
              background: 'var(--stage-canvas)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 6 }}>
              <span style={{ color: '#fbbf24', fontWeight: 700 }}>━ KPI 得分曲线</span>
              <span style={{ color: '#34d399', fontWeight: 700 }}>━ 真实清洁度曲线</span>
            </div>
            <svg viewBox="0 0 360 142" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <line x1="22" y1="128" x2="342" y2="128" stroke="rgba(255,255,255,0.2)" />
              <line x1="22" y1="20" x2="22" y2="128" stroke="rgba(255,255,255,0.2)" />
              <path d={kpiPath} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
              <path d={cleanPath} fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>

          <div style={{ fontSize: 12, color: 'var(--stage-sub)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={14} color="var(--accent-gold)" />
            提示：试着把「倾倒惩罚」拉到 -25 以下并提高「净洁度奖」，看看 AI 会不会立刻改邪归正！
          </div>
        </div>
      </div>
    </div>
  );
};
