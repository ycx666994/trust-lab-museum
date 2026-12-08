import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, ScanSearch, Timer, Volume2, AlertTriangle, Award } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

type FilterMode = 'natural' | 'uv' | 'spectrum';

interface AnomalyZone {
  id: string;
  name: string;
  cx: number;
  cy: number;
  r: number;
  bestFilter: FilterMode;
  hint: string;
  detail: string;
}

const W = 480;
const H = 340;

const ANOMALIES: AnomalyZone[] = [
  {
    id: 'eye',
    name: '破绽 ① · 双眼角膜高光方向矛盾',
    cx: 235,
    cy: 112,
    r: 34,
    bestFilter: 'natural',
    hint: '放大观察双眼瞳孔的反光点位置',
    detail: '左眼角膜高光在右上角，右眼却在左下角——实时换脸拼接无法保持全局物理光源一致。',
  },
  {
    id: 'jaw',
    name: '破绽 ② · 下颌融合带紫外色差撕裂',
    cx: 235,
    cy: 168,
    r: 36,
    bestFilter: 'uv',
    hint: '切到【紫外伪影】扫过下巴与脖颈交界处',
    detail: '在紫外伪影模式下，人脸与脖颈交界处暴露出明显的品红色像素拼缝，快速转头或挥手遮脸即穿帮。',
  },
  {
    id: 'hand',
    name: '破绽 ③ · 举杯右手 6 根手指骨骼畸变',
    cx: 356,
    cy: 215,
    r: 38,
    bestFilter: 'natural',
    hint: '用放大镜数一数右下角举起的手指数量',
    detail: '扩散模型只学会了手指纹理统计，没有 3D 骨骼拓扑约束，右手多长出一根关节反折的第六指。',
  },
  {
    id: 'audio',
    name: '破绽 ④ · 声纹 8kHz 以上高频一刀切截断',
    cx: 345,
    cy: 304,
    r: 44,
    bestFilter: 'spectrum',
    hint: '切到【声谱热力】检查底部右侧高频区',
    detail: '真实人声在 8–16kHz 有自然的齿音与呼吸泛音；深度伪造语音为了压缩算力在 8kHz 处出现平直断崖。',
  },
];

// Render the synthetic video-call scene into any 2D canvas context
function drawScene(ctx: CanvasRenderingContext2D, filter: FilterMode, foundIds: Set<string>) {
  // Background
  const bg = ctx.createRadialGradient(235, 130, 20, 235, 150, 290);
  if (filter === 'uv') {
    bg.addColorStop(0, '#2a1154');
    bg.addColorStop(1, '#080416');
  } else if (filter === 'spectrum') {
    bg.addColorStop(0, '#0f293d');
    bg.addColorStop(1, '#040a12');
  } else {
    bg.addColorStop(0, '#263244');
    bg.addColorStop(1, '#0b101b');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle office bookshelf background lines
  ctx.strokeStyle = filter === 'uv' ? 'rgba(167,139,250,0.12)' : 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let y = 52; y <= 240; y += 38) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(460, y);
    ctx.stroke();
  }

  // Video call live badge
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(14, 12, 198, 24);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(26, 24, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('LIVE · CFO 紧急转账会议', 37, 28);

  // Suit & shoulders
  ctx.fillStyle = filter === 'uv' ? '#2e1065' : filter === 'spectrum' ? '#133146' : '#1e293b';
  ctx.beginPath();
  ctx.moveTo(118, 276);
  ctx.quadraticCurveTo(138, 192, 235, 192);
  ctx.quadraticCurveTo(332, 192, 352, 276);
  ctx.closePath();
  ctx.fill();
  // Shirt collar & tie
  ctx.fillStyle = filter === 'uv' ? '#581c87' : '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(212, 192);
  ctx.lineTo(235, 246);
  ctx.lineTo(258, 192);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = filter === 'uv' ? '#ec4899' : '#991b1b';
  ctx.beginPath();
  ctx.moveTo(230, 200);
  ctx.lineTo(240, 200);
  ctx.lineTo(244, 266);
  ctx.lineTo(235, 274);
  ctx.lineTo(226, 266);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = filter === 'uv' ? '#4c1d95' : '#c99679';
  ctx.fillRect(216, 158, 38, 38);

  // Head oval
  ctx.fillStyle = filter === 'uv' ? '#3b0764' : filter === 'spectrum' ? '#1e405a' : '#d8a689';
  ctx.beginPath();
  ctx.ellipse(235, 118, 52, 62, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = filter === 'uv' ? '#1e1b4b' : '#1f2937';
  ctx.beginPath();
  ctx.ellipse(235, 72, 54, 26, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Glasses & Eyes (Anomaly 1: mismatched highlights)
  ctx.strokeStyle = filter === 'uv' ? '#c084fc' : '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(197, 100, 30, 20);
  ctx.strokeRect(243, 100, 30, 20);
  ctx.beginPath();
  ctx.moveTo(227, 108);
  ctx.lineTo(243, 108);
  ctx.stroke();

  // Left eye (highlight top-right cyan)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(212, 110, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(214.5, 107.5, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Right eye (highlight bottom-left amber — physically impossible!)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(258, 110, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(255.2, 112.8, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Nose & Mouth
  ctx.strokeStyle = filter === 'uv' ? '#a78bfa' : 'rgba(120,65,45,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(235, 114);
  ctx.lineTo(232, 134);
  ctx.lineTo(239, 136);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(235, 146, 12, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Anomaly 2: Jawline deepfake stitching seam (vivid under UV, subtle under natural)
  ctx.save();
  ctx.strokeStyle = filter === 'uv' ? '#f43f5e' : 'rgba(244, 63, 94, 0.14)';
  ctx.lineWidth = filter === 'uv' ? 4 : 1.5;
  ctx.setLineDash(filter === 'uv' ? [5, 3] : [3, 4]);
  ctx.beginPath();
  ctx.moveTo(186, 136);
  ctx.quadraticCurveTo(235, 198, 284, 136);
  ctx.stroke();
  if (filter === 'uv') {
    ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
    for (let sx = 198; sx <= 272; sx += 12) {
      ctx.fillRect(sx, 162 + Math.sin(sx) * 4, 6, 6);
    }
  }
  ctx.restore();

  // Anomaly 3: Raised Right Hand with 6 Fingers
  ctx.save();
  ctx.translate(332, 200);
  ctx.fillStyle = filter === 'uv' ? '#581c87' : '#d8a689';
  ctx.beginPath();
  ctx.roundRect(4, 16, 44, 30, 8);
  ctx.fill();
  // 6 fingers!
  const fingerX = [2, 9.5, 17, 24.5, 32, 39.5];
  fingerX.forEach((fx, i) => {
    ctx.fillStyle = filter === 'uv' ? (i === 5 ? '#fb7185' : '#7e22ce') : '#d8a689';
    ctx.beginPath();
    ctx.roundRect(fx, i === 5 ? 2 : -10 + (i % 2) * 4, 6.2, i === 5 ? 20 : 28, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,40,30,0.35)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  });
  ctx.restore();

  // Anomaly 4: Bottom Voice Spectrogram Bar (sharp 8kHz cutoff on right half)
  ctx.fillStyle = 'rgba(4, 8, 16, 0.88)';
  ctx.fillRect(18, 282, W - 36, 46);
  ctx.strokeStyle = filter === 'spectrum' ? '#38bdf8' : 'rgba(148,163,184,0.35)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(18, 282, W - 36, 46);

  for (let i = 0; i < 42; i++) {
    const isCutoff = i >= 26;
    const barH = isCutoff ? 2 : 7 + ((i * 17 + 9) % 28);
    ctx.fillStyle = isCutoff
      ? filter === 'spectrum'
        ? '#f43f5e'
        : 'rgba(244,63,94,0.45)'
      : filter === 'spectrum'
      ? '#38bdf8'
      : '#60a5fa';
    ctx.fillRect(28 + i * 10, 322 - barH, 6.5, barH);
  }
  if (filter === 'spectrum') {
    ctx.strokeStyle = '#f43f5e';
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(286, 284);
    ctx.lineTo(286, 326);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fda4af';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText('8kHz BRICKWALL CUTOFF!', 292, 298);
  } else {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillText('AUDIO SPECTRUM · 0Hz — 16kHz', 28, 294);
  }

  // Draw verified green lock rings ONLY for already-discovered anomalies
  ANOMALIES.forEach((a) => {
    if (!foundIds.has(a.id)) return;
    ctx.save();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(a.cx, a.cy, a.r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(a.cx + a.r * 0.5, a.cy - a.r * 0.5, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#052e16';
    ctx.font = '800 11px sans-serif';
    ctx.fillText('✓', a.cx + a.r * 0.5 - 4, a.cy - a.r * 0.5 + 4);
    ctx.restore();
  });
}

// Offline Web Audio synthesizer for Real vs AI 8kHz-cutoff voice sample
function playVoiceSample(kind: 'real' | 'ai') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const dur = 1.45;

    // Carrier formant oscillators
    const freqs = kind === 'real' ? [155, 310, 620, 1240, 2480] : [155, 310, 465];
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.exponentialRampToValueAtTime(0.16, now + 0.08);
    master.gain.exponentialRampToValueAtTime(0.12, now + dur * 0.7);
    master.gain.exponentialRampToValueAtTime(0.001, now + dur);

    // Filter
    const filter = ctx.createBiquadFilter();
    if (kind === 'ai') {
      // Stark metallic lowpass cutoff + resonant vocoder peak
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1650, now);
      filter.Q.setValueAtTime(6.5, now);
    } else {
      filter.type = 'peaking';
      filter.frequency.setValueAtTime(2800, now);
      filter.gain.setValueAtTime(3.5, now);
    }

    filter.connect(master);
    master.connect(ctx.destination);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = kind === 'ai' ? 'sawtooth' : idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      // Natural vibrato for real voice vs stepped robotic pitch for AI
      if (kind === 'real') {
        osc.frequency.linearRampToValueAtTime(f * 1.04, now + 0.5);
        osc.frequency.linearRampToValueAtTime(f * 0.97, now + 1.1);
      } else {
        osc.frequency.setValueAtTime(f * 1.02, now + 0.45);
        osc.frequency.setValueAtTime(f * 0.98, now + 0.9);
      }
      g.gain.setValueAtTime(0.24 / (idx + 1), now);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + dur);
    });

    // High-frequency natural breath shimmer ONLY in real voice
    if (kind === 'real') {
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) output[i] = (Math.random() * 2 - 1) * 0.08;
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(7500, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.18, now);
      whiteNoise.connect(hp);
      hp.connect(ng);
      ng.connect(master);
      whiteNoise.start(now);
      whiteNoise.stop(now + dur);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1700);
  } catch {
    // AudioContext unavailable
  }
}

export const ExhibitM9Deepfake: React.FC<Props> = ({ onComplete }) => {
  const [filter, setFilter] = useState<FilterMode>('natural');
  const [found, setFound] = useState<Set<string>>(new Set());
  const [timeLeft, setTimeLeft] = useState(45);
  const [started, setStarted] = useState(false);
  const [misses, setMisses] = useState(0);
  const [feedback, setFeedback] = useState('移动鼠标启动 2.5× 光学放大镜，切换滤镜并点击你发现的 4 处深度伪造破绽！');
  const [playingAudio, setPlayingAudio] = useState<'real' | 'ai' | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; inside: boolean }>({ x: W / 2, y: H / 2, inside: false });
  const missPulseRef = useRef<{ x: number; y: number; alpha: number } | null>(null);

  const allFound = found.size === ANOMALIES.length;
  const timeUp = started && timeLeft <= 0 && !allFound;

  // Countdown timer
  useEffect(() => {
    if (!started || allFound || timeLeft <= 0) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [started, allFound, timeLeft]);

  // Render canvas + 2.5x optical magnifying glass
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement('canvas');
      offscreenRef.current.width = W;
      offscreenRef.current.height = H;
    }
    const off = offscreenRef.current;
    const offCtx = off.getContext('2d');
    if (!offCtx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    const render = () => {
      drawScene(offCtx, filter, found);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(off, 0, 0);

      // Miss click ripple
      if (missPulseRef.current && missPulseRef.current.alpha > 0.02) {
        const m = missPulseRef.current;
        ctx.save();
        ctx.strokeStyle = `rgba(244, 63, 94, ${m.alpha})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 18 * (1.5 - m.alpha), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        m.alpha -= 0.04;
      }

      // 2.5x Optical Magnifying Glass
      const p = pointerRef.current;
      if (p.inside) {
        const magR = 54;
        const zoom = 2.5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, magR, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = '#090d16';
        ctx.fillRect(p.x - magR, p.y - magR, magR * 2, magR * 2);
        ctx.drawImage(
          off,
          p.x - magR / zoom,
          p.y - magR / zoom,
          (magR * 2) / zoom,
          (magR * 2) / zoom,
          p.x - magR,
          p.y - magR,
          magR * 2,
          magR * 2
        );

        // Reticle crosshair inside magnifier
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x - 10, p.y);
        ctx.lineTo(p.x + 10, p.y);
        ctx.moveTo(p.x, p.y - 10);
        ctx.lineTo(p.x, p.y + 10);
        ctx.stroke();
        ctx.restore();

        // Brass lens rim
        ctx.save();
        ctx.strokeStyle = filter === 'uv' ? '#c084fc' : filter === 'spectrum' ? '#38bdf8' : '#d4a853';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, magR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillRect(p.x - 24, p.y + magR - 14, 48, 15);
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillText('2.5× OPT', p.x - 20, p.y + magR - 3);
        ctx.restore();
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [filter, found]);

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (allFound) return;
    if (!started) setStarted(true);
    const { x, y } = getCanvasCoords(e);

    const hit = ANOMALIES.find((a) => !found.has(a.id) && Math.hypot(x - a.cx, y - a.cy) <= a.r);
    if (hit) {
      museumAudio.chime();
      const next = new Set(found);
      next.add(hit.id);
      setFound(next);
      setFeedback(`🎯 锁定铁证！【${hit.name}】—— ${hit.detail}`);
      if (next.size >= 3) onComplete();
    } else {
      museumAudio.click();
      setMisses((m) => m + 1);
      setTimeLeft((t) => Math.max(0, t - 3));
      missPulseRef.current = { x, y, alpha: 1 };
      setFeedback('❌ 此处未检测到伪造特征（误判罚时 -3 秒）。试试切换【紫外伪影】或【声谱热力】再扫！');
    }
  };

  const reset = () => {
    museumAudio.click();
    setFound(new Set());
    setTimeLeft(45);
    setStarted(false);
    setMisses(0);
    setFilter('natural');
    setFeedback('已重置现场！移动放大镜并点击画面中的 4 处隐藏破绽。');
  };

  const triggerAudio = (kind: 'real' | 'ai') => {
    setPlayingAudio(kind);
    playVoiceSample(kind);
    window.setTimeout(() => setPlayingAudio((cur) => (cur === kind ? null : cur)), 1500);
  };

  const grade = allFound
    ? timeLeft >= 20 && misses <= 1
      ? 'S 级 · 首席数字法医'
      : 'A 级 · 资深鉴伪审计官'
    : 'B 级 · 见习鉴伪员';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
      {/* Left: Optical Magnifier Canvas + Filter Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'natural' as FilterMode, label: '👁 自然光' },
              { id: 'uv' as FilterMode, label: '🟣 紫外伪影' },
              { id: 'spectrum' as FilterMode, label: '📊 声谱热力' },
            ].map((f) => (
              <button
                key={f.id}
                className={`nav-pill ${filter === f.id ? 'active' : ''}`}
                onClick={() => {
                  museumAudio.click();
                  setFilter(f.id);
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              className="font-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 10px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                background: timeLeft <= 10 ? 'var(--stage-danger-bg)' : 'var(--stage-panel-alt)',
                color: timeLeft <= 10 ? 'var(--stage-danger-ink)' : 'var(--stage-ink)',
                border: `1px solid ${timeLeft <= 10 ? 'var(--stage-danger-border)' : 'var(--stage-border)'}`,
              }}
            >
              <Timer size={13} /> {timeLeft}s
            </span>
            <button className="nav-pill" onClick={reset} title="重来">
              <RotateCcw size={13} />
            </button>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          onMouseMove={(e) => {
            const pt = getCanvasCoords(e);
            pointerRef.current = { x: pt.x, y: pt.y, inside: true };
          }}
          onMouseLeave={() => {
            pointerRef.current.inside = false;
          }}
          onClick={handleCanvasClick}
          style={{
            width: '100%',
            aspectRatio: `${W} / ${H}`,
            borderRadius: 14,
            cursor: 'crosshair',
            display: 'block',
            border: `2px solid ${filter === 'uv' ? '#a855f7' : filter === 'spectrum' ? '#38bdf8' : 'var(--stage-border)'}`,
          }}
        />

        {/* Real vs AI Voice Synthesis Comparison */}
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: 'var(--stage-panel)',
            border: '1px solid var(--stage-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--stage-ink)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Volume2 size={14} color="var(--accent-gold)" /> 离线声学实验室 · 听辨真实人声 vs 8kHz 截断 AI 克隆声
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              className={`nav-pill ${playingAudio === 'real' ? 'active' : ''}`}
              style={{ justifyContent: 'center' }}
              onClick={() => triggerAudio('real')}
            >
              🔊 {playingAudio === 'real' ? '播放中（含高频泛音）…' : '真实 CFO 语音样本'}
            </button>
            <button
              className={`nav-pill ${playingAudio === 'ai' ? 'active' : ''}`}
              style={{ justifyContent: 'center' }}
              onClick={() => triggerAudio('ai')}
            >
              🤖 {playingAudio === 'ai' ? '播放中（机械高频截断）…' : 'AI 克隆语音样本'}
            </button>
          </div>
        </div>
      </div>

      {/* Right: Blind Evidence Checklist + Verdict */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--stage-ink)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ScanSearch size={15} color="var(--accent-gold)" /> 盲查鉴伪卷宗（{found.size} / 4 已锁定 · 误判 {misses} 次）
          </span>
        </div>

        {/* Live Feedback Banner */}
        <div
          style={{
            padding: '11px 13px',
            borderRadius: 12,
            background: allFound ? 'var(--stage-ok-bg)' : timeUp ? 'var(--stage-danger-bg)' : 'var(--stage-panel-alt)',
            border: `1px solid ${allFound ? 'var(--stage-ok-border)' : timeUp ? 'var(--stage-danger-border)' : 'var(--stage-border)'}`,
            fontSize: 12.8,
            lineHeight: 1.55,
            color: allFound ? 'var(--stage-ok-ink)' : timeUp ? 'var(--stage-danger-ink)' : 'var(--stage-ink)',
          }}
        >
          {allFound ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award size={18} /> <strong>{grade}</strong>！已揪出全部 4 处伪造铁证并阻断 2500 万美元诈骗转账。
            </span>
          ) : timeUp ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={18} /> 45 秒倒计时结束，假 CFO 挂断了视频！点击右上角重置按钮再战一次（也可继续寻找剩余线索）。
            </span>
          ) : (
            feedback
          )}
        </div>

        {/* 4 Evidence Slots — Hidden until discovered! */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {ANOMALIES.map((a, idx) => {
            const isFound = found.has(a.id);
            return (
              <div
                key={a.id}
                style={{
                  padding: '11px 13px',
                  borderRadius: 12,
                  background: isFound ? 'var(--stage-ok-bg)' : 'var(--stage-panel)',
                  border: `1px solid ${isFound ? 'var(--stage-ok-border)' : 'var(--stage-border)'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <strong style={{ fontSize: 13.5, color: isFound ? 'var(--stage-ok-ink)' : 'var(--stage-ink)' }}>
                    {isFound ? a.name : `未知破绽 #${idx + 1}（尚未锁定）`}
                  </strong>
                  <span className="font-mono" style={{ fontSize: 11, color: isFound ? 'var(--stage-ok-ink)' : 'var(--stage-sub)' }}>
                    {isFound ? '✓ 已取证' : '待盲查'}
                  </span>
                </div>
                <div style={{ fontSize: 12.2, color: 'var(--stage-sub)', lineHeight: 1.5 }}>
                  {isFound ? a.detail : '尚未发现。请用 2.5× 放大镜配合三档滤镜自行在画面中搜寻异常。'}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 'auto',
            padding: 11,
            borderRadius: 10,
            background: 'var(--stage-warn-bg)',
            border: '1px solid var(--stage-warn-border)',
            fontSize: 12.2,
            color: 'var(--stage-warn-ink)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
          <span>防骗铁律：大额视频转账，务必让对方「手遮半脸快速转头 + 独立回拨已知电话」双重验证！</span>
        </div>
      </div>
    </div>
  );
};
