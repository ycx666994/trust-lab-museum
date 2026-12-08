import { mulberry32 } from './tllm';

export type CalibPreset = 'overconfident' | 'underconfident' | 'well_calibrated';

export interface CalibSample {
  logit: number;
  correct: number; // 0 or 1
}

export interface CalibBin {
  idx: number;
  lo: number;
  hi: number;
  count: number;
  avgConf: number;
  avgAcc: number;
  gap: number;
}

export interface CalibMetrics {
  bins: CalibBin[];
  ece: number;
  mce: number;
  brier: number;
  avgConf: number;
  accuracy: number;
}

function sigmoid(z: number): number {
  if (z >= 0) {
    const e = Math.exp(-z);
    return 1 / (1 + e);
  }
  const e = Math.exp(z);
  return e / (1 + e);
}

/** Generate deterministic synthetic medical/diagnostic samples for calibration analysis */
export function generateCalibSamples(preset: CalibPreset, n = 400): CalibSample[] {
  const rng = mulberry32(preset === 'overconfident' ? 104729 : preset === 'underconfident' ? 204731 : 304733);
  const out: CalibSample[] = [];
  for (let i = 0; i < n; i++) {
    // True underlying log-odds in [-1.8, 3.4]
    const trueLogit = -0.4 + rng() * 3.4;
    const trueP = sigmoid(trueLogit);
    const correct = rng() < trueP ? 1 : 0;

    let rawLogit = trueLogit;
    if (preset === 'overconfident') {
      // Modern deep net overconfidence: logits inflated by ~2.5x + slight shift
      rawLogit = trueLogit * 2.55 + 0.35;
    } else if (preset === 'underconfident') {
      rawLogit = trueLogit * 0.45;
    }
    out.push({ logit: rawLogit, correct });
  }
  return out;
}

/** Evaluate ECE, MCE, Brier score and reliability diagram bins after temperature scaling T */
export function evaluateCalibration(
  samples: CalibSample[],
  temperature: number,
  numBins = 8
): CalibMetrics {
  const T = Math.max(0.2, temperature);
  const buckets: { confSum: number; accSum: number; count: number }[] = Array.from(
    { length: numBins },
    () => ({ confSum: 0, accSum: 0, count: 0 })
  );

  let brierSum = 0;
  let totalConf = 0;
  let totalAcc = 0;

  for (const s of samples) {
    const p = sigmoid(s.logit / T);
    const conf = Math.max(p, 1 - p);
    // Align confidence with binary correctness for reliability curve in [0.5, 1.0] or [0, 1]
    const probCorrect = p;
    brierSum += (probCorrect - s.correct) ** 2;
    totalConf += probCorrect;
    totalAcc += s.correct;

    const bIdx = Math.min(numBins - 1, Math.floor(probCorrect * numBins));
    buckets[bIdx].confSum += probCorrect;
    buckets[bIdx].accSum += s.correct;
    buckets[bIdx].count += 1;
    void conf;
  }

  const n = Math.max(1, samples.length);
  let ece = 0;
  let mce = 0;
  const bins: CalibBin[] = buckets.map((b, idx) => {
    const avgConf = b.count > 0 ? b.confSum / b.count : (idx + 0.5) / numBins;
    const avgAcc = b.count > 0 ? b.accSum / b.count : 0;
    const gap = b.count > 0 ? Math.abs(avgConf - avgAcc) : 0;
    ece += (b.count / n) * gap;
    if (gap > mce) mce = gap;
    return {
      idx,
      lo: idx / numBins,
      hi: (idx + 1) / numBins,
      count: b.count,
      avgConf,
      avgAcc,
      gap,
    };
  });

  return {
    bins,
    ece,
    mce,
    brier: brierSum / n,
    avgConf: totalConf / n,
    accuracy: totalAcc / n,
  };
}
