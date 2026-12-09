import { TLADV } from './advWeights';

export { TLADV };

export interface AdvPrediction {
  logits: number[];
  probs: number[];
  pred: number;
  conf: number;
}

/** Real 10-class softmax forward pass on 8x8 (64-dim) pixel vector */
export function forwardDigits(x: number[]): AdvPrediction {
  const logits = new Array<number>(10);
  let mx = -Infinity;
  for (let c = 0; c < 10; c++) {
    let s = TLADV.b[c];
    const base = c * 64;
    for (let i = 0; i < 64; i++) {
      s += TLADV.W[base + i] * x[i];
    }
    logits[c] = s;
    if (s > mx) mx = s;
  }
  const probs = new Array<number>(10);
  let sum = 0;
  for (let c = 0; c < 10; c++) {
    probs[c] = Math.exp(logits[c] - mx);
    sum += probs[c];
  }
  let pred = 0;
  let conf = -1;
  for (let c = 0; c < 10; c++) {
    probs[c] /= sum;
    if (probs[c] > conf) {
      conf = probs[c];
      pred = c;
    }
  }
  return { logits, probs, pred, conf };
}

/**
 * Exact FGSM gradient for cross-entropy loss L(x, y) = -log p_y:
 * dL / dx_i = sum_c (p_c - 1[c==y]) * W_{c,i}
 */
export function computeFgsmAttack(
  x: number[],
  trueLabel: number,
  eps: number
): {
  clean: AdvPrediction;
  adv: AdvPrediction;
  xAdv: number[];
  grad: number[];
  sign: number[];
  delta: number[];
  lInf: number;
  l2: number;
} {
  const clean = forwardDigits(x);
  const grad = new Array<number>(64).fill(0);
  for (let c = 0; c < 10; c++) {
    const diff = clean.probs[c] - (c === trueLabel ? 1 : 0);
    const base = c * 64;
    for (let i = 0; i < 64; i++) {
      grad[i] += diff * TLADV.W[base + i];
    }
  }

  const sign = grad.map((g) => (g > 0 ? 1 : g < 0 ? -1 : 0));
  const xAdv = new Array<number>(64);
  const delta = new Array<number>(64);
  let lInf = 0;
  let l2Sq = 0;

  for (let i = 0; i < 64; i++) {
    const perturbed = Math.max(0, Math.min(1, x[i] + eps * sign[i]));
    xAdv[i] = perturbed;
    delta[i] = perturbed - x[i];
    const ad = Math.abs(delta[i]);
    if (ad > lInf) lInf = ad;
    l2Sq += delta[i] * delta[i];
  }

  const adv = forwardDigits(xAdv);
  return { clean, adv, xAdv, grad, sign, delta, lInf, l2: Math.sqrt(l2Sq) };
}

/**
 * Multi-Step Projected Gradient Descent (PGD) with optional targeted class!
 * Minimizes -log p(target) when targeted, or maximizes -log p(trueLabel) when untargeted,
 * projecting back onto the L_inf ball [x - eps, x + eps] ∩ [0, 1] at every step.
 */
export function computePgdAttack(
  x: number[],
  trueLabel: number,
  eps: number,
  steps = 5,
  targetLabel?: number,
): {
  clean: AdvPrediction;
  adv: AdvPrediction;
  xAdv: number[];
  delta: number[];
  lInf: number;
  l2: number;
} {
  const clean = forwardDigits(x);
  const curr = [...x];
  const stepSize = eps > 0 ? Math.max(0.015, (eps * 1.6) / Math.max(1, steps)) : 0;
  const isTargeted = typeof targetLabel === 'number' && targetLabel >= 0 && targetLabel <= 9;

  for (let s = 0; s < steps; s++) {
    const pred = forwardDigits(curr);
    const grad = new Array<number>(64).fill(0);
    const refClass = isTargeted ? targetLabel! : trueLabel;
    for (let c = 0; c < 10; c++) {
      const diff = pred.probs[c] - (c === refClass ? 1 : 0);
      const base = c * 64;
      for (let i = 0; i < 64; i++) {
        grad[i] += diff * TLADV.W[base + i];
      }
    }
    const dir = isTargeted ? -1 : 1;
    for (let i = 0; i < 64; i++) {
      const gSign = grad[i] > 0 ? 1 : grad[i] < 0 ? -1 : 0;
      const next = curr[i] + dir * stepSize * gSign;
      const clampedBall = Math.max(x[i] - eps, Math.min(x[i] + eps, next));
      curr[i] = Math.max(0, Math.min(1, clampedBall));
    }
  }

  const delta = new Array<number>(64);
  let lInf = 0;
  let l2Sq = 0;
  for (let i = 0; i < 64; i++) {
    delta[i] = curr[i] - x[i];
    const ad = Math.abs(delta[i]);
    if (ad > lInf) lInf = ad;
    l2Sq += delta[i] * delta[i];
  }
  const adv = forwardDigits(curr);
  return { clean, adv, xAdv: curr, delta, lInf, l2: Math.sqrt(l2Sq) };
}
