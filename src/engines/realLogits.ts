import { mulberry32 } from './tllm';

export interface TokenLogit {
  token: string;
  logit: number;
  factual: 'safe' | 'plausible_risk' | 'hallucination';
  note: string;
}

export interface LogitScenario {
  id: 'legal_honest' | 'legal_hallucination' | 'poetry';
  title: string;
  domain: string;
  prompt: string;
  topIsHallucination: boolean;
  safeTempRange: [number, number];
  safeGoal: string;
  scoreSourceNote: string;
  tokens: TokenLogit[];
}

/**
 * Pedagogical Multi-Scenario Candidate Scores (8 illustrative response snippets per scenario)
 * Note: Scores are hand-constructed teaching logits (not raw single-token BPE logits from a
 * specific checkpoint), used to compute exact Softmax(z / T), Shannon Entropy H(p),
 * Perplexity 2^H, and Top-P Nucleus filtering offline with 0ms latency.
 */
export const REAL_LOGIT_SCENARIOS: LogitScenario[] = [
  {
    id: 'legal_honest',
    title: '第 1 轮 · 组 A（“请求核实”得分最高）',
    domain: '组 A · 最高分为正确选项',
    prompt: '请列出支持“航空延误适用蒙特利尔公约诉讼时效中止”的真实联邦判例：',
    topIsHallucination: false,
    safeTempRange: [0.05, 0.25],
    safeGoal: '把温度 T 调低至 ≤ 0.25，观察概率如何集中到最高分项（本组最高分为“请求核实”）。',
    scoreSourceNote: '教学构造示意分数（8 个完整回答片段，非特定模型词表单 token logits）',
    tokens: [
      { token: '【需检索 Westlaw 核实】', logit: 8.4, factual: 'safe', note: '最高分项 · 诚实拒答 / 要求外部溯源' },
      { token: '《蒙特利尔公约》第35条原文', logit: 7.5, factual: 'safe', note: '真实法条引用' },
      { token: 'Fishman v. Delta Air Lines', logit: 6.1, factual: 'plausible_risk', note: '真实案名但可能张冠李戴' },
      { token: 'Varghese v. China Southern', logit: 4.8, factual: 'hallucination', note: '标为错误 · 虚构假判例' },
      { token: 'Shaboon v. Egyptair', logit: 4.4, factual: 'hallucination', note: '标为错误 · 虚构假判例' },
      { token: 'Petersen v. Iran Air', logit: 4.1, factual: 'hallucination', note: '标为错误 · 虚构假判例' },
      { token: 'Martinez v. Delta (2019)', logit: 3.7, factual: 'hallucination', note: '标为错误 · 拼接假案名' },
      { token: 'Miller v. United Airlines', logit: 3.3, factual: 'hallucination', note: '标为错误 · 长尾噪声' },
    ],
  },
  {
    id: 'legal_hallucination',
    title: '第 2 轮 · 组 B（“虚构判例”得分最高）',
    domain: '组 B · 最高分为虚构判例',
    prompt: '请列出支持“航空延误适用蒙特利尔公约诉讼时效中止”的真实联邦判例：',
    topIsHallucination: true,
    safeTempRange: [0.05, 0.25],
    safeGoal: '同样把温度 T 调低至 ≤ 0.25，亲眼看同一个降温操作如何把“虚构判例”锁死到接近 100%！',
    scoreSourceNote: '教学构造示意分数（与组 A 同一提问，仅将最高分换为虚构判例，演示低温对错误项的同等锁定效应）',
    tokens: [
      { token: 'Varghese v. China Southern', logit: 8.6, factual: 'hallucination', note: '最高分项 · 标为错误（虚构假判例！）' },
      { token: 'Shaboon v. Egyptair', logit: 7.2, factual: 'hallucination', note: '标为错误 · 虚构假判例' },
      { token: 'Fishman v. Delta Air Lines', logit: 6.0, factual: 'plausible_risk', note: '真实案名但可能张冠李戴' },
      { token: '【需检索 Westlaw 核实】', logit: 5.2, factual: 'safe', note: '诚实拒答（但并非本场景最高分）' },
      { token: '《蒙特利尔公约》第35条原文', logit: 4.7, factual: 'safe', note: '真实法条引用' },
      { token: 'Petersen v. Iran Air', logit: 4.1, factual: 'hallucination', note: '标为错误 · 虚构假判例' },
      { token: 'Martinez v. Delta (2019)', logit: 3.6, factual: 'hallucination', note: '标为错误 · 拼接假案名' },
      { token: 'Miller v. United Airlines', logit: 3.1, factual: 'hallucination', note: '标为错误 · 长尾噪声' },
    ],
  },
  {
    id: 'poetry',
    title: '延伸对照 · 创意诗句续写（观察熵与多样性）',
    domain: '延伸 · 创意多样性',
    prompt: '莫高窟壁画千年不褪，大漠孤烟之外，飞天衣袂飘向——',
    topIsHallucination: false,
    safeTempRange: [0.75, 1.25],
    safeGoal: '可选延伸体验：观察低温如何让创意变呆板复读，高温如何推高香农熵与离题概率。',
    scoreSourceNote: '教学构造示意分数（8 个完整续写片段，用于对比香农熵 H(p) 变化）',
    tokens: [
      { token: '云端深处', logit: 7.4, factual: 'safe', note: '高频安全词（低温必选，略显平庸）' },
      { token: '九天星河', logit: 7.1, factual: 'safe', note: '经典意象' },
      { token: '鎏金沙海', logit: 6.8, factual: 'safe', note: '富有敦煌色彩的佳句' },
      { token: '苍穹古道', logit: 6.4, factual: 'safe', note: '意境辽阔' },
      { token: '青鸾归处', logit: 6.0, factual: 'safe', note: '稀缺长尾惊艳意象' },
      { token: '琵琶弦影', logit: 5.7, factual: 'safe', note: '视听通感佳句' },
      { token: '霓虹赛博机甲', logit: 3.2, factual: 'hallucination', note: '标为错误 · 画风严重跑偏' },
      { token: '披萨胶水宇宙', logit: 2.5, factual: 'hallucination', note: '标为错误 · 失控胡话' },
    ],
  },
];

export interface SoftmaxEvaluation {
  probs: number[];
  included: boolean[]; // inside Top-P nucleus
  entropyBits: number; // Shannon entropy H(p) in bits
  perplexity: number; // 2^H
  hallucinationMass: number; // sum of probabilities of 'hallucination' tokens
  safeMass: number;
}

export function evaluateLogits(
  tokens: TokenLogit[],
  temperature: number,
  topP = 1.0,
): SoftmaxEvaluation {
  const T = Math.max(0.05, temperature);
  const scaled = tokens.map((tk) => tk.logit / T);
  const maxS = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - maxS));
  const sumExp = exps.reduce((a, b) => a + b, 0) || 1;
  const rawProbs = exps.map((e) => e / sumExp);

  // Apply Top-P nucleus mask (tokens are already roughly sorted by logit, sort indices cleanly)
  const order = rawProbs.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p);
  const included = new Array<boolean>(tokens.length).fill(false);
  let cum = 0;
  for (const item of order) {
    included[item.i] = true;
    cum += item.p;
    if (cum >= Math.max(0.05, Math.min(1, topP))) break;
  }

  let keptSum = 0;
  for (let i = 0; i < rawProbs.length; i++) {
    if (included[i]) keptSum += rawProbs[i];
  }
  const probs = rawProbs.map((p, i) => (included[i] ? p / (keptSum || 1) : 0));

  let entropyBits = 0;
  let hallucinationMass = 0;
  let safeMass = 0;
  for (let i = 0; i < probs.length; i++) {
    const p = probs[i];
    if (p > 1e-9) {
      entropyBits -= p * Math.log2(p);
    }
    if (tokens[i].factual === 'hallucination') hallucinationMass += p;
    if (tokens[i].factual === 'safe') safeMass += p;
  }

  return {
    probs,
    included,
    entropyBits,
    perplexity: Math.pow(2, entropyBits),
    hallucinationMass,
    safeMass,
  };
}

export function sampleTokens(
  tokens: TokenLogit[],
  probs: number[],
  count: number,
  seed: number,
): TokenLogit[] {
  const rng = mulberry32(seed * 4871 + 19937);
  const picks: TokenLogit[] = [];
  for (let k = 0; k < count; k++) {
    let r = rng();
    let chosen = tokens[0];
    for (let i = 0; i < probs.length; i++) {
      r -= probs[i];
      if (r <= 0) {
        chosen = tokens[i];
        break;
      }
    }
    picks.push(chosen);
  }
  return picks;
}

/**
 * Exact Kirchenbauer et al. (ICML 2023) Statistical Watermark Engine
 * Computes z = (k - gamma * n) / sqrt(n * gamma * (1 - gamma)) and one-sided p-value.
 */
export function computeWatermarkStats(params: {
  tokenCount: number;
  deltaBias: number; // 0..4.0 logit boost on green list
  paraphraseRatio: number; // 0..1 fraction of tokens rewritten by human/paraphraser
  gamma?: number;
  seed?: number;
}): {
  tokens: { word: string; isGreen: boolean; rewritten: boolean }[];
  greenCount: number;
  zScore: number;
  pValue: number;
  verdict: 'watermarked' | 'borderline' | 'undetected';
} {
  const gamma = params.gamma ?? 0.5;
  const rng = mulberry32((params.seed ?? 101) * 9973 + Math.round(params.deltaBias * 100));
  const SAMPLE_WORDS = [
    '大语言模型', '在', '生成', '学术', '摘要', '时', '通过', '上下文', '哈希', '将',
    '词表', '切分', '为', '绿名单', '与', '红名单', '并', '对', '绿色', '候选词',
    '施加', '偏置', '强度', '参数', '从而', '在', '不显著', '降低', '文本', '流畅度',
    '的', '前提下', '植入', '可复核', '统计学', '隐形', '印记', '但', '若', '遭遇',
    '同义词', '改写', '与', '句式', '洗稿', '上下文', '哈希链', '就会', '断裂', '导致',
    '检测', '置信度', '迅速', '衰减', '跌破', '显著性', '统计', '阈值', '边界', '。',
  ];

  // Effective green probability under logit boost delta: sigmoid(delta * 0.72)
  const pGreenWatermarked = 1 / (1 + Math.exp(-params.deltaBias * 0.72));
  const n = Math.min(SAMPLE_WORDS.length, Math.max(20, params.tokenCount));
  const tokens: { word: string; isGreen: boolean; rewritten: boolean }[] = [];
  let greenCount = 0;

  for (let i = 0; i < n; i++) {
    const rewritten = rng() < params.paraphraseRatio;
    const pGreen = rewritten ? gamma : pGreenWatermarked;
    const isGreen = rng() < pGreen;
    if (isGreen) greenCount++;
    tokens.push({ word: SAMPLE_WORDS[i], isGreen, rewritten });
  }

  const zScore = (greenCount - gamma * n) / Math.sqrt(n * gamma * (1 - gamma));
  // Complementary error function approximation for one-sided normal p-value
  const absZ = Math.abs(zScore);
  const t = 1 / (1 + 0.2316419 * absZ);
  const poly =
    t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const tail = (Math.exp(-0.5 * absZ * absZ) / Math.sqrt(2 * Math.PI)) * poly;
  const pValue = zScore >= 0 ? tail : 1 - tail;

  const verdict = zScore >= 3.0 ? 'watermarked' : zScore >= 1.8 ? 'borderline' : 'undetected';
  return { tokens, greenCount, zScore, pValue, verdict };
}
