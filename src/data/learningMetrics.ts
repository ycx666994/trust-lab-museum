/**
 * Local & Cloud Anonymous Pre-Test / Post-Test Learning Gain Tracker
 * Connects the 30-second Icebreaker Blind Test (Pre-Test) with the Imperial Exam (Post-Test)
 * so visitors and competition judges can inspect measurable literacy improvement.
 */

const STORAGE_METRICS = 'trustlab.v22.learning_metrics';

export interface LocalLearningMetrics {
  preTests: { accuracyPct: number; date: string }[];
  postTests: { accuracyPct: number; paperId: string; date: string }[];
}

export function loadLocalLearningMetrics(): LocalLearningMetrics {
  try {
    const raw = localStorage.getItem(STORAGE_METRICS);
    if (!raw) return { preTests: [], postTests: [] };
    const parsed = JSON.parse(raw) as Partial<LocalLearningMetrics>;
    return {
      preTests: Array.isArray(parsed.preTests) ? parsed.preTests : [],
      postTests: Array.isArray(parsed.postTests) ? parsed.postTests : [],
    };
  } catch {
    return { preTests: [], postTests: [] };
  }
}

export function recordLocalPreTest(accuracyPct: number): LocalLearningMetrics {
  const cur = loadLocalLearningMetrics();
  const next: LocalLearningMetrics = {
    ...cur,
    preTests: [...cur.preTests, { accuracyPct: Math.round(accuracyPct), date: new Date().toISOString().slice(0, 10) }].slice(-20),
  };
  try {
    localStorage.setItem(STORAGE_METRICS, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function recordLocalPostTest(accuracyPct: number, paperId: string): LocalLearningMetrics {
  const cur = loadLocalLearningMetrics();
  const next: LocalLearningMetrics = {
    ...cur,
    postTests: [
      ...cur.postTests,
      { accuracyPct: Math.round(accuracyPct), paperId, date: new Date().toISOString().slice(0, 10) },
    ].slice(-30),
  };
  try {
    localStorage.setItem(STORAGE_METRICS, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function computePersonalLearningGain(metrics: LocalLearningMetrics): {
  preAvg: number | null;
  postAvg: number | null;
  bestPost: number | null;
  deltaPct: number | null;
} {
  const preAvg =
    metrics.preTests.length > 0
      ? Math.round(metrics.preTests.reduce((a, b) => a + b.accuracyPct, 0) / metrics.preTests.length)
      : null;
  const postAvg =
    metrics.postTests.length > 0
      ? Math.round(metrics.postTests.reduce((a, b) => a + b.accuracyPct, 0) / metrics.postTests.length)
      : null;
  const bestPost =
    metrics.postTests.length > 0 ? Math.max(...metrics.postTests.map((p) => p.accuracyPct)) : null;
  const deltaPct = preAvg !== null && postAvg !== null ? postAvg - preAvg : null;
  return { preAvg, postAvg, bestPost, deltaPct };
}
