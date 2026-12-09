import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { PersonaId } from '../data/museumData';

interface GuideModel3DProps {
  persona: PersonaId;
  size?: 'large' | 'mini';
  interactive?: boolean;
  nodTrigger?: number;
}

/**
 * Museum-grade Three.js 3D Sculpted Porcelain × Antique Brass Automaton Bust
 * for each of the 4 guides (wu, ce, pi, dang).
 * Features:
 * - LatheGeometry smooth cloaks/robes & sculpted collars
 * - PBR MeshPhysicalMaterial clearcoat porcelain, brushed antique bronze & glowing optical lenses
 * - Custom orbiting signature relics (Prism / Balance Scale / Red-Team Key / Illuminated Scroll)
 * - Live cursor gaze-tracking, idle breathing, natural blinking, nod-on-greet & 360° drag rotation
 */
export const GuideModel3D: React.FC<GuideModel3DProps> = ({
  persona,
  size = 'large',
  interactive = true,
  nodTrigger = 0,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const nodRef = useRef(0);

  useEffect(() => {
    if (nodTrigger > 0) {
      nodRef.current = 1.0;
    }
  }, [nodTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || (size === 'large' ? 420 : 64);
    const height = container.clientHeight || (size === 'large' ? 380 : 64);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.38, size === 'large' ? 4.35 : 3.7);
    camera.lookAt(0, 0.25, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // === 3-Point Warm Museum Studio Lighting ===
    const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x3b2c22, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(3.2, 4.5, 4.0);
    scene.add(keyLight);

    const rimColor =
      persona === 'wu' ? 0xf59e0b : persona === 'ce' ? 0x2dd4bf : persona === 'pi' ? 0xf43f5e : 0xa78bfa;
    const rimLight = new THREE.PointLight(rimColor, 4.5, 12);
    rimLight.position.set(-2.6, 2.2, -2.2);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xffeed4, 1.4, 10);
    fillLight.position.set(2.4, -0.8, 2.5);
    scene.add(fillLight);

    // === Shared PBR Materials ===
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4a853,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.4,
    });
    const darkBronzeMat = new THREE.MeshPhysicalMaterial({
      color: 0x3f2e21,
      metalness: 0.72,
      roughness: 0.36,
    });
    const porcelainMat = new THREE.MeshPhysicalMaterial({
      color: persona === 'pi' ? 0x242129 : persona === 'ce' ? 0xe6f1ef : 0xfbf5ea,
      metalness: 0.04,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const robeColor =
      persona === 'wu'
        ? 0x7d352b // Dunhuang vermilion
        : persona === 'ce'
        ? 0x164e63 // Celadon deep teal
        : persona === 'pi'
        ? 0x1c1917 // Obsidian
        : 0x2c4a3e; // Dunhuang antique jade-green
    const robeMat = new THREE.MeshPhysicalMaterial({
      color: robeColor,
      metalness: 0.12,
      roughness: 0.42,
      clearcoat: 0.35,
    });
    const accentGlowMat = new THREE.MeshStandardMaterial({
      color: rimColor,
      emissive: rimColor,
      emissiveIntensity: 1.15,
      roughness: 0.2,
      metalness: 0.2,
    });
    const eyeDarkMat = new THREE.MeshPhysicalMaterial({
      color: 0x111318,
      metalness: 0.2,
      roughness: 0.08,
      clearcoat: 1.0,
    });

    // === Root Turntable Group ===
    const root = new THREE.Group();
    scene.add(root);

    // 1. Museum Engraved Pedestal (only in large mode, subtle ring in mini)
    if (size === 'large') {
      const pedPts = [
        new THREE.Vector2(0.0, -1.35),
        new THREE.Vector2(1.05, -1.35),
        new THREE.Vector2(1.02, -1.2),
        new THREE.Vector2(0.88, -1.14),
        new THREE.Vector2(0.86, -1.0),
        new THREE.Vector2(0.0, -1.0),
      ];
      const pedGeo = new THREE.LatheGeometry(pedPts, 48);
      const pedestal = new THREE.Mesh(pedGeo, darkBronzeMat);
      root.add(pedestal);

      const trimRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.028, 16, 64), brassMat);
      trimRing.rotation.x = Math.PI / 2;
      trimRing.position.y = -1.16;
      root.add(trimRing);

      const haloRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.16, 0.012, 12, 72),
        new THREE.MeshBasicMaterial({ color: rimColor, transparent: true, opacity: 0.42 })
      );
      haloRing.rotation.x = Math.PI / 2;
      haloRing.position.y = -1.26;
      root.add(haloRing);
    }

    // 2. Sculpted Flowing Cloak / Torso (LatheGeometry)
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const robePts = [
      new THREE.Vector2(0.0, -1.0),
      new THREE.Vector2(0.76, -1.0),
      new THREE.Vector2(0.68, -0.62),
      new THREE.Vector2(0.54, -0.25),
      new THREE.Vector2(0.42, -0.02),
      new THREE.Vector2(0.24, 0.14),
      new THREE.Vector2(0.18, 0.24),
      new THREE.Vector2(0.0, 0.24),
    ];
    const robeMesh = new THREE.Mesh(new THREE.LatheGeometry(robePts, 48), robeMat);
    bodyGroup.add(robeMesh);

    // Sculpted Golden Shoulder Mantle / Collar
    const collarGeo = new THREE.TorusGeometry(0.36, 0.055, 20, 48);
    const collar = new THREE.Mesh(collarGeo, brassMat);
    collar.rotation.x = Math.PI / 2;
    collar.scale.set(1.15, 0.92, 0.7);
    collar.position.set(0, 0.06, 0);
    bodyGroup.add(collar);

    // Glowing Chest Medallion Core
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 14, 32), brassMat);
    coreRing.position.set(0, -0.26, 0.5);
    coreRing.rotation.x = -0.22;
    bodyGroup.add(coreRing);

    const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 1), accentGlowMat);
    coreGem.position.set(0, -0.26, 0.51);
    bodyGroup.add(coreGem);

    // 3. Articulated Sculpted Head Group (tracks mouse + blinks + nods)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.62, 0);
    bodyGroup.add(headGroup);

    // Neck cylinder
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.24, 24), porcelainMat);
    neck.position.set(0, -0.32, 0);
    headGroup.add(neck);

    // Sculpted Porcelain Head (slightly elongated elegant oval)
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 36), porcelainMat);
    headMesh.scale.set(0.95, 1.06, 0.96);
    headGroup.add(headMesh);

    // Subtle sculpted cheeks / face rim
    const facePlate = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.015, 12, 48),
      brassMat
    );
    facePlate.position.set(0, -0.02, 0.16);
    facePlate.scale.set(0.92, 1.02, 0.5);
    headGroup.add(facePlate);

    // Expressive Blinking Optical Eyes
    const leftEyeGroup = new THREE.Group();
    leftEyeGroup.position.set(-0.145, 0.03, 0.365);
    const rightEyeGroup = new THREE.Group();
    rightEyeGroup.position.set(0.145, 0.03, 0.365);
    headGroup.add(leftEyeGroup, rightEyeGroup);

    [leftEyeGroup, rightEyeGroup].forEach((eg) => {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.062, 24, 20), eyeDarkMat);
      socket.scale.set(1.05, 0.86, 0.55);
      eg.add(socket);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.036, 18, 16), accentGlowMat);
      iris.position.set(0, 0, 0.024);
      iris.scale.set(1, 1, 0.45);
      eg.add(iris);

      const glint = new THREE.Mesh(
        new THREE.SphereGeometry(0.013, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      glint.position.set(0.016, 0.016, 0.04);
      eg.add(glint);
    });

    // Subtle friendly porcelain smile curve
    const smileCurve = new THREE.TorusGeometry(0.075, 0.011, 10, 24, Math.PI * 0.72);
    const smile = new THREE.Mesh(smileCurve, persona === 'pi' ? accentGlowMat : brassMat);
    smile.position.set(0, -0.11, 0.365);
    smile.rotation.z = Math.PI + Math.PI * 0.14;
    headGroup.add(smile);

    // === 4. Persona-Specific Crown / Eyewear / Floating Relic ===
    const relicOrbit = new THREE.Group();
    bodyGroup.add(relicOrbit);

    if (persona === 'wu') {
      // Xiao Wu: Dunhuang curved headband + floating golden refraction prism overhead
      const crown = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.032, 16, 48, Math.PI * 1.15), brassMat);
      crown.position.set(0, 0.18, 0.02);
      crown.rotation.z = -0.24;
      crown.rotation.x = -0.35;
      headGroup.add(crown);

      const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), accentGlowMat);
      jewel.position.set(0, 0.38, 0.25);
      headGroup.add(jewel);

      // Floating Golden Mirage Prism orbiting above-right
      const prismGroup = new THREE.Group();
      prismGroup.position.set(0.86, 0.92, 0.15);
      const prism = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0, 0.2, 0.34, 4),
        new THREE.MeshPhysicalMaterial({
          color: 0xfbbf24,
          metalness: 0.3,
          roughness: 0.08,
          transmission: 0.55,
          transparent: true,
          opacity: 0.92,
          emissive: 0xd97706,
          emissiveIntensity: 0.35,
        })
      );
      const prismRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 12, 36), brassMat);
      prismRing.rotation.x = Math.PI / 3;
      prismGroup.add(prism, prismRing);
      relicOrbit.add(prismGroup);
    } else if (persona === 'ce') {
      // A-Ce: Precision Brass Monocle over right eye + Scholar Beret + Floating Golden Balance Scale
      const monocle = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 16, 36), brassMat);
      monocle.position.set(0.145, 0.03, 0.415);
      headGroup.add(monocle);

      const monocleLens = new THREE.Mesh(
        new THREE.CircleGeometry(0.085, 24),
        new THREE.MeshPhysicalMaterial({
          color: 0x2dd4bf,
          transparent: true,
          opacity: 0.35,
          roughness: 0.05,
          metalness: 0.1,
        })
      );
      monocleLens.position.set(0.145, 0.03, 0.416);
      headGroup.add(monocleLens);

      // Geometric auditor cap
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.41, 0.16, 32), robeMat);
      cap.position.set(0, 0.38, -0.02);
      cap.rotation.z = -0.12;
      headGroup.add(cap);
      const capBand = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.02, 12, 36), brassMat);
      capBand.rotation.x = Math.PI / 2;
      capBand.position.set(0, 0.31, -0.02);
      capBand.rotation.y = -0.12;
      headGroup.add(capBand);

      // Floating Calibration Balance Scale
      const scaleGroup = new THREE.Group();
      scaleGroup.position.set(-0.9, 0.55, 0.25);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.026, 0.026), brassMat);
      const panL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.03, 20), accentGlowMat);
      panL.position.set(-0.2, -0.12, 0);
      const panR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.03, 20), accentGlowMat);
      panR.position.set(0.2, -0.12, 0);
      const pivot = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), brassMat);
      pivot.position.set(0, 0.05, 0);
      scaleGroup.add(beam, panL, panR, pivot);
      relicOrbit.add(scaleGroup);
    } else if (persona === 'pi') {
      // Pi-Pi: Sculpted Crimson Fox Ears + Tactical Red Visor + Floating Red-Team Key/Dodecahedron
      const earGeo = new THREE.ConeGeometry(0.14, 0.36, 4);
      const earL = new THREE.Mesh(earGeo, brassMat);
      earL.position.set(-0.25, 0.43, 0.02);
      earL.rotation.z = 0.36;
      const earR = new THREE.Mesh(earGeo, brassMat);
      earR.position.set(0.25, 0.43, 0.02);
      earR.rotation.z = -0.36;
      headGroup.add(earL, earR);

      // Glowing Tactical Visor Bar
      const visor = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.038, 14, 40, Math.PI * 0.65),
        new THREE.MeshPhysicalMaterial({
          color: 0xf43f5e,
          emissive: 0xe11d48,
          emissiveIntensity: 0.7,
          transparent: true,
          opacity: 0.78,
          roughness: 0.1,
        })
      );
      visor.position.set(0, 0.04, 0.06);
      visor.rotation.x = Math.PI / 2;
      visor.rotation.z = Math.PI * 0.18;
      headGroup.add(visor);

      // Floating Red-Team Polyhedron + Orbiting Ring
      const hackGroup = new THREE.Group();
      hackGroup.position.set(0.88, 0.58, 0.25);
      const dice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), accentGlowMat);
      const cage = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.22, 0),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, wireframe: true })
      );
      hackGroup.add(dice, cage);
      relicOrbit.add(hackGroup);
    } else {
      // Lao Dang: Classical Scholar Brim Crown + Round Bronze Spectacles + Floating Illuminated Scroll
      const rimL = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 14, 32), brassMat);
      rimL.position.set(-0.145, 0.03, 0.415);
      const rimR = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 14, 32), brassMat);
      rimR.position.set(0.145, 0.03, 0.415);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.014, 0.014), brassMat);
      bridge.position.set(0, 0.03, 0.415);
      headGroup.add(rimL, rimR, bridge);

      // Scholar Crown
      const hatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.24, 24), robeMat);
      hatBase.position.set(0, 0.44, -0.02);
      const hatPin = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.78, 12), brassMat);
      hatPin.rotation.z = Math.PI / 2;
      hatPin.position.set(0, 0.46, -0.02);
      headGroup.add(hatBase, hatPin);

      // Floating Illuminated Dunhuang Scroll
      const scrollGroup = new THREE.Group();
      scrollGroup.position.set(-0.88, 0.65, 0.22);
      const paper = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.38, 24),
        new THREE.MeshPhysicalMaterial({ color: 0xf4e6c8, roughness: 0.45, clearcoat: 0.2 })
      );
      const endTop = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 20), brassMat);
      endTop.position.y = 0.2;
      const endBot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 20), brassMat);
      endBot.position.y = -0.2;
      const aura = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 12, 32), accentGlowMat);
      aura.rotation.x = Math.PI / 2;
      scrollGroup.add(paper, endTop, endBot, aura);
      scrollGroup.rotation.z = 0.28;
      relicOrbit.add(scrollGroup);
    }

    // === Interaction: 360° Drag Turntable & Cursor Gaze Tracking ===
    let targetRotY = 0;
    let currentRotY = 0;
    let gazeX = 0;
    let gazeY = 0;
    let isDragging = false;
    let prevPointerX = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      prevPointerX = e.clientX;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      gazeX = Math.max(-1, Math.min(1, nx));
      gazeY = Math.max(-1, Math.min(1, ny));

      if (isDragging && interactive) {
        const dx = e.clientX - prevPointerX;
        prevPointerX = e.clientX;
        targetRotY += dx * 0.012;
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // === Animation Loop ===
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();

      // Gentle idle turntable sway when not dragging
      if (!isDragging && size === 'large') {
        currentRotY += (targetRotY + Math.sin(t * 0.45) * 0.14 - currentRotY) * 0.06;
      } else {
        currentRotY += (targetRotY - currentRotY) * 0.12;
      }
      root.rotation.y = currentRotY;

      // Breathing vertical float
      bodyGroup.position.y = Math.sin(t * 1.8) * 0.032;

      // Nodding greeting animation decay
      let nodOffset = 0;
      if (nodRef.current > 0.01) {
        nodOffset = Math.sin(nodRef.current * Math.PI * 3) * 0.18 * nodRef.current;
        nodRef.current = Math.max(0, nodRef.current - 0.022);
      }

      // Cursor gaze tracking on head
      headGroup.rotation.y += (gazeX * 0.28 - headGroup.rotation.y) * 0.08;
      headGroup.rotation.x += (gazeY * 0.14 + nodOffset - headGroup.rotation.x) * 0.08;

      // Natural blinking every ~3.8s
      const blinkCycle = t % 3.8;
      const blinkScale = blinkCycle > 3.65 ? Math.max(0.12, Math.abs(Math.cos((blinkCycle - 3.65) * 20))) : 1;
      leftEyeGroup.scale.y = blinkScale;
      rightEyeGroup.scale.y = blinkScale;

      // Floating relic rotation & bobbing
      relicOrbit.position.y = Math.sin(t * 2.4 + 0.7) * 0.07;
      relicOrbit.children.forEach((child) => {
        child.rotation.y = t * 1.1;
      });
      coreGem.rotation.y = t * 1.4;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.dispose();
    };
  }, [persona, size, interactive]);

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%',
        height: '100%',
        cursor: interactive ? 'grab' : 'default',
        touchAction: 'none',
      }}
    />
  );
};
