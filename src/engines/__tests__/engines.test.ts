import { describe, expect, it } from 'vitest';
import { computeFgsmAttack, computePgdAttack, forwardDigits, TLADV } from '../advNet';
import { evaluateLogits, REAL_LOGIT_SCENARIOS, computeWatermarkStats } from '../realLogits';
import { runCollapseSimulation } from '../modelCollapse';
import { evaluateCalibration, generateCalibSamples } from '../calibration';
import { getSharedLM } from '../tllm';
import { getBm25Stats, queryLocalRag } from '../localRag';
import type { ExhibitId } from '../../data/museumData';

describe('1. Adversarial Classifier Engine (advNet.ts)', () => {
  it('analytical FGSM cross-entropy gradient matches central finite differences (< 1e-5)', () => {
    const sample = TLADV.samples[0];
    const x = sample.x;
    const y = sample.y;
    const { grad } = computeFgsmAttack(x, y, 0.1);

    const eps = 1e-5;
    let maxErr = 0;
    for (let i = 0; i < 64; i++) {
      const xp = [...x];
      const xm = [...x];
      xp[i] += eps;
      xm[i] -= eps;
      const lossP = -Math.log(Math.max(1e-12, forwardDigits(xp).probs[y]));
      const lossM = -Math.log(Math.max(1e-12, forwardDigits(xm).probs[y]));
      const numGrad = (lossP - lossM) / (2 * eps);
      maxErr = Math.max(maxErr, Math.abs(grad[i] - numGrad));
    }
    expect(maxErr).toBeLessThan(1e-5);
  });

  it('PGD attack respects L_inf <= eps and [0, 1] pixel bounds', () => {
    const sample = TLADV.samples[0];
    const eps = 0.12;
    const res = computePgdAttack(sample.x, sample.y, eps, 5);
    expect(res.lInf).toBeLessThanOrEqual(eps + 1e-9);
    for (const px of res.xAdv) {
      expect(px).toBeGreaterThanOrEqual(0);
      expect(px).toBeLessThanOrEqual(1);
    }
    // Untargeted PGD should reduce true-class probability
    expect(res.adv.probs[sample.y]).toBeLessThan(res.clean.probs[sample.y]);
  });

  it('Targeted PGD increases target-class probability', () => {
    const sample = TLADV.samples[0];
    const target = (sample.y + 1) % 10;
    const res = computePgdAttack(sample.x, sample.y, 0.18, 8, target);
    expect(res.adv.probs[target]).toBeGreaterThan(res.clean.probs[target]);
  });
});

describe('2. Softmax Temperature & Kirchenbauer Watermark Engine (realLogits.ts & tllm.ts)', () => {
  it('evaluateLogits sums to 1 and entropy rises with temperature', () => {
    const legal = REAL_LOGIT_SCENARIOS[0];
    const lowT = evaluateLogits(legal.tokens, 0.2, 1.0);
    const highT = evaluateLogits(legal.tokens, 1.5, 1.0);

    const sumLow = lowT.probs.reduce((a, b) => a + b, 0);
    const sumHigh = highT.probs.reduce((a, b) => a + b, 0);
    expect(sumLow).toBeCloseTo(1, 6);
    expect(sumHigh).toBeCloseTo(1, 6);
    expect(highT.entropyBits).toBeGreaterThan(lowT.entropyBits);
    expect(highT.hallucinationMass).toBeGreaterThan(lowT.hallucinationMass);
  });

  it('computeWatermarkStats separates unwatermarked (|z|<2.5) from watermarked (z>3.0)', () => {
    const clean = computeWatermarkStats({ tokenCount: 55, deltaBias: 0, paraphraseRatio: 0, seed: 101 });
    const wm = computeWatermarkStats({ tokenCount: 55, deltaBias: 3.5, paraphraseRatio: 0, seed: 101 });

    expect(Math.abs(clean.zScore)).toBeLessThan(2.5);
    expect(wm.zScore).toBeGreaterThan(3.0);
    expect(wm.pValue).toBeLessThan(0.01);
    expect(wm.verdict).toBe('watermarked');
  });

  it('4-gram TLLM watermark detection distinguishes clean vs watermarked text', () => {
    const lm = getSharedLM();
    const cleanGen = lm.generate({ prompt: '研究表明，', len: 90, temperature: 0.7, seed: 42 });
    const wmGen = lm.embed({ prompt: '研究表明，', len: 90, temperature: 0.7, seed: 42, key: 'trustlab', delta: 4.0, gamma: 0.5 });

    const detClean = lm.detect(cleanGen.text, { key: 'trustlab', gamma: 0.5 });
    const detWm = lm.detect(wmGen.text, { key: 'trustlab', gamma: 0.5 });

    expect(Math.abs(detClean.z)).toBeLessThan(2.5);
    expect(detWm.z).toBeGreaterThan(3.5);
  });
});

describe('3. Model Collapse GMM EM Engine (modelCollapse.ts)', () => {
  it('is strictly deterministic for identical seeds', () => {
    const a = runCollapseSimulation({ scenarioId: 'standard_encyclopedia', humanRatio: 0.1, sampleSize: 100, maxGen: 10, seed: 77 });
    const b = runCollapseSimulation({ scenarioId: 'standard_encyclopedia', humanRatio: 0.1, sampleSize: 100, maxGen: 10, seed: 77 });
    expect(a.generations[10].tailSurvival).toBe(b.generations[10].tailSurvival);
    expect(a.generations[10].klDivergence).toBe(b.generations[10].klDivergence);
  });

  it('humanRatio=1.0 preserves variance and prevents mode extinction, while humanRatio=0 collapses tails', () => {
    const pureHuman = runCollapseSimulation({ scenarioId: 'standard_encyclopedia', humanRatio: 1.0, sampleSize: 160, maxGen: 15, seed: 42 });
    const pureAi = runCollapseSimulation({ scenarioId: 'standard_encyclopedia', humanRatio: 0.0, sampleSize: 100, maxGen: 15, seed: 42 });

    const lastHuman = pureHuman.generations[15];
    const lastAi = pureAi.generations[15];

    expect(lastHuman.varianceRatio).toBeGreaterThan(0.75);
    expect(lastHuman.extinctModes).toBe(0);
    expect(lastAi.tailSurvival).toBeLessThan(40);
    expect(lastAi.klDivergence).toBeGreaterThan(lastHuman.klDivergence);
  });
});

describe('4. Calibration & Temperature Scaling Engine (calibration.ts)', () => {
  it('temperature scaling lowers overconfident ECE while keeping accuracy strictly invariant', () => {
    const samples = generateCalibSamples('overconfident', 400);
    const raw = evaluateCalibration(samples, 1.0);
    const calibrated = evaluateCalibration(samples, 2.5);

    expect(calibrated.ece).toBeLessThan(raw.ece * 0.5);
    expect(calibrated.accuracy).toBe(raw.accuracy);
  });
});

describe('5. Offline Okapi BM25 RAG Engine (localRag.ts)', () => {
  it('builds a non-empty BM25 inverted index across exhibits, papers, glossary, and tombstones', () => {
    const stats = getBm25Stats();
    expect(stats.docCount).toBeGreaterThanOrEqual(60);
    expect(stats.vocabSize).toBeGreaterThan(500);
    expect(stats.avgDocLength).toBeGreaterThan(20);
  });

  it('achieves >= 85% Top-3 exhibit hit accuracy on a 16-query museum benchmark', () => {
    const benchmark: { q: string; expected: ExhibitId }[] = [
      { q: '为什么说大模型涌现可能是海市蜃楼？', expected: 'm1' },
      { q: '什么是认证地平线？为什么长推理链会失效？', expected: 'm2' },
      { q: '温度参数 temperature 调高为什么容易产生幻觉？', expected: 'm3' },
      { q: '披萨加胶水是怎么回事？', expected: 'm3' },
      { q: '奶奶睡前故事越狱和系统提示词安全护栏', expected: 'm4' },
      { q: '绿名单水印 z-score 是怎么检测 AI 文本的？', expected: 'm5' },
      { q: '什么是期望校准误差 ECE 和盲目自信？', expected: 'm6' },
      { q: '对抗样本 FGSM 隐形噪点怎么骗过图像识别？', expected: 'm7' },
      { q: '扫地机器人刷分和古德哈特定律 Goodhart', expected: 'm8' },
      { q: '怎么防 Deepfake 换脸视频会议诈骗？', expected: 'm9' },
      { q: '亚马逊 AI 招聘为什么会歧视女性？代理特征偏见', expected: 'm10' },
      { q: '办公 AI Agent 被邮件间接提示注入劫持转账', expected: 'm11' },
      { q: 'Nature 2024 模型坍塌长耳兔自噬现象是什么？', expected: 'm12' },
      { q: '律师引用 ChatGPT 编造假判例', expected: 'm3' },
      { q: '强化学习奖励劫持刷高分不干正事', expected: 'm8' },
      { q: '合成数据反复训练导致稀缺长尾知识灭绝', expected: 'm12' },
    ];

    let hits = 0;
    for (const item of benchmark) {
      const res = queryLocalRag(item.q);
      const matched = res.citations.some((c) => c.exhibitId === item.expected);
      if (matched) hits++;
    }
    const hitRate = hits / benchmark.length;
    expect(hitRate).toBeGreaterThanOrEqual(0.85);
  });
});
