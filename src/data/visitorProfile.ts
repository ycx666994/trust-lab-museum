/**
 * Trust Lab 20.0 — Offline Visitor Profile, Imperial Exam Leaderboard & Rewards Hub
 * 100% client-side localStorage persistence with multi-nickname switching,
 * deterministic benchmark scholars (clearly labeled as local reference benchmarks),
 * and real cross-museum unlocks (Title Badges, Murder Mystery AP bonus & Inspector Hint).
 */

export type AvatarBadge = '🔍' | '🦊' | '📜' | '⚖️' | '🏮' | '🛡️';

export interface VisitorAccount {
  id: string;
  nickname: string;
  avatar: AvatarBadge;
  createdAt: string;
}

export type ExamPaperId = 'emergence_hallucination' | 'correction_calibration' | 'security_agent' | 'deepfake_fairness' | 'grand_palace';

export interface ExamRecord {
  id: string;
  nickname: string;
  avatar: AvatarBadge;
  paperId: ExamPaperId;
  score: number; // 0..100
  durationSec: number;
  date: string;
  isBenchmark?: boolean; // Clearly distinguishes built-in museum scholar benchmarks from live visitor scores
}

export type HonorRank = '状元' | '榜眼' | '探花' | '进士' | '举人' | '书生';

export interface VisitorPerks {
  bestRank: HonorRank;
  bestScore: number;
  titleLabel: string | null; // Displayed beside nickname across the entire museum
  murderBonusAp: number; // +2 AP when bestScore >= 80
  murderInspectorHint: boolean; // Unlocked when ranked Top 3 (探花/榜眼/状元) or score >= 90
  canExportScroll: boolean; // Unlocked when ranked Top 3 or score >= 80
}

const KEY_ACCOUNTS = 'trustlab.v20.accounts';
const KEY_CURRENT = 'trustlab.v20.current_account';
const KEY_RECORDS = 'trustlab.v20.exam_records';

export const AVATAR_OPTIONS: { icon: AvatarBadge; label: string }[] = [
  { icon: '🔍', label: '鉴伪官' },
  { icon: '🦊', label: '红队客' },
  { icon: '📜', label: '藏书人' },
  { icon: '⚖️', label: '审讯官' },
  { icon: '🏮', label: '守馆人' },
  { icon: '🛡️', label: '护盾师' },
];

/** Built-in museum scholar benchmark scores (clearly tagged isBenchmark: true) */
export const BENCHMARK_RECORDS: ExamRecord[] = [
  { id: 'bm-1', nickname: '清衡·历届考官(基准)', avatar: '⚖️', paperId: 'grand_palace', score: 95, durationSec: 188, date: '2026-11-18', isBenchmark: true },
  { id: 'bm-2', nickname: '墨轩·典藏学者(基准)', avatar: '📜', paperId: 'emergence_hallucination', score: 90, durationSec: 215, date: '2026-11-20', isBenchmark: true },
  { id: 'bm-3', nickname: '赤曜·红队教官(基准)', avatar: '🦊', paperId: 'security_agent', score: 90, durationSec: 172, date: '2026-11-22', isBenchmark: true },
  { id: 'bm-4', nickname: '璃音·馆长示范(基准)', avatar: '🏮', paperId: 'correction_calibration', score: 85, durationSec: 230, date: '2026-11-25', isBenchmark: true },
  { id: 'bm-5', nickname: '沈砚·算法审计员(基准)', avatar: '🔍', paperId: 'deepfake_fairness', score: 85, durationSec: 245, date: '2026-11-27', isBenchmark: true },
  { id: 'bm-6', nickname: '林霁·法证研究员(基准)', avatar: '🛡️', paperId: 'grand_palace', score: 80, durationSec: 264, date: '2026-11-29', isBenchmark: true },
  { id: 'bm-7', nickname: '苏微·可信实习生(基准)', avatar: '🔍', paperId: 'emergence_hallucination', score: 75, durationSec: 290, date: '2026-12-01', isBenchmark: true },
  { id: 'bm-8', nickname: '周铭·模型红队生(基准)', avatar: '🦊', paperId: 'security_agent', score: 70, durationSec: 310, date: '2026-12-03', isBenchmark: true },
];

export function loadAccounts(): VisitorAccount[] {
  try {
    const raw = localStorage.getItem(KEY_ACCOUNTS);
    if (raw) {
      const parsed = JSON.parse(raw) as VisitorAccount[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function loadCurrentAccount(): VisitorAccount | null {
  try {
    const id = localStorage.getItem(KEY_CURRENT);
    if (!id) return null;
    const all = loadAccounts();
    return all.find((a) => a.id === id) ?? null;
  } catch {
    return null;
  }
}

export function registerOrSwitchAccount(nicknameRaw: string, avatar: AvatarBadge = '🔍'): VisitorAccount {
  const clean = nicknameRaw.trim().slice(0, 14) || '观展访客';
  const accounts = loadAccounts();
  const existing = accounts.find((a) => a.nickname === clean);
  if (existing) {
    existing.avatar = avatar;
    try {
      localStorage.setItem(KEY_ACCOUNTS, JSON.stringify(accounts));
      localStorage.setItem(KEY_CURRENT, existing.id);
    } catch {
      // ignore
    }
    return existing;
  }
  const acc: VisitorAccount = {
    id: `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    nickname: clean,
    avatar,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  const next = [acc, ...accounts].slice(0, 12);
  try {
    localStorage.setItem(KEY_ACCOUNTS, JSON.stringify(next));
    localStorage.setItem(KEY_CURRENT, acc.id);
  } catch {
    // ignore
  }
  return acc;
}

export function selectAccountById(id: string): VisitorAccount | null {
  const accounts = loadAccounts();
  const found = accounts.find((a) => a.id === id) ?? null;
  if (found) {
    try {
      localStorage.setItem(KEY_CURRENT, found.id);
    } catch {
      // ignore
    }
  }
  return found;
}

export function ensureVisitorAccount(): VisitorAccount {
  const curr = loadCurrentAccount();
  if (curr) return curr;
  const guestNum = 100 + Math.floor(Math.random() * 899);
  return registerOrSwitchAccount(`观展客·${guestNum}`, '🏮');
}

export function loadUserExamRecords(): ExamRecord[] {
  try {
    const raw = localStorage.getItem(KEY_RECORDS);
    if (raw) {
      const parsed = JSON.parse(raw) as ExamRecord[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveExamRecord(rec: Omit<ExamRecord, 'id' | 'date'>): ExamRecord {
  const full: ExamRecord = {
    ...rec,
    id: `ex_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    date: new Date().toISOString().slice(0, 10),
  };
  const existing = loadUserExamRecords();
  const next = [full, ...existing].slice(0, 120);
  try {
    localStorage.setItem(KEY_RECORDS, JSON.stringify(next));
  } catch {
    // ignore
  }
  return full;
}

/** Sort leaderboard: higher score first, then faster duration */
export function sortLeaderboard(records: ExamRecord[]): ExamRecord[] {
  return [...records].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.durationSec - b.durationSec;
  });
}

/** Returns merged leaderboard (deduplicated per nickname + paperId keeping best attempt) */
export function getLeaderboard(paperFilter: ExamPaperId | 'all' = 'all'): ExamRecord[] {
  const merged = [...BENCHMARK_RECORDS, ...loadUserExamRecords()];
  const filtered = paperFilter === 'all' ? merged : merged.filter((r) => r.paperId === paperFilter);

  // Keep each nickname's best run in this view
  const bestByNick = new Map<string, ExamRecord>();
  for (const r of sortLeaderboard(filtered)) {
    const key = r.nickname;
    if (!bestByNick.has(key)) {
      bestByNick.set(key, r);
    }
  }
  return sortLeaderboard(Array.from(bestByNick.values()));
}

export function rankLabelByPosition(index: number, score: number): HonorRank {
  if (score < 60) return '书生';
  if (index === 0) return '状元';
  if (index === 1) return '榜眼';
  if (index === 2) return '探花';
  if (score >= 80) return '进士';
  return '举人';
}

export function computeVisitorPerks(nickname: string): VisitorPerks {
  const userRuns = loadUserExamRecords().filter((r) => r.nickname === nickname);
  if (userRuns.length === 0) {
    return {
      bestRank: '书生',
      bestScore: 0,
      titleLabel: null,
      murderBonusAp: 0,
      murderInspectorHint: false,
      canExportScroll: false,
    };
  }
  const bestScore = Math.max(...userRuns.map((r) => r.score));
  const board = getLeaderboard('all');
  const pos = board.findIndex((r) => r.nickname === nickname);
  const bestRank = pos >= 0 ? rankLabelByPosition(pos, board[pos].score) : bestScore >= 80 ? '进士' : bestScore >= 60 ? '举人' : '书生';

  const isTop3 = bestRank === '状元' || bestRank === '榜眼' || bestRank === '探花';
  const titleLabel =
    bestRank === '状元'
      ? '👑 状元'
      : bestRank === '榜眼'
      ? '🥈 榜眼'
      : bestRank === '探花'
      ? '🥉 探花'
      : bestRank === '进士'
      ? '📜 进士'
      : bestRank === '举人'
      ? '🎓 举人'
      : null;

  return {
    bestRank,
    bestScore,
    titleLabel,
    murderBonusAp: bestScore >= 80 ? 2 : 0,
    murderInspectorHint: isTop3 || bestScore >= 90,
    canExportScroll: isTop3 || bestScore >= 80,
  };
}
