import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Menu, Sparkles } from 'lucide-react';
import { museumAudio } from '../engines/audio';

export type ExteriorDestination = 'atrium' | 'tours';

interface MuseumExteriorViewProps {
  onEnter: (dest: ExteriorDestination) => void;
  onOpenDrawer: () => void;
  onOpenRag: () => void;
}

/**
 * L0 Monumental Architectural Exterior — Palace Museum Panoramic Aesthetic
 * Uses bespoke photorealistic museum architecture art with subtle 2.5D parallax.
 */
export const MuseumExteriorView: React.FC<MuseumExteriorViewProps> = ({
  onEnter,
  onOpenDrawer,
  onOpenRag,
}) => {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [entering, setEntering] = useState(false);

  const handleEnter = (dest: ExteriorDestination) => {
    if (entering) return;
    museumAudio.chime();
    setEntering(true);
    window.setTimeout(() => onEnter(dest), 480);
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div
      onMouseMove={(e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 16;
        const ny = (e.clientY / window.innerHeight - 0.5) * 10;
        setParallax({ x: -nx, y: -ny });
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 55,
        overflow: 'hidden',
        background: '#1c1814',
      }}
    >
      {/* Photorealistic Museum Exterior Panorama with subtle 2.5D drift */}
      <motion.div
        animate={{ scale: entering ? 1.14 : 1.04, opacity: entering ? 0 : 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'absolute',
          inset: -24,
          backgroundImage: `url('./art/bg-wing-a.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
          transition: 'transform 0.25s ease-out',
        }}
      />

      {/* Soft cinematic vignette for crisp typography */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(22,16,12,0.42) 0%, rgba(22,16,12,0.06) 36%, rgba(22,16,12,0.12) 64%, rgba(22,16,12,0.68) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Palace-Museum Style Minimal Header */}
      <header
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 28px',
          color: '#fff8ee',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            onClick={() => {
              museumAudio.click();
              onOpenDrawer();
            }}
            aria-label="打开博物馆目录抽屉"
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'rgba(125, 53, 43, 0.78)',
              border: '1px solid rgba(242, 213, 126, 0.6)',
              color: '#fff8ee',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
            }}
          >
            <Menu size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-emblem">失</div>
            <div>
              <div className="font-serif" style={{ fontSize: 18, fontWeight: 900, textShadow: '0 2px 10px rgba(0,0,0,0.45)' }}>
                AI 失效博物馆
              </div>
              <div className="font-mono" style={{ fontSize: 10, letterSpacing: '0.16em', color: '#f5dfb0' }}>
                TRUST LAB DIGITAL MUSEUM
              </div>
            </div>
          </div>
        </div>

        {/* Center Palace-Museum Framed Plaque */}
        <div
          style={{
            padding: '8px 26px',
            borderRadius: 6,
            background: 'rgba(28, 22, 17, 0.45)',
            border: '1px solid rgba(255, 240, 210, 0.55)',
            backdropFilter: 'blur(8px)',
            textAlign: 'center',
          }}
        >
          <div className="font-serif" style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.16em' }}>
            全景 AI 失效博物馆
          </div>
          <div className="font-mono" style={{ fontSize: 11, color: '#f2dec0', marginTop: 2 }}>
            {today} | 12 座实体感展馆 · 24 篇典藏文献 · 纯离线运行
          </div>
        </div>

        <button
          onClick={() => {
            museumAudio.click();
            onOpenRag();
          }}
          style={{
            padding: '8px 18px',
            borderRadius: 999,
            background: 'rgba(255, 250, 242, 0.92)',
            border: '1px solid rgba(168, 122, 36, 0.5)',
            color: '#5a251e',
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
          }}
        >
          <Sparkles size={14} color="#7d352b" /> AI 智能问答
        </button>
      </header>

      {/* Bottom Calm Monumental Entrance CTA */}
      <motion.div
        animate={{ opacity: entering ? 0 : 1, y: entering ? 24 : 0 }}
        transition={{ duration: 0.35 }}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 36,
          zIndex: 12,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          padding: '0 20px',
          textAlign: 'center',
          color: '#fff8ee',
        }}
      >
        <h1
          className="font-serif"
          style={{
            margin: 0,
            fontSize: 'clamp(28px, 4.2vw, 46px)',
            fontWeight: 900,
            letterSpacing: '0.06em',
            textShadow: '0 4px 24px rgba(0, 0, 0, 0.55)',
          }}
        >
          一座可以亲手验证「AI 会在哪里失灵」的博物馆
        </h1>
        <p
          style={{
            margin: 0,
            maxWidth: 640,
            fontSize: 15,
            color: 'rgba(255, 245, 230, 0.92)',
            textShadow: '0 2px 12px rgba(0,0,0,0.55)',
          }}
        >
          十二大经典 AI 失效展馆 · 典藏文献知见录 · 离线 RAG 智能馆长 · 地下自主科研实验室
        </p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
          <button
            className="btn-brass"
            style={{ padding: '13px 30px', fontSize: 15.5 }}
            onClick={() => handleEnter('atrium')}
          >
            步入博物馆大厅（三维 12 馆地图） <ArrowRight size={17} />
          </button>

          <button
            onClick={() => handleEnter('tours')}
            style={{
              padding: '12px 22px',
              borderRadius: 999,
              background: 'rgba(255, 250, 242, 0.9)',
              border: '1px solid rgba(212, 175, 55, 0.65)',
              color: '#3a2219',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
            }}
          >
            <Compass size={16} color="#7d352b" /> 选择游览方式
          </button>
        </div>
      </motion.div>
    </div>
  );
};
