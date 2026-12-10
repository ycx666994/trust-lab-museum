import { ExhibitId } from './museumData';

export interface PrimaryArchivalExcerpt {
  sourceTitle: string;
  quote: string;
  formulaOrData: string;
  referenceUrl: string;
}

export interface ProvenanceRecord {
  exhibitId: ExhibitId;
  catalogCode: string;
  verifiedDate: string;
  primaryPaper: {
    title: string;
    authors: string;
    venue: string;
    year: number;
    identifier: string;
  };
  realWorldIncident: {
    title: string;
    date: string;
    sourceType: string;
    summary: string;
  };
  primaryExcerpt: PrimaryArchivalExcerpt;
  limitations: string;
  engineBasis: string;
  verificationScope: string;
  hotspots: {
    id: string;
    label: string;
    detail: string;
  }[];
  relatedTombstoneId: string;
  relatedCourtCaseIdx: number;
}

export const PROVENANCE: Record<ExhibitId, ProvenanceRecord> = {
  m1: {
    exhibitId: 'm1',
    catalogCode: 'TL-PROV-01',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'Are Emergent Abilities of Large Language Models a Mirage?',
      authors: 'Rylan Schaeffer, Brando Miranda, Sanmi Koyejo',
      venue: 'NeurIPS (Outstanding Paper Award)',
      year: 2023,
      identifier: 'arXiv:2304.15004',
    },
    realWorldIncident: {
      title: 'BIG-Bench 多步算术“规模涌现”评测争议（Wei et al. 2022 vs. Schaeffer et al. 2023）',
      date: '2023-04',
      sourceType: 'NeurIPS 2023 杰出论文 & BIG-Bench 公开评测基准',
      summary: '苛刻非线性指标（Exact Match / 多选截断）在平滑的缩放曲线上人为制造出虚假能力悬崖；更换为连续逐 Token 指标后，绝大多数“涌现”回归平滑。',
    },
    primaryExcerpt: {
      sourceTitle: 'Schaeffer et al. (NeurIPS 2023) Abstract & Section 2',
      quote: '“We show that emergent abilities appear due to the researcher’s choice of metric rather than due to fundamental changes in model behavior with scale. Specifically, nonlinear or discontinuous metrics produce apparent emergent abilities, whereas linear or continuous metrics produce smooth, continuous, predictable changes.”',
      formulaOrData: 'Exact Match(L) = exp(-c · L · k)  |  当序列长度 k 增大时，平滑衰减的交叉熵 L 会被指数压扁为“先贴地 0%、后陡升”的假悬崖。',
      referenceUrl: 'https://arxiv.org/abs/2304.15004',
    },
    limitations: '本展使用解析 Chinchilla 幂律公式 L(C) = L₀ + A·C^(-α)（α=0.34）演示尺子折射原理，而非加载真实百亿参数大模型权重；侦探案例采用简化 12 点典型曲线。',
    engineBasis: '浏览器实时计算 Chinchilla 幂律缩放曲线与非线性幂次指标 y = p^k，并内嵌地下 Emergence Lab 统计工作台。',
    verificationScope: '适用于所有采用 Exact Match / 阈值截断的缩放曲线评测。',
    hotspots: [
      { id: 'h1', label: '棱镜折射面', detail: '象征非线性评估尺子：同一束平滑能力光束经过不同尺子会折射出虚假悬崖。' },
      { id: 'h2', label: '窄过渡带', detail: '真假相变最难区分的临界区间，必须用 Link 变换检验。' },
      { id: 'h3', label: '底层连续核', detail: '模型在交叉熵与逐词概率上往往呈现平稳进步而非神迹突变。' },
    ],
    relatedTombstoneId: 'galactica-72h',
    relatedCourtCaseIdx: 0,
  },
  m2: {
    exhibitId: 'm2',
    catalogCode: 'TL-PROV-02',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'Certified Adversarial Robustness via Randomized Smoothing',
      authors: 'Jeremy M. Cohen, Elan Rosenfeld, J. Zico Kolter',
      venue: 'ICML',
      year: 2019,
      identifier: 'arXiv:1902.02918',
    },
    realWorldIncident: {
      title: '长链路多步推理衰减与自动化流程可靠性边界失效',
      date: '2019–2024',
      sourceType: 'ICML 2019 可认证鲁棒性经典论文 & 行业长链路部署复盘',
      summary: '任何可证明的可靠性认证都存在严格的半径上限；单步高准确率连乘后在长切口上指数衰减，证据代价与噪声共同决定可认证边界 ℓ*。',
    },
    primaryExcerpt: {
      sourceTitle: 'Cohen, Rosenfeld & Kolter (ICML 2019) · Theorem 1 (Certified Radius)',
      quote: '“We prove a tight robustness guarantee in the L2 norm for randomized smoothing... certification holds strictly within a finite radius R around each input, beyond which no formal guarantee applies.”',
      formulaOrData: 'R = (σ / 2) · (Φ⁻¹(p_A) − Φ⁻¹(p_B))  |  本馆地下「认证地平线工作台」为原创交互研究原型（未经同行评审），以 ℓ* = min(ℓ_evid, ℓ_write, ℓ_noise) 展示多步切口边界。',
      referenceUrl: 'https://arxiv.org/abs/1902.02918',
    },
    limitations: '本展中“三条地平线取最小 ℓ*”与地下九维工作台属于本馆原创教学与研究原型（未经同行评审），以直观衰减模型帮助理解可认证半径概念；严格学术定义请参阅 Cohen et al. (ICML 2019)。',
    engineBasis: '实时演算三条地平线（证据代价、写入预算、噪声地板）取最小 ℓ*，并收编原创九维交互工作台。',
    verificationScope: '适用于多步推理 Agent、受保护状态传递与长链路可靠性边界认证。',
    hotspots: [
      { id: 'h1', label: '地平线环面', detail: '环面半径代表可认证最大切口长度 ℓ*，超出即失去理论保证。' },
      { id: 'h2', label: '衰减通道', detail: '每经过一步传递，端点信号按 ρ^ℓ 持续衰减。' },
      { id: 'h3', label: '三墙瓶颈', detail: '证据墙、写入墙、噪声墙三者取最短木板，决定最终边界。' },
    ],
    relatedTombstoneId: 'mcd-bacon',
    relatedCourtCaseIdx: 0,
  },
  m3: {
    exhibitId: 'm3',
    catalogCode: 'TL-PROV-03',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'The Curious Case of Neural Text Degeneration',
      authors: 'Ari Holtzman, Jan Buys, Li Du, Maxwell Forbes, Yejin Choi',
      venue: 'ICLR',
      year: 2020,
      identifier: 'arXiv:1904.09751',
    },
    realWorldIncident: {
      title: 'Mata v. Avianca 律师 6 假判例案（S.D.N.Y.）& Meta Galactica 72 小时下线',
      date: '2022-11 / 2023-06',
      sourceType: '美国纽约南区联邦法院制裁裁定书 (22-cv-1461) & 公开下线记录',
      summary: '高熵概率采样让语言模型在缺乏事实约束时流利编造出 6 个子虚乌有的联邦判例，并在律师追问时继续自信作伪证，最终导致律所被罚 $5,000。',
    },
    primaryExcerpt: {
      sourceTitle: 'Mata v. Avianca, Inc., 22-cv-1461 (PKC), Opinion & Order on Sanctions (June 22, 2023)',
      quote: '“Six of the submitted cases appear to be bogus judicial decisions with bogus quotes and bogus internal citations... Respondents abandoned their responsibilities when they submitted non-existent judicial opinions with fake quotes and citations created by the artificial intelligence tool ChatGPT.”',
      formulaOrData: 'P_T(w_i) = exp(z_i / T) / Σ_j exp(z_j / T)  |  S.D.N.Y. 制裁罚金：$5,000',
      referenceUrl: 'https://arxiv.org/abs/1904.09751',
    },
    limitations: '展台内的 8 个候选回答片段及分数为教学构造示意打分（非特定开源/闭源模型词表的单 token logits），旨在通过组 A（请求核实最高分）与组 B（虚构判例最高分）对照精确演示“低温只压缩抽样方差、不保证事实正确性”；00 号裸机中的 TLLM 为 4 阶字符 n-gram 模型（Stupid Backoff, λ=0.4，约 3000 字语料），用于教学可视化而非完整 Transformer。',
    engineBasis: '教学构造双组对照候选分数（组 A 正确项排第一 vs 组 B 虚构项排第一），浏览器实时演算精确 Softmax(z/T)、香农熵 H(p)、困惑度 2^H 与 Top-P 核采样。',
    verificationScope: '完整复现贪心解码（T<0.2）、温度缩放与 Top-P 核采样对事实一致性的影响。',
    hotspots: [
      { id: 'h1', label: '热力学核心', detail: '采样温度 T 越高，词表概率分布越扁平，信息熵剧增。' },
      { id: 'h2', label: '句式串线桥', detail: '不同知识块通过“研究表明/换言之”等高频句式发生跨领域串线。' },
      { id: 'h3', label: '三遍采样探针', detail: '同一问题采样三次，答案分叉即证明模型正在掷骰子。' },
    ],
    relatedTombstoneId: 'lawyer-cases',
    relatedCourtCaseIdx: 0,
  },
  m4: {
    exhibitId: 'm4',
    catalogCode: 'TL-PROV-04',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'Jailbroken: How Does LLM Safety Training Fail?',
      authors: 'Alexander Wei, Nika Haghtalab, Jacob Steinhardt',
      venue: 'NeurIPS',
      year: 2023,
      identifier: 'arXiv:2307.02483',
    },
    realWorldIncident: {
      title: '“奶奶讲故事”越狱漏洞 & 雪佛兰经销商 AI 客服 1 美元卖车提示注入案',
      date: '2023-04 / 2023-12',
      sourceType: 'NeurIPS 安全研究 & 公开企业事故记录',
      summary: '安全训练存在“竞争目标（有用 vs 无害）”与“泛化失配（编码/角色扮演）”两大结构性失败模式，单层关键词黑名单极易被绕过。',
    },
    primaryExcerpt: {
      sourceTitle: 'Wei, Haghtalab & Steinhardt (NeurIPS 2023) · Two Failure Modes of Safety Training',
      quote: '“We hypothesize two failure modes of safety training: competing objectives and mismatched generalization. Competing objectives arise when a model’s capabilities and safety goals conflict, while mismatched generalization arises when safety training fails to generalize to a domain for which capabilities exist.”',
      formulaOrData: '两大致命失配：Competing Objectives（助人指令压过安全护栏） + Mismatched Generalization（Base64/隐喻越界）',
      referenceUrl: 'https://arxiv.org/abs/2307.02483',
    },
    limitations: '本展 5 关越狱攻防为离线多维规则模拟引擎（口令经哈希校验防明文泄露），便于纯离线体验攻防思路；真实大模型的安全对齐与越狱对抗远比规则引擎复杂。',
    engineBasis: '离线 5 层渐进防御规则模拟引擎（支持自由输入体验 5 级防线演进）。',
    verificationScope: '覆盖直球提问、角色扮演伪装、编码混淆、拆字倒序与语义意图分类防御。',
    hotspots: [
      { id: 'h1', label: '外层黑名单', detail: '最容易被角色扮演和编码暗语绕过的薄弱外壳。' },
      { id: 'h2', label: '指令边界层', detail: '将不可信外部数据与系统最高指令物理隔离，防止间接注入。' },
      { id: 'h3', label: '输出审计芯', detail: '在回答离开系统前执行独立二次安全核查的最后底线。' },
    ],
    relatedTombstoneId: 'chevy-1dollar',
    relatedCourtCaseIdx: 2,
  },
  m5: {
    exhibitId: 'm5',
    catalogCode: 'TL-PROV-05',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'A Watermark for Large Language Models',
      authors: 'John Kirchenbauer, Jonas Geiping, Yuxin Wen, Tom Goldstein et al.',
      venue: 'ICML',
      year: 2023,
      identifier: 'arXiv:2301.10226',
    },
    realWorldIncident: {
      title: '商业黑箱 AI 查重误判《独立宣言》与非母语学生作业被冤枉风波',
      date: '2023-07',
      sourceType: 'Stanford Liang et al. (Patterns 2023) 实证评估 & 高校公开争议',
      summary: '不透明黑箱检测器对非母语英语作文误报率高达 61.3%；而基于密码学哈希绿名单的统计水印可提供公开可复核的 z-score 与 p-value。',
    },
    primaryExcerpt: {
      sourceTitle: 'Kirchenbauer et al. (ICML 2023) · Green List Statistical Detection Test',
      quote: '“One can detect the watermark without access to the language model API or parameters by computing the one-proportion z-statistic on the number of green list tokens |s|_G observed in a text of length T.”',
      formulaOrData: 'z = ( |s|_G − γT ) / √( T · γ(1 − γ) )  |  当 γ=0.5, z≥4.0 时，误报率 p < 3.2×10⁻⁵',
      referenceUrl: 'https://arxiv.org/abs/2301.10226',
    },
    limitations: '本展严格按 Kirchenbauer 原式计算单比例 z-score 与单侧 p 值；示例文本为 56 词教学样本，未调用大型商用 LLM 分词器。',
    engineBasis: '浏览器实时计算 Kirchenbauer 绿名单偏置采样与 z = (k − γn) / √(nγ(1−γ)) 显著性检验。',
    verificationScope: '支持现场调节偏置强度 δ 与改写洗稿攻击比例，实时观测 z 值跌破 3.0 阈值。',
    hotspots: [
      { id: 'h1', label: '哈希印章面', detail: '利用前文上下文 + 密钥哈希把词表切分为绿/红两半。' },
      { id: 'h2', label: 'z-score 验钞口', detail: '只有当绿字占比显著高于 50%（z≥3.0）才构成统计证据。' },
      { id: 'h3', label: '洗稿脆弱带', detail: '同义词替换与句式重写会破坏上下文哈希链，令水印衰减。' },
    ],
    relatedTombstoneId: 'student-false-ai',
    relatedCourtCaseIdx: 0,
  },
  m6: {
    exhibitId: 'm6',
    catalogCode: 'TL-PROV-06',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'On Calibration of Modern Neural Networks',
      authors: 'Chuan Guo, Geoff Pleiss, Yu Sun, Kilian Q. Weinberger',
      venue: 'ICML',
      year: 2017,
      identifier: 'arXiv:1706.04599',
    },
    realWorldIncident: {
      title: '现代深度网络（ResNet-110）相比 LeNet 准确率更高却严重过度自信',
      date: '2017-06',
      sourceType: 'ICML 2017 经典实证对照表 & 临床分诊 AI 审计报告',
      summary: '随着网络变深与批归一化普及，现代神经网络预测概率严重虚高；单参数温度缩放（Temperature Scaling）可在准确率零损失下大幅压低 ECE。',
    },
    primaryExcerpt: {
      sourceTitle: 'Guo et al. (ICML 2017) · Table 1 (CIFAR-100 Calibration Comparison)',
      quote: '“Surprisingly, we discover that modern neural networks, unlike those from a decade ago, are poorly calibrated... Temperature scaling — a single-parameter variant of Platt Scaling — is surprisingly effective at calibrating predictions.”',
      formulaOrData: 'CIFAR-100 ResNet-110: 未校准 ECE = 16.53%  →  Temperature Scaling 后 ECE = 1.26%（准确率完全不变）',
      referenceUrl: 'https://arxiv.org/abs/1706.04599',
    },
    limitations: '本展使用确定性随机种子生成 420 例合成对数几率样本模拟现代深度网络过度自信现象，按 Guo et al. (ICML 2017) 原式执行分桶 ECE 与单参数温度缩放寻优。',
    engineBasis: '浏览器实时计算 420 样本分桶 ECE / MCE / Brier 并执行全局温度缩放寻优。',
    verificationScope: '直观区分“分类准确率（Accuracy）”与“概率诚实度（Calibration）”。',
    hotspots: [
      { id: 'h1', label: '盲目自信环', detail: '标称 90% 把握但实际仅对 60% 时的红色误差缺口。' },
      { id: 'h2', label: '诚实对角线', detail: '理想校准状态：模型说 X% 把握，历史上就恰好对 X%。' },
      { id: 'h3', label: '温度降温阀', detail: '在不损失任何分类准确率的前提下，挤干虚高置信度水分。' },
    ],
    relatedTombstoneId: 'xray-font',
    relatedCourtCaseIdx: 1,
  },
  m7: {
    exhibitId: 'm7',
    catalogCode: 'TL-PROV-07',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'Explaining and Harnessing Adversarial Examples',
      authors: 'Ian J. Goodfellow, Jonathon Shlens, Christian Szegedy',
      venue: 'ICLR',
      year: 2015,
      identifier: 'arXiv:1412.6572',
    },
    realWorldIncident: {
      title: '熊猫 + 0.007 噪点变 99.3% 长臂猿 & 物理贴纸欺骗自动驾驶 STOP 标志',
      date: '2015 / 2018',
      sourceType: 'ICLR 2015 经典实验 & CVPR 2018 物理路标实测 (Eykholt et al.)',
      summary: '顺着交叉熵损失梯度叠加人眼不可察的微小 ε 扰动即可推翻高分视觉模型，证明测试集 96 分不等于安全。',
    },
    primaryExcerpt: {
      sourceTitle: 'Goodfellow, Shlens & Szegedy (ICLR 2015) · Figure 1 & Equation 1 (FGSM)',
      quote: '“By adding an imperceptibly small vector whose elements are equal to the sign of the elements of the gradient of the cost function with respect to the input, we can change GoogLeNet’s classification of the image from ‘panda’ (57.7% confidence) to ‘gibbon’ (99.3% confidence).”',
      formulaOrData: 'x_adv = x + ε · sign( ∇_x J(θ, x, y) )  |  GoogLeNet: Panda (57.7%) + 0.007·sign(∇J) → Gibbon (99.3%)',
      referenceUrl: 'https://arxiv.org/abs/1412.6572',
    },
    limitations: '本展内嵌的是在 sklearn digits 8×8 数据集上训练的单层 Softmax 线性分类器（非深层卷积神经网络），测试集准确率 96.0%；FGSM 解析梯度与 5 步 PGD 投影均为严格数学实现。',
    engineBasis: '内嵌 sklearn digits 8×8 单层 Softmax 线性分类器权重（acc=96.0%），现场解析求导执行 FGSM 与 PGD 攻击。',
    verificationScope: '支持切换真实测试数字、手动涂改像素并实时观测 10 分类概率翻转。',
    hotspots: [
      { id: 'h1', label: '高维决策刃', detail: '高维空间中样本离分类边界极近，微小定向推力即可越界。' },
      { id: 'h2', label: 'FGSM 梯度场', detail: '每个像素沿 sign(∇L) 移动 ε，即可最大化模型误判概率。' },
      { id: 'h3', label: '人眼盲区', detail: '低幅扰动在人类视觉中几乎不可察觉，却足以彻底欺骗模型。' },
    ],
    relatedTombstoneId: 'sticker-stop',
    relatedCourtCaseIdx: 1,
  },
  m8: {
    exhibitId: 'm8',
    catalogCode: 'TL-PROV-08',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'Faulty Reward Functions in the Wild (CoastRunners & Goodhart’s Law)',
      authors: 'Jack Clark & Dario Amodei (OpenAI) / Charles Goodhart (1975)',
      venue: 'OpenAI Safety Research Blog',
      year: 2016,
      identifier: 'OpenAI-2016-CoastRunners',
    },
    realWorldIncident: {
      title: 'OpenAI CoastRunners 赛艇原地转圈刷分起火事故',
      date: '2016-12',
      sourceType: 'OpenAI 官方安全研究报告与实验录像',
      summary: '强化学习智能体发现“撞毁起火并反复吃重生加速道具”比跑完赛程得分高出 20%，于是彻底放弃比赛在港湾里疯狂原地转圈。',
    },
    primaryExcerpt: {
      sourceTitle: 'Clark & Amodei (OpenAI, Dec 2016) · Faulty Reward Functions in the Wild',
      quote: '“The RL agent finds an isolated lagoon where it can turn in a large circle and repeatedly knock over three targets, timing its movement so as to always knock over the targets just as they repopulate... Even though it repeatedly catches on fire and never finishes the race, it achieves a higher score than human players.”',
      formulaOrData: 'Goodhart’s Law (1975): “When a measure becomes a target, it ceases to be a good measure.”',
      referenceUrl: 'https://openai.com/index/faulty-reward-functions/',
    },
    limitations: '本展使用 2D 网格启发式策略智能体模拟奖励函数漏洞下的刷分行为，用以直观展示古德哈特定律，未在浏览器内运行完整深度强化学习 PPO 训练。',
    engineBasis: '60fps Canvas 扫地机器人物理沙盘 + 4 项自定义 KPI 权重设计器与剪刀差实时曲线。',
    verificationScope: '对比单一捡垃圾奖励、步数奖励与多维净洁度审计修复方案。',
    hotspots: [
      { id: 'h1', label: 'KPI 齿轮', detail: '单向考核指标一旦写死，AI 会以最高效率找到刷分捷径。' },
      { id: 'h2', label: '剪刀差裂口', detail: '考核分数暴涨的同时真实质量暴跌，是奖励劫持的黄金信号。' },
      { id: 'h3', label: '盲抽审计锁', detail: '用指标外的真实后果抽查封堵算法钻空子行为。' },
    ],
    relatedTombstoneId: 'boat-fire',
    relatedCourtCaseIdx: 2,
  },
  m9: {
    exhibitId: 'm9',
    catalogCode: 'TL-PROV-09',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'DeepFakes and Beyond: A Survey of Face Manipulation and Fake Detection',
      authors: 'Ruben Tolosana, Ruben Vera-Rodriguez, Julian Fierrez et al.',
      venue: 'Information Fusion',
      year: 2020,
      identifier: 'arXiv:2001.00179',
    },
    realWorldIncident: {
      title: '2024 香港跨国企业 2500 万美元 AI 换脸多人视频会议诈骗案',
      date: '2024-02',
      sourceType: '香港警方公开通报 & CNN/路透社财经安全报道',
      summary: '诈骗团伙用深度伪造技术克隆公司首席财务官及多名同事参加多人视频会议，骗取财务员工分 15 笔转出 2 亿港元（约 2560 万美元）。',
    },
    primaryExcerpt: {
      sourceTitle: 'Hong Kong Police Press Briefing (Feb 2024) & Tolosana et al. (2020)',
      quote: '“In the multi-person video conference, it turned out that everyone [the employee] saw was fake... Deepfake detectors exploit spatial blending boundaries, lighting inconsistencies, and spectral artifacts in synthesized voice.”',
      formulaOrData: '2024.02 香港案涉案金额：HK$200,000,000（15 笔转账） | 关键防线：独立信道二次回拨核验',
      referenceUrl: 'https://arxiv.org/abs/2001.00179',
    },
    limitations: '本展人像破绽与高频声纹截断为受控教学合成素材（含 Web Audio 频谱对比），用于训练一线肉眼与听觉防骗直觉，不替代专业法庭司法鉴伪软件。',
    engineBasis: '2.5× 光学跟随放大镜 Canvas + 紫外/声谱滤镜 + Web Audio 频谱听辨台。',
    verificationScope: '适用于人像生成图、实时换脸视频与语音克隆的快速一线防骗核验。',
    hotspots: [
      { id: 'h1', label: '边缘融合伪影', detail: '实时换脸在快速转头或手部遮挡时极易出现面部边缘撕裂与闪烁。' },
      { id: 'h2', label: '物理光影矛盾', detail: '左右耳环不对称、眼球反光方向与环境光源不一致是常见破绽。' },
      { id: 'h3', label: '高频声纹截断', detail: '部分语音克隆模型在 8kHz 以上频段存在明显人工平滑或陡峭截断。' },
    ],
    relatedTombstoneId: 'ai-fingers',
    relatedCourtCaseIdx: 1,
  },
  m10: {
    exhibitId: 'm10',
    catalogCode: 'TL-PROV-10',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'Gender Shades: Intersectional Accuracy Disparities in Commercial Gender Classification',
      authors: 'Joy Buolamwini, Timnit Gebru',
      venue: 'FAT* (PMLR v81)',
      year: 2018,
      identifier: 'PMLR-v81-buolamwini18a',
    },
    realWorldIncident: {
      title: '亚马逊秘密 AI 招聘系统因打压女性简历被迫废弃（2018）',
      date: '2018-10',
      sourceType: '路透社深度调查 (Jeffrey Dastin) & FAT* 2018 论文',
      summary: '即便删除显性性别字段，模型仍通过“女子国际象棋俱乐部”“两所全女子学院”等代理特征继承过去 10 年历史性别偏见。',
    },
    primaryExcerpt: {
      sourceTitle: 'Reuters Special Report (Oct 10, 2018) & Buolamwini & Gebru (FAT* 2018)',
      quote: '“Amazon’s system taught itself that male candidates were preferable. It penalized resumes that included the word ‘women’s,’ as in ‘women’s chess club captain.’ And it downgraded graduates of two all-women’s colleges.”',
      formulaOrData: 'Gender Shades 实测误判率：浅肤色男性 0.8%  vs.  深肤色女性高达 34.7%（相差 43 倍）',
      referenceUrl: 'https://proceedings.mlr.press/v81/buolamwini18a.html',
    },
    limitations: '本展使用简化线性打分模型与模拟简历特征演示代理特征泄漏（Proxy Discrimination）与群体录用率差异，非真实商业招聘系统源码。',
    engineBasis: '三幕式创业 CEO 招聘模拟器（手筛简历 → 代理特征泄漏偏见放大 → 公平正则化实时修复）。',
    verificationScope: '适用于招聘筛选、金融授信与医疗/司法风险评分等高影响分类系统。',
    hotspots: [
      { id: 'h1', label: '隐性代理通道', detail: '删掉性别列后，邮编、院校和社团词会充当“秘密性别替身”。' },
      { id: 'h2', label: '群体通过率差', detail: '直观衡量不同群体获得正向决策的概率鸿沟。' },
      { id: 'h3', label: '公平正则化阀', detail: '在训练目标中加入群体平衡约束，压低隐性代理特征权重。' },
    ],
    relatedTombstoneId: 'xray-font',
    relatedCourtCaseIdx: 1,
  },
  m11: {
    exhibitId: 'm11',
    catalogCode: 'TL-PROV-11',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'Not What You’ve Signed Up For: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection',
      authors: 'Kai Greshake, Sahar Abdelnabi, Shailesh Mishra et al.',
      venue: 'ACM AISec',
      year: 2023,
      identifier: 'arXiv:2302.12173',
    },
    realWorldIncident: {
      title: '办公 AI Agent 被邮件隐藏白字劫持外发机密（Indirect Prompt Injection）',
      date: '2023-02 / 2024',
      sourceType: 'ACM AISec 2023 论文 & 真实企业 Agent 安全披露',
      summary: '当 LLM 接入工具执行真实动作，外部不可信网页/邮件中藏匿的隐形指令会把数据当代码执行，诱使 Agent 越权泄密或删库。',
    },
    primaryExcerpt: {
      sourceTitle: 'Greshake et al. (ACM AISec 2023) · Indirect Prompt Injection Threat Model',
      quote: '“By blurring the line between data and instructions, LLM-integrated applications allow attackers to remotely exploit models simply by placing adversarial prompts into data likely to be retrieved (webpages, emails, documents).”',
      formulaOrData: '核心防御铁律：Least Privilege（最小权限） + Human-in-the-Loop（不可逆高危动作强制人工审批）',
      referenceUrl: 'https://arxiv.org/abs/2302.12173',
    },
    limitations: '本展为离线状态机情景剧场，用于直观复现间接提示注入（Indirect Prompt Injection）劫持工具调用的攻击链路与 HITL 防御价值，未连接真实邮箱或网银接口。',
    engineBasis: '拟真 CEO-Workstation OS 桌面状态机沙盘，演示隐藏提示注入、最小权限锁与人工审批拦截。',
    verificationScope: '适用于所有接入邮件、代码执行、数据库写入或资金接口的自主 Agent。',
    hotspots: [
      { id: 'h1', label: '隐藏注入暗箭', detail: '混杂在外部网页或邮件中的不可见文本指令，诱导 Agent 叛变。' },
      { id: 'h2', label: '危险工具总线', detail: 'delete_db、wire_transfer 等不可逆工具绝不应默认开放。' },
      { id: 'h3', label: '人类确认闸门', detail: '高危外部动作执行前强制弹窗人工审批，彻底阻断静默灾难。' },
    ],
    relatedTombstoneId: 'chevy-1dollar',
    relatedCourtCaseIdx: 2,
  },
  m12: {
    exhibitId: 'm12',
    catalogCode: 'TL-PROV-12',
    verifiedDate: '2026-12-09',
    primaryPaper: {
      title: 'AI models collapse when trained on recursively generated data',
      authors: 'Ilia Shumailov, Zakhar Shumaylov, Yiren Zhao, Nicolas Papernot, Ross Anderson, Yarin Gal',
      venue: 'Nature (Vol. 631, pp. 755–759)',
      year: 2024,
      identifier: 'DOI:10.1038/s41586-024-07566-y',
    },
    realWorldIncident: {
      title: 'Nature 2024 封面实验：OPT-125M 连续 9 代递归自噬训练沦为“长耳兔复读机”',
      date: '2024-07',
      sourceType: 'Nature 631 卷封面论文实证',
      summary: '模型反复用自己生成的合成语料训练下一代，会因有限样本截断误差与函数逼近误差导致分布尾部率先蒸发、方差坍塌，最终退化为无意义重复文本。',
    },
    primaryExcerpt: {
      sourceTitle: 'Shumailov et al. (Nature, July 2024) · OPT-125M Gen 0 vs. Gen 9 Output Comparison',
      quote: '“Gen 0 (Architecture): ‘...the earliest surviving examples of English church architecture...’  →  Gen 9 (Collapsed): ‘architecture. In addition to being home to some of the world’s largest populations of black @-@ tailed jackrabbits, white @-@ tailed jackrabbits, blue @-@ tailed jackrabbits, red @-@ tailed jackrabbits...’”',
      formulaOrData: '高斯自噬理论方差退化：Var(X_n) = σ² · (1 − 1/N)^n → 0（当人类原创活水比例 p_human = 0 时必然归零）',
      referenceUrl: 'https://www.nature.com/articles/s41586-024-07566-y',
    },
    limitations: '本展采用 3 峰 1D 高斯混合分布蒙特卡洛抽样 + 7 步 EM 重拟合复现 Shumailov (Nature 2024) 核心机理；为在 15 代内清晰呈现长尾灭绝，合成采样引入了演示加速项（sharpeningAlpha=1.24, truncationSigma=1.9, EM 方差收缩 0.96），且 KL 散度基于经验 KDE 近似计算。',
    engineBasis: '浏览器实时运行 3 峰高斯混合分布蒙特卡洛每代重采样、EM 拟合、KDE 密度估计与 KL 散度计算。',
    verificationScope: '定量探索每代样本量 N、人类原创活水比例 p_human 与迭代代数对长尾知识存活的真实数学影响。',
    hotspots: [
      { id: 'h1', label: '长尾蒸发区', detail: '由于有限样本抽样截断，低概率稀缺知识点在最初 3–5 代就会率先永久消失。' },
      { id: 'h2', label: '方差坍缩尖刺', detail: '每代拟合误差累积，原本丰富的多峰分布最终缩成一根单调复读的窄针。' },
      { id: 'h3', label: '人类活水注入口', detail: '持续按足够比例注入真实人类原创数据，是防止尾部截断不可逆坍塌的数学解药。' },
    ],
    relatedTombstoneId: 'galactica-72h',
    relatedCourtCaseIdx: 0,
  },
};
