import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  DoorOpen,
  Flame,
  Heart,
  Maximize2,
  RotateCcw,
  ShieldAlert,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MAZE_QUIZ_DATA, MazeQuizItem } from '../data/mazeQuizData';
import { museumAudio } from '../engines/audio';

interface Maze3DGameViewProps {
  onBackToCloud: () => void;
  onBackToAtrium: () => void;
}

type Difficulty = 'explore' | 'standard' | 'hard';

interface DiffConfig {
  label: string;
  desc: string;
  huntAt: number;
  huntSpeed: number;
  rageSpeed: number;
  lifeMax: number;
}

const DIFFS: Record<Difficulty, DiffConfig> = {
  explore: {
    label: '🟢 观光探索',
    desc: '120 秒后追捕者入塔 · 6 次容错 · 轻松体验',
    huntAt: 120,
    huntSpeed: 1.35,
    rageSpeed: 2.05,
    lifeMax: 6,
  },
  standard: {
    label: '🟡 标准审计',
    desc: '80 秒后追捕者入塔 · 5 次容错 · 原汁原味',
    huntAt: 80,
    huntSpeed: 1.62,
    rageSpeed: 2.32,
    lifeMax: 5,
  },
  hard: {
    label: '🔴 极限逃生',
    desc: '45 秒后追捕者入塔 · 4 次容错 · 高压暴走',
    huntAt: 45,
    huntSpeed: 1.85,
    rageSpeed: 2.55,
    lifeMax: 4,
  },
};

const COLS = 18;
const ROWS = 18;
const GW = COLS * 2 + 1;
const GH = ROWS * 2 + 1;
const DOOR_N = 8;
const PLAYER_SPEED = 2.45;
const RAGE_SEC = 15;
const FOV = Math.PI / 3;
const CANVAS_W = 960;
const CANVAS_H = 500;
const RAYS = 480;
const BEST_KEY = 'trustlab.v10.maze_best';

interface GateEntity {
  id: number;
  catId: string;
  catName: string;
  x: number;
  y: number;
  passed: boolean;
  quiz: MazeQuizItem;
}

interface WorldState {
  grid: Uint8Array; // 1 = wall, 0 = corridor, 2 = hall
  visited: Uint8Array;
  px: number;
  py: number;
  pa: number;
  gates: GateEntity[];
  exit: { x: number; y: number; active: boolean };
  hunter: {
    active: boolean;
    x: number;
    y: number;
    rageLeft: number;
    bfsTimer: number;
    distMap: Int16Array | null;
  };
  elapsed: number;
  life: number;
  passedCount: number;
  status: 'ready' | 'playing' | 'quiz' | 'won' | 'lost';
  lostReason: string;
  nearGateId: number | null;
  toast: { text: string; until: number } | null;
}

function mulberry32(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function bfsFrom(grid: Uint8Array, sx: number, sy: number): Int16Array {
  const dist = new Int16Array(GW * GH).fill(-1);
  const qx = new Int16Array(GW * GH);
  const qy = new Int16Array(GW * GH);
  let head = 0;
  let tail = 0;
  const startIdx = sy * GW + sx;
  if (sx < 0 || sy < 0 || sx >= GW || sy >= GH || grid[startIdx] === 1) return dist;
  dist[startIdx] = 0;
  qx[tail] = sx;
  qy[tail] = sy;
  tail++;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  while (head < tail) {
    const cx = qx[head];
    const cy = qy[head];
    head++;
    const cd = dist[cy * GW + cx];
    for (let i = 0; i < 4; i++) {
      const nx = cx + dirs[i][0];
      const ny = cy + dirs[i][1];
      if (nx <= 0 || ny <= 0 || nx >= GW - 1 || ny >= GH - 1) continue;
      const ni = ny * GW + nx;
      if (grid[ni] !== 1 && dist[ni] === -1) {
        dist[ni] = cd + 1;
        qx[tail] = nx;
        qy[tail] = ny;
        tail++;
      }
    }
  }
  return dist;
}

function buildWorld(seed: number, diff: Difficulty): WorldState {
  const rnd = mulberry32(seed);
  const grid = new Uint8Array(GW * GH).fill(1);

  // 1. Recursive backtracker maze
  const vis = new Uint8Array(COLS * ROWS);
  const stack: [number, number][] = [[0, 0]];
  vis[0] = 1;
  grid[1 * GW + 1] = 0;

  while (stack.length > 0) {
    const [cx, cy] = stack[stack.length - 1];
    const nbs: [number, number][] = [];
    if (cx > 0 && !vis[cy * COLS + (cx - 1)]) nbs.push([cx - 1, cy]);
    if (cx < COLS - 1 && !vis[cy * COLS + (cx + 1)]) nbs.push([cx + 1, cy]);
    if (cy > 0 && !vis[(cy - 1) * COLS + cx]) nbs.push([cx, cy - 1]);
    if (cy < ROWS - 1 && !vis[(cy + 1) * COLS + cx]) nbs.push([cx, cy + 1]);

    if (nbs.length === 0) {
      stack.pop();
    } else {
      const [nx, ny] = nbs[Math.floor(rnd() * nbs.length)];
      vis[ny * COLS + nx] = 1;
      const gx = cx * 2 + 1;
      const gy = cy * 2 + 1;
      const ngx = nx * 2 + 1;
      const ngy = ny * 2 + 1;
      grid[ngy * GW + ngx] = 0;
      grid[((gy + ngy) >> 1) * GW + ((gx + ngx) >> 1)] = 0;
      stack.push([nx, ny]);
    }
  }

  // 2. Braid dead-ends so maze has loops to juke pursuer
  for (let y = 1; y < GH - 1; y += 2) {
    for (let x = 1; x < GW - 1; x += 2) {
      const walls: [number, number][] = [];
      if (x > 2 && grid[y * GW + (x - 1)] === 1) walls.push([x - 1, y]);
      if (x < GW - 3 && grid[y * GW + (x + 1)] === 1) walls.push([x + 1, y]);
      if (y > 2 && grid[(y - 1) * GW + x] === 1) walls.push([x, y - 1]);
      if (y < GH - 3 && grid[(y + 1) * GW + x] === 1) walls.push([x, y + 1]);
      if (walls.length >= 3 && rnd() < 0.42) {
        const [wx, wy] = walls[Math.floor(rnd() * walls.length)];
        grid[wy * GW + wx] = 0;
      }
    }
  }

  // 3. Carve 7 open halls for juking the pursuer
  for (let h = 0; h < 7; h++) {
    const hx = 3 + Math.floor(rnd() * (GW - 7));
    const hy = 3 + Math.floor(rnd() * (GH - 7));
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (hx + dx > 0 && hx + dx < GW - 1 && hy + dy > 0 && hy + dy < GH - 1) {
          grid[(hy + dy) * GW + (hx + dx)] = 2;
        }
      }
    }
  }

  // Spawn player near center
  const sx = Math.floor(GW / 2) | 1;
  const sy = Math.floor(GH / 2) | 1;
  grid[sy * GW + sx] = 2;
  grid[sy * GW + (sx + 1)] = 2;

  const dist = bfsFrom(grid, sx, sy);
  const candidates: [number, number][] = [];
  for (let y = 1; y < GH - 1; y++) {
    for (let x = 1; x < GW - 1; x++) {
      const d = dist[y * GW + x];
      if (d >= 7 && grid[y * GW + x] !== 1) candidates.push([x, y]);
    }
  }

  // Shuffle candidates
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  // Pick 8 spaced-out gates covering all 8 quiz categories!
  const cats = MAZE_QUIZ_DATA.cats;
  const gates: GateEntity[] = [];
  const chosen: [number, number][] = [];

  for (let i = 0; i < DOOR_N; i++) {
    const cat = cats[i % cats.length];
    const q = cat.items[Math.floor(rnd() * cat.items.length)];
    let pos = candidates.find(
      ([cx, cy]) => chosen.every(([ox, oy]) => Math.hypot(cx - ox, cy - oy) >= 6)
    );
    if (!pos) pos = candidates[i] || [3, 3];
    chosen.push(pos);
    gates.push({
      id: i + 1,
      catId: cat.id,
      catName: cat.name,
      x: pos[0] + 0.5,
      y: pos[1] + 0.5,
      passed: false,
      quiz: q,
    });
  }

  // Farthest cell for hidden exit
  let ex = 1;
  let ey = 1;
  let bestD = -1;
  for (let y = 1; y < GH - 1; y++) {
    for (let x = 1; x < GW - 1; x++) {
      const d = dist[y * GW + x];
      if (d > bestD) {
        bestD = d;
        ex = x;
        ey = y;
      }
    }
  }

  return {
    grid,
    visited: new Uint8Array(GW * GH),
    px: sx + 0.5,
    py: sy + 0.5,
    pa: 0,
    gates,
    exit: { x: ex + 0.5, y: ey + 0.5, active: false },
    hunter: { active: false, x: ex + 0.5, y: ey + 0.5, rageLeft: 0, bfsTimer: 0, distMap: null },
    elapsed: 0,
    life: DIFFS[diff].lifeMax,
    passedCount: 0,
    status: 'ready',
    lostReason: '',
    nearGateId: null,
    toast: null,
  };
}

function fmtClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const Maze3DGameView: React.FC<Maze3DGameViewProps> = ({
  onBackToCloud,
  onBackToAtrium,
}) => {
  const [diff, setDiff] = useState<Difficulty>('standard');
  const [muted, setMuted] = useState(false);
  const [sens, setSens] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('trustlab.v20.maze_sens'));
      if (Number.isFinite(saved) && saved >= 0.3 && saved <= 1.8) return saved;
    } catch {
      // ignore
    }
    return 0.75;
  });
  const [locked, setLocked] = useState(false);
  const [activeGate, setActiveGate] = useState<GateEntity | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [hud, setHud] = useState({
    life: DIFFS.standard.lifeMax,
    passed: 0,
    elapsed: 0,
    huntIn: DIFFS.standard.huntAt,
    huntActive: false,
    rageLeft: 0,
    status: 'ready' as WorldState['status'],
    lostReason: '',
    nearGateName: null as string | null,
    exitActive: false,
  });

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const miniRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<WorldState>(buildWorld(Date.now() & 0xfffffff, 'standard'));
  const keysRef = useRef<Record<string, boolean>>({});
  const dragRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });
  const diffRef = useRef(diff);
  diffRef.current = diff;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const sensRef = useRef(sens);
  sensRef.current = sens;

  // Offline Web Audio tension heartbeat & rage synth
  const audioRef = useRef<{
    ac: AudioContext | null;
    lastBeat: number;
  }>({ ac: null, lastBeat: 0 });

  const playHeartbeat = useCallback((dist: number) => {
    if (mutedRef.current || dist > 11) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!audioRef.current.ac) audioRef.current.ac = new AC();
      const ac = audioRef.current.ac;
      if (ac.state === 'suspended') ac.resume();
      const now = ac.currentTime;
      const gap = Math.max(0.28, Math.min(1.4, 0.22 + dist * 0.13));
      if (now - audioRef.current.lastBeat < gap) return;
      audioRef.current.lastBeat = now;

      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(72, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.16);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(Math.max(0.05, 0.34 - dist * 0.025), now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch {
      // ignore
    }
  }, []);

  const playSting = useCallback(() => {
    if (mutedRef.current) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!audioRef.current.ac) audioRef.current.ac = new AC();
      const ac = audioRef.current.ac;
      if (ac.state === 'suspended') ac.resume();
      const now = ac.currentTime;
      [58, 62, 87].forEach((hz, i) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(hz * 3.5, now);
        o.frequency.exponentialRampToValueAtTime(hz, now + 1.1);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.09 / (i + 1), now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
        o.connect(g);
        g.connect(ac.destination);
        o.start(now);
        o.stop(now + 1.45);
      });
    } catch {
      // ignore
    }
  }, []);

  const startNewRun = useCallback((nextDiff: Difficulty, autoPlay = true) => {
    museumAudio.chime();
    setDiff(nextDiff);
    diffRef.current = nextDiff;
    const w = buildWorld((Date.now() ^ Math.floor(Math.random() * 999999)) >>> 0, nextDiff);
    w.status = autoPlay ? 'playing' : 'ready';
    worldRef.current = w;
    setActiveGate(null);
    setSelectedOpt(null);
    setHud({
      life: w.life,
      passed: 0,
      elapsed: 0,
      huntIn: DIFFS[nextDiff].huntAt,
      huntActive: false,
      rageLeft: 0,
      status: w.status,
      lostReason: '',
      nearGateName: null,
      exitActive: false,
    });
  }, []);

  const openNearestGate = useCallback(() => {
    const w = worldRef.current;
    if (w.status !== 'playing' || w.nearGateId == null) return;
    const gate = w.gates.find((g) => g.id === w.nearGateId && !g.passed);
    if (!gate) return;
    if (document.pointerLockElement) document.exitPointerLock();
    museumAudio.click();
    w.status = 'quiz';
    setActiveGate(gate);
    setSelectedOpt(null);
    setHud((prev) => ({ ...prev, status: 'quiz' }));
  }, []);

  const handleSubmitQuiz = () => {
    if (!activeGate || selectedOpt == null) return;
    const w = worldRef.current;
    const gate = w.gates.find((g) => g.id === activeGate.id);
    if (!gate) return;

    if (selectedOpt === gate.quiz.a) {
      museumAudio.stamp();
      gate.passed = true;
      w.passedCount++;
      w.toast = { text: `✓ 知识门【${gate.catName}】已破解！（${w.passedCount}/${DOOR_N}）`, until: w.elapsed + 3.2 };
      if (w.passedCount >= DOOR_N) {
        w.exit.active = true;
        w.toast = { text: '✨ 八道知识门全数破解！翠玉出口已在迷宫深处亮起，快逃出去！', until: w.elapsed + 6 };
      }
      w.status = 'playing';
      setActiveGate(null);
      setSelectedOpt(null);
    } else {
      museumAudio.alert();
      w.life = Math.max(0, w.life - 1);
      if (w.life <= 0) {
        w.status = 'lost';
        w.lostReason = '可信度归零：连续误判五次，指标塔将你驱逐出局！';
        setActiveGate(null);
        setSelectedOpt(null);
        return;
      }
      // Teleport failed gate to a random open cell & assign fresh question!
      const cat = MAZE_QUIZ_DATA.cats.find((c) => c.id === gate.catId) || MAZE_QUIZ_DATA.cats[0];
      gate.quiz = cat.items[Math.floor(Math.random() * cat.items.length)];
      for (let tries = 0; tries < 60; tries++) {
        const rx = 1 + Math.floor(Math.random() * (GW - 2));
        const ry = 1 + Math.floor(Math.random() * (GH - 2));
        if (w.grid[ry * GW + rx] !== 1 && Math.hypot(rx + 0.5 - w.px, ry + 0.5 - w.py) > 6) {
          gate.x = rx + 0.5;
          gate.y = ry + 0.5;
          break;
        }
      }
      if (w.hunter.active) {
        w.hunter.rageLeft = RAGE_SEC;
        playSting();
        w.toast = { text: `❌ 答错！门已传送移位，逮捕者进入 ${RAGE_SEC} 秒暴走追杀！`, until: w.elapsed + 4.5 };
      } else {
        w.toast = { text: '❌ 答错！可信度 -1，该知识门已换题并移往迷宫别处！', until: w.elapsed + 4 };
      }
      w.status = 'playing';
      setActiveGate(null);
      setSelectedOpt(null);
    }
  };

  // Keyboard & Pointer Lock listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === 'e' && worldRef.current.status === 'playing') {
        openNearestGate();
      }
      if (k === 'f' && worldRef.current.status === 'playing' && stageWrapRef.current) {
        if (!document.fullscreenElement) stageWrapRef.current.requestFullscreen().catch(() => {});
        else document.exitFullscreen().catch(() => {});
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    const onLockChange = () => {
      setLocked(document.pointerLockElement === canvasRef.current);
    };
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === canvasRef.current && worldRef.current.status === 'playing') {
        const clampedDx = Math.max(-55, Math.min(55, e.movementX));
        worldRef.current.pa += clampedDx * 0.0010 * sensRef.current;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('pointerlockchange', onLockChange);
    window.addEventListener('mousemove', onMouseMove);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('pointerlockchange', onLockChange);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [openNearestGate]);

  // Main 60fps Game Loop + DDA 3D Raycaster + Minimap
  useEffect(() => {
    const canvas = canvasRef.current;
    const mini = miniRef.current;
    if (!canvas || !mini) return;
    const ctx = canvas.getContext('2d');
    const mctx = mini.getContext('2d');
    if (!ctx || !mctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let hudTimer = 0;

    const zbuf = new Float32Array(RAYS);

    const canWalk = (grid: Uint8Array, x: number, y: number) => {
      const r = 0.22;
      const pts = [
        [x - r, y - r],
        [x + r, y - r],
        [x - r, y + r],
        [x + r, y + r],
      ];
      for (const [px, py] of pts) {
        const gx = Math.floor(px);
        const gy = Math.floor(py);
        if (gx < 0 || gy < 0 || gx >= GW || gy >= GH || grid[gy * GW + gx] === 1) return false;
      }
      return true;
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const w = worldRef.current;
      const cfg = DIFFS[diffRef.current];

      // 1. Update Simulation when playing
      if (w.status === 'playing') {
        w.elapsed += dt;
        const keys = keysRef.current;

        // Turning via keyboard arrows or Q/R (scaled smoothly with sensitivity)
        const turnSpeed = 1.45 * Math.min(1.5, Math.max(0.5, sensRef.current));
        if (keys['arrowleft'] || keys['q']) w.pa -= turnSpeed * dt;
        if (keys['arrowright']) w.pa += turnSpeed * dt;

        // Movement via WASD / Up-Down
        let mx = 0;
        let my = 0;
        const cos = Math.cos(w.pa);
        const sin = Math.sin(w.pa);
        if (keys['w'] || keys['arrowup']) {
          mx += cos;
          my += sin;
        }
        if (keys['s'] || keys['arrowdown']) {
          mx -= cos;
          my -= sin;
        }
        if (keys['a']) {
          mx += sin;
          my -= cos;
        }
        if (keys['d']) {
          mx -= sin;
          my += cos;
        }
        const mlen = Math.hypot(mx, my);
        if (mlen > 0.01) {
          const nx = w.px + (mx / mlen) * PLAYER_SPEED * dt;
          const ny = w.py + (my / mlen) * PLAYER_SPEED * dt;
          if (canWalk(w.grid, nx, w.py)) w.px = nx;
          if (canWalk(w.grid, w.px, ny)) w.py = ny;
        }

        // Mark visited cells (3x3 radius around player)
        const pgx = Math.floor(w.px);
        const pgy = Math.floor(w.py);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const vx = pgx + dx;
            const vy = pgy + dy;
            if (vx >= 0 && vy >= 0 && vx < GW && vy < GH && w.grid[vy * GW + vx] !== 1) {
              w.visited[vy * GW + vx] = 1;
            }
          }
        }

        // Check nearest unpassed gate
        let nearGate: GateEntity | null = null;
        let nearDist = 1.45;
        for (const g of w.gates) {
          if (g.passed) continue;
          const d = Math.hypot(g.x - w.px, g.y - w.py);
          if (d < nearDist) {
            nearDist = d;
            nearGate = g;
          }
        }
        w.nearGateId = nearGate ? nearGate.id : null;

        // Check Exit escape!
        if (w.exit.active && Math.hypot(w.exit.x - w.px, w.exit.y - w.py) < 0.85) {
          w.status = 'won';
          museumAudio.stamp();
          if (document.pointerLockElement) document.exitPointerLock();
          try {
            const prevBest = Number(localStorage.getItem(BEST_KEY) || '0');
            if (!prevBest || w.elapsed < prevBest) {
              localStorage.setItem(BEST_KEY, String(Math.round(w.elapsed)));
            }
          } catch {
            // ignore
          }
        }

        // Pursuer activation & BFS chase
        if (!w.hunter.active && w.elapsed >= cfg.huntAt) {
          w.hunter.active = true;
          playSting();
          w.toast = { text: '🚨 警报：指标塔逮捕者已入塔！听心跳辨方位，利用大厅绕开它！', until: w.elapsed + 5 };
        }

        if (w.hunter.active) {
          if (w.hunter.rageLeft > 0) w.hunter.rageLeft = Math.max(0, w.hunter.rageLeft - dt);
          w.hunter.bfsTimer -= dt;
          if (w.hunter.bfsTimer <= 0 || !w.hunter.distMap) {
            w.hunter.distMap = bfsFrom(w.grid, pgx, pgy);
            w.hunter.bfsTimer = 0.25;
          }
          const hgx = Math.floor(w.hunter.x);
          const hgy = Math.floor(w.hunter.y);
          let tx = w.px;
          let ty = w.py;
          const dm = w.hunter.distMap;
          if (dm && hgx >= 0 && hgy >= 0 && hgx < GW && hgy < GH) {
            let bestVal = dm[hgy * GW + hgx];
            if (bestVal < 0) bestVal = 9999;
            const dirs = [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ];
            for (const [dx, dy] of dirs) {
              const nx = hgx + dx;
              const ny = hgy + dy;
              if (nx > 0 && ny > 0 && nx < GW - 1 && ny < GH - 1) {
                const v = dm[ny * GW + nx];
                if (v >= 0 && v < bestVal) {
                  bestVal = v;
                  tx = nx + 0.5;
                  ty = ny + 0.5;
                }
              }
            }
          }
          const hdx = tx - w.hunter.x;
          const hdy = ty - w.hunter.y;
          const hlen = Math.hypot(hdx, hdy);
          const spd = w.hunter.rageLeft > 0 ? cfg.rageSpeed : cfg.huntSpeed;
          if (hlen > 0.01) {
            w.hunter.x += (hdx / hlen) * spd * dt;
            w.hunter.y += (hdy / hlen) * spd * dt;
          }
          const distToPlayer = Math.hypot(w.hunter.x - w.px, w.hunter.y - w.py);
          playHeartbeat(distToPlayer);
          if (distToPlayer < 0.58) {
            w.status = 'lost';
            w.lostReason = '已被逮捕者截获！记住：走廊里它必中，遇到追击立刻钻进开阔大厅绕柱摆脱！';
            museumAudio.alert();
            if (document.pointerLockElement) document.exitPointerLock();
          }
        }
      }

      // 2. === RENDER 3D DDA RAYCASTER (Warm Museum Vault Aesthetic) ===
      const halfH = CANVAS_H / 2;
      // Ceiling gradient (warm bronze-obsidian vault)
      const ceilGrad = ctx.createLinearGradient(0, 0, 0, halfH);
      ceilGrad.addColorStop(0, '#14100d');
      ceilGrad.addColorStop(1, '#261d17');
      ctx.fillStyle = ceilGrad;
      ctx.fillRect(0, 0, CANVAS_W, halfH);

      // Floor gradient (warm stone flagstones)
      const floorGrad = ctx.createLinearGradient(0, halfH, 0, CANVAS_H);
      floorGrad.addColorStop(0, '#221a14');
      floorGrad.addColorStop(1, '#3a2d22');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, halfH, CANVAS_W, halfH);

      const colW = CANVAS_W / RAYS;
      for (let i = 0; i < RAYS; i++) {
        const rayAngle = w.pa - FOV / 2 + (i / RAYS) * FOV;
        const rdx = Math.cos(rayAngle);
        const rdy = Math.sin(rayAngle);

        let mapX = Math.floor(w.px);
        let mapY = Math.floor(w.py);
        const deltaX = Math.abs(1 / (rdx || 1e-6));
        const deltaY = Math.abs(1 / (rdy || 1e-6));

        let stepX = 0;
        let stepY = 0;
        let sideX = 0;
        let sideY = 0;
        if (rdx < 0) {
          stepX = -1;
          sideX = (w.px - mapX) * deltaX;
        } else {
          stepX = 1;
          sideX = (mapX + 1 - w.px) * deltaX;
        }
        if (rdy < 0) {
          stepY = -1;
          sideY = (w.py - mapY) * deltaY;
        } else {
          stepY = 1;
          sideY = (mapY + 1 - w.py) * deltaY;
        }

        let side = 0;
        let hit = false;
        let steps = 0;
        while (!hit && steps < 42) {
          steps++;
          if (sideX < sideY) {
            sideX += deltaX;
            mapX += stepX;
            side = 0;
          } else {
            sideY += deltaY;
            mapY += stepY;
            side = 1;
          }
          if (mapX < 0 || mapY < 0 || mapX >= GW || mapY >= GH || w.grid[mapY * GW + mapX] === 1) {
            hit = true;
          }
        }

        const rawDist = side === 0 ? sideX - deltaX : sideY - deltaY;
        const perpDist = Math.max(0.08, rawDist * Math.cos(rayAngle - w.pa));
        zbuf[i] = perpDist;

        const wallH = Math.min(CANVAS_H * 1.4, CANVAS_H / perpDist);
        const wallY = halfH - wallH / 2;

        // Warm heritage stone wall shading + subtle brick edge highlights
        const wallHit = side === 0 ? w.py + rawDist * rdy : w.px + rawDist * rdx;
        const frac = wallHit - Math.floor(wallHit);
        const isTrim = frac < 0.04 || frac > 0.96;

        const fog = Math.max(0.14, Math.min(1, 1 - perpDist / 14));
        const shade = (side === 1 ? 0.78 : 1.0) * fog;
        const r = Math.round((isTrim ? 186 : 122) * shade);
        const g = Math.round((isTrim ? 142 : 95) * shade);
        const b = Math.round((isTrim ? 82 : 74) * shade);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(i * colW, wallY, colW + 0.6, wallH);
      }

      // 3. Draw Billboards (8 Gilded Knowledge Gates, Jade Exit, Crimson Pursuer)
      type Sprite = { x: number; y: number; dist: number; kind: 'gate' | 'exit' | 'hunter'; label?: string };
      const sprites: Sprite[] = [];
      for (const g of w.gates) {
        if (!g.passed) {
          sprites.push({
            x: g.x,
            y: g.y,
            dist: Math.hypot(g.x - w.px, g.y - w.py),
            kind: 'gate',
            label: `0${g.id}`,
          });
        }
      }
      if (w.exit.active) {
        sprites.push({
          x: w.exit.x,
          y: w.exit.y,
          dist: Math.hypot(w.exit.x - w.px, w.exit.y - w.py),
          kind: 'exit',
        });
      }
      if (w.hunter.active) {
        sprites.push({
          x: w.hunter.x,
          y: w.hunter.y,
          dist: Math.hypot(w.hunter.x - w.px, w.hunter.y - w.py),
          kind: 'hunter',
        });
      }
      sprites.sort((a, b) => b.dist - a.dist);

      for (const sp of sprites) {
        if (sp.dist < 0.25 || sp.dist > 15) continue;
        let ang = Math.atan2(sp.y - w.py, sp.x - w.px) - w.pa;
        while (ang < -Math.PI) ang += Math.PI * 2;
        while (ang > Math.PI) ang -= Math.PI * 2;
        if (Math.abs(ang) > FOV * 0.7) continue;

        const screenX = (0.5 + ang / FOV) * CANVAS_W;
        const size = Math.min(CANVAS_H * 0.92, (CANVAS_H * 0.85) / sp.dist);
        const rayIdx = Math.max(0, Math.min(RAYS - 1, Math.floor((screenX / CANVAS_W) * RAYS)));
        if (sp.dist > zbuf[rayIdx] + 0.15) continue;

        const topY = halfH - size * 0.45 + Math.sin(now * 0.004) * 4;
        if (sp.kind === 'gate') {
          const wGate = size * 0.58;
          ctx.save();
          ctx.fillStyle = 'rgba(212, 168, 83, 0.22)';
          ctx.fillRect(screenX - wGate / 2 - 4, topY - 4, wGate + 8, size * 0.9 + 8);
          ctx.fillStyle = '#3b2418';
          ctx.strokeStyle = '#f2d57e';
          ctx.lineWidth = Math.max(1.5, 4 / sp.dist);
          ctx.fillRect(screenX - wGate / 2, topY, wGate, size * 0.9);
          ctx.strokeRect(screenX - wGate / 2, topY, wGate, size * 0.9);
          ctx.fillStyle = '#fde68a';
          ctx.font = `800 ${Math.max(10, Math.floor(size * 0.18))}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.fillText(sp.label || '', screenX, topY + size * 0.48);
          ctx.restore();
        } else if (sp.kind === 'exit') {
          ctx.save();
          const rad = size * 0.42;
          const grad = ctx.createRadialGradient(screenX, halfH, rad * 0.1, screenX, halfH, rad);
          grad.addColorStop(0, '#ecfdf5');
          grad.addColorStop(0.5, '#10b981');
          grad.addColorStop(1, 'rgba(16,185,129,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(screenX, halfH, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          // Crimson Pursuer Silhouette
          ctx.save();
          const hW = size * 0.52;
          ctx.fillStyle = w.hunter.rageLeft > 0 ? '#7f1d1d' : '#271216';
          ctx.strokeStyle = w.hunter.rageLeft > 0 ? '#ff3b5c' : '#ef4444';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(screenX - hW / 2, topY, hW, size * 0.92, hW * 0.3);
          ctx.fill();
          ctx.stroke();
          // Glowing red optic visor
          ctx.fillStyle = '#ff2a4b';
          ctx.fillRect(screenX - hW * 0.32, topY + size * 0.24, hW * 0.64, Math.max(4, size * 0.08));
          ctx.restore();
        }
      }

      // Rage red vignette
      if (w.hunter.rageLeft > 0) {
        const pulse = 0.18 + Math.sin(now * 0.015) * 0.08;
        ctx.strokeStyle = `rgba(225, 29, 72, ${pulse + 0.3})`;
        ctx.lineWidth = 18;
        ctx.strokeRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Center crosshair
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2 - 7, halfH);
      ctx.lineTo(CANVAS_W / 2 + 7, halfH);
      ctx.moveTo(CANVAS_W / 2, halfH - 7);
      ctx.lineTo(CANVAS_W / 2, halfH + 7);
      ctx.stroke();

      // Toast banner on canvas
      if (w.toast && w.elapsed < w.toast.until) {
        ctx.save();
        ctx.fillStyle = 'rgba(24, 16, 12, 0.84)';
        ctx.fillRect(CANVAS_W / 2 - 280, 18, 560, 34);
        ctx.strokeStyle = '#d4a853';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(CANVAS_W / 2 - 280, 18, 560, 34);
        ctx.fillStyle = '#fef3c7';
        ctx.font = '700 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(w.toast.text, CANVAS_W / 2, 40);
        ctx.restore();
      }

      // 4. === RENDER EXPLORED-FOG TRAIL MINIMAP ===
      const mw = mini.width;
      const mh = mini.height;
      const cell = mw / GW;
      mctx.fillStyle = '#14100d';
      mctx.fillRect(0, 0, mw, mh);

      for (let y = 0; y < GH; y++) {
        for (let x = 0; x < GW; x++) {
          if (!w.visited[y * GW + x]) continue;
          mctx.fillStyle = w.grid[y * GW + x] === 2 ? 'rgba(212,168,83,0.48)' : 'rgba(212,168,83,0.24)';
          mctx.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5);
        }
      }

      // Show discovered gates or pulsing exit
      for (const g of w.gates) {
        if (g.passed) continue;
        if (w.visited[Math.floor(g.y) * GW + Math.floor(g.x)] || Math.hypot(g.x - w.px, g.y - w.py) < 5) {
          mctx.fillStyle = '#fbbf24';
          mctx.beginPath();
          mctx.arc(g.x * cell, g.y * cell, 3, 0, Math.PI * 2);
          mctx.fill();
        }
      }
      if (w.exit.active) {
        mctx.fillStyle = '#10b981';
        mctx.beginPath();
        mctx.arc(w.exit.x * cell, w.exit.y * cell, 4, 0, Math.PI * 2);
        mctx.fill();
      }
      if (w.hunter.active && Math.hypot(w.hunter.x - w.px, w.hunter.y - w.py) < 9) {
        mctx.fillStyle = '#ef4444';
        mctx.beginPath();
        mctx.arc(w.hunter.x * cell, w.hunter.y * cell, 3.6, 0, Math.PI * 2);
        mctx.fill();
      }
      // Player dot + heading line
      mctx.fillStyle = '#fff8ee';
      mctx.beginPath();
      mctx.arc(w.px * cell, w.py * cell, 3.2, 0, Math.PI * 2);
      mctx.fill();
      mctx.strokeStyle = '#fbbf24';
      mctx.lineWidth = 1.6;
      mctx.beginPath();
      mctx.moveTo(w.px * cell, w.py * cell);
      mctx.lineTo((w.px + Math.cos(w.pa) * 2.2) * cell, (w.py + Math.sin(w.pa) * 2.2) * cell);
      mctx.stroke();

      // Sync React HUD at ~5Hz
      hudTimer += dt;
      if (hudTimer >= 0.18) {
        hudTimer = 0;
        const ng = w.nearGateId != null ? w.gates.find((g) => g.id === w.nearGateId) : null;
        setHud({
          life: w.life,
          passed: w.passedCount,
          elapsed: w.elapsed,
          huntIn: Math.max(0, Math.ceil(cfg.huntAt - w.elapsed)),
          huntActive: w.hunter.active,
          rageLeft: Math.ceil(w.hunter.rageLeft),
          status: w.status,
          lostReason: w.lostReason,
          nearGateName: ng ? `知识门 0${ng.id} · ${ng.catName}` : null,
          exitActive: w.exit.active,
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [playHeartbeat, playSting]);

  const holdKey = (k: string, down: boolean) => {
    keysRef.current[k] = down;
  };

  return (
    <div className="museum-container" style={{ maxWidth: 1120, paddingBottom: 80 }}>
      {/* Top Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn-glass"
            style={{ padding: '7px 14px', fontSize: 13 }}
            onClick={() => {
              museumAudio.click();
              onBackToCloud();
            }}
          >
            <ArrowLeft size={15} /> 返回云游戏大厅
          </button>
          <button
            className="nav-pill"
            onClick={() => {
              museumAudio.click();
              onBackToAtrium();
            }}
          >
            三维大厅
          </button>
        </div>

        {/* Live Telemetry HUD */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              padding: '4px 10px',
              borderRadius: 999,
              background: 'var(--stage-danger-bg)',
              border: '1px solid var(--stage-danger-border)',
            }}
          >
            {Array.from({ length: DIFFS[diff].lifeMax }).map((_, i) => (
              <Heart key={i} size={13} fill={i < hud.life ? '#e11d48' : 'transparent'} color={i < hud.life ? '#e11d48' : 'rgba(148,163,184,0.4)'} />
            ))}
          </span>

          <span className="stamp-seal">
            知识门 {hud.passed} / {DOOR_N}
          </span>

          <span className="font-mono" style={{ fontSize: 12.5, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', color: 'var(--stage-ink)' }}>
            ⏱ {fmtClock(hud.elapsed)}
          </span>

          <span
            className="font-mono"
            style={{
              fontSize: 12,
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 999,
              background: hud.rageLeft > 0 ? '#dc2626' : hud.huntActive ? 'var(--stage-danger-bg)' : 'var(--stage-warn-bg)',
              color: hud.rageLeft > 0 ? '#fff' : hud.huntActive ? 'var(--stage-danger-ink)' : 'var(--stage-warn-ink)',
              border: '1px solid var(--stage-danger-border)',
            }}
          >
            {hud.rageLeft > 0 ? `🔥 暴走 ${hud.rageLeft}s` : hud.huntActive ? '🚨 逮捕者追击中' : `追捕倒计时 ${hud.huntIn}s`}
          </span>

          <button className="nav-pill" style={{ padding: '5px 9px' }} onClick={() => setMuted((m) => !m)} title="静音/开启心跳音效">
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
          <button
            className="nav-pill"
            style={{ padding: '5px 9px' }}
            title="全屏 (F)"
            onClick={() => stageWrapRef.current?.requestFullscreen().catch(() => {})}
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </div>

      {/* Main 3D Stage Container */}
      <div
        ref={stageWrapRef}
        className="vitrine-panel"
        style={{
          position: 'relative',
          padding: 0,
          overflow: 'hidden',
          background: '#14100d',
          borderColor: hud.rageLeft > 0 ? '#e11d48' : 'var(--border-brass)',
        }}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={() => {
            if (worldRef.current.status === 'playing' && !locked) {
              canvasRef.current?.requestPointerLock?.();
            }
          }}
          onMouseDown={(e) => {
            if (worldRef.current.status === 'playing' && !locked) {
              dragRef.current = { active: true, lastX: e.clientX };
            }
          }}
          onMouseMove={(e) => {
            if (dragRef.current.active && !locked && worldRef.current.status === 'playing') {
              const dx = Math.max(-60, Math.min(60, e.clientX - dragRef.current.lastX));
              dragRef.current.lastX = e.clientX;
              worldRef.current.pa += dx * 0.0032 * sensRef.current;
            }
          }}
          onMouseUp={() => {
            dragRef.current.active = false;
          }}
          onMouseLeave={() => {
            dragRef.current.active = false;
          }}
          style={{ width: '100%', aspectRatio: `${CANVAS_W} / ${CANVAS_H}`, display: 'block', cursor: locked ? 'none' : 'grab' }}
        />

        {/* Top-Right Explored-Fog Minimap */}
        <div
          style={{
            position: 'absolute',
            right: 14,
            top: 14,
            padding: 6,
            borderRadius: 12,
            background: 'rgba(18, 13, 10, 0.85)',
            border: '1px solid rgba(212, 168, 83, 0.5)',
          }}
        >
          <div style={{ fontSize: 10, color: '#f2d57e', fontWeight: 700, textAlign: 'center', marginBottom: 4 }}>
            足迹迷雾雷达
          </div>
          <canvas ref={miniRef} width={144} height={144} style={{ display: 'block', borderRadius: 6 }} />
        </div>

        {/* Near-Gate Action Prompt */}
        {hud.status === 'playing' && hud.nearGateName && (
          <button
            onClick={openNearestGate}
            className="btn-brass"
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 22,
              transform: 'translateX(-50%)',
              padding: '10px 22px',
              fontSize: 14.5,
              boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
            }}
          >
            <DoorOpen size={16} /> 按 E 开启「{hud.nearGateName}」
          </button>
        )}

        {/* Start Overlay — Clean Difficulty Selector, ZERO Intro Characters! */}
        {hud.status === 'ready' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(18, 13, 10, 0.86)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
            }}
          >
            <div
              style={{
                maxWidth: 640,
                width: '100%',
                padding: 26,
                borderRadius: 18,
                background: 'var(--stage-panel)',
                border: '2px solid var(--border-brass)',
                color: 'var(--stage-ink)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#7d352b', letterSpacing: '0.16em' }}>
                CLOUD GAME FLAGSHIP · 指标塔 3D 迷宫
              </div>
              <h2 className="font-serif" style={{ margin: '6px 0 8px', fontSize: 26 }}>
                破解八道 AI 判据知识门，逃离逮捕者追击
              </h2>
              <p style={{ margin: '0 0 18px', fontSize: 13.5, color: 'var(--stage-sub)', lineHeight: 1.65 }}>
                内置 <strong>304 道 AI 失效与指标判据题库</strong>。用 <kbd>W A S D</kbd> 移动，<strong>点击画布锁鼠标 / 拖拽画面 / 左右方向键</strong>均可丝滑转身，靠近鎏金门按 <kbd>E</kbd> 答题。八门全破即可点亮翠玉出口！
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginBottom: 20 }}>
                {(['explore', 'standard', 'hard'] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      museumAudio.click();
                      setDiff(d);
                    }}
                    style={{
                      padding: '11px 12px',
                      borderRadius: 12,
                      cursor: 'pointer',
                      textAlign: 'left',
                      background: diff === d ? 'var(--stage-warn-bg)' : 'var(--stage-panel-alt)',
                      border: `2px solid ${diff === d ? '#7d352b' : 'var(--stage-border)'}`,
                      color: 'var(--stage-ink)',
                    }}
                  >
                    <div style={{ fontSize: 13.5, fontWeight: 800 }}>{DIFFS[d].label}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--stage-sub)', marginTop: 3 }}>{DIFFS[d].desc}</div>
                  </button>
                ))}
              </div>

              <button
                className="btn-brass"
                style={{ padding: '12px 32px', fontSize: 15.5 }}
                onClick={() => startNewRun(diff, true)}
              >
                <Compass size={17} /> 立即步入指标塔 3D 迷宫
              </button>
            </div>
          </div>
        )}

        {/* Warm Parchment Quiz Modal */}
        {hud.status === 'quiz' && activeGate && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(18, 13, 10, 0.78)',
              backdropFilter: 'blur(5px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
              zIndex: 20,
            }}
          >
            <div
              style={{
                maxWidth: 620,
                width: '100%',
                padding: 24,
                borderRadius: 18,
                background: 'var(--stage-panel)',
                border: '2px solid var(--border-brass)',
                color: 'var(--stage-ink)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: '#7d352b' }}>
                  GATE 0{activeGate.id} · {activeGate.catName}判据（答题时追捕者静止）
                </span>
                <span className="font-mono" style={{ fontSize: 11.5, color: 'var(--stage-sub)' }}>
                  剩余可信度 {hud.life}
                </span>
              </div>

              <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.65, marginBottom: 14 }}>
                {activeGate.quiz.q}
              </div>

              <div style={{ display: 'grid', gap: 9, marginBottom: 16 }}>
                {activeGate.quiz.o.map((opt, idx) => {
                  const isSel = selectedOpt === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        museumAudio.click();
                        setSelectedOpt(idx);
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '11px 14px',
                        borderRadius: 11,
                        cursor: 'pointer',
                        fontSize: 13.8,
                        lineHeight: 1.5,
                        background: isSel ? 'var(--stage-warn-bg)' : 'var(--stage-panel-alt)',
                        border: `2px solid ${isSel ? '#7d352b' : 'var(--stage-border)'}`,
                        color: 'var(--stage-ink)',
                        fontWeight: isSel ? 700 : 500,
                      }}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOpt != null && (
                <div style={{ padding: '9px 12px', borderRadius: 10, background: 'var(--stage-panel-alt)', fontSize: 12.5, color: 'var(--stage-sub)', marginBottom: 14 }}>
                  点击下方按钮提交判定：答对立刻破门，答错扣 1 点可信度并触发门移位与追捕暴走！
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  className="nav-pill"
                  onClick={() => {
                    worldRef.current.status = 'playing';
                    setActiveGate(null);
                    setSelectedOpt(null);
                  }}
                >
                  暂不开门，先溜
                </button>
                <button
                  className="btn-brass"
                  disabled={selectedOpt == null}
                  style={{ opacity: selectedOpt == null ? 0.5 : 1 }}
                  onClick={handleSubmitQuiz}
                >
                  提交判定 →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Win / Lose Overlay */}
        {(hud.status === 'won' || hud.status === 'lost') && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(18, 13, 10, 0.85)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
              zIndex: 25,
            }}
          >
            <div
              style={{
                maxWidth: 540,
                width: '100%',
                padding: 28,
                borderRadius: 18,
                background: 'var(--stage-panel)',
                border: `2px solid ${hud.status === 'won' ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`,
                textAlign: 'center',
                color: 'var(--stage-ink)',
              }}
            >
              {hud.status === 'won' ? (
                <Trophy size={44} color="#d97706" style={{ marginBottom: 10 }} />
              ) : (
                <ShieldAlert size={44} color="#dc2626" style={{ marginBottom: 10 }} />
              )}
              <h2 className="font-serif" style={{ margin: '0 0 8px', fontSize: 25 }}>
                {hud.status === 'won' ? '🎉 成功逃出指标塔！' : '🚨 逃生失败'}
              </h2>
              <p style={{ margin: '0 0 18px', fontSize: 14, color: 'var(--stage-sub)', lineHeight: 1.65 }}>
                {hud.status === 'won'
                  ? `你在 ${DIFFS[diff].label} 下破解全部 8 道 AI 判据知识门并甩开逮捕者，总用时 ${fmtClock(hud.elapsed)}！战绩已录入云游戏档案。`
                  : hud.lostReason}
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                <button className="btn-brass" onClick={() => startNewRun(diff, true)}>
                  <RotateCcw size={15} /> 重开一座新迷宫
                </button>
                <button className="btn-glass" onClick={onBackToCloud}>
                  返回云游戏大厅
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls Bar: Touch/Mouse D-Pad + Sensitivity + Quick Restart */}
      <div
        className="vitrine-panel"
        style={{
          marginTop: 14,
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {[
            { k: 'w', label: '▲ 前进(W)' },
            { k: 's', label: '▼ 后退(S)' },
            { k: 'arrowleft', label: '↺ 左转(←)' },
            { k: 'arrowright', label: '↻ 右转(→)' },
          ].map((b) => (
            <button
              key={b.k}
              className="nav-pill"
              onMouseDown={() => holdKey(b.k, true)}
              onMouseUp={() => holdKey(b.k, false)}
              onMouseLeave={() => holdKey(b.k, false)}
              onTouchStart={() => holdKey(b.k, true)}
              onTouchEnd={() => holdKey(b.k, false)}
            >
              {b.label}
            </button>
          ))}
          <button className="btn-brass" style={{ padding: '6px 14px', fontSize: 12.5 }} onClick={openNearestGate}>
            E 开门
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <label style={{ fontSize: 12, color: 'var(--stage-sub)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            转身灵敏度
            <input
              type="range"
              min={0.3}
              max={1.8}
              step={0.05}
              value={sens}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSens(v);
                try {
                  localStorage.setItem('trustlab.v20.maze_sens', String(v));
                } catch {
                  // ignore
                }
              }}
              style={{ width: 88, accentColor: '#7d352b' }}
            />
            <span className="font-mono">{sens.toFixed(2)}×</span>
          </label>
          <button className="nav-pill" onClick={() => startNewRun(diff, false)}>
            <Flame size={13} /> 切换难度 / 重开
          </button>
        </div>
      </div>
    </div>
  );
};
