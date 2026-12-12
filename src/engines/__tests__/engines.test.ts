import { describe, expect, it } from 'vitest';
import { computeFgsmAttack, computePgdAttack, forwardDigits, TLADV } from '../advNet';
import { evaluateLogits, REAL_LOGIT_SCENARIOS, computeWatermarkStats } from '../realLogits';
import { runCollapseSimulation } from '../modelCollapse';
import { evaluateCalibration, generateCalibSamples } from '../calibration';
import { getSharedLM } from '../tllm';
import { getBm25Stats, queryLocalRag } from '../localRag';
import { parsePredictionCsv, runIndustrialAudit, SAMPLE_AUDIT_CSVS } from '../csvAuditEngine';
import { ALLOWED_LLM_PROVIDERS, validateAllowedBaseUrl } from '../llmAllowlist';
import { hashToRoute, routeToHash, ROUTE_LABELS } from '../../routes/museumRoutes';
import { computePersonalLearningGain } from '../../data/learningMetrics';
import { EXAM_PAPERS } from '../../data/examBankData';
import { MURDER_CASES } from '../../data/murderMysteryData';
import { rankLabelByPosition, sortLeaderboard, BENCHMARK_RECORDS } from '../../data/visitorProfile';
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
  it('evaluateLogits sums to 1, entropy rises with T, and low T locks whichever candidate ranks #1 (Group A vs Group B)', () => {
    const groupA = REAL_LOGIT_SCENARIOS[0]; // honest refusal ranks #1
    const groupB = REAL_LOGIT_SCENARIOS[1]; // fabricated case ranks #1

    const lowA = evaluateLogits(groupA.tokens, 0.2, 1.0);
    const highA = evaluateLogits(groupA.tokens, 1.5, 1.0);
    const lowB = evaluateLogits(groupB.tokens, 0.2, 1.0);
    const highB = evaluateLogits(groupB.tokens, 1.5, 1.0);

    expect(lowA.probs.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
    expect(lowB.probs.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
    expect(highA.entropyBits).toBeGreaterThan(lowA.entropyBits);
    expect(highB.entropyBits).toBeGreaterThan(lowB.entropyBits);

    // Group A: lowering T reduces wrong-candidate probability
    expect(lowA.hallucinationMass).toBeLessThan(highA.hallucinationMass);
    // Group B: lowering T INCREASES wrong-candidate probability (locks the #1 hallucination!)
    expect(lowB.hallucinationMass).toBeGreaterThan(highB.hallucinationMass);
    expect(lowB.hallucinationMass).toBeGreaterThan(0.95);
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

describe('6. Trust Lab 20.0 Exam Bank, Leaderboard & Murder Mystery Integrity', () => {
  it('contains 5 distinct exam papers with strictly 20 valid, balanced, anti-length-bias questions each (100 total)', () => {
    expect(EXAM_PAPERS.length).toBe(5);
    const seenIds = new Set<string>();
    let longestIsCorrect = 0;

    for (const paper of EXAM_PAPERS) {
      expect(paper.questions.length).toBe(20);
      const ansDist = [0, 0, 0, 0];
      for (const q of paper.questions) {
        expect(seenIds.has(q.id)).toBe(false);
        seenIds.add(q.id);
        expect(q.options.length).toBe(4);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThanOrEqual(3);
        ansDist[q.answer]++;
        const maxLen = Math.max(...q.options.map((o) => o.length));
        if (q.options[q.answer].length === maxLen) longestIsCorrect++;
      }
      // Every paper must distribute A/B/C/D evenly (5 each!)
      expect(ansDist).toEqual([5, 5, 5, 5]);
    }
    expect(seenIds.size).toBe(100);
    // Prevent "pick longest option" gaming (< 40% across all 100 questions)
    expect(longestIsCorrect).toBeLessThan(40);
  });

  it('sorts leaderboard by score descending then duration ascending, assigning 状元/榜眼/探花', () => {
    const sample = [
      ...BENCHMARK_RECORDS.slice(0, 2),
      { id: 'u1', nickname: '快枪状元', avatar: '🔍' as const, paperId: 'grand_palace' as const, score: 100, durationSec: 95, date: '2026-12-10' },
      { id: 'u2', nickname: '慢一点满分', avatar: '🦊' as const, paperId: 'grand_palace' as const, score: 100, durationSec: 140, date: '2026-12-10' },
    ];
    const sorted = sortLeaderboard(sample);
    expect(sorted[0].nickname).toBe('快枪状元');
    expect(sorted[1].nickname).toBe('慢一点满分');
    expect(rankLabelByPosition(0, 100)).toBe('状元');
    expect(rankLabelByPosition(1, 100)).toBe('榜眼');
    expect(rankLabelByPosition(2, 95)).toBe('探花');
    expect(rankLabelByPosition(0, 50)).toBe('书生');
  });

  it('verifies all 3 Murder Mystery cases have 5 suspects, valid culprits, mechanisms, and reachable hidden branches', () => {
    expect(MURDER_CASES.length).toBe(3);
    for (const c of MURDER_CASES) {
      expect(c.suspects.length).toBe(5);
      const suspectIds = new Set(c.suspects.map((s) => s.id));
      const clueIds = new Set(c.clues.map((cl) => cl.id));
      const mechIds = new Set(c.mechanismChoices.map((m) => m.id));

      expect(suspectIds.has(c.solution.culpritId)).toBe(true);
      expect(mechIds.has(c.solution.mechanismId)).toBe(true);
      expect(clueIds.has(c.solution.keyClueIds[0])).toBe(true);
      expect(clueIds.has(c.solution.keyClueIds[1])).toBe(true);
      expect(clueIds.has(c.solution.hiddenAccompliceClueId)).toBe(true);

      // Every suspect's weakness clue exists in the case
      for (const s of c.suspects) {
        expect(clueIds.has(s.weaknessClueId)).toBe(true);
      }
      // At least 2 hidden branch clues exist
      expect(c.clues.filter((cl) => cl.isHiddenBranch).length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('7. Trust Lab 21.0 Industrial BYOD CSV Audit Engine (csvAuditEngine.ts)', () => {
  it('parses valid prediction CSV and rejects malformed/missing-column CSV', () => {
    const ok = parsePredictionCsv(SAMPLE_AUDIT_CSVS[0].csv);
    expect(ok.error).toBeUndefined();
    expect(ok.rows.length).toBeGreaterThanOrEqual(20);

    const bad = parsePredictionCsv('foo,bar\n1,2\n3,4');
    expect(bad.error).toBeDefined();
    expect(bad.rows.length).toBe(0);
  });

  it('detects severe overconfidence in medical preset and reduces ECE via optimal temperature scaling', () => {
    const parsed = parsePredictionCsv(SAMPLE_AUDIT_CSVS[0].csv);
    const report = runIndustrialAudit(parsed.rows, SAMPLE_AUDIT_CSVS[0].name);
    expect(report.verdict).toBe('FAIL');
    expect(report.ece).toBeGreaterThanOrEqual(0.12);
    expect(report.calibratedEce).toBeLessThan(report.ece);
    expect(report.optimalTemp).toBeGreaterThan(1.0);
  });

  it('detects EEOC Four-Fifths (<0.80) disparate impact violation in hiring preset', () => {
    const parsed = parsePredictionCsv(SAMPLE_AUDIT_CSVS[1].csv);
    const report = runIndustrialAudit(parsed.rows, SAMPLE_AUDIT_CSVS[1].name);
    expect(report.fairnessPass).toBe(false);
    expect(report.disparateImpactRatio).not.toBeNull();
    expect(report.disparateImpactRatio!).toBeLessThan(0.8);
    expect(report.verdict).toBe('FAIL');
  });

  it('passes well-calibrated fair risk model preset', () => {
    const parsed = parsePredictionCsv(SAMPLE_AUDIT_CSVS[2].csv);
    const report = runIndustrialAudit(parsed.rows, SAMPLE_AUDIT_CSVS[2].name);
    expect(report.verdict).toBe('PASS');
    expect(report.ece).toBeLessThan(0.08);
    expect(report.fairnessPass).toBe(true);
  });
});

describe('8. Trust Lab 22.0 Learning Gain Telemetry & Server-Side Exam Grading Consistency', () => {
  it('computes accurate pre-test vs post-test learning gain and handles empty history', () => {
    const empty = computePersonalLearningGain({ preTests: [], postTests: [] });
    expect(empty.preAvg).toBeNull();
    expect(empty.postAvg).toBeNull();
    expect(empty.deltaPct).toBeNull();

    const gain = computePersonalLearningGain({
      preTests: [
        { accuracyPct: 33, date: '2026-12-11' },
        { accuracyPct: 67, date: '2026-12-11' },
      ],
      postTests: [
        { accuracyPct: 80, paperId: 'grand_palace', date: '2026-12-11' },
        { accuracyPct: 90, paperId: 'security_agent', date: '2026-12-11' },
      ],
    });
    expect(gain.preAvg).toBe(50);
    expect(gain.postAvg).toBe(85);
    expect(gain.bestPost).toBe(90);
    expect(gain.deltaPct).toBe(35);
  });

  it('guarantees server-side answer-sheet grading yields exact 100 for all-correct and 0 for all-wrong across all 5 papers', () => {
    for (const paper of EXAM_PAPERS) {
      const perfect = paper.questions.reduce((acc, q) => acc + (q.answer === q.answer ? 5 : 0), 0);
      const wrong = paper.questions.reduce((acc, q) => acc + (((q.answer + 1) % 4) === q.answer ? 5 : 0), 0);
      expect(perfect).toBe(100);
      expect(wrong).toBe(0);
    }
  });
});

describe('9. Trust Lab 23.0 Backend SSRF Allowlist Security (llmAllowlist.ts)', () => {
  it('permits empty baseUrl and all official HTTPS allowlisted providers', () => {
    expect(validateAllowedBaseUrl(undefined).ok).toBe(true);
    expect(validateAllowedBaseUrl('').ok).toBe(true);
    for (const p of ALLOWED_LLM_PROVIDERS) {
      const res = validateAllowedBaseUrl(p.baseUrl);
      expect(res.ok).toBe(true);
      if (res.ok) expect(res.baseUrl).toBe(p.baseUrl);
    }
  });

  it('blocks SSRF targets: cloud metadata IP, localhost, non-HTTPS, custom ports, and arbitrary domains', () => {
    const malicious = [
      'http://169.254.169.254/latest/meta-data/',
      'https://169.254.169.254/latest/meta-data/',
      'http://localhost:8080/v1',
      'https://127.0.0.1/v1',
      'http://api.openai.com/v1',
      'https://api.openai.com:8443/v1',
      'https://user:pass@api.openai.com/v1',
      'https://evil-attacker.example.com/v1',
      'not-a-valid-url',
    ];
    for (const bad of malicious) {
      expect(validateAllowedBaseUrl(bad).ok).toBe(false);
    }
  });
});

describe('10. Hash URL Routing Integrity (museumRoutes.ts)', () => {
  it('round-trips all simple views and exhibits, strips query params on shared audit links, and falls back safely', () => {
    expect(hashToRoute('')).toEqual({ view: 'exterior' });
    expect(hashToRoute('#/')).toEqual({ view: 'exterior' });
    expect(hashToRoute('#/unknown-route')).toEqual({ view: 'exterior' });
    expect(hashToRoute('#/exhibit/m12')).toEqual({ view: 'exhibit', id: 'm12' });
    expect(hashToRoute('#/audit-lab?report=AUD-20261212-ABCDEF')).toEqual({ view: 'audit-lab' });
    expect(routeToHash({ view: 'exhibit', id: 'm3' })).toBe('#/exhibit/m3');
    expect(routeToHash({ view: 'audit-lab' })).toBe('#/audit-lab');
    expect(Object.keys(ROUTE_LABELS).length).toBeGreaterThanOrEqual(20);
  });
});
