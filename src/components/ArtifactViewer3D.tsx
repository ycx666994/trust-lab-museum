import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ExhibitInfo } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface Hotspot {
  id: string;
  label: string;
  detail: string;
}

interface ArtifactViewer3DProps {
  shape: ExhibitInfo['artifactShape'];
  accent: string;
  size?: number;
  interactive?: boolean;
  hotspots?: Hotspot[];
}

type MaterialMode = 'solid' | 'wireframe' | 'xray';
type LightMode = 'gallery' | 'lab' | 'alert';

/**
 * Procedural 3D Museum Specimen Sculpture rendered in Three.js.
 * - Thumbnail mode (interactive=false): lightweight gently spinning sculpture in glass vitrine.
 * - Smithsonian Voyager Inspector mode (interactive=true): pointer-drag 360° orbit,
 *   material switcher (Solid / Wireframe / X-Ray), lighting switcher, and clickable hotspots.
 */
export const ArtifactViewer3D: React.FC<ArtifactViewer3DProps> = ({
  shape,
  accent,
  size = 110,
  interactive = false,
  hotspots = [],
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [matMode, setMatMode] = useState<MaterialMode>('solid');
  const [lightMode, setLightMode] = useState<LightMode>('gallery');
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null);

  const stateRef = useRef({
    matMode,
    lightMode,
    dragging: false,
    lastX: 0,
    lastY: 0,
    rotY: 0,
    rotX: 0.2,
  });

  useEffect(() => {
    stateRef.current.matMode = matMode;
    stateRef.current.lightMode = lightMode;
  }, [matMode, lightMode]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const w = interactive ? Math.min(420, size) : size;
    const h = interactive ? 260 : size;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 20);
    camera.position.set(0, 0.35, interactive ? 3.4 : 3.6);
    camera.lookAt(0, 0, 0);

    const amb = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(amb);
    const key = new THREE.DirectionalLight(new THREE.Color(accent), 2.4);
    key.position.set(3, 4, 4);
    scene.add(key);
    const rim = new THREE.PointLight(0xffffff, 1.4);
    rim.position.set(-3, -2, 2);
    scene.add(rim);

    let geo: THREE.BufferGeometry;
    switch (shape) {
      case 'prism':
        geo = new THREE.OctahedronGeometry(0.95, 0);
        break;
      case 'horizon':
        geo = new THREE.TorusGeometry(0.75, 0.22, 16, 48);
        break;
      case 'furnace':
        geo = new THREE.IcosahedronGeometry(0.9, 1);
        break;
      case 'shield':
        geo = new THREE.DodecahedronGeometry(0.92, 0);
        break;
      case 'seal':
        geo = new THREE.CylinderGeometry(0.82, 0.82, 0.36, 24);
        break;
      case 'gauge':
        geo = new THREE.TorusKnotGeometry(0.62, 0.18, 64, 12);
        break;
      case 'crystal':
        geo = new THREE.ConeGeometry(0.82, 1.45, 6);
        break;
      case 'gear':
      default:
        geo = new THREE.BoxGeometry(1.12, 1.12, 1.12);
        break;
    }

    const group = new THREE.Group();
    const solidMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accent),
      metalness: 0.48,
      roughness: 0.24,
      transparent: true,
      opacity: 0.84,
    });
    const mesh = new THREE.Mesh(geo, solidMat);
    group.add(mesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
    });
    const wire = new THREE.Mesh(geo, wireMat);
    wire.scale.setScalar(1.06);
    group.add(wire);

    scene.add(group);

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const st = stateRef.current;

      // Apply Voyager material mode
      if (st.matMode === 'wireframe') {
        solidMat.opacity = 0.08;
        wireMat.opacity = 0.85;
      } else if (st.matMode === 'xray') {
        solidMat.opacity = 0.34;
        solidMat.metalness = 0.1;
        wireMat.opacity = 0.55;
      } else {
        solidMat.opacity = 0.86;
        solidMat.metalness = 0.48;
        wireMat.opacity = 0.24;
      }

      // Apply Voyager lighting preset
      if (st.lightMode === 'lab') {
        key.color.set('#38bdf8');
        rim.color.set('#e0f2fe');
      } else if (st.lightMode === 'alert') {
        key.color.set('#ef4444');
        rim.color.set('#f59e0b');
      } else {
        key.color.set(accent);
        rim.color.set('#fff7ed');
      }

      if (interactive) {
        if (!st.dragging && !reducedMotion) {
          st.rotY += 0.008;
        }
        group.rotation.y = st.rotY;
        group.rotation.x = st.rotX;
      } else {
        group.rotation.y = reducedMotion ? 0.5 : t * 0.65;
        group.rotation.x = reducedMotion ? 0.2 : Math.sin(t * 0.45) * 0.28;
        group.position.y = reducedMotion ? 0 : Math.sin(t * 1.3) * 0.08;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      geo.dispose();
      solidMat.dispose();
      wireMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [shape, accent, size, interactive]);

  if (!interactive) {
    return (
      <div
        ref={mountRef}
        style={{
          width: size,
          height: size,
          borderRadius: 14,
          background: `radial-gradient(circle at 50% 45%, ${accent}20 0%, rgba(8,11,18,0.6) 72%)`,
          border: `1px solid ${accent}33`,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          overflow: 'hidden',
        }}
      />
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 16,
        padding: 16,
        borderRadius: 14,
        background: 'rgba(6, 9, 16, 0.85)',
        border: `1px solid ${accent}44`,
      }}
    >
      {/* Drag-to-Orbit 3D Canvas */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <div
          ref={mountRef}
          onPointerDown={(e) => {
            stateRef.current.dragging = true;
            stateRef.current.lastX = e.clientX;
            stateRef.current.lastY = e.clientY;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!stateRef.current.dragging) return;
            const dx = e.clientX - stateRef.current.lastX;
            const dy = e.clientY - stateRef.current.lastY;
            stateRef.current.rotY += dx * 0.012;
            stateRef.current.rotX = Math.max(-1.2, Math.min(1.2, stateRef.current.rotX + dy * 0.012));
            stateRef.current.lastX = e.clientX;
            stateRef.current.lastY = e.clientY;
          }}
          onPointerUp={() => {
            stateRef.current.dragging = false;
          }}
          style={{
            width: '100%',
            maxWidth: 420,
            height: 260,
            borderRadius: 12,
            background: `radial-gradient(circle at 50% 45%, ${accent}22 0%, #05070c 75%)`,
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'grid',
            placeItems: 'center',
            cursor: 'grab',
            userSelect: 'none',
            touchAction: 'none',
          }}
        />
        <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
          Smithsonian Voyager 风格检视台 · 按住鼠标 360° 拖拽旋转标本
        </div>
      </div>

      {/* Controls + 3D Hotspots */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11.5, color: '#94a3b8', marginBottom: 6 }}>材质检视模式</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'solid' as MaterialMode, label: '金属实体' },
              { id: 'wireframe' as MaterialMode, label: '网格线框' },
              { id: 'xray' as MaterialMode, label: 'X 光透视' },
            ].map((m) => (
              <button
                key={m.id}
                className={`nav-pill ${matMode === m.id ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => {
                  museumAudio.click();
                  setMatMode(m.id);
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: 11.5, color: '#94a3b8', marginBottom: 6 }}>展柜布光方案</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'gallery' as LightMode, label: '暖金射灯' },
              { id: 'lab' as LightMode, label: '实验室冷光' },
              { id: 'alert' as LightMode, label: '故障红警' },
            ].map((l) => (
              <button
                key={l.id}
                className={`nav-pill ${lightMode === l.id ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => {
                  museumAudio.click();
                  setLightMode(l.id);
                }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {hotspots.length > 0 && (
          <div>
            <div style={{ fontSize: 11.5, color: '#94a3b8', marginBottom: 6 }}>
              标本解剖热点（点击查看结构标注）
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              {hotspots.map((h, i) => (
                <button
                  key={h.id}
                  onClick={() => {
                    museumAudio.click();
                    setActiveHotspot(h);
                  }}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: activeHotspot?.id === h.id ? `${accent}28` : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${activeHotspot?.id === h.id ? accent : 'rgba(255,255,255,0.14)'}`,
                    color: '#f8fafc',
                  }}
                >
                  {(['①', '②', '③'][i] || '•')} {h.label}
                </button>
              ))}
            </div>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'rgba(255,255,255,0.04)',
                borderLeft: `3px solid ${accent}`,
                fontSize: 12.5,
                lineHeight: 1.6,
                color: '#e2e8f0',
                minHeight: 54,
              }}
            >
              {activeHotspot ? activeHotspot.detail : hotspots[0].detail}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
