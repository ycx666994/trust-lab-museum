import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeGalleryBgProps {
  accentHex?: string;
}

/**
 * Cinematic 2.5D Three.js Architectural Museum Atmosphere:
 * - Subtle perspective museum floor grid
 * - Volumetric overhead gallery light halo tinted to active wing/exhibit
 * - Drifting illuminated dust motes
 * - Silky mouse parallax with zero navigation friction
 */
export const ThreeGalleryBg: React.FC<ThreeGalleryBgProps> = ({ accentHex = '#d4af37' }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetColorRef = useRef(new THREE.Color(accentHex));

  useEffect(() => {
    targetColorRef.current.set(accentHex);
  }, [accentHex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return; // Fallback gracefully if WebGL unavailable
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07090e, 0.042);

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 2.6, 9.5);
    camera.lookAt(0, 0.4, 0);

    // Architectural perspective floor grid
    const gridHelper = new THREE.GridHelper(48, 36, 0x263147, 0x131926);
    gridHelper.position.y = -2.2;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.42;
    scene.add(gridHelper);

    // Subtle floating architectural rings in distance (museum rotunda ribs)
    const ringGeo = new THREE.RingGeometry(4.4, 4.44, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accentHex),
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.position.set(0, 1.2, -7);
    scene.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.RingGeometry(6.2, 6.23, 72), ringMat.clone());
    (ring2.material as THREE.MeshBasicMaterial).opacity = 0.08;
    ring2.position.set(0, 1.2, -10);
    scene.add(ring2);

    // Drifting luminous dust motes in gallery spotlights
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.25) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
      speeds[i] = 0.15 + Math.random() * 0.35;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color(accentHex),
      size: 0.065,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    let mouseX = 0;
    let mouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const currentColor = new THREE.Color(accentHex);
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!reducedMotion) {
        animId = requestAnimationFrame(animate);
      }
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      currentColor.lerp(targetColorRef.current, reducedMotion ? 1 : dt * 3.0);
      ringMat.color.copy(currentColor);
      (ring2.material as THREE.MeshBasicMaterial).color.copy(currentColor);
      pMat.color.copy(currentColor);

      if (!reducedMotion) {
        // Gentle 2.5D camera parallax
        camera.position.x += (mouseX * 0.65 - camera.position.x) * 0.04;
        camera.position.y += (2.6 - mouseY * 0.35 - camera.position.y) * 0.04;
        camera.lookAt(0, 0.3, -2);

        ring1.rotation.z = t * 0.04;
        ring2.rotation.z = -t * 0.025;

        const posArr = pGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          posArr[i * 3 + 1] += speeds[i] * dt * 0.32;
          if (posArr[i * 3 + 1] > 6.5) posArr[i * 3 + 1] = -2.2;
        }
        pGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      pGeo.dispose();
      pMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Overhead museum spotlight radial glow */}
      <div
        style={{
          position: 'absolute',
          top: '-18%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '92vw',
          height: '62vh',
          background: `radial-gradient(ellipse at center, ${accentHex}22 0%, rgba(7,9,14,0) 70%)`,
          transition: 'background 0.7s ease',
        }}
      />
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
};
