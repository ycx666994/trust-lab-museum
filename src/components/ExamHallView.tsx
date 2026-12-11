import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Crown,
  Download,
  Flame,
  RotateCcw,
  ScrollText,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { EXAM_PAPER_MAP, EXAM_PAPERS, ExamPaper } from '../data/examBankData';
import type { ExhibitId } from '../data/museumData';
import {
  ExamPaperId,
  ExamRecord,
  VisitorAccount,
  computeVisitorPerks,
  getLeaderboard,
  loadUserExamRecords,
  rankLabelByPosition,
  saveExamRecord,
  sortLeaderboard,
} from '../data/visitorProfile';
import { fetchCloudLeaderboard, reportLearningMetric, submitCloudExamScore } from '../engines/cloudApi';
import { recordLocalPostTest } from '../data/learningMetrics';
import { museumAudio } from '../engines/audio';

interface ExamHallViewProps {
  visitor: VisitorAccount;
  onOpenAuth: () => void;
  onBack: () => void;
  onOpenExhibit: (id: ExhibitId) => void;
  onOpenMurder: () => void;
  onExamCompleted: (paperId: ExamPaperId, score: number) => void;
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Render a high-res vermilion & gold Imperial Exam Scroll PNG via Canvas 2D */
function downloadImperialScroll(params: {
  nickname: string;
  avatar: string;
  paperTitle: string;
  score: number;
  durationSec: number;
  rankLabel: string;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm parchment + vermilion border
  const bg = ctx.createLinearGradient(0, 0, 1080, 680);
  bg.addColorStop(0, '#f8eedc');
  bg.addColorStop(0.5, '#f2e2c4');
  bg.addColorStop(1, '#e8d2ab');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 680);

  // Outer crimson & gold double frame
  ctx.strokeStyle = '#7d352b';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 1032, 632);
  ctx.strokeStyle = '#c59b38';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, 996, 596);

  // Top banner
  ctx.fillStyle = '#7d352b';
  ctx.fillRect(42, 42, 996, 104);
  ctx.fillStyle = '#f9e4b7';
  ctx.font = 'bold 42px "Noto Serif SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('AI 失效博物馆 · 科举殿试金榜帖', 540, 106);

  ctx.fillStyle = '#6b2c23';
  ctx.font = 'bold 26px "Noto Serif SC", Georgia, serif';
  ctx.fillText(`奉馆长鉴伪令 · 兹录考生【${params.avatar} ${params.nickname}】`, 540, 212);

  // Big Rank Title
  ctx.fillStyle = '#8b1e16';
  ctx.font = '900 76px "Noto Serif SC", Georgia, serif';
  ctx.fillText(`御赐功名 · ${params.rankLabel}`, 540, 314);

  // Score & Paper
  ctx.fillStyle = '#2b1e16';
  ctx.font = 'bold 30px "Noto Serif SC", Georgia, serif';
  ctx.fillText(`应试科目：${params.paperTitle}`, 540, 388);
  ctx.fillStyle = '#92400e';
  ctx.font = 'bold 38px monospace';
  ctx.fillText(`殿试成绩：${params.score} / 100 分    用时：${formatSec(params.durationSec)}`, 540, 448);

  // Footer quote
  ctx.fillStyle = '#5c4635';
  ctx.font = '21px "Noto Serif SC", Georgia, serif';
  ctx.fillText('「从盲目崇拜生成，转向清醒验证与边界审计」', 540, 524);

  const today = new Date().toISOString().slice(0, 10);
  ctx.font = '18px monospace';
  ctx.fillText(`TRUST LAB IMPERIAL EXAM ARCHIVE · ${today}`, 540, 574);

  // Vermilion Seal Stamp
  ctx.save();
  ctx.translate(885, 485);
  ctx.rotate(-0.12);
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 5;
  ctx.strokeRect(-56, -56, 112, 112);
  ctx.fillStyle = 'rgba(185, 28, 28, 0.1)';
  ctx.fillRect(-52, -52, 104, 104);
  ctx.fillStyle = '#b91c1c';
  ctx.font = 'bold 28px "Noto Serif SC", serif';
  ctx.fillText('鉴伪', 0, -10);
  ctx.fillText('金榜', 0, 32);
  ctx.restore();

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = `trustlab-exam-${params.nickname}-${params.score}.png`;
  a.click();
}

export const ExamHallView: React.FC<ExamHallViewProps> = ({
  visitor,
  onOpenAuth,
  onBack,
  onOpenExhibit,
  onOpenMurder,
  onExamCompleted,
}) => {
  const [phase, setPhase] = useState<'lobby' | 'taking' | 'result'>('lobby');
  const [activePaper, setActivePaper] = useState<ExamPaper>(EXAM_PAPERS[0]);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [boardFilter, setBoardFilter] = useState<ExamPaperId | 'all'>('all');
  const [refreshTick, setRefreshTick] = useState(0);
  const [cloudOnline, setCloudOnline] = useState(false);
  const [cloudRecords, setCloudRecords] = useState<ExamRecord[]>([]);
  const [cloudTotal, setCloudTotal] = useState(0);
  const [lastResult, setLastResult] = useState<{
    score: number;
    correctCount: number;
    durationSec: number;
    rankLabel: string;
    rankPos: number;
    syncedCloud?: boolean;
  } | null>(null);

  // Pull live global leaderboard from Netlify Functions + Blobs (falls back gracefully offline)
  useEffect(() => {
    let alive = true;
    fetchCloudLeaderboard(boardFilter).then((res) => {
      if (!alive) return;
      setCloudOnline(res.online);
      setCloudRecords(res.records);
      setCloudTotal(res.totalSubmissions);
    });
    return () => {
      alive = false;
    };
  }, [boardFilter, refreshTick]);

  // Timer during active exam
  useEffect(() => {
    if (phase !== 'taking') return;
    const t = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  const leaderboard = useMemo(() => {
    const localBoard = getLeaderboard(boardFilter);
    if (!cloudOnline || cloudRecords.length === 0) return localBoard;
    const merged = [...localBoard, ...cloudRecords];
    const bestByNick = new Map<string, ExamRecord>();
    for (const r of sortLeaderboard(merged)) {
      if (!bestByNick.has(r.nickname)) {
        bestByNick.set(r.nickname, r);
      }
    }
    return sortLeaderboard(Array.from(bestByNick.values()));
  }, [boardFilter, refreshTick, cloudOnline, cloudRecords]);

  const userBestByPaper = useMemo(() => {
    const map: Partial<Record<ExamPaperId, number>> = {};
    for (const r of loadUserExamRecords()) {
      if (r.nickname === visitor.nickname) {
        map[r.paperId] = Math.max(map[r.paperId] ?? 0, r.score);
      }
    }
    return map;
  }, [visitor.nickname, refreshTick]);

  const perks = useMemo(
    () => computeVisitorPerks(visitor.nickname),
    [visitor.nickname, refreshTick],
  );

  const startExam = (paper: ExamPaper) => {
    museumAudio.chime();
    setActivePaper(paper);
    setQIdx(0);
    setAnswers({});
    setElapsedSec(0);
    setLastResult(null);
    setPhase('taking');
  };

  const handleSubmitExam = () => {
    let correctCount = 0;
    for (const q of activePaper.questions) {
      if (answers[q.id] === q.answer) correctCount++;
    }
    const score = correctCount * 5;
    const duration = Math.max(1, elapsedSec);

    saveExamRecord({
      nickname: visitor.nickname,
      avatar: visitor.avatar,
      paperId: activePaper.id,
      score,
      durationSec: duration,
    });

    // Record post-test learning metric locally & anonymously to cloud
    recordLocalPostTest(score, activePaper.id);
    reportLearningMetric('post', score);

    // Sync to Netlify Cloud Leaderboard asynchronously with answer sheet for server-side verification
    const answerArray = activePaper.questions.map((q) => (answers[q.id] ?? -1));
    submitCloudExamScore({
      nickname: visitor.nickname,
      avatar: visitor.avatar,
      paperId: activePaper.id,
      score,
      durationSec: duration,
      answers: answerArray,
    }).then((res) => {
      if (res.synced) {
        setLastResult((prev) => (prev ? { ...prev, syncedCloud: true } : prev));
        setRefreshTick((t) => t + 1);
      }
    });

    const board = getLeaderboard(activePaper.id);
    const pos = board.findIndex((r) => r.nickname === visitor.nickname);
    const rankLabel = rankLabelByPosition(pos >= 0 ? pos : 99, score);

    setLastResult({
      score,
      correctCount,
      durationSec: duration,
      rankLabel,
      rankPos: pos >= 0 ? pos + 1 : board.length,
    });
    setRefreshTick((t) => t + 1);
    onExamCompleted(activePaper.id, score);
    if (score >= 80) museumAudio.stamp();
    else museumAudio.chime();
    setPhase('result');
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="museum-container" style={{ maxWidth: 1180, paddingBottom: 80 }}>
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <button
          className="btn-glass"
          style={{ padding: '8px 15px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            if (phase === 'lobby') onBack();
            else setPhase('lobby');
          }}
        >
          <ArrowLeft size={15} /> {phase === 'lobby' ? '返回博物馆大厅' : '返回殿试考场大厅'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              museumAudio.click();
              onOpenAuth();
            }}
            className="nav-pill"
            style={{ fontWeight: 700 }}
          >
            <span>{visitor.avatar}</span>
            <span>考生：{visitor.nickname}</span>
            {perks.titleLabel && <span style={{ color: '#b45309' }}>· {perks.titleLabel}</span>}
          </button>
        </div>
      </div>

      {/* ================= LOBBY PHASE ================= */}
      {phase === 'lobby' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Hero Header */}
          <div
            className="vitrine-panel"
            style={{
              padding: '24px 28px',
              background: 'linear-gradient(135deg, #2b1812 0%, #442117 55%, #1e130f 100%)',
              borderColor: 'rgba(242, 213, 126, 0.65)',
              color: '#fff8ee',
            }}
          >
            <div className="font-mono" style={{ fontSize: 11.5, color: '#f2d57e', letterSpacing: '0.16em', marginBottom: 6 }}>
              IMPERIAL AUDIT EXAMINATION HALL · 博物馆科举殿试考场
            </div>
            <h1 className="font-serif" style={{ margin: '0 0 8px', fontSize: 28, fontWeight: 900 }}>
              五科殿试 · 20 题满百冲榜，争夺状元、榜眼、探花御赐功名
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: 'rgba(255,244,226,0.84)', maxWidth: 820, lineHeight: 1.7 }}>
              任选一套专项考卷（每卷 20 题 × 5 分 = 满分 100 分），实时计分入榜。获得高分不仅能将<strong>「状元 / 榜眼 / 探花 / 进士」</strong>头衔永久佩戴在全馆昵称名牌上，还能解锁<strong>高清《金榜状元帖》卷轴导出</strong>与<strong>剧本杀《黑箱罗生门》搜证体力 +2 AP / 暗线提示特权</strong>！
            </p>

            {/* Unlocked Perks Strip */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: 'rgba(242,213,126,0.18)',
                  border: '1px solid rgba(242,213,126,0.45)',
                  fontSize: 12.2,
                  color: '#fde68a',
                  fontWeight: 700,
                }}
              >
                当前功名：{perks.titleLabel ?? '书生（尚未及第）'} · 最高 {perks.bestScore} 分
              </span>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: perks.murderBonusAp > 0 ? 'rgba(16,185,129,0.22)' : 'rgba(255,255,255,0.08)',
                  border: `1px solid ${perks.murderBonusAp > 0 ? '#34d399' : 'rgba(255,255,255,0.2)'}`,
                  fontSize: 12.2,
                  color: perks.murderBonusAp > 0 ? '#6ee7b7' : 'rgba(255,248,238,0.65)',
                }}
              >
                {perks.murderBonusAp > 0 ? '✓ 已激活' : '🔒 80分进士解锁'} · 剧本杀搜证 +2 AP
              </span>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: perks.murderInspectorHint ? 'rgba(245,158,11,0.24)' : 'rgba(255,255,255,0.08)',
                  border: `1px solid ${perks.murderInspectorHint ? '#fbbf24' : 'rgba(255,255,255,0.2)'}`,
                  fontSize: 12.2,
                  color: perks.murderInspectorHint ? '#fde68a' : 'rgba(255,248,238,0.65)',
                }}
              >
                {perks.murderInspectorHint ? '✓ 已激活' : '🔒 前三甲/90分解锁'} · 剧本杀总督察暗线提示
              </span>
            </div>
          </div>

          {/* Two-Column: Left = 5 Exam Papers, Right = Live Leaderboard */}
          <div className="exhibit-split-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(320px, 0.95fr)', gap: 22, alignItems: 'start' }}>
            {/* Left: 5 Exam Papers */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: '#7d352b', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ScrollText size={16} /> 选择考卷开考（每卷 20 题 · 满分 100 分）
              </div>
              {EXAM_PAPERS.map((paper) => {
                const best = userBestByPaper[paper.id];
                return (
                  <motion.div
                    key={paper.id}
                    whileHover={{ y: -2 }}
                    className="vitrine-panel"
                    style={{
                      padding: '16px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 16,
                      flexWrap: 'wrap',
                      borderLeft: `4px solid ${paper.accent}`,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: `${paper.accent}1a`,
                            color: paper.accent,
                          }}
                        >
                          {paper.code} · {paper.difficulty}
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{paper.badge}</span>
                        {best !== undefined && (
                          <span style={{ fontSize: 11.5, fontWeight: 800, color: '#059669' }}>
                            个人最佳 {best} 分
                          </span>
                        )}
                      </div>
                      <div className="font-serif" style={{ fontSize: 18, fontWeight: 900, marginBottom: 3 }}>
                        {paper.title}
                      </div>
                      <div style={{ fontSize: 12.8, color: 'var(--stage-sub)' }}>{paper.subtitle}</div>
                    </div>

                    <button
                      type="button"
                      className="btn-brass"
                      style={{ padding: '9px 18px', fontSize: 13.2 }}
                      onClick={() => startExam(paper)}
                    >
                      开始答题 <ArrowRight size={14} />
                    </button>
                  </motion.div>
                );
              })}
            </div>

            {/* Right: Live Imperial Leaderboard */}
            <div className="vitrine-panel" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div className="font-serif" style={{ fontSize: 19, fontWeight: 900, display: 'inline-flex', alignItems: 'center', gap: 7, color: '#7d352b' }}>
                  <Crown size={18} color="#b45309" /> 殿试实时金榜
                </div>
                <span
                  className="font-mono"
                  style={{
                    fontSize: 10.8,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: cloudOnline ? 'rgba(5,150,105,0.14)' : 'rgba(180,83,9,0.12)',
                    color: cloudOnline ? '#047857' : '#92400e',
                    fontWeight: 700,
                  }}
                >
                  {cloudOnline ? `🟢 全网联机榜 (${cloudTotal} 条记录)` : '🟡 本地离线榜'}
                </span>
              </div>

              {/* Filter Pills */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                <button
                  type="button"
                  className={`nav-pill ${boardFilter === 'all' ? 'active' : ''}`}
                  style={{ fontSize: 11.5, padding: '4px 10px' }}
                  onClick={() => setBoardFilter('all')}
                >
                  全馆总榜
                </button>
                {EXAM_PAPERS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`nav-pill ${boardFilter === p.id ? 'active' : ''}`}
                    style={{ fontSize: 11.5, padding: '4px 10px' }}
                    onClick={() => setBoardFilter(p.id)}
                  >
                    {p.code}
                  </button>
                ))}
              </div>

              {/* Board Rows */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, maxHeight: 420, overflowY: 'auto' }}>
                {leaderboard.slice(0, 12).map((row, idx) => {
                  const rank = rankLabelByPosition(idx, row.score);
                  const isMe = row.nickname === visitor.nickname && !row.isBenchmark;
                  const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`;
                  return (
                    <div
                      key={row.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '9px 12px',
                        borderRadius: 10,
                        background: isMe
                          ? 'rgba(180, 83, 9, 0.16)'
                          : idx < 3
                          ? 'rgba(242, 213, 126, 0.14)'
                          : 'var(--stage-panel-alt)',
                        border: isMe
                          ? '1.5px solid #b45309'
                          : idx === 0
                          ? '1px solid rgba(212,175,55,0.65)'
                          : '1px solid var(--border-subtle)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <span className="font-mono" style={{ width: 24, fontWeight: 900, fontSize: idx < 3 ? 16 : 12.5 }}>
                          {medal}
                        </span>
                        <span style={{ fontSize: 16 }}>{row.avatar}</span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13.2, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {row.nickname} {isMe && <span style={{ color: '#b45309', fontSize: 11 }}>(我)</span>}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {EXAM_PAPER_MAP[row.paperId]?.code} · {rank} · 用时 {formatSec(row.durationSec)}
                          </div>
                        </div>
                      </div>
                      <div className="font-mono" style={{ fontSize: 17, fontWeight: 900, color: idx === 0 ? '#b45309' : '#7d352b', whiteSpace: 'nowrap' }}>
                        {row.score} 分
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ marginTop: 10, fontSize: 11.2, color: 'var(--text-muted)', lineHeight: 1.55 }}>
                {cloudOnline
                  ? '🟢 已连接 Netlify 云端实时榜（全网所有考生交卷后自动跨设备同步，同时保留 8 位馆内历届考官基准分作为参照）。'
                  : '🟡 当前为离线本地模式（已展示 8 位历届考官基准分及本机考生战绩；部署在 Netlify 联机环境时将自动升级为全网多人实时榜）。'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAKING EXAM PHASE ================= */}
      {phase === 'taking' && (
        <div className="vitrine-panel" style={{ padding: '24px 28px' }}>
          {/* Exam Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)', marginBottom: 20 }}>
            <div>
              <div className="font-mono" style={{ fontSize: 11, color: activePaper.accent, fontWeight: 800 }}>
                {activePaper.code} · 共 20 题 · 每题 5 分 · 满分 100 分
              </div>
              <h2 className="font-serif" style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 900 }}>
                {activePaper.title}
              </h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span className="stamp-seal" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Clock size={13} /> {formatSec(elapsedSec)}
              </span>
              <span className="font-mono" style={{ fontSize: 13.5, fontWeight: 800, color: '#7d352b' }}>
                已答 {answeredCount} / 20
              </span>
            </div>
          </div>

          {/* Question Grid Navigator */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 22 }}>
            {activePaper.questions.map((q, i) => {
              const isCurr = i === qIdx;
              const isDone = answers[q.id] !== undefined;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    museumAudio.click();
                    setQIdx(i);
                  }}
                  className="font-mono"
                  style={{
                    width: 34,
                    height: 30,
                    borderRadius: 6,
                    border: isCurr ? '2px solid #7d352b' : '1px solid var(--border-subtle)',
                    background: isCurr
                      ? '#7d352b'
                      : isDone
                      ? 'rgba(5, 150, 105, 0.18)'
                      : 'var(--stage-panel-alt)',
                    color: isCurr ? '#fff8ee' : isDone ? '#047857' : 'var(--stage-ink)',
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          {/* Current Question Card */}
          {(() => {
            const q = activePaper.questions[qIdx];
            const picked = answers[q.id];
            return (
              <div>
                <div style={{ fontSize: 17.5, fontWeight: 800, lineHeight: 1.65, marginBottom: 18 }}>
                  <span className="font-mono" style={{ color: '#7d352b', marginRight: 8 }}>
                    Q{String(qIdx + 1).padStart(2, '0')}.
                  </span>
                  {q.prompt}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                  {q.options.map((opt, optIdx) => {
                    const active = picked === optIdx;
                    const letter = ['A', 'B', 'C', 'D'][optIdx];
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => {
                          museumAudio.click();
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '13px 16px',
                          borderRadius: 10,
                          background: active ? 'rgba(125, 53, 43, 0.14)' : 'var(--stage-panel-alt)',
                          border: active ? '2px solid #7d352b' : '1px solid var(--border-subtle)',
                          color: 'var(--stage-ink)',
                          fontSize: 14.5,
                          lineHeight: 1.55,
                          fontWeight: active ? 800 : 500,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 10,
                        }}
                      >
                        <span
                          className="font-mono"
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            background: active ? '#7d352b' : 'rgba(125,53,43,0.12)',
                            color: active ? '#fff8ee' : '#7d352b',
                            display: 'grid',
                            placeItems: 'center',
                            fontSize: 12,
                            fontWeight: 900,
                            flexShrink: 0,
                          }}
                        >
                          {letter}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Prev / Next / Submit */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <button
                    type="button"
                    className="btn-glass"
                    disabled={qIdx === 0}
                    onClick={() => setQIdx((i) => Math.max(0, i - 1))}
                    style={{ opacity: qIdx === 0 ? 0.45 : 1 }}
                  >
                    <ArrowLeft size={14} /> 上一题
                  </button>

                  <div style={{ display: 'flex', gap: 10 }}>
                    {qIdx < activePaper.questions.length - 1 ? (
                      <button
                        type="button"
                        className="btn-brass"
                        onClick={() => setQIdx((i) => Math.min(activePaper.questions.length - 1, i + 1))}
                      >
                        下一题 <ArrowRight size={14} />
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={handleSubmitExam}
                      style={{
                        padding: '10px 22px',
                        borderRadius: 999,
                        background: answeredCount === 20 ? '#059669' : '#7d352b',
                        border: '1px solid rgba(242,213,126,0.6)',
                        color: '#fff8ee',
                        fontWeight: 800,
                        fontSize: 13.8,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Award size={15} /> {answeredCount === 20 ? '全部答完 · 立即交卷放榜' : `提前交卷 (${answeredCount}/20)`}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ================= RESULT PHASE ================= */}
      {phase === 'result' && lastResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="vitrine-panel"
            style={{
              padding: '26px 30px',
              background: 'linear-gradient(135deg, #2b1812 0%, #442117 55%, #1e130f 100%)',
              borderColor: 'rgba(242,213,126,0.72)',
              color: '#fff8ee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 20,
            }}
          >
            <div>
              <div className="font-mono" style={{ fontSize: 11.5, color: '#f2d57e', letterSpacing: '0.14em' }}>
                IMPERIAL RESULT · 殿试放榜成绩单
              </div>
              <h2 className="font-serif" style={{ margin: '6px 0 8px', fontSize: 30, fontWeight: 900 }}>
                {visitor.avatar} {visitor.nickname} · 御赐【{lastResult.rankLabel}】
              </h2>
              <div style={{ fontSize: 14, color: 'rgba(255,244,226,0.85)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <span>考卷：{activePaper.title}</span>
                <span>答对：{lastResult.correctCount} / 20 题</span>
                <span>用时：{formatSec(lastResult.durationSec)}</span>
                <span>本卷实时排名：第 {lastResult.rankPos} 名</span>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div className="font-mono" style={{ fontSize: 52, fontWeight: 900, color: '#fde68a', lineHeight: 1 }}>
                {lastResult.score}
                <span style={{ fontSize: 18, color: 'rgba(255,248,238,0.65)' }}> / 100</span>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                {lastResult.score >= 80 && (
                  <button
                    type="button"
                    className="btn-brass"
                    style={{ padding: '8px 16px', fontSize: 13 }}
                    onClick={() => {
                      museumAudio.stamp();
                      downloadImperialScroll({
                        nickname: visitor.nickname,
                        avatar: visitor.avatar,
                        paperTitle: activePaper.title,
                        score: lastResult.score,
                        durationSec: lastResult.durationSec,
                        rankLabel: lastResult.rankLabel,
                      });
                    }}
                  >
                    <Download size={14} /> 导出《金榜状元帖》PNG
                  </button>
                )}
                {lastResult.score >= 80 && (
                  <button
                    type="button"
                    onClick={() => {
                      museumAudio.chime();
                      onOpenMurder();
                    }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 999,
                      background: 'rgba(16,185,129,0.24)',
                      border: '1px solid #34d399',
                      color: '#6ee7b7',
                      fontWeight: 800,
                      fontSize: 12.8,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <Sparkles size={14} /> 携特权挑战剧本杀 →
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startExam(activePaper)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.25)',
                    color: '#fff8ee',
                    fontSize: 12.8,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <RotateCcw size={13} /> 重考冲榜
                </button>
              </div>
            </div>
          </motion.div>

          {/* Answer Review & Exhibit Links */}
          <div className="vitrine-panel" style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 className="font-serif" style={{ margin: 0, fontSize: 19, fontWeight: 900, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <BookOpen size={17} color="#7d352b" /> 逐题解析与关联展馆直达
              </h3>
              <button
                type="button"
                className="nav-pill active"
                onClick={() => {
                  setBoardFilter(activePaper.id);
                  setPhase('lobby');
                }}
              >
                <Trophy size={13} /> 查看实时金榜排名
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {activePaper.questions.map((q, i) => {
                const mine = answers[q.id];
                const ok = mine === q.answer;
                return (
                  <div
                    key={q.id}
                    style={{
                      padding: '13px 16px',
                      borderRadius: 10,
                      background: ok ? 'rgba(5,150,105,0.06)' : 'rgba(220,38,38,0.06)',
                      borderLeft: `4px solid ${ok ? '#059669' : '#dc2626'}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ fontWeight: 800, fontSize: 14, lineHeight: 1.55 }}>
                        {ok ? <CheckCircle2 size={15} color="#059669" style={{ verticalAlign: -2, marginRight: 6 }} /> : <XCircle size={15} color="#dc2626" style={{ verticalAlign: -2, marginRight: 6 }} />}
                        Q{i + 1}. {q.prompt}
                      </div>
                      <button
                        type="button"
                        className="nav-pill"
                        style={{ fontSize: 11.5, padding: '3px 10px', whiteSpace: 'nowrap' }}
                        onClick={() => onOpenExhibit(q.relatedExhibit)}
                      >
                        <Flame size={11} /> 去 {q.relatedExhibit.toUpperCase()} 馆复习
                      </button>
                    </div>
                    <div style={{ fontSize: 12.6, marginTop: 6, color: 'var(--stage-sub)', lineHeight: 1.6 }}>
                      <strong>正确答案：</strong>{['A', 'B', 'C', 'D'][q.answer]}. {q.options[q.answer]}
                      {!ok && mine !== undefined && (
                        <span style={{ color: '#dc2626', marginLeft: 10 }}>
                          （你的选择：{['A', 'B', 'C', 'D'][mine]}）
                        </span>
                      )}
                      <div style={{ marginTop: 3 }}>
                        <strong>解析：</strong>{q.explanation}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
