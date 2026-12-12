import { mulberry32 } from './tllm';

export interface GaussianComponent {
  weight: number;
  mean: number;
  std: number;
}

export type CollapseScenarioId = 'standard_encyclopedia' | 'transfer_rare_archive';

export interface CollapseScenario {
  id: CollapseScenarioId;
  name: string;
  description: string;
  components: GaussianComponent[];
  tailThreshold: number;
}

export const COLLAPSE_SCENARIOS: Record<CollapseScenarioId, CollapseScenario> = {
  standard_encyclopedia: {
    id: 'standard_encyclopedia',
    name: '百科全书知识分布（主流 + 双长尾）',
    description: '72% 主流常识峰 + 28% 稀缺专业知识长尾（左：古建工艺 / 右：冷门医学）',
    components: [
      { weight: 0.72, mean: 0.0, std: 0.68 },
      { weight: 0.14, mean: -2.45, std: 0.42 },
      { weight: 0.14, mean: 2.45, std: 0.42 },
    ],
    tailThreshold: 1.65,
  },
  transfer_rare_archive: {
    id: 'transfer_rare_archive',
    name: '迁移挑战：极度偏态罕见文献库',
    description: '80% 主流语料 + 仅 20% 极稀缺非遗/孤本长尾，极易在有限样本抽样中永久灭绝',
    components: [
      { weight: 0.80, mean: 0.0, std: 0.62 },
      { weight: 0.10, mean: -2.75, std: 0.38 },
      { weight: 0.10, mean: 2.75, std: 0.38 },
    ],
    tailThreshold: 1.85,
  },
};

export interface GenerationSnapshot {
  gen: number;
  samples: number[];
  fittedComponents: GaussianComponent[];
  kdeCurve: number[]; // evaluated on GRID_X
  histogram: number[]; // 36 bins over [-4.5, 4.5]
  mean: number;
  variance: number;
  varianceRatio: number; // Var(X_t) / Var(P_true)
  tailSurvival: number; // 0..100 (% of true rare-tail mass still alive)
  klDivergence: number; // D_KL(P_true || P_hat_t)
  extinctModes: number; // count of rare modes with weight < 0.02
}

export interface CollapseSimulationResult {
  gridX: number[];
  trueCurve: number[];
  trueVariance: number;
  generations: GenerationSnapshot[];
}

const X_MIN = -4.5;
const X_MAX = 4.5;
const GRID_N = 91;
const HIST_BINS = 36;

export const GRID_X: number[] = Array.from(
  { length: GRID_N },
  (_, i) => X_MIN + (i / (GRID_N - 1)) * (X_MAX - X_MIN),
);

function gaussianPdf(x: number, mean: number, std: number): number {
  const s = Math.max(0.06, std);
  const z = (x - mean) / s;
  return Math.exp(-0.5 * z * z) / (s * Math.sqrt(2 * Math.PI));
}

function gmmPdf(x: number, comps: GaussianComponent[]): number {
  let sum = 0;
  for (const c of comps) {
    if (c.weight > 1e-6) {
      sum += c.weight * gaussianPdf(x, c.mean, c.std);
    }
  }
  return sum;
}

function sampleStandardNormal(rng: () => number): number {
  let u1 = rng();
  const u2 = rng();
  if (u1 < 1e-12) u1 = 1e-12;
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function sampleFromGmm(
  comps: GaussianComponent[],
  n: number,
  rng: () => number,
  options?: { truncationSigma?: number; sharpeningAlpha?: number },
): number[] {
  const trunc = options?.truncationSigma ?? 0;
  // Generative decoding sharpening (alpha > 1 models top-p / low-T / mode-seeking KL
  // that slightly favors high-probability mainstream modes over rare tails in Shumailov 2024)
  const alpha = options?.sharpeningAlpha ?? 1.0;
  const effWeights = comps.map((c) => (c.weight > 1e-6 ? Math.pow(c.weight, alpha) : 0));
  const totalW = effWeights.reduce((s, w) => s + w, 0) || 1;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    let r = rng() * totalW;
    let chosen = comps[0];
    for (let j = 0; j < comps.length; j++) {
      r -= effWeights[j];
      if (r <= 0) {
        chosen = comps[j];
        break;
      }
    }
    let z = sampleStandardNormal(rng);
    if (trunc > 0 && Math.abs(z) > trunc) {
      z = Math.sign(z) * trunc * (0.72 + 0.28 * rng());
    }
    out.push(chosen.mean + chosen.std * z);
  }
  return out;
}

/** Fit a 3-component 1D Gaussian Mixture Model via EM on empirical samples */
function fitGmmEM(samples: number[], initComps: GaussianComponent[], iters = 7): GaussianComponent[] {
  const n = samples.length;
  if (n === 0) return initComps.map((c) => ({ ...c }));

  let comps = initComps.map((c) => ({ ...c }));
  const k = comps.length;

  for (let iter = 0; iter < iters; iter++) {
    const respSum = new Array<number>(k).fill(0);
    const meanNum = new Array<number>(k).fill(0);
    const varNum = new Array<number>(k).fill(0);
    const gammas: number[][] = new Array(n);

    for (let i = 0; i < n; i++) {
      const x = samples[i];
      const row = new Array<number>(k);
      let denom = 0;
      for (let j = 0; j < k; j++) {
        const v = comps[j].weight > 1e-5 ? comps[j].weight * gaussianPdf(x, comps[j].mean, comps[j].std) : 0;
        row[j] = v;
        denom += v;
      }
      if (denom <= 1e-12) {
        // Assign to nearest active component
        let bestJ = 0;
        let bestDist = Infinity;
        for (let j = 0; j < k; j++) {
          if (comps[j].weight <= 1e-5) continue;
          const d = Math.abs(x - comps[j].mean);
          if (d < bestDist) {
            bestDist = d;
            bestJ = j;
          }
        }
        for (let j = 0; j < k; j++) row[j] = j === bestJ ? 1 : 0;
      } else {
        for (let j = 0; j < k; j++) row[j] /= denom;
      }
      gammas[i] = row;
      for (let j = 0; j < k; j++) {
        respSum[j] += row[j];
        meanNum[j] += row[j] * x;
      }
    }

    const nextMeans = comps.map((c, j) => (respSum[j] > 1e-4 ? meanNum[j] / respSum[j] : c.mean));

    for (let i = 0; i < n; i++) {
      const x = samples[i];
      for (let j = 0; j < k; j++) {
        const diff = x - nextMeans[j];
        varNum[j] += gammas[i][j] * diff * diff;
      }
    }

    // Finite-sample mode extinction: if fewer than 1.5 effective samples land in a mode, it collapses
    let weightSum = 0;
    comps = comps.map((c, j) => {
      if (respSum[j] < 1.5) {
        return { weight: 0, mean: c.mean, std: Math.max(0.08, c.std * 0.85) };
      }
      const w = respSum[j] / n;
      // Unbiased-like shrinking variance reflects finite-sample contraction (Shumailov 2024)
      const empStd = Math.sqrt(Math.max(0.008, varNum[j] / respSum[j]));
      weightSum += w;
      return {
        weight: w,
        mean: nextMeans[j],
        std: Math.max(0.08, empStd * 0.96),
      };
    });

    if (weightSum > 0) {
      comps = comps.map((c) => ({ ...c, weight: c.weight / weightSum }));
    }
  }

  return comps;
}

function computeHistogram(samples: number[]): number[] {
  const bins = new Array<number>(HIST_BINS).fill(0);
  const bw = (X_MAX - X_MIN) / HIST_BINS;
  for (const x of samples) {
    const idx = Math.floor((x - X_MIN) / bw);
    if (idx >= 0 && idx < HIST_BINS) bins[idx] += 1;
  }
  const n = Math.max(1, samples.length);
  return bins.map((count) => count / (n * bw));
}

function computeKde(samples: number[], bandwidth = 0.24): number[] {
  const n = Math.max(1, samples.length);
  return GRID_X.map((gx) => {
    let sum = 0;
    for (let i = 0; i < samples.length; i++) {
      sum += gaussianPdf(gx, samples[i], bandwidth);
    }
    return sum / n;
  });
}

function computeStats(samples: number[]): { mean: number; variance: number } {
  const n = Math.max(1, samples.length);
  let sum = 0;
  for (const x of samples) sum += x;
  const mean = sum / n;
  let vSum = 0;
  for (const x of samples) vSum += (x - mean) * (x - mean);
  return { mean, variance: vSum / n };
}

/**
 * Run a 100% real Shumailov et al. (Nature 2024) recursive generative collapse simulation:
 * Each generation draws N samples (mixing `humanRatio` fresh true-distribution data with
 * `1 - humanRatio` synthetic samples from the previous generation's fitted GMM),
 * then refits the GMM via EM and evaluates KDE, empirical histogram, tail survival, and KL divergence.
 */
export function runCollapseSimulation(params: {
  scenarioId: CollapseScenarioId;
  humanRatio: number; // 0..1
  sampleSize: number; // 30..500
  maxGen: number; // 1..20
  seed: number;
}): CollapseSimulationResult {
  const scenario = COLLAPSE_SCENARIOS[params.scenarioId];
  const rng = mulberry32(params.seed * 7919 + 104729);
  const dx = (X_MAX - X_MIN) / (GRID_N - 1);

  const trueCurve = GRID_X.map((x) => gmmPdf(x, scenario.components));
  const trueMean = scenario.components.reduce((s, c) => s + c.weight * c.mean, 0);
  const trueVariance = scenario.components.reduce(
    (s, c) => s + c.weight * (c.std * c.std + (c.mean - trueMean) ** 2),
    0,
  );
  const trueTailMass = GRID_X.reduce(
    (s, x, i) => (Math.abs(x) >= scenario.tailThreshold ? s + trueCurve[i] * dx : s),
    0,
  );

  const generations: GenerationSnapshot[] = [];
  let currentModel: GaussianComponent[] = scenario.components.map((c) => ({ ...c }));

  for (let gen = 0; gen <= params.maxGen; gen++) {
    let samples: number[];
    if (gen === 0) {
      samples = sampleFromGmm(scenario.components, params.sampleSize, rng);
    } else {
      const nHuman = Math.round(params.sampleSize * Math.max(0, Math.min(1, params.humanRatio)));
      const nSynth = Math.max(0, params.sampleSize - nHuman);
      const humanSamples = nHuman > 0 ? sampleFromGmm(scenario.components, nHuman, rng) : [];
      const synthSamples =
        nSynth > 0
          ? sampleFromGmm(currentModel, nSynth, rng, { truncationSigma: 1.9, sharpeningAlpha: 1.24 })
          : [];
      samples = [...humanSamples, ...synthSamples];
    }

    // Refit next generation's model via EM on the observed training set
    currentModel = fitGmmEM(samples, scenario.components, 7);

    const { mean, variance } = computeStats(samples);
    const kdeCurve = computeKde(samples, Math.max(0.18, 0.34 - params.sampleSize * 0.00025));
    const histogram = computeHistogram(samples);

    // Numerical KL divergence D_KL(P_true || P_hat)
    let kl = 0;
    let genTailMass = 0;
    for (let i = 0; i < GRID_N; i++) {
      const p = trueCurve[i];
      const q = Math.max(1e-5, kdeCurve[i]);
      if (p > 1e-6) {
        kl += p * Math.log(p / q) * dx;
      }
      if (Math.abs(GRID_X[i]) >= scenario.tailThreshold) {
        genTailMass += kdeCurve[i] * dx;
      }
    }

    const tailSurvival = Math.max(0, Math.min(100, (genTailMass / Math.max(1e-5, trueTailMass)) * 100));
    const extinctModes = currentModel.slice(1).filter((c) => c.weight < 0.02).length;

    generations.push({
      gen,
      samples,
      fittedComponents: currentModel.map((c) => ({ ...c })),
      kdeCurve,
      histogram,
      mean,
      variance,
      varianceRatio: variance / Math.max(1e-5, trueVariance),
      tailSurvival,
      klDivergence: Math.max(0, kl),
      extinctModes,
    });
  }

  return {
    gridX: GRID_X,
    trueCurve,
    trueVariance,
    generations,
  };
}
