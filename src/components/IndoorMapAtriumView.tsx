import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  Compass,
  Cpu,
  Crown,
  Flame,
  FlaskConical,
  Languages,
  Network,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { EXHIBITS, ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface IndoorMapAtriumViewProps {
  stamped: Set<ExhibitId>;
  onSelectExhibit: (id: ExhibitId) => void;
  onOpenTours: () => void;
  onOpenGraph: () => void;
  onOpenLiterature: () => void;
  onOpenGlossary: () => void;
  onOpenIcebreaker: () => void;
  onOpenInfamy: () => void;
  onOpenCourtroom: () => void;
  onOpenRedPen: () => void;
  onOpenRogue: () => void;
  onOpenCloudGames: () => void;
  onOpenExam: () => void;
  onOpenAuditLab: () => void;
  onOpenMachine: () => void;
  onOpenVault: () => void;
}

/**
 * Spatial coordinates of all 12 Exhibition Pavilions mapped across the 4 architectural wings
 * of the photorealistic 3D indoor cutaway museum map (./art/museum-indoor-map.jpg)
 */
const MAP_PINS: { id: ExhibitId; left: string; top: string; wingLabel: string }[] = [
  // North-West Wing (Wing A · 生成与认知幻觉 — 3 rooms)
  { id: 'm3', left: '19%', top: '34%', wingLabel: 'A区' },
  { id: 'm1', left: '28%', top: '24%', wingLabel: 'A区' },
  { id: 'm12', left: '40%', top: '16%', wingLabel: 'A区' },
  // North-East Wing (Wing B · 视觉伪造与欺骗 — 3 rooms)
  { id: 'm9', left: '61%', top: '16%', wingLabel: 'B区' },
  { id: 'm7', left: '72%', top: '24%', wingLabel: 'B区' },
  { id: 'm5', left: '81%', top: '34%', wingLabel: 'B区' },
  // South-West Wing (Wing C · 公平偏见与目标失控 — 3 rooms)
  { id: 'm10', left: '19%', top: '61%', wingLabel: 'C区' },
  { id: 'm6', left: '28%', top: '69%', wingLabel: 'C区' },
  { id: 'm8', left: '38%', top: '76%', wingLabel: 'C区' },
  // South-East Wing (Wing D · 安全攻防与自主失控 — 3 rooms)
  { id: 'm11', left: '62%', top: '76%', wingLabel: 'D区' },
  { id: 'm4', left: '72%', top: '69%', wingLabel: 'D区' },
  { id: 'm2', left: '81%', top: '61%', wingLabel: 'D区' },
];

export const IndoorMapAtriumView: React.FC<IndoorMapAtriumViewProps> = ({
  stamped,
  onSelectExhibit,
  onOpenTours,
  onOpenGraph,
  onOpenLiterature,
  onOpenGlossary,
  onOpenIcebreaker,
  onOpenInfamy,
  onOpenCourtroom,
  onOpenRedPen,
  onOpenRogue,
  onOpenCloudGames,
  onOpenExam,
  onOpenAuditLab,
  onOpenMachine,
  onOpenVault,
}) => {
  const [hoveredId, setHoveredId] = useState<ExhibitId | null>('m1');
  const hoveredEx = hoveredId ? EXHIBITS[hoveredId] : null;

  return (
    <div style={{ minHeight: 'calc(100vh - 58px)', display: 'flex', flexDirection: 'column' }}>
      {/* L1 Hero: Interactive 3D Indoor 12-Hall Panoramic Map (Palace Museum Style!) */}
      <section
        style={{
          position: 'relative',
          width: '100%',
          height: 'calc(100vh - 134px)',
          minHeight: 540,
          overflow: 'hidden',
          borderBottom: '3px solid var(--border-brass)',
          background: '#dfd4c1',
        }}
      >
        <img
          src="./art/museum-indoor-map.jpg"
          alt="AI 失效博物馆三维室内 12 展馆全景图"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            filter: 'saturate(0.98) contrast(1.02)',
          }}
        />

        {/* Subtle warm sunlight vignette */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(28,20,14,0.28) 0%, rgba(28,20,14,0.03) 26%, rgba(28,20,14,0.04) 74%, rgba(28,20,14,0.52) 100%)',
            pointerEvents: 'none',
          }}
        />

        {/* Top Floating Mode Bar inside the Hall */}
        <div
          style={{
            position: 'absolute',
            top: 16,
            left: 20,
            right: 20,
            zIndex: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div
            style={{
              padding: '7px 16px',
              borderRadius: 999,
              background: 'rgba(252, 248, 240, 0.92)',
              border: '1px solid rgba(168, 122, 36, 0.45)',
              color: '#3a2219',
              fontSize: 13,
              fontWeight: 700,
              boxShadow: '0 8px 20px rgba(0,0,0,0.18)',
            }}
          >
            🏛️ 中央大厅 · 自由游览模式（点击地图上任意金色地标进入 12 座展馆）
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="btn-brass"
              style={{ padding: '8px 16px', fontSize: 13 }}
              onClick={() => {
                museumAudio.chime();
                onOpenTours();
              }}
            >
              <Compass size={15} /> 选择游览方式（4 种路线）
            </button>

            <button
              onClick={() => {
                museumAudio.chime();
                onOpenExam();
              }}
              style={{
                padding: '8px 16px',
                borderRadius: 999,
                background: 'linear-gradient(135deg, #7d352b, #991b1b)',
                border: '1px solid rgba(242, 213, 126, 0.78)',
                color: '#fff8ee',
                fontWeight: 800,
                fontSize: 13,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 6px 18px rgba(0,0,0,0.24)',
              }}
            >
              <Crown size={15} color="#fde68a" /> 科举殿试 · 考场与状元榜
            </button>

            <button
              onClick={() => {
                museumAudio.chime();
                onOpenAuditLab();
              }}
              style={{
                padding: '8px 15px',
                borderRadius: 999,
                background: 'linear-gradient(135deg, #0f172a, #1e293b)',
                border: '1px solid rgba(56, 189, 248, 0.65)',
                color: '#e0f2fe',
                fontWeight: 800,
                fontSize: 13,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 6px 18px rgba(0,0,0,0.24)',
              }}
            >
              <ShieldCheck size={14} color="#38bdf8" /> 工业模型体检台 (CSV)
            </button>

            <button
              onClick={() => {
                museumAudio.chime();
                onOpenIcebreaker();
              }}
              style={{
                padding: '8px 15px',
                borderRadius: 999,
                background: 'rgba(252, 248, 240, 0.94)',
                border: '1px solid rgba(168, 122, 36, 0.5)',
                color: '#7d352b',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
              }}
            >
              <Sparkles size={14} /> 30 秒防骗盲测
            </button>
          </div>
        </div>

        {/* 12 Palace-Museum Style Golden Circular Pavilion Pins */}
        {MAP_PINS.map((pin) => {
          const ex = EXHIBITS[pin.id];
          const isDone = stamped.has(pin.id);
          const isHov = hoveredId === pin.id;
          return (
            <button
              key={pin.id}
              onMouseEnter={() => setHoveredId(pin.id)}
              onFocus={() => setHoveredId(pin.id)}
              onClick={() => {
                museumAudio.chime();
                onSelectExhibit(pin.id);
              }}
              style={{
                position: 'absolute',
                left: pin.left,
                top: pin.top,
                transform: `translate(-50%, -50%) scale(${isHov ? 1.12 : 1})`,
                zIndex: isHov ? 20 : 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                transition: 'transform 0.18s ease',
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  background: isDone
                    ? 'linear-gradient(135deg, #2e7d32, #1b5e20)'
                    : isHov
                    ? 'linear-gradient(135deg, #8d3d32, #64241c)'
                    : 'linear-gradient(135deg, #c69a47, #9e7324)',
                  border: '2.5px solid #fff8ee',
                  color: '#fff8ee',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 800,
                  fontSize: 13,
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: isHov
                    ? '0 0 0 6px rgba(125,53,43,0.32), 0 8px 20px rgba(0,0,0,0.4)'
                    : '0 6px 16px rgba(0,0,0,0.38)',
                }}
              >
                {isDone ? <CheckCircle2 size={18} /> : ex.number}
              </div>
              <span
                style={{
                  padding: '2px 9px',
                  borderRadius: 999,
                  background: isHov ? '#7d352b' : 'rgba(28, 22, 17, 0.78)',
                  color: '#fff8ee',
                  fontSize: 11.5,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  border: '1px solid rgba(255, 240, 210, 0.4)',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                }}
              >
                {ex.title}
              </span>
            </button>
          );
        })}

        {/* Floating Preview Plaque at Bottom-Center for Currently Hovered Pavilion */}
        {hoveredEx && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 16,
              zIndex: 25,
              display: 'flex',
              justifyContent: 'center',
              padding: '0 16px',
              pointerEvents: 'none',
            }}
          >
            <motion.div
              key={hoveredEx.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                pointerEvents: 'auto',
                width: 'min(680px, 100%)',
                padding: '13px 20px',
                borderRadius: 16,
                background: 'rgba(252, 248, 240, 0.96)',
                border: '1.5px solid rgba(168, 122, 36, 0.55)',
                boxShadow: '0 18px 42px rgba(20, 12, 6, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap',
                color: '#241c16',
              }}
            >
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className="font-mono" style={{ fontSize: 11, fontWeight: 700, color: '#7d352b', padding: '2px 7px', borderRadius: 5, background: 'rgba(125,53,43,0.1)' }}>
                    展馆 {hoveredEx.number} · {hoveredEx.wing}区
                  </span>
                  <strong className="font-serif" style={{ fontSize: 17 }}>
                    {hoveredEx.title}
                  </strong>
                </div>
                <div style={{ fontSize: 13, color: '#5c4e43', lineHeight: 1.5 }}>
                  {hoveredEx.hookQuestion} — 验真法：<strong>{hoveredEx.takeaway.ruleName}</strong>
                </div>
              </div>

              <button
                className="btn-brass"
                style={{ padding: '9px 18px', fontSize: 13 }}
                onClick={() => {
                  museumAudio.chime();
                  onSelectExhibit(hoveredEx.id);
                }}
              >
                步入此馆 <ArrowRight size={14} />
              </button>
            </motion.div>
          </div>
        )}
      </section>

      {/* Bottom Museum Service & Featured Halls Dock */}
      <section
        style={{
          background: 'var(--bg-gallery)',
          padding: '16px 24px',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div
          style={{
            maxWidth: 1260,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span className="font-serif" style={{ fontSize: 14, fontWeight: 700, color: '#7d352b' }}>
            馆内特色专厅：
          </span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="nav-pill" onClick={() => { museumAudio.chime(); onOpenGraph(); }}>
              <Network size={14} color="#7d352b" /> 织识 · 知识图谱
            </button>
            <button className="nav-pill" onClick={() => { museumAudio.chime(); onOpenCloudGames(); }}>
              <Cloud size={14} color="#b45309" /> ☁️ 云游戏专区
            </button>
            <button className="nav-pill" onClick={() => { museumAudio.chime(); onOpenLiterature(); }}>
              <BookOpen size={14} color="#7d352b" /> 文献知见录 (24篇)
            </button>
            <button className="nav-pill" onClick={() => { museumAudio.chime(); onOpenGlossary(); }}>
              <Languages size={14} color="#7d352b" /> 识词释义
            </button>
            <button className="nav-pill" onClick={() => { museumAudio.chime(); onOpenInfamy(); }}>
              <Flame size={14} color="#c2410c" /> 翻车墓碑廊
            </button>
            <button className="nav-pill" onClick={() => { museumAudio.chime(); onOpenMachine(); }}>
              <Cpu size={14} color="#0369a1" /> 00 号可开机裸机
            </button>
            <button className="nav-pill" onClick={() => { museumAudio.chime(); onOpenAuditLab(); }}>
              <ShieldCheck size={14} color="#0284c7" /> 工业级模型体检台 (CSV)
            </button>
            <button className="nav-pill active" onClick={() => { museumAudio.chime(); onOpenVault(); }}>
              <FlaskConical size={14} /> 地下自主科研实验室
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
