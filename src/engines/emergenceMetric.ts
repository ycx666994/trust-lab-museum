/**
 * Real Chinchilla Scaling Law & Schaeffer et al. (NeurIPS 2023) Metric Mirage Engine.
 * Models smooth cross-entropy loss L(C) = L0 + A * C^(-alpha) across log10(Compute),
 * and transforms the EXACT SAME smooth underlying per-token accuracy p(C) = exp(-L(C))
 * through continuous vs. nonlinear/discontinuous metrics.
 */

export type MetricKind = 'token_prob' | 'brier' | 'exact_match' | 'threshold_cliff';

export interface ScalingPoint {
  logCompute: number; // 18..24 (log10 FLOPs)
  label: string;
  loss: number;
  tokenProb: number; // 0..1 smooth per-token accuracy
  brierScore: number; // 0..1 continuous (higher = better: 1 - (1-p)^2)
  exactMatch: number; // p^k nonlinear string-level accuracy
  thresholdCliff: number; // 0/1 hard step when p^k >= 0.35
}

export function computeChinchillaCurve(params: {
  seqLengthK: number; // 1..20
  alpha?: number; // scaling exponent ~ 0.34
  threshold?: number;
}): ScalingPoint[] {
  const k = Math.max(1, Math.min(20, params.seqLengthK));
  const alpha = params.alpha ?? 0.34;
  const th = params.threshold ?? 0.35;

  const pts: ScalingPoint[] = [];
  const steps = 25;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1); // 0..1
    const logCompute = 18 + t * 6; // 10^18 .. 10^24 FLOPs
    // Smooth Chinchilla power-law decay of per-token cross-entropy loss
    const normalizedC = Math.pow(10, t * 2.4);
    const loss = 0.04 + 1.18 * Math.pow(normalizedC, -alpha);
    const tokenProb = Math.max(0.05, Math.min(0.995, Math.exp(-loss)));
    const brierScore = Math.max(0, 1 - Math.pow(1 - tokenProb, 2));
    const exactMatch = Math.pow(tokenProb, k);
    const thresholdCliff = exactMatch >= th ? Math.min(1, 0.55 + exactMatch * 0.45) : exactMatch * 0.12;

    pts.push({
      logCompute,
      label: `10^${logCompute.toFixed(1)}`,
      loss,
      tokenProb,
      brierScore,
      exactMatch,
      thresholdCliff,
    });
  }
  return pts;
}

/** Measure apparent "cliff sharpness" (max single-step jump / mean jump) */
export function computeCliffRatio(values: number[]): number {
  if (values.length < 3) return 1;
  let maxJump = 0;
  let sumJump = 0;
  for (let i = 1; i < values.length; i++) {
    const d = Math.abs(values[i] - values[i - 1]);
    if (d > maxJump) maxJump = d;
    sumJump += d;
  }
  const meanJump = sumJump / (values.length - 1);
  return meanJump > 1e-5 ? maxJump / meanJump : 1;
}

export interface MirageCase {
  id: string;
  title: string;
  metricUsed: string;
  smoothCurve: number[]; // underlying continuous cross-entropy / token prob (12 pts)
  reportedCurve: number[]; // reported benchmark curve (12 pts)
  isMirage: boolean;
  explanation: string;
}

export const MIRAGE_DETECTIVE_CASES: MirageCase[] = [
  {
    id: 'bigbench-arith',
    title: '案例 A · BIG-Bench 三位数加法（Exact Match）',
    metricUsed: 'Exact Match（5 位输出全对才得 1 分）',
    smoothCurve: [0.32, 0.39, 0.46, 0.53, 0.60, 0.67, 0.74, 0.80, 0.85, 0.90, 0.94, 0.97],
    reportedCurve: [0.00, 0.01, 0.02, 0.04, 0.08, 0.14, 0.22, 0.33, 0.44, 0.59, 0.73, 0.86],
    isMirage: true,
    explanation: '典型尺子魔术！底层逐位正确率呈近乎完美的直线上升，只是 5 次方 Exact Match 把前半段压成了贴地 0%，制造出虚假悬崖。',
  },
  {
    id: 'grokking-mod',
    title: '案例 B · 模运算周期群学习（Grokking 真实泛化相变）',
    metricUsed: '连续交叉熵损失（换连续指标后悬崖依然存在！）',
    smoothCurve: [0.12, 0.13, 0.13, 0.14, 0.15, 0.16, 0.19, 0.58, 0.89, 0.95, 0.97, 0.98],
    reportedCurve: [0.08, 0.09, 0.09, 0.10, 0.10, 0.11, 0.14, 0.54, 0.87, 0.94, 0.96, 0.98],
    isMirage: false,
    explanation: '真实结构相变！即使换成连续概率指标，底层电路在权重衰减驱动下从“死记硬背”切换为“傅里叶周期算法”时，曲线依然出现真实陡升。',
  },
  {
    id: 'mcq-threshold',
    title: '案例 C · 多项选择及格线截断（Brier vs 0/1 准确率）',
    metricUsed: '4 选 1 绝对最高分截断（Argmax 0/1）',
    smoothCurve: [0.26, 0.31, 0.36, 0.42, 0.48, 0.54, 0.61, 0.67, 0.73, 0.79, 0.84, 0.89],
    reportedCurve: [0.25, 0.25, 0.25, 0.26, 0.28, 0.35, 0.52, 0.71, 0.82, 0.88, 0.92, 0.95],
    isMirage: true,
    explanation: '典型阈值假象！当正确选项的概率刚越过干扰项（从 0.26 爬升到 0.34）时，Argmax 0/1 指标瞬间从随机猜测跳变，但底层概率一直在平稳增长。',
  },
];
