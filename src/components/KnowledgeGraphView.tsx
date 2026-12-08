import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Lock,
  Network,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ExhibitId } from '../data/museumData';
import { KG_EDGES, KG_NODES, KgNode, KgNodeType, KgWing } from '../data/knowledgeGraphData';
import { museumAudio } from '../engines/audio';

interface KnowledgeGraphViewProps {
  stamped: Set<ExhibitId>;
  litNodeIds: Set<string>;
  onLightNode: (nodeId: string) => void;
  onBack: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
  onNavigateView: (view: 'literature' | 'vault' | 'rogue' | 'redpen' | 'courtroom') => void;
}

const TYPE_META: Record<KgNodeType, { label: string; color: string; r: number }> = {
  core: { label: '核心总纲', color: '#7d352b', r: 30 },
  exhibit: { label: '经典展馆', color: '#b45309', r: 22 },
  concept: { label: '失效机理', color: '#0369a1', r: 18 },
  method: { label: '验真铁律', color: '#047857', r: 18 },
  lab: { label: '科研专厅', color: '#6d28d9', r: 21 },
};

const WING_LABELS: { id: KgWing; label: string }[] = [
  { id: 'ALL', label: '全馆星图' },
  { id: 'A', label: 'A 生成幻觉' },
  { id: 'B', label: 'B 视觉伪造' },
  { id: 'C', label: 'C 公平目标' },
  { id: 'D', label: 'D 安全攻防' },
];

export const KnowledgeGraphView: React.FC<KnowledgeGraphViewProps> = ({
  stamped,
  litNodeIds,
  onLightNode,
  onBack,
  onJumpExhibit,
  onNavigateView,
}) => {
  const [selectedId, setSelectedId] = useState<string>('core');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [wingFilter, setWingFilter] = useState<KgWing>('ALL');
  const [litFilter, setLitFilter] = useState<'all' | 'lit' | 'unlit'>('all');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Compute effective lit set: core is always lit + stamped exhibits + persisted lit nodes
  const effectiveLit = useMemo(() => {
    const s = new Set<string>(['core']);
    litNodeIds.forEach((id) => s.add(id));
    KG_NODES.forEach((n) => {
      if (n.linkedExhibit && stamped.has(n.linkedExhibit)) {
        s.add(n.id);
      }
    });
    return s;
  }, [stamped, litNodeIds]);

  const nodeMap = useMemo(() => {
    const m = new Map<string, KgNode>();
    KG_NODES.forEach((n) => m.set(n.id, n));
    return m;
  }, []);

  const focusId = hoveredId || selectedId;
  const focusNeighbors = useMemo(() => {
    const set = new Set<string>([focusId]);
    KG_EDGES.forEach((e) => {
      if (e.from === focusId) set.add(e.to);
      if (e.to === focusId) set.add(e.from);
    });
    return set;
  }, [focusId]);

  const selectedNode = nodeMap.get(selectedId) || KG_NODES[0];
  const isSelectedLit = effectiveLit.has(selectedNode.id);

  const connectedItems = useMemo(() => {
    return KG_EDGES.filter((e) => e.from === selectedNode.id || e.to === selectedNode.id)
      .map((e) => {
        const otherId = e.from === selectedNode.id ? e.to : e.from;
        const other = nodeMap.get(otherId);
        return other ? { node: other, relation: e.relation, direction: e.from === selectedNode.id ? 'out' : 'in' } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [selectedNode, nodeMap]);

  const litCount = effectiveLit.size;
  const totalCount = KG_NODES.length;
  const pct = Math.round((litCount / totalCount) * 100);

  const rankTitle =
    pct >= 90
      ? '首席可信审计大师'
      : pct >= 60
      ? '博物通识官'
      : pct >= 30
      ? '脉络织识者'
      : '星图初探者';

  const selectNode = (id: string) => {
    museumAudio.click();
    setSelectedId(id);
    setQuizChoice(null);
    setQuizFeedback(null);
  };

  // Smart offline AI recommendation: pick an unlit node adjacent to an already-lit node
  const recommendNext = () => {
    museumAudio.chime();
    let candidate: KgNode | undefined;
    for (const e of KG_EDGES) {
      if (effectiveLit.has(e.from) && !effectiveLit.has(e.to)) {
        candidate = nodeMap.get(e.to);
        break;
      }
      if (effectiveLit.has(e.to) && !effectiveLit.has(e.from)) {
        candidate = nodeMap.get(e.from);
        break;
      }
    }
    if (!candidate) {
      candidate = KG_NODES.find((n) => !effectiveLit.has(n.id)) || KG_NODES[0];
    }
    setWingFilter('ALL');
    setLitFilter('all');
    selectNode(candidate.id);
  };

  const handleQuizAnswer = (idx: number) => {
    if (!selectedNode.quiz) return;
    setQuizChoice(idx);
    if (idx === selectedNode.quiz.answerIdx) {
      museumAudio.stamp();
      onLightNode(selectedNode.id);
      setQuizFeedback({ ok: true, text: `✨ 回答正确，节点已点亮！${selectedNode.quiz.explanation}` });
    } else {
      museumAudio.alert();
      setQuizFeedback({ ok: false, text: '还差一点点！再结合展馆里的核心原理思考一下，重新选择吧。' });
    }
  };

  const isNodeVisible = (n: KgNode) => {
    if (wingFilter !== 'ALL' && n.wing !== wingFilter && n.wing !== 'CORE') return false;
    const lit = effectiveLit.has(n.id);
    if (litFilter === 'lit' && !lit) return false;
    if (litFilter === 'unlit' && lit) return false;
    return true;
  };

  return (
    <div className="museum-container" style={{ maxWidth: 1320, paddingBottom: 84 }}>
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <button
          className="btn-glass"
          style={{ padding: '8px 15px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            onBack();
          }}
        >
          <ArrowLeft size={15} /> 返回博物馆大厅
        </button>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="btn-brass" style={{ padding: '7px 14px', fontSize: 12.5 }} onClick={recommendNext}>
            <Compass size={14} /> 织识推荐下一站
          </button>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {WING_LABELS.map((w) => (
              <button
                key={w.id}
                className={`nav-pill ${wingFilter === w.id ? 'active' : ''}`}
                style={{ padding: '5px 10px', fontSize: 12 }}
                onClick={() => {
                  museumAudio.click();
                  setWingFilter(w.id);
                }}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Header & Mastery Progress Banner */}
      <div className="vitrine-panel" style={{ padding: '18px 24px', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: '#7d352b', fontWeight: 700, letterSpacing: '0.1em', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Network size={14} /> KNOWLEDGE WEAVER · 织识 · 全馆 AI 失效知识星图
            </div>
            <h1 className="font-serif" style={{ margin: '4px 0 4px', fontSize: 23 }}>
              点亮你的 AI 失效认知版图
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--stage-sub)' }}>
              参观展馆盖章自动点亮对应节点，点击任意机理或铁律节点可通过<strong>微测验主动点亮</strong>！拖拽画布平移，点击节点追踪因果脉络。
            </p>
          </div>

          <div style={{ minWidth: 240, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, fontWeight: 700 }}>
              <span style={{ color: '#7d352b', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Award size={14} /> {rankTitle}
              </span>
              <span className="font-mono" style={{ color: 'var(--stage-ink)' }}>
                已点亮 {litCount} / {totalCount} ({pct}%)
              </span>
            </div>
            <div style={{ height: 9, borderRadius: 999, background: 'rgba(125,53,43,0.14)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #b45309, #7d352b)',
                  transition: 'width 0.35s ease',
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
              {([
                { id: 'all', label: '全部' },
                { id: 'lit', label: `✨ 已点亮 (${litCount})` },
                { id: 'unlit', label: `🌑 待点亮 (${totalCount - litCount})` },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setLitFilter(f.id)}
                  style={{
                    border: 'none',
                    background: litFilter === f.id ? '#7d352b' : 'var(--stage-panel-alt)',
                    color: litFilter === f.id ? '#fff8ee' : 'var(--stage-sub)',
                    borderRadius: 999,
                    padding: '2px 9px',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Split: Interactive Constellation Canvas + Right Node Inspector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.65fr) minmax(300px, 1fr)', gap: 18, alignItems: 'start' }}>
        {/* Left: Interactive SVG Knowledge Graph */}
        <div
          className="vitrine-panel"
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: 0,
            height: 600,
            background: 'radial-gradient(circle at 50% 50%, var(--stage-panel) 0%, var(--stage-panel-alt) 100%)',
            userSelect: 'none',
          }}
        >
          {/* Legend + Zoom Controls */}
          <div
            style={{
              position: 'absolute',
              left: 14,
              top: 12,
              zIndex: 10,
              display: 'flex',
              gap: 10,
              flexWrap: 'wrap',
              padding: '6px 12px',
              borderRadius: 999,
              background: 'var(--stage-panel)',
              border: '1px solid var(--stage-border)',
              fontSize: 11,
              color: 'var(--stage-sub)',
            }}
          >
            {Object.entries(TYPE_META).map(([k, v]) => (
              <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: v.color, display: 'inline-block' }} />
                {v.label}
              </span>
            ))}
          </div>

          <div style={{ position: 'absolute', right: 14, top: 12, zIndex: 10, display: 'flex', gap: 6 }}>
            <button
              className="nav-pill"
              style={{ padding: '5px 8px' }}
              title="放大"
              onClick={() => setZoom((z) => Math.min(1.65, +(z + 0.15).toFixed(2)))}
            >
              <ZoomIn size={14} />
            </button>
            <button
              className="nav-pill"
              style={{ padding: '5px 8px' }}
              title="缩小"
              onClick={() => setZoom((z) => Math.max(0.65, +(z - 0.15).toFixed(2)))}
            >
              <ZoomOut size={14} />
            </button>
            <button
              className="nav-pill"
              style={{ padding: '5px 8px' }}
              title="重置视角"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
            >
              <RotateCcw size={14} />
            </button>
          </div>

          <svg
            viewBox="0 0 1100 770"
            preserveAspectRatio="xMidYMid meet"
            style={{
              width: '100%',
              height: '100%',
              cursor: dragging ? 'grabbing' : 'grab',
              display: 'block',
            }}
            onMouseDown={(e) => {
              if ((e.target as Element).closest('[data-kg-node]')) return;
              setDragging({ startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y });
            }}
            onMouseMove={(e) => {
              if (!dragging) return;
              setPan({
                x: dragging.origX + (e.clientX - dragging.startX) / zoom,
                y: dragging.origY + (e.clientY - dragging.startY) / zoom,
              });
            }}
            onMouseUp={() => setDragging(null)}
            onMouseLeave={() => setDragging(null)}
          >
            <defs>
              <filter id="kg-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g transform={`translate(${550 + pan.x * zoom}, ${370 + pan.y * zoom}) scale(${zoom}) translate(-550, -370)`}>
              {/* Subtle Architectural Quadrant Rings & Labels */}
              <circle cx="550" cy="370" r="155" fill="none" stroke="rgba(168,122,36,0.14)" strokeDasharray="4 6" />
              <circle cx="550" cy="370" r="300" fill="none" stroke="rgba(168,122,36,0.11)" strokeDasharray="4 8" />
              <text x="64" y="72" fill="rgba(125,53,43,0.45)" fontSize="13" fontWeight="700">A 区 · 生成与认知幻觉</text>
              <text x="1036" y="72" textAnchor="end" fill="rgba(3,105,161,0.45)" fontSize="13" fontWeight="700">B 区 · 视觉伪造与欺骗</text>
              <text x="64" y="715" fill="rgba(180,83,9,0.45)" fontSize="13" fontWeight="700">C 区 · 公平偏见与目标失控</text>
              <text x="1036" y="715" textAnchor="end" fill="rgba(109,40,217,0.45)" fontSize="13" fontWeight="700">D 区 · 安全攻防与自主失控</text>

              {/* Edges */}
              {KG_EDGES.map((e, i) => {
                const a = nodeMap.get(e.from);
                const b = nodeMap.get(e.to);
                if (!a || !b) return null;
                if (!isNodeVisible(a) || !isNodeVisible(b)) return null;

                const bothLit = effectiveLit.has(a.id) && effectiveLit.has(b.id);
                const isFocusEdge = e.from === focusId || e.to === focusId;
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;

                return (
                  <g key={i} opacity={isFocusEdge ? 1 : bothLit ? 0.72 : 0.32}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={isFocusEdge ? '#b45309' : bothLit ? '#c69a47' : '#94a3b8'}
                      strokeWidth={isFocusEdge ? 2.6 : bothLit ? 1.8 : 1.1}
                      strokeDasharray={bothLit ? undefined : '5 4'}
                    />
                    {isFocusEdge && (
                      <g transform={`translate(${mx}, ${my})`}>
                        <rect x="-24" y="-9" width="48" height="18" rx="9" fill="#7d352b" />
                        <text y="3.5" textAnchor="middle" fill="#fff8ee" fontSize="9.5" fontWeight="700">
                          {e.relation}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {KG_NODES.map((n) => {
                if (!isNodeVisible(n)) return null;
                const meta = TYPE_META[n.type];
                const lit = effectiveLit.has(n.id);
                const isSelected = selectedId === n.id;
                const isNeighbor = focusNeighbors.has(n.id);
                const dimmed = hoveredId ? !isNeighbor : false;

                return (
                  <g
                    key={n.id}
                    data-kg-node="true"
                    transform={`translate(${n.x}, ${n.y})`}
                    style={{ cursor: 'pointer', transition: 'opacity 0.2s ease' }}
                    opacity={dimmed ? 0.28 : 1}
                    onMouseEnter={() => setHoveredId(n.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => selectNode(n.id)}
                  >
                    {/* Outer halo for selected or lit nodes */}
                    {(isSelected || lit) && (
                      <circle
                        r={meta.r + (isSelected ? 8 : 5)}
                        fill="none"
                        stroke={isSelected ? '#7d352b' : '#d4a853'}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                        strokeDasharray={isSelected ? undefined : '3 3'}
                        opacity={isSelected ? 0.9 : 0.65}
                      />
                    )}

                    {/* Main Node Disc */}
                    <circle
                      r={meta.r}
                      fill={lit ? meta.color : 'rgba(148, 163, 184, 0.25)'}
                      stroke={lit ? '#fef3c7' : 'rgba(100, 116, 139, 0.55)'}
                      strokeWidth={lit ? 2.4 : 1.5}
                      filter={lit ? 'url(#kg-glow)' : undefined}
                    />

                    {/* Inner status icon / glyph */}
                    <text
                      y="4"
                      textAnchor="middle"
                      fill={lit ? '#fff8ee' : '#64748b'}
                      fontSize={n.type === 'core' ? '14' : '11'}
                      fontWeight="800"
                    >
                      {n.type === 'core' ? '失' : lit ? '★' : '○'}
                    </text>

                    {/* Label pill below node */}
                    <g transform={`translate(0, ${meta.r + 14})`}>
                      <rect
                        x={-(n.shortLabel.length * 6 + 10)}
                        y="-10"
                        width={n.shortLabel.length * 12 + 20}
                        height="20"
                        rx="10"
                        fill={isSelected ? '#7d352b' : lit ? 'rgba(255, 250, 240, 0.94)' : 'rgba(241, 245, 249, 0.85)'}
                        stroke={isSelected ? '#f2d57e' : lit ? 'rgba(168,122,36,0.45)' : 'rgba(148,163,184,0.4)'}
                        strokeWidth="1"
                      />
                      <text
                        y="3.5"
                        textAnchor="middle"
                        fill={isSelected ? '#fff8ee' : lit ? '#1c1917' : '#475569'}
                        fontSize="11"
                        fontWeight={isSelected || lit ? '700' : '600'}
                      >
                        {n.shortLabel}
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Right: Node Knowledge Inspector & Mastery Lighting Panel */}
        <motion.div
          key={selectedNode.id}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          className="vitrine-panel"
          style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          {/* Badges */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span
              style={{
                padding: '3px 10px',
                borderRadius: 999,
                fontSize: 11.5,
                fontWeight: 700,
                background: `${TYPE_META[selectedNode.type].color}18`,
                color: TYPE_META[selectedNode.type].color,
                border: `1px solid ${TYPE_META[selectedNode.type].color}44`,
              }}
            >
              {TYPE_META[selectedNode.type].label} · {selectedNode.wing === 'CORE' ? '中枢' : `${selectedNode.wing}区`}
            </span>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 10px',
                borderRadius: 999,
                fontSize: 11.5,
                fontWeight: 700,
                background: isSelectedLit ? 'var(--stage-ok-bg)' : 'var(--stage-panel-alt)',
                color: isSelectedLit ? 'var(--stage-ok-ink)' : 'var(--stage-sub)',
                border: `1px solid ${isSelectedLit ? 'var(--stage-ok-border)' : 'var(--stage-border)'}`,
              }}
            >
              {isSelectedLit ? <><CheckCircle2 size={13} /> ✨ 已点亮</> : <><Lock size={12} /> 🌑 待点亮</>}
            </span>
          </div>

          <h2 className="font-serif" style={{ margin: 0, fontSize: 21, color: 'var(--stage-ink)' }}>
            {selectedNode.label}
          </h2>

          <p style={{ margin: 0, fontSize: 13.8, lineHeight: 1.7, color: 'var(--stage-sub)' }}>
            {selectedNode.summary}
          </p>

          <div
            style={{
              padding: '10px 13px',
              borderRadius: 12,
              background: 'var(--stage-warn-bg)',
              border: '1px solid var(--stage-warn-border)',
              fontSize: 12.8,
              color: 'var(--stage-warn-ink)',
              lineHeight: 1.55,
            }}
          >
            <strong>核心洞见：</strong>
            {selectedNode.keyTakeaway}
          </div>

          {/* Portal Actions to Visit & Light Up */}
          {selectedNode.linkedExhibit && (
            <button
              className="btn-brass"
              onClick={() => {
                museumAudio.chime();
                onJumpExhibit(selectedNode.linkedExhibit!);
              }}
            >
              <Sparkles size={15} /> {isSelectedLit ? '重温此展馆' : '步入展馆完成体验并点亮'} <ArrowRight size={15} />
            </button>
          )}

          {selectedNode.linkedView && (
            <button
              className="btn-brass"
              onClick={() => {
                museumAudio.chime();
                onLightNode(selectedNode.id);
                onNavigateView(selectedNode.linkedView!);
              }}
            >
              <Sparkles size={15} /> 前往此专厅深度探索并点亮 <ArrowRight size={15} />
            </button>
          )}

          {/* Inline 1-Question Active Recall Mastery Quiz for Concept / Method Nodes */}
          {selectedNode.quiz && (
            <div
              style={{
                padding: 14,
                borderRadius: 12,
                background: 'var(--stage-panel-alt)',
                border: '1px solid var(--stage-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 9,
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#7d352b' }}>
                {isSelectedLit ? '✓ 节点微测验已通过（可复测）' : '⚡ 答对一题 · 即刻点亮此知识节点'}
              </div>
              <div style={{ fontSize: 13.2, fontWeight: 600, color: 'var(--stage-ink)', lineHeight: 1.55 }}>
                {selectedNode.quiz.question}
              </div>
              <div style={{ display: 'grid', gap: 7 }}>
                {selectedNode.quiz.options.map((opt, idx) => {
                  const chosen = quizChoice === idx;
                  const correct = idx === selectedNode.quiz!.answerIdx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleQuizAnswer(idx)}
                      style={{
                        textAlign: 'left',
                        padding: '8px 11px',
                        borderRadius: 9,
                        cursor: 'pointer',
                        fontSize: 12.6,
                        lineHeight: 1.45,
                        background:
                          chosen && correct
                            ? 'var(--stage-ok-bg)'
                            : chosen && !correct
                            ? 'var(--stage-danger-bg)'
                            : 'var(--stage-panel)',
                        border: `1px solid ${
                          chosen && correct
                            ? 'var(--stage-ok-border)'
                            : chosen && !correct
                            ? 'var(--stage-danger-border)'
                            : 'var(--stage-border)'
                        }`,
                        color: 'var(--stage-ink)',
                      }}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  );
                })}
              </div>
              {quizFeedback && (
                <div
                  style={{
                    fontSize: 12.3,
                    lineHeight: 1.55,
                    fontWeight: 600,
                    color: quizFeedback.ok ? 'var(--stage-ok-ink)' : 'var(--stage-danger-ink)',
                  }}
                >
                  {quizFeedback.text}
                </div>
              )}
            </div>
          )}

          {/* Connected Causal Neighbors */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--stage-sub)', marginBottom: 8 }}>
              关联知识脉络（点击跳转聚焦）：
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {connectedItems.map(({ node, relation }) => {
                const lit = effectiveLit.has(node.id);
                return (
                  <button
                    key={node.id}
                    className="nav-pill"
                    style={{ padding: '4px 10px', fontSize: 11.8 }}
                    onClick={() => selectNode(node.id)}
                  >
                    <span style={{ opacity: 0.7 }}>{relation} ·</span>
                    <span>{lit ? '★ ' : '○ '}{node.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
