import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Eye,
  FileSearch,
  Gavel,
  KeyRound,
  Lock,
  MessageSquareWarning,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { MURDER_CASES, MurderCase } from '../data/murderMysteryData';
import type { ExhibitId } from '../data/museumData';
import { VisitorAccount, computeVisitorPerks } from '../data/visitorProfile';
import { museumAudio } from '../engines/audio';

interface MurderMysteryViewProps {
  visitor: VisitorAccount;
  onBack: () => void;
  onOpenExam: () => void;
  onOpenExhibit: (id: ExhibitId) => void;
}

type ActTab = 'brief' | 'investigate' | 'interrogate' | 'accuse' | 'ending';
type EndingKind = 'true' | 'normal' | 'wrong';

const STORAGE_CLEARED = 'trustlab.v20.murder_cleared';

function loadClearedCases(): Record<string, EndingKind> {
  try {
    const raw = localStorage.getItem(STORAGE_CLEARED);
    if (raw) return JSON.parse(raw) as Record<string, EndingKind>;
  } catch {
    // ignore
  }
  return {};
}

function saveClearedCase(caseId: string, ending: EndingKind) {
  try {
    const prev = loadClearedCases();
    const rank = { wrong: 0, normal: 1, true: 2 };
    if (!prev[caseId] || rank[ending] > rank[prev[caseId]]) {
      prev[caseId] = ending;
      localStorage.setItem(STORAGE_CLEARED, JSON.stringify(prev));
    }
  } catch {
    // ignore
  }
}

export const MurderMysteryView: React.FC<MurderMysteryViewProps> = ({
  visitor,
  onBack,
  onOpenExam,
  onOpenExhibit,
}) => {
  const perks = useMemo(() => computeVisitorPerks(visitor.nickname), [visitor.nickname]);
  const [clearedMap, setClearedMap] = useState<Record<string, EndingKind>>(() => loadClearedCases());

  const [activeCase, setActiveCase] = useState<MurderCase | null>(null);
  const [act, setAct] = useState<ActTab>('brief');
  const [ap, setAp] = useState<number>(10);
  const [foundClues, setFoundClues] = useState<Set<string>>(new Set());
  const [crackedSuspects, setCrackedSuspects] = useState<Set<string>>(new Set());
  const [selectedSuspectId, setSelectedSuspectId] = useState<string>('');
  const [presentClueId, setPresentClueId] = useState<string>('');
  const [interrogateFeedback, setInterrogateFeedback] = useState<string | null>(null);
  const [showInspectorHint, setShowInspectorHint] = useState<boolean>(false);

  // Accusation state
  const [accuseSuspect, setAccuseSuspect] = useState<string>('');
  const [accuseMech, setAccuseMech] = useState<string>('');
  const [accuseClues, setAccuseClues] = useState<string[]>([]);
  const [endingKind, setEndingKind] = useState<EndingKind | null>(null);

  const startCase = (c: MurderCase) => {
    museumAudio.chime();
    setActiveCase(c);
    setAct('brief');
    setAp(c.baseAp + perks.murderBonusAp);
    setFoundClues(new Set());
    setCrackedSuspects(new Set());
    setSelectedSuspectId(c.suspects[0].id);
    setPresentClueId('');
    setInterrogateFeedback(null);
    setShowInspectorHint(false);
    setAccuseSuspect('');
    setAccuseMech('');
    setAccuseClues([]);
    setEndingKind(null);
  };

  const handleSearchClue = (clueId: string, cost: number) => {
    if (foundClues.has(clueId)) return;
    if (ap < cost) {
      museumAudio.alert();
      return;
    }
    museumAudio.stamp();
    setAp((prev) => prev - cost);
    setFoundClues((prev) => {
      const next = new Set(prev);
      next.add(clueId);
      return next;
    });
  };

  const handleConfront = () => {
    if (!activeCase || !selectedSuspectId || !presentClueId) return;
    const suspect = activeCase.suspects.find((s) => s.id === selectedSuspectId);
    if (!suspect) return;

    if (crackedSuspects.has(suspect.id)) {
      setInterrogateFeedback('该嫌疑人的心理防线已被你彻底击破，核心供词已记录在案！');
      return;
    }

    if (suspect.weaknessClueId === presentClueId) {
      museumAudio.stamp();
      setCrackedSuspects((prev) => {
        const next = new Set(prev);
        next.add(suspect.id);
        return next;
      });
      const unlockedMsg = suspect.unlocksClueId
        ? ' ⚡ 击破防线并触发【隐藏支线现场】！快去「现场搜证」查看新解锁地点！'
        : '';
      setInterrogateFeedback(`💥 对质成功！${suspect.name}当场慌乱改口，核心红字证词已入库！${unlockedMsg}`);
    } else {
      if (ap <= 0) {
        museumAudio.alert();
        setInterrogateFeedback('❌ 证据不匹配，且行动点已耗尽！请直接前往「终审指凶」或重开本案。');
        return;
      }
      museumAudio.alert();
      setAp((prev) => Math.max(0, prev - 1));
      setInterrogateFeedback(`❌ 出示的证物未能戳中 ${suspect.name} 的破绽（扣除 1 AP）。请再对照其口供与线索细节！`);
    }
  };

  const toggleAccuseClue = (id: string) => {
    setAccuseClues((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleVerdict = () => {
    if (!activeCase || !accuseSuspect || !accuseMech || accuseClues.length < 2) {
      museumAudio.alert();
      return;
    }
    const sol = activeCase.solution;
    const culpritOk = accuseSuspect === sol.culpritId;
    const mechOk = accuseMech === sol.mechanismId;
    const keyHits = sol.keyClueIds.filter((k) => accuseClues.includes(k)).length;
    const hasHiddenBranch = foundClues.has(sol.hiddenAccompliceClueId);

    let result: EndingKind = 'wrong';
    if (culpritOk && mechOk && keyHits >= 1) {
      result = hasHiddenBranch ? 'true' : 'normal';
    }
    setEndingKind(result);
    saveClearedCase(activeCase.id, result);
    setClearedMap(loadClearedCases());
    if (result === 'true') museumAudio.stamp();
    else if (result === 'normal') museumAudio.chime();
    else museumAudio.alert();
    setAct('ending');
  };

  return (
    <div className="museum-container" style={{ maxWidth: 1180, paddingBottom: 80 }}>
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <button
          className="btn-glass"
          style={{ padding: '8px 15px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            if (!activeCase) onBack();
            else setActiveCase(null);
          }}
        >
          <ArrowLeft size={15} /> {activeCase ? '返回剧本杀选案大厅' : '返回云游戏专区'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="stamp-seal" style={{ fontSize: 12 }}>
            {visitor.avatar} 侦探：{visitor.nickname} {perks.titleLabel ? `· ${perks.titleLabel}` : ''}
          </span>
          {perks.murderBonusAp > 0 && (
            <span style={{ fontSize: 12, padding: '4px 10px', borderRadius: 999, background: 'rgba(5,150,105,0.14)', color: '#047857', fontWeight: 800 }}>
              ✓ 殿试进士特权：初始 +{perks.murderBonusAp} AP
            </span>
          )}
        </div>
      </div>

      {/* ================= CASE LOBBY ================= */}
      {!activeCase && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            className="vitrine-panel"
            style={{
              padding: '26px 30px',
              background: 'linear-gradient(135deg, #1b141a 0%, #341a23 55%, #161116 100%)',
              borderColor: 'rgba(242,213,126,0.65)',
              color: '#fff8ee',
            }}
          >
            <div className="font-mono" style={{ fontSize: 11.5, color: '#f2d57e', letterSpacing: '0.16em', marginBottom: 6 }}>
              CLOUD MURDER MYSTERY · AI 失效硬核推理剧本杀
            </div>
            <h1 className="font-serif" style={{ margin: '0 0 8px', fontSize: 30, fontWeight: 900 }}>
              《黑箱罗生门》· 三桩烧脑大案 × 十五人证词 × 多支线真结局
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: 'rgba(255,244,226,0.84)', maxWidth: 840, lineHeight: 1.7 }}>
              每一桩扑朔迷离的“AI 离奇事故”背后，都藏着精心掩盖的技术失效与人性动机。合理分配有限<strong>行动点（AP）</strong>搜证，携带关键物证与 5 位嫌疑人<strong>当面对质击破谎言</strong>，解锁隐藏支线，最后用<strong>真凶 + AI 失效机理 + 双铁证</strong>拍案结案！
            </p>
            {perks.murderBonusAp === 0 && (
              <div style={{ marginTop: 14 }}>
                <button
                  type="button"
                  onClick={onOpenExam}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    background: 'rgba(242,213,126,0.16)',
                    border: '1px solid rgba(242,213,126,0.5)',
                    color: '#fde68a',
                    fontSize: 12.2,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  💡 提示：前往大厅「科举殿试」考取 ≥80 分，即可解锁剧本杀初始 +2 AP 与总督察暗线提示特权 →
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 18 }}>
            {MURDER_CASES.map((c) => {
              const cleared = clearedMap[c.id];
              return (
                <motion.div
                  key={c.id}
                  whileHover={{ y: -4 }}
                  className="vitrine-panel"
                  style={{
                    padding: 22,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14,
                    borderTop: `4px solid ${c.accent}`,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span
                        style={{
                          fontSize: 11.5,
                          fontWeight: 800,
                          padding: '2px 9px',
                          borderRadius: 999,
                          background: `${c.accent}1a`,
                          color: c.accent,
                        }}
                      >
                        {c.code} · {c.difficulty}
                      </span>
                      {cleared && (
                        <span
                          style={{
                            fontSize: 11.5,
                            fontWeight: 800,
                            color: cleared === 'true' ? '#059669' : cleared === 'normal' ? '#b45309' : '#dc2626',
                          }}
                        >
                          {cleared === 'true' ? '🏆 已达成 S 真结局' : cleared === 'normal' ? '✓ 已通 A 普通结局' : '⚠ 曾触发冤案'}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif" style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 900 }}>
                      {c.title}
                    </h3>
                    <div style={{ fontSize: 12.2, color: c.accent, fontWeight: 700, marginBottom: 10 }}>{c.subtitle}</div>
                    <p style={{ margin: 0, fontSize: 13.2, color: 'var(--stage-sub)', lineHeight: 1.65 }}>
                      {c.prologue}
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 11.5, color: 'var(--text-muted)' }}>
                      <span>👥 5 位嫌疑人</span>
                      <span>·</span>
                      <span>🔎 {c.clues.length} 件证物（含 2 隐藏支线）</span>
                      <span>·</span>
                      <span>⚡ {c.baseAp + perks.murderBonusAp} AP</span>
                    </div>
                    <button
                      type="button"
                      className="btn-brass"
                      style={{ width: '100%', padding: '10px 16px' }}
                      onClick={() => startCase(c)}
                    >
                      启封案宗 · 进入调查 <ArrowRight size={15} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= ACTIVE CASE DESK ================= */}
      {activeCase && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Case HUD & 5-Act Navigation */}
          <div
            className="vitrine-panel"
            style={{
              padding: '16px 22px',
              background: '#1f1619',
              borderColor: 'rgba(242,213,126,0.55)',
              color: '#fff8ee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 14,
            }}
          >
            <div>
              <div className="font-mono" style={{ fontSize: 11, color: '#f2d57e' }}>
                {activeCase.code} · {activeCase.subtitle}
              </div>
              <div className="font-serif" style={{ fontSize: 20, fontWeight: 900 }}>{activeCase.title}</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span
                className="font-mono"
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: ap > 2 ? 'rgba(242,213,126,0.2)' : 'rgba(239,68,68,0.28)',
                  border: `1px solid ${ap > 2 ? '#f2d57e' : '#f87171'}`,
                  color: ap > 2 ? '#fde68a' : '#fca5a5',
                  fontWeight: 900,
                  fontSize: 13,
                }}
              >
                ⚡ 剩余行动点：{ap} AP
              </span>
              <span className="font-mono" style={{ fontSize: 12.5, color: '#6ee7b7' }}>
                证物：{foundClues.size}/{activeCase.clues.length} · 破防：{crackedSuspects.size}/5
              </span>
              {perks.murderInspectorHint && (
                <button
                  type="button"
                  onClick={() => {
                    museumAudio.chime();
                    setShowInspectorHint((v) => !v);
                  }}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 999,
                    background: 'rgba(245,158,11,0.22)',
                    border: '1px solid #fbbf24',
                    color: '#fde68a',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Eye size={13} /> 总督察暗线提示
                </button>
              )}
            </div>
          </div>

          {showInspectorHint && (
            <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(245,158,11,0.14)', borderLeft: '4px solid #f59e0b', fontSize: 13.2, lineHeight: 1.65 }}>
              {activeCase.inspectorHint}
            </div>
          )}

          {/* Act Tabs */}
          {act !== 'ending' && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { id: 'brief' as ActTab, label: '第一幕 · 案情卷宗', icon: <FileSearch size={14} /> },
                { id: 'investigate' as ActTab, label: `第二幕 · 现场搜证 (${foundClues.size})`, icon: <Search size={14} /> },
                { id: 'interrogate' as ActTab, label: `第三幕 · 交叉对质 (${crackedSuspects.size}/5)`, icon: <Users size={14} /> },
                { id: 'accuse' as ActTab, label: '第四幕 · 终审指凶', icon: <Gavel size={14} /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`nav-pill ${act === tab.id ? 'active' : ''}`}
                  onClick={() => {
                    museumAudio.click();
                    setAct(tab.id);
                  }}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* ACT 1: BRIEF */}
          {act === 'brief' && (
            <div className="vitrine-panel" style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ fontSize: 15, lineHeight: 1.85 }}>{activeCase.prologue}</div>
              <div style={{ padding: '12px 16px', borderRadius: 10, background: 'var(--stage-warn-bg)', border: '1px solid var(--stage-warn-border)', fontSize: 13.5 }}>
                <strong>核心案情：</strong>{activeCase.victimOrIncident}
              </div>

              <div>
                <h3 className="font-serif" style={{ margin: '0 0 10px', fontSize: 17 }}>涉案 5 位嫌疑人名录</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
                  {activeCase.suspects.map((s) => (
                    <div key={s.id} style={{ padding: 12, borderRadius: 10, background: 'var(--stage-panel-alt)', border: '1px solid var(--border-subtle)' }}>
                      <div style={{ fontSize: 15, fontWeight: 800 }}>
                        {s.avatar} {s.name}
                      </div>
                      <div style={{ fontSize: 12, color: '#7d352b', fontWeight: 700, marginBottom: 4 }}>{s.role}</div>
                      <div style={{ fontSize: 12, color: 'var(--stage-sub)', lineHeight: 1.5 }}>{s.alibi}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn-brass" onClick={() => setAct('investigate')}>
                  进入第二幕 · 现场搜证 <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* ACT 2: INVESTIGATE + SIDE QUESTS */}
          {act === 'investigate' && (
            <div className="exhibit-split-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(260px, 0.75fr)', gap: 18, alignItems: 'start' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                {activeCase.clues.map((clue) => {
                  const unlocked = !clue.isHiddenBranch || (clue.unlockedBy ? crackedSuspects.has(clue.unlockedBy) : true);
                  const found = foundClues.has(clue.id);

                  return (
                    <div
                      key={clue.id}
                      className="vitrine-panel"
                      style={{
                        padding: 16,
                        opacity: unlocked ? 1 : 0.62,
                        borderLeft: `4px solid ${found ? '#059669' : clue.isHiddenBranch ? '#d97706' : '#7d352b'}`,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span style={{ fontSize: 11, fontWeight: 800, color: clue.isHiddenBranch ? '#b45309' : '#7d352b' }}>
                            📍 {clue.location}
                          </span>
                          <span className="font-mono" style={{ fontSize: 11, padding: '1px 7px', borderRadius: 999, background: 'rgba(125,53,43,0.1)' }}>
                            {clue.tag} · {clue.costAp} AP
                          </span>
                        </div>

                        {!unlocked ? (
                          <div style={{ fontSize: 12.8, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6, padding: '10px 0' }}>
                            <Lock size={14} /> 隐藏支线地点：需在「交叉对质」中用关键证物击破相关嫌疑人谎言后解锁！
                          </div>
                        ) : found ? (
                          <>
                            <div style={{ fontWeight: 900, fontSize: 14.5, marginBottom: 4, color: '#047857' }}>
                              ✓ {clue.name}
                            </div>
                            <div style={{ fontSize: 12.8, lineHeight: 1.6, marginBottom: 6 }}>{clue.summary}</div>
                            <div style={{ fontSize: 12, color: 'var(--stage-sub)', background: 'var(--stage-panel-alt)', padding: '7px 9px', borderRadius: 6, lineHeight: 1.55 }}>
                              <strong>法证深挖：</strong>{clue.forensicDetail}
                            </div>
                          </>
                        ) : (
                          <>
                            <div style={{ fontWeight: 800, fontSize: 14.5, marginBottom: 4 }}>
                              {clue.branchTitle || `待勘查现场：${clue.location}`}
                            </div>
                            <div style={{ fontSize: 12.4, color: 'var(--text-muted)' }}>
                              消耗 {clue.costAp} AP 搜查此处，提取关键物证或系统日志。
                            </div>
                          </>
                        )}
                      </div>

                      {unlocked && !found && (
                        <button
                          type="button"
                          className="btn-brass"
                          disabled={ap < clue.costAp}
                          style={{ width: '100%', padding: '8px 12px', fontSize: 12.5, opacity: ap < clue.costAp ? 0.45 : 1 }}
                          onClick={() => handleSearchClue(clue.id, clue.costAp)}
                        >
                          <Search size={13} /> 消耗 {clue.costAp} AP 搜证
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Right: Side Quests Tracker */}
              <div className="vitrine-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="font-serif" style={{ fontSize: 16.5, fontWeight: 900, color: '#7d352b', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Compass size={16} /> 隐藏支线任务追踪
                </div>
                {activeCase.sideQuests.map((sq) => {
                  const done = sq.requiredClueIds.every((id) => foundClues.has(id));
                  return (
                    <div
                      key={sq.id}
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        background: done ? 'rgba(5,150,105,0.1)' : 'var(--stage-panel-alt)',
                        border: `1px solid ${done ? '#34d399' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <div style={{ fontSize: 13.2, fontWeight: 800, color: done ? '#047857' : 'var(--stage-ink)' }}>
                        {done ? '✓ ' : '○ '}{sq.title}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--stage-sub)', marginTop: 4, lineHeight: 1.55 }}>{sq.desc}</div>
                      {done && <div style={{ fontSize: 11.8, color: '#059669', fontWeight: 700, marginTop: 5 }}>🎉 {sq.rewardNote}</div>}
                    </div>
                  );
                })}

                <button type="button" className="btn-brass" onClick={() => setAct('interrogate')}>
                  前往第三幕 · 证物对质 <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* ACT 3: INTERROGATE & CONFRONT */}
          {act === 'interrogate' && (
            <div className="exhibit-split-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 0.72fr) minmax(0, 1.35fr)', gap: 18, alignItems: 'start' }}>
              {/* Suspects List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {activeCase.suspects.map((s) => {
                  const active = selectedSuspectId === s.id;
                  const cracked = crackedSuspects.has(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        museumAudio.click();
                        setSelectedSuspectId(s.id);
                        setInterrogateFeedback(null);
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 10,
                        background: active ? '#7d352b' : 'var(--stage-panel)',
                        border: `1px solid ${active ? '#f2d57e' : cracked ? '#059669' : 'var(--border-subtle)'}`,
                        color: active ? '#fff8ee' : 'var(--stage-ink)',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 800, fontSize: 14 }}>
                          {s.avatar} {s.name}
                        </span>
                        {cracked && (
                          <span style={{ fontSize: 11, color: active ? '#fde68a' : '#059669', fontWeight: 800 }}>
                            已破防
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11.8, opacity: 0.78, marginTop: 2 }}>{s.role}</div>
                    </button>
                  );
                })}
              </div>

              {/* Interrogation Desk */}
              {(() => {
                const s = activeCase.suspects.find((x) => x.id === selectedSuspectId) ?? activeCase.suspects[0];
                const cracked = crackedSuspects.has(s.id);
                const myClues = activeCase.clues.filter((c) => foundClues.has(c.id));
                return (
                  <div className="vitrine-panel" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 15 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <div>
                        <div className="font-serif" style={{ fontSize: 22, fontWeight: 900 }}>
                          {s.avatar} {s.name} · <span style={{ fontSize: 15, color: '#7d352b' }}>{s.role}</span>
                        </div>
                        <div style={{ fontSize: 12.4, color: 'var(--text-muted)', marginTop: 3 }}>
                          不在场证明：{s.alibi}
                        </div>
                      </div>
                      <span className="stamp-seal" style={{ fontSize: 11.5 }}>
                        {cracked ? '💥 心理防线已击破' : '🛡️ 防线稳固（需出示关键证物）'}
                      </span>
                    </div>

                    <div style={{ padding: '14px 16px', borderRadius: 10, background: 'var(--stage-panel-alt)', borderLeft: '4px solid #7d352b', fontSize: 14, lineHeight: 1.7 }}>
                      <div style={{ fontSize: 11.5, fontWeight: 800, color: '#7d352b', marginBottom: 4 }}>表面口供：</div>
                      “{s.surfaceStatement}”
                    </div>

                    {cracked && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{ padding: '14px 16px', borderRadius: 10, background: 'rgba(220,38,38,0.08)', borderLeft: '4px solid #dc2626', fontSize: 14, lineHeight: 1.7 }}
                      >
                        <div style={{ fontSize: 11.5, fontWeight: 800, color: '#dc2626', marginBottom: 4 }}>
                          🔥 击破谎言后的真实红字证词：
                        </div>
                        “{s.crackedStatement}”
                      </motion.div>
                    )}

                    {/* Present Evidence Box */}
                    {!cracked && (
                      <div style={{ padding: 14, borderRadius: 10, background: 'var(--stage-panel-alt)', border: '1px solid var(--border-brass)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ fontSize: 13, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <MessageSquareWarning size={15} color="#7d352b" /> 选择一件已搜集证物，当面出示质询（猜错扣 1 AP，猜对 0 消耗！）
                        </div>
                        {myClues.length === 0 ? (
                          <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                            你尚未搜集任何证物，请先去「第二幕 · 现场搜证」！
                          </div>
                        ) : (
                          <>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              {myClues.map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => {
                                    museumAudio.click();
                                    setPresentClueId(c.id);
                                  }}
                                  className={`nav-pill ${presentClueId === c.id ? 'active' : ''}`}
                                  style={{ fontSize: 12 }}
                                >
                                  🔎 {c.name}
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              className="btn-brass"
                              disabled={!presentClueId}
                              onClick={handleConfront}
                              style={{ alignSelf: 'flex-start', opacity: presentClueId ? 1 : 0.45 }}
                            >
                              <ShieldAlert size={14} /> 当面出示此证物对质！
                            </button>
                          </>
                        )}
                      </div>
                    )}

                    {interrogateFeedback && (
                      <div
                        style={{
                          padding: '10px 14px',
                          borderRadius: 8,
                          fontSize: 13,
                          fontWeight: 700,
                          background: interrogateFeedback.startsWith('💥') ? 'rgba(5,150,105,0.12)' : 'rgba(220,38,38,0.1)',
                          color: interrogateFeedback.startsWith('💥') ? '#047857' : '#b91c1c',
                        }}
                      >
                        {interrogateFeedback}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* ACT 4: FINAL ACCUSATION */}
          {act === 'accuse' && (
            <div className="vitrine-panel" style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <h2 className="font-serif" style={{ margin: '0 0 6px', fontSize: 23, fontWeight: 900, color: '#7d352b' }}>
                  ⚖️ 终审指凶 · 提交你的完整推理证据链
                </h2>
                <p style={{ margin: 0, fontSize: 13.4, color: 'var(--stage-sub)' }}>
                  请锁定真正的幕后主谋、选择核心作案用 AI 失效机理，并从证物袋中提交 2 件关键铁证。若你已完成隐藏支线，将解锁 S 级终极真结局！
                </p>
              </div>

              {/* 1. Culprit */}
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 8 }}>1. 指认真凶（必选 1 人）：</div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {activeCase.suspects.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        museumAudio.click();
                        setAccuseSuspect(s.id);
                      }}
                      className={`nav-pill ${accuseSuspect === s.id ? 'active' : ''}`}
                      style={{ padding: '8px 14px', fontSize: 13 }}
                    >
                      {s.avatar} {s.name}（{s.role}）
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. AI Failure Mechanism */}
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 8 }}>2. 锁定核心 AI 失效作案机理（必选 1 项）：</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {activeCase.mechanismChoices.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        museumAudio.click();
                        setAccuseMech(m.id);
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '11px 14px',
                        borderRadius: 10,
                        background: accuseMech === m.id ? 'rgba(125,53,43,0.14)' : 'var(--stage-panel-alt)',
                        border: accuseMech === m.id ? '2px solid #7d352b' : '1px solid var(--border-subtle)',
                        color: 'var(--stage-ink)',
                        fontSize: 13.5,
                        fontWeight: accuseMech === m.id ? 800 : 500,
                        cursor: 'pointer',
                      }}
                    >
                      {accuseMech === m.id ? '● ' : '○ '}{m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Two Key Clues */}
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 8 }}>
                  3. 提交 2 件关键铁证（已选 {accuseClues.length} / 2）：
                </div>
                {foundClues.size < 2 ? (
                  <div style={{ fontSize: 13, color: '#dc2626', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle size={15} /> 你目前搜集的证物不足 2 件，请先回「第二幕 · 现场搜证」提取证物！
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {activeCase.clues
                      .filter((c) => foundClues.has(c.id))
                      .map((c) => {
                        const picked = accuseClues.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              museumAudio.click();
                              toggleAccuseClue(c.id);
                            }}
                            className={`nav-pill ${picked ? 'active' : ''}`}
                          >
                            <KeyRound size={12} /> {c.name}
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  className="btn-brass"
                  disabled={!accuseSuspect || !accuseMech || accuseClues.length < 2}
                  onClick={handleVerdict}
                  style={{
                    padding: '12px 28px',
                    fontSize: 15,
                    opacity: !accuseSuspect || !accuseMech || accuseClues.length < 2 ? 0.45 : 1,
                  }}
                >
                  <Gavel size={16} /> 拍案结案 · 宣判真相！
                </button>
              </div>
            </div>
          )}

          {/* ACT 5: ENDING & DEBRIEF */}
          {act === 'ending' && endingKind && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="vitrine-panel"
              style={{
                padding: '28px 32px',
                borderTop: `5px solid ${endingKind === 'true' ? '#059669' : endingKind === 'normal' ? '#d97706' : '#dc2626'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              {(() => {
                const ed =
                  endingKind === 'true'
                    ? activeCase.endings.trueEnding
                    : endingKind === 'normal'
                    ? activeCase.endings.normalEnding
                    : activeCase.endings.wrongEnding;
                return (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {endingKind === 'true' ? (
                        <Award size={28} color="#059669" />
                      ) : endingKind === 'normal' ? (
                        <CheckCircle2 size={28} color="#d97706" />
                      ) : (
                        <AlertTriangle size={28} color="#dc2626" />
                      )}
                      <h2 className="font-serif" style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>
                        {ed.title}
                      </h2>
                    </div>

                    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.85 }}>{ed.narrative}</p>

                    <div style={{ padding: '14px 18px', borderRadius: 10, background: 'rgba(180,83,9,0.1)', borderLeft: '4px solid #b45309', fontSize: 13.8, lineHeight: 1.7 }}>
                      <strong>🔍 本案 AI 失效防坑复盘：</strong>{ed.takeaway}
                    </div>

                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 6 }}>
                      {activeCase.relatedExhibits.map((exId) => (
                        <button
                          key={exId}
                          type="button"
                          className="nav-pill"
                          onClick={() => onOpenExhibit(exId)}
                        >
                          <Sparkles size={13} /> 步入 {exId.toUpperCase()} 展馆亲手复现原理
                        </button>
                      ))}
                      <button
                        type="button"
                        className="btn-brass"
                        onClick={() => startCase(activeCase)}
                      >
                        <RotateCcw size={14} /> 重审本案（探索其他结局）
                      </button>
                      <button
                        type="button"
                        className="btn-glass"
                        onClick={() => setActiveCase(null)}
                      >
                        返回选案大厅
                      </button>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};
