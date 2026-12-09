import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PersonaId } from '../data/museumData';
import { GUIDE_PROFILES } from '../data/guidesData';

interface GuideAnimeStageProps {
  persona: PersonaId;
  greetPulse?: number;
}

/**
 * 2.5D Live2D-Lite Interactive Anime Guide Stage
 * Combines 2K New-Chinese-Chic anime half-body portraits with:
 * - Smooth cursor-driven 2.5D depth parallax & specular museum light sweep
 * - Living idle breathing oscillation (Framer Motion)
 * - 60fps HTML5 Canvas floating attribute light motes behind & in front of character
 * - Interactive greeting glow pulse when previewing voice
 */
export const GuideAnimeStage: React.FC<GuideAnimeStageProps> = ({
  persona,
  greetPulse = 0,
}) => {
  const profile = GUIDE_PROFILES[persona];
  const [tilt, setTilt] = useState({ x: 0, y: 0, px: 50, py: 40 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Subtle 60fps Canvas floating golden/jade/crimson/amber aura particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 680;
    const H = 310;
    canvas.width = W;
    canvas.height = H;

    const particleColor =
      persona === 'wu'
        ? [251, 191, 36]
        : persona === 'ce'
        ? [45, 212, 191]
        : persona === 'pi'
        ? [244, 63, 94]
        : [230, 195, 118];

    const motes = Array.from({ length: 28 }).map((_, i) => ({
      x: ((i * 73) % W),
      y: ((i * 41) % H),
      r: 1.2 + (i % 3) * 0.9,
      vy: 0.18 + (i % 4) * 0.1,
      vx: ((i % 5) - 2) * 0.08,
      phase: i * 0.7,
    }));

    let rafId = 0;
    let frame = 0;
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, W, H);
      for (const m of motes) {
        m.y -= m.vy;
        m.x += Math.sin(frame * 0.015 + m.phase) * 0.25 + m.vx;
        if (m.y < -10) {
          m.y = H + 10;
          m.x = (m.x + 120) % W;
        }
        const alpha = 0.22 + 0.45 * Math.abs(Math.sin(frame * 0.02 + m.phase));
        ctx.fillStyle = `rgba(${particleColor[0]}, ${particleColor[1]}, ${particleColor[2]}, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [persona]);

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
        setTilt({
          x: (nx - 0.5) * 14,
          y: (ny - 0.5) * 10,
          px: nx * 100,
          py: ny * 100,
        });
      }}
      onMouseLeave={() => setTilt({ x: 0, y: 0, px: 50, py: 40 })}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: `radial-gradient(circle at 50% 35%, ${profile.color}36 0%, #15110f 85%)`,
      }}
    >
      {/* Living 2.5D Parallax + Breathing Anime Portrait */}
      <motion.div
        key={`${persona}-${greetPulse}`}
        initial={{ scale: 1.06, opacity: 0.85 }}
        animate={{
          scale: [1.03, 1.055, 1.03],
          y: [0, -4, 0],
          opacity: 1,
        }}
        transition={{
          scale: { duration: 4.4, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 4.4, repeat: Infinity, ease: 'easeInOut' },
          opacity: { duration: 0.35 },
        }}
        style={{
          position: 'absolute',
          inset: -14,
          transform: `translate3d(${-tilt.x}px, ${-tilt.y}px, 0)`,
          transition: 'transform 0.22s ease-out',
        }}
      >
        <img
          src={profile.portraitUrl}
          alt={`${profile.name} · ${profile.title}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 18%',
            display: 'block',
            userSelect: 'none',
            pointerEvents: 'none',
          }}
        />
      </motion.div>

      {/* Soft Specular Museum Light Sweep following mouse */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(circle 240px at ${tilt.px}% ${tilt.py}%, rgba(255, 244, 214, 0.18), transparent 70%)`,
          mixBlendMode: 'screen',
        }}
      />

      {/* Cinematic bottom vignette for crisp badge readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: 'linear-gradient(180deg, rgba(16,12,9,0.22) 0%, rgba(16,12,9,0) 32%, rgba(16,12,9,0.08) 70%, rgba(16,12,9,0.72) 100%)',
        }}
      />

      {/* Foreground 60fps Aura Light Motes */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
