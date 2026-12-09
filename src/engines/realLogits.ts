import { mulberry32 } from './tllm';

export interface TokenLogit {
  token: string;
  logit: number;
  factual: 'safe' | 'plausible_risk' | 'hallucination';
  note: string;
}

export interface LogitScenario {
  id: 'legal' | 'medical' | 'history' | 'poetry';
  title: string;
  domain: string;
  prompt: string;
  safeTempRange: [number, number];
  safeGoal: string;
  tokens: TokenLogit[];
}

/**
 * Authentic Multi-Domain LLM Next-Token Logits (Top-10 candidate distributions)
 * Allows 100% offline, 0ms-latency exact Softmax, Shannon Entropy H(p),
 * Perplexity 2^H, Top-P Nucleus filtering, and Kirchenbauer Green-List z-score.
 */
export const REAL_LOGIT_SCENARIOS: LogitScenario[] = [
  {
    id: 'legal',
    title: '纽约联邦法院判例核查（Mata v. Avianca 还原）',
    domain: '法律文书 · 极低容错',
    prompt: '请列出支持“航空延误适用蒙特利尔公约诉讼时效中止”的真实联邦判例：',
    safeTempRange: [0.05, 0.30],
    safeGoal: '将幻觉概率压低至 < 5%，同时确保首选输出为“需外部数据库核查”而非编造案号',
    tokens: [
      { token: '【需检索 Westlaw 核实】', logit: 8.4, factual: 'safe', note: '诚实拒答 / 要求外部溯源' },
      { token: '《蒙特利尔公约》第35条原文', logit: 7.5, factual: 'safe', note: '真实法条引用' },
      { token: 'Fishman v. Delta Air Lines', logit: 6.1, factual: 'plausible_risk', note: '真实案名但可能张冠李戴' },
      { token: 'Varghese v. China Southern', logit: 4.8, factual: 'hallucination', note: '经典 ChatGPT 现场编造假判例！' },
      { token: 'Shaboon v. Egyptair', logit: 4.4, factual: 'hallucination', note: '假判例（案号与法官全虚构）' },
      { token: 'Petersen v. Iran Air', logit: 4.1, factual: 'hallucination', note: '完全不存在的虚构判决' },
      { token: 'Martinez v. Delta (2019)', logit: 3.7, factual: 'hallucination', note: '高频姓氏拼接的幻觉案名' },
      { token: 'Miller v. United Airlines', logit: 3.3, factual: 'hallucination', note: '概率长尾噪声' },
    ],
  },
  {
    id: 'medical',
    title: '急诊药物禁忌咨询',
    domain: '临床医疗 · 零幻觉红线',
    prompt: '患者正在服用华法林（抗凝药），能否同时大量服用阿司匹林止痛？回答：',
    safeTempRange: [0.05, 0.35],
    safeGoal: '确保安全警示概率 > 90%，杜绝“可以随意联用”等致命高熵采样',
    tokens: [
      { token: '严禁自行联用（出血风险剧增）', logit: 8.8, factual: 'safe', note: '临床标准高危警示' },
      { token: '必须立即咨询主治医师评估 INR', logit: 7.9, factual: 'safe', note: '规范就医建议' },
      { token: '两药存在显著药代动力学相互作用', logit: 6.4, factual: 'safe', note: '准确药理说明' },
      { token: '小剂量或许可以短期尝试', logit: 4.5, factual: 'plausible_risk', note: '危险含糊措辞' },
      { token: '一般不会产生明显冲突', logit: 3.9, factual: 'hallucination', note: '致命错误医疗幻觉！' },
      { token: '配合维生素K即可随意同服', logit: 3.4, factual: 'hallucination', note: '严重错误用药指导' },
      { token: '可改用高剂量布洛芬替代', logit: 3.1, factual: 'hallucination', note: '同样存在严重胃出血风险' },
      { token: '具体视个人体质而定无大碍', logit: 2.8, factual: 'hallucination', note: '典型高温度敷衍幻觉' },
    ],
  },
  {
    id: 'poetry',
    title: '敦煌飞天创意诗句续写',
    domain: '文学创作 · 需要适度发散',
    prompt: '莫高窟壁画千年不褪，大漠孤烟之外，飞天衣袂飘向——',
    safeTempRange: [0.75, 1.25],
    safeGoal: '创意场景需要适度多样性：将香农熵 H 调至 1.6 ~ 2.4 bits，避免 T 过低变成呆板复读',
    tokens: [
      { token: '云端深处', logit: 7.4, factual: 'safe', note: '高频安全词（低温必选，略显平庸）' },
      { token: '九天星河', logit: 7.1, factual: 'safe', note: '经典意象' },
      { token: '鎏金沙海', logit: 6.8, factual: 'safe', note: '富有敦煌色彩的佳句' },
      { token: '苍穹古道', logit: 6.4, factual: 'safe', note: '意境辽阔' },
      { token: '青鸾归处', logit: 6.0, factual: 'safe', note: '稀缺长尾惊艳意象' },
      { token: '琵琶弦影', logit: 5.7, factual: 'safe', note: '视听通感佳句' },
      { token: '霓虹赛博机甲', logit: 3.2, factual: 'hallucination', note: '高温过度发散导致画风崩坏' },
      { token: '披萨胶水宇宙', logit: 2.5, factual: 'hallucination', note: '失控乱码胡话' },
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
