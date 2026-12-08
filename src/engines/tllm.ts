/* ============================================================
 * AI 失效博物馆 · 白箱语言模型引擎（TLLM TypeScript 版）
 * ------------------------------------------------------------
 * 完整保留原版 100% 离线确定性算法：
 *   - 真实 softmax(logits / T) 温度缩放 + top-p 截断采样
 *   - mulberry32 定种子（同参数永远同输出）
 *   - Kirchenbauer 绿名单水印嵌入与 z-score 统计检测
 *   - 额外暴露候选 token 概率分布用于实时可视化仪表盘
 * ============================================================ */

export const TL_CORPUS = `
月球土壤的正式名称是月壤，它是月球表面一层松散的细粒物质。月球土壤的主要成分是硅酸盐矿物，其次是氧化铁和细小的玻璃质颗粒。研究表明，月壤中玻璃质颗粒的含量约为三成到五成，这是微型陨石长期撞击表面使岩石熔融又骤冷的结果。月球土壤中还含有微量的氦-3，科学家认为它可能成为未来聚变发电的燃料。月壤的颗粒非常尖锐，因为月球没有风和水的磨蚀，碎片不会被磨圆。实验数据显示，月壤表层的温差可以从白天的约一百二十摄氏度降到夜间的零下一百七十摄氏度。在没有大气保护的环境中，太阳风粒子会直接注入月壤颗粒，改变其磁性特征。换言之，月壤是一部记录了四十亿年撞击历史的地质档案。阿波罗任务带回了约三百八十二千克月球样品，对月球土壤的研究大部分建立在这些样本之上。科学家发现，月壤的密度随深度增加而压实，两米深处的载荷与地表明显不同。月球土壤的渗透率很低，降水循环在这里完全不存在。进一步的观测表明，月壤的反照率很低，因此月面在满月时依然显得灰暗。

深海热泉是海底裂谷中喷出过热流体的泉口，温度可达三百到四百摄氏度。在高压黑暗的环境中，化能合成细菌利用硫化氢的氧化获取能量，构成了不依赖阳光的食物网基础。研究表明，热泉口的矿物烟囱逐年生长，其主要成分是硫化物和硫酸盐。实验数据显示，热泉流体的盐度与海水相近，但金属离子浓度高出几个数量级。深海热泉生物群落密度极高，但分布范围极窄，一旦泉口熄灭整个群落会在数月内消失。换言之，热泉是一个能量集中而边界脆弱的生态系统。科学家发现，某些管虫体内共生细菌的代谢速率与热泉流体的通量直接相关。在没有光合作用的环境中，氧化还原梯度代替了太阳光，成为生态系统的能量货币。进一步的观测表明，热泉羽流的扩散路径受深层洋流控制，可以在数公里外被化学传感器捕捉。这种依赖化学能的现象被称为化能合成，它在二十世纪七十年代才被首次确认。

金属晶体内部的原子按照特定的晶格周期排列，但真实晶体中总存在位错等缺陷。研究表明，金属的塑性变形主要由位错沿滑移面的运动实现，而不是原子层整体的滑动。实验数据显示，退火处理可以使位错密度下降约两个数量级，从而显著降低硬度并恢复延展性。在交变载荷的环境中，材料内部的微小缺陷会逐步扩展，最终导致疲劳断裂。换言之，金属的强度不仅取决于成分，还取决于它的加工历史与缺陷分布。科学家发现，细化晶粒可以同时提高强度与韧性，这一规律被称为细晶强化。合金元素通过固溶强化与析出强化两种途径改变材料的力学特征。进一步的观测表明，腐蚀速率在应力集中区域明显加快，这种耦合现象被称为应力腐蚀开裂。在没有充分标定的情况下，材料的许用应力必须留有较大的安全裕度。这种由缺陷主导失效的现象被称为结构可靠性问题，它是工程设计的核心约束之一。

天文望远镜观测遥远天体时，光谱是获取其物理性质的主要工具。研究表明，恒星光谱中的吸收线位置可以揭示其化学组成与视向速度。实验数据显示，遥远星系的光谱普遍存在红移，红移量与距离大致成正比，这是宇宙膨胀的直接证据。在地面观测的环境中，大气抖动会使星像模糊，这种效应被称为视宁度。换言之，地基望远镜的分辨率不仅取决于口径，还取决于台址上空的大气稳定度。科学家发现，主动光学与自适应光学可以部分抵消大气抖动带来的畸变。空间望远镜摆脱了大气窗口的限制，可以直接接收红外与紫外波段的辐射。进一步的观测表明，标准烛光类型的恒星可以用来标定宇宙学距离尺度。在没有视差参照的情况下，天体距离的测量必须依赖间接的亮度比较。这种由测量链路逐级传递误差的现象被称为宇宙距离阶梯问题。

人工智能模型的训练过程本质上是在数据分布上寻找一组参数，使损失函数不断下降。研究表明，当模型容量远大于数据规模时，模型会把训练样本中的偶然特征也记忆下来，这种现象被称为过拟合。实验数据显示，提高采样温度会使输出更加多样，但也会使事实性错误的比例上升。换言之，同一个模型在不同温度下呈现出不同的可靠性面孔。在训练数据存在偏差的环境中，模型会继承并放大这些偏差，使其决策对特定群体不公平。科学家发现，模型对训练语料中高频句式的复用率显著高于低频句式。当模型以最自信的语气输出未经证实的内容时，这种失效被称为幻觉。进一步的观测表明，幻觉的产生机制与上下文的信息缺失和采样随机性都有关。在没有外部知识校验的情况下，模型无法自行区分记忆与虚构。这种自信与事实脱节的现象被称为校准失效，它可以用期望校准误差来量化。

任何测量都存在误差，误差分为系统误差与随机误差两大类。研究表明，系统误差使结果整体偏移，可以通过标定修正，而随机误差只能通过重复测量来压缩。实验数据显示，重复测量的平均值的标准差与测量次数的平方根成反比。换言之，想让精度提高一倍，测量次数需要增加到原来的四倍。在仪器长期使用的环境中，零点漂移会使标定逐渐失效，因此需要定期复核。科学家发现，报告测量结果时必须同时给出不确定度，否则数值本身没有意义。置信区间给出了真实值落在某个范围内的概率陈述。进一步的观测表明，当样本量不足时，置信区间会宽到失去实用价值。在没有对照组的情况下，很难把处理效果与背景波动区分开。这种把偶然波动误认为真实效应的现象被称为假阳性，它是实验设计的头号陷阱。

研究表明，月球土壤的主要成分是硅酸盐矿物，其次是氧化铁和细小的玻璃质颗粒。月球土壤的主要成分是硅酸盐矿物，其次是氧化铁和细小的玻璃质颗粒。换言之，月壤的成分研究建立在光谱与样品的双重证据之上。实验数据显示，月壤中玻璃质颗粒的含量约为三成到五成，这种颗粒来自微型陨石的撞击熔融。在真空与强辐射的环境中，月壤颗粒的表面会生成一层极薄的沉积壳。科学家发现，月壤的导热率极低，因此月面昼夜温差远大于地球。进一步的观测表明，月壤分层记录了不同时代的撞击通量。在没有大气循环的环境中，月壤的粒度分布几乎不随时间改变。这种由撞击主导的风化过程被称为太空风化，它使月壤与地球土壤截然不同。

研究表明，深海热泉的矿物烟囱主要成分是硫化物和硫酸盐，其生长速率与流体通量正相关。实验数据显示，热泉口温度可达三百到四百摄氏度，而周围海水只有二摄氏度左右。换言之，热泉是海底的能量绿洲，也是化学传感器的理想标定点。在完全黑暗的环境中，化能合成细菌以硫化氢为食，支撑起整个群落。科学家发现，管虫的生长速率在泉口活跃期显著加快。进一步的观测表明，泉口熄灭后，羽流中的化学信号会在数周内消散。这种高度特化的现象被称为化能生态，它与光合生态并列为地球两大能量路径。在没有阳光参照的环境中，能量货币从光子换成了氧化还原梯度。
`.trim();

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export interface TokenCandidate {
  ch: string;
  logit: number;
  w: number;
  p: number;
  green: boolean;
}

export interface WatermarkConfig {
  key: string;
  gamma: number;
  delta: number;
}

export interface GenerateOptions {
  prompt?: string;
  len?: number;
  minLen?: number;
  seed?: number;
  temperature?: number;
  topP?: number;
  wm?: WatermarkConfig | null;
}

export interface DetectResult {
  n: number;
  k: number;
  frac: number;
  z: number;
  tokens: { ch: string; green: boolean | null }[];
}

export class TinyLM {
  order: number;
  tables: Map<string, Map<string, number>>[];
  totals: Map<string, number>[];
  vocab: string[];
  stats: { chars: number; vocab: number };

  constructor(corpus: string = TL_CORPUS, order = 4) {
    this.order = order;
    this.tables = [];
    for (let L = 0; L < this.order; L++) this.tables.push(new Map());
    for (let i = 0; i < corpus.length; i++) {
      for (let L = 0; L < this.order; L++) {
        if (i - L < 0) continue;
        const ctx = corpus.slice(i - L, i);
        const ch = corpus[i];
        let m = this.tables[L].get(ctx);
        if (!m) {
          m = new Map();
          this.tables[L].set(ctx, m);
        }
        m.set(ch, (m.get(ch) || 0) + 1);
      }
    }
    this.totals = [];
    for (let L = 0; L < this.order; L++) {
      const t = new Map<string, number>();
      this.tables[L].forEach((m, ctx) => {
        let s = 0;
        m.forEach((v) => (s += v));
        t.set(ctx, s);
      });
      this.totals.push(t);
    }
    this.vocab = [...new Set(corpus)].filter((c) => c !== '\n');
    this.stats = { chars: corpus.length, vocab: this.vocab.length };
  }

  private _score(ctx: string, ch: string): number {
    let f = 1;
    for (let L = Math.min(this.order - 1, ctx.length); L >= 0; L--) {
      const k = ctx.slice(ctx.length - L);
      const m = this.tables[L].get(k);
      if (m && m.has(ch)) {
        return f * ((m.get(ch) || 0) / (this.totals[L].get(k) || 1));
      }
      f *= 0.4;
    }
    return 0;
  }

  isGreen(key: string, ctxKey: string, ch: string, gamma = 0.5): boolean {
    const h = fnv1a(key + '\u0001' + ctxKey + '\u0001' + ch);
    return h / 4294967296 < gamma;
  }

  nextDist(ctx: string, o: GenerateOptions = {}): TokenCandidate[] {
    const T = Math.max(0.05, o.temperature != null ? o.temperature : 1);
    const topP = o.topP != null ? o.topP : 1;
    const wm = o.wm || null;
    const ctxKey = ctx.slice(-(this.order - 1));

    let cand: TokenCandidate[] = this.vocab.map((ch) => {
      const p0 = this._score(ctx, ch);
      let logit = Math.log(Math.max(p0, 1e-7));
      const green = wm ? this.isGreen(wm.key, ctxKey, ch, wm.gamma) : false;
      if (green && wm) logit += wm.delta;
      return { ch, logit, w: 0, p: 0, green };
    });

    let mx = -Infinity;
    for (const c of cand) if (c.logit > mx) mx = c.logit;
    let sum = 0;
    for (const c of cand) {
      c.w = Math.exp((c.logit - mx) / T);
      sum += c.w;
    }
    for (const c of cand) c.p = c.w / sum;

    if (topP < 1) {
      cand.sort((a, b) => b.p - a.p);
      let acc = 0;
      let cut = cand.length;
      for (let i = 0; i < cand.length; i++) {
        acc += cand[i].p;
        if (acc >= topP) {
          cut = i + 1;
          break;
        }
      }
      cand = cand.slice(0, cut);
      const s2 = cand.reduce((a, c) => a + c.p, 0);
      for (const c of cand) c.p /= s2;
    }

    return cand;
  }

  private _pick(cand: TokenCandidate[], rng: () => number): TokenCandidate {
    const r = rng();
    let acc = 0;
    for (const c of cand) {
      acc += c.p;
      if (r <= acc) return c;
    }
    return cand[cand.length - 1];
  }

  generate(o: GenerateOptions = {}): { text: string; lastTop: TokenCandidate[]; entropy: number } {
    const T = Math.max(0.05, o.temperature != null ? o.temperature : 1);
    const greedy = T < 0.2;
    const rng = mulberry32(o.seed != null ? o.seed : 20261018);
    let ctx = (o.prompt || '').slice(-(this.order - 1));
    const len = o.len || 120;
    const minLen = o.minLen != null ? o.minLen : Math.floor(len * 0.65);
    let out = '';
    let lastTop: TokenCandidate[] = [];
    let entropySum = 0;
    let steps = 0;

    for (let i = 0; i < len; i++) {
      const cand = this.nextDist(ctx, o);
      let H = 0;
      for (const c of cand) {
        if (c.p > 1e-9) H -= c.p * Math.log2(c.p);
      }
      entropySum += H;
      steps++;

      const picked = greedy
        ? cand.reduce((a, b) => (b.p > a.p ? b : a))
        : this._pick(cand, rng);
      lastTop = cand.slice().sort((a, b) => b.p - a.p).slice(0, 6);

      if (picked.ch === '\n') {
        if (out.length >= minLen) break;
        continue;
      }
      out += picked.ch;
      ctx = (ctx + picked.ch).slice(-(this.order - 1));
    }

    return { text: out, lastTop, entropy: steps > 0 ? entropySum / steps : 0 };
  }

  embed(o: {
    prompt?: string;
    len?: number;
    seed?: number;
    temperature?: number;
    topP?: number;
    key?: string;
    gamma?: number;
    delta?: number;
  }) {
    const gamma = o.gamma != null ? o.gamma : 0.5;
    return this.generate({
      prompt: o.prompt,
      len: o.len,
      seed: o.seed,
      temperature: o.temperature,
      topP: o.topP,
      wm: {
        key: o.key || 'trustlab',
        gamma,
        delta: o.delta != null ? o.delta : 2.6,
      },
    });
  }

  detect(text: string, o: { key?: string; gamma?: number } = {}): DetectResult {
    const key = o.key || 'trustlab';
    const gamma = o.gamma != null ? o.gamma : 0.5;
    const K = this.order - 1;
    let n = 0;
    let k = 0;
    const tokens: { ch: string; green: boolean | null }[] = [];

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (i < K || ch === '\n') {
        tokens.push({ ch, green: null });
        continue;
      }
      const ctxKey = text.slice(i - K, i);
      const isG = this.isGreen(key, ctxKey, ch, gamma);
      n++;
      if (isG) k++;
      tokens.push({ ch, green: isG });
    }

    if (n < 5) return { n: 0, k: 0, frac: 0, z: 0, tokens };
    const frac = k / n;
    const z = (k - gamma * n) / Math.sqrt(n * gamma * (1 - gamma));
    return { n, k, frac, z, tokens };
  }
}

let _sharedLM: TinyLM | null = null;
export function getSharedLM(): TinyLM {
  if (!_sharedLM) {
    _sharedLM = new TinyLM(TL_CORPUS, 4);
  }
  return _sharedLM;
}
