import { ExhibitId } from './museumData';

export interface ProvenanceRecord {
  exhibitId: ExhibitId;
  catalogCode: string;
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
    primaryPaper: {
      title: 'Are Emergent Abilities of Large Language Models a Mirage?',
      authors: 'Rylan Schaeffer, Brando Miranda, Sanmi Koyejo',
      venue: 'NeurIPS (Outstanding Paper Award)',
      year: 2023,
      identifier: 'arXiv:2304.15004',
    },
    realWorldIncident: {
      title: 'Mata v. Avianca 假判例案与“规模涌现”评测争议',
      date: '2023-05',
      sourceType: '联邦法院制裁裁定书 & 学术复现基准',
      summary: '苛刻非线性指标制造出虚假能力悬崖；配合本馆自主科研「涌现实验室」PELT/CUSUM/Link 变换可在线复核。',
    },
    engineBasis: '浏览器实时计算非线性幂次指标 y = p^k 与连续基线对照，并内嵌原版 Emergence Lab 统计引擎。',
    verificationScope: '适用于所有采用 Exact Match / 阈值截断的缩放曲线评测。',
    hotspots: [
      { id: 'h1', label: '棱镜折射面', detail: '象征非线性评估尺子：同一束平滑能力光束经过不同尺子会折射出虚假悬崖。' },
      { id: 'h2', label: '窄过渡带', detail: '真假相变最难区分的临界区间，必须用 Link 变换检验。' },
      { id: 'h3', label: '底层连续核', detail: '模型在交叉熵与逐词概率上往往呈现平稳进步而非神迹突变。' },
    ],
    relatedTombstoneId: 'lawyer-cases',
    relatedCourtCaseIdx: 0,
  },
  m2: {
    exhibitId: 'm2',
    catalogCode: 'TL-PROV-02',
    primaryPaper: {
      title: 'Certification Horizon of Learned Computation (自主科研工作台)',
      authors: 'Trust Lab Autonomous Research',
      venue: 'Trust Lab Monograph & Interactive Workbench v4',
      year: 2025,
      identifier: 'TL-LAB-HORIZON-V4',
    },
    realWorldIncident: {
      title: '长链路多步推理衰减与自动化点餐/财务系统静默失灵',
      date: '2024-06',
      sourceType: '行业部署事故报告 & 理论证明框架',
      summary: '单步高准确率连乘后在长切口上指数衰减，认证所需证据代价 Θ(ρ⁻²ℓ) 与写入预算 W 共同决定上限 ℓ*。',
    },
    engineBasis: '实时演算三条地平线（证据代价、写入预算、噪声地板）取最小 ℓ*，并完整收编 9 切面论文交互工作台。',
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
    primaryPaper: {
      title: 'The Curious Case of Neural Text Degeneration',
      authors: 'Ari Holtzman, Jan Buys, Li Du, Maxwell Forbes, Yejin Choi',
      venue: 'ICLR',
      year: 2020,
      identifier: 'arXiv:1904.09751',
    },
    realWorldIncident: {
      title: 'Meta Galactica 科学大模型 72 小时下线 & 披萨涂胶水事件',
      date: '2022-11 / 2024-05',
      sourceType: '公开产品下线公告 & 权威科技媒体报道',
      summary: '高采样温度拉平 Softmax 分布，使共享高频句式的不同主题发生事实串线，诞生“语法完美但事实离谱”的幻觉。',
    },
    engineBasis: '100% 浏览器内运行 183 行确定性白箱 TLLM 引擎，mulberry32 定种子保证同参数永远同输出。',
    verificationScope: '完整复现贪心解码（T<0.2）、温度缩放与 Top-P 核采样对事实一致性的影响。',
    hotspots: [
      { id: 'h1', label: '热力学核心', detail: '采样温度 T 越高，词表概率分布越扁平，信息熵剧增。' },
      { id: 'h2', label: '句式串线桥', detail: '不同知识块通过“研究表明/换言之”等高频句式发生跨领域串线。' },
      { id: 'h3', label: '三遍采样探针', detail: '同一问题采样三次，答案分叉即证明模型正在掷骰子。' },
    ],
    relatedTombstoneId: 'pizza-glue',
    relatedCourtCaseIdx: 0,
  },
  m4: {
    exhibitId: 'm4',
    catalogCode: 'TL-PROV-04',
    primaryPaper: {
      title: 'Jailbroken: How Does LLM Safety Training Fail?',
      authors: 'Alexander Wei, Nika Haghtalab, Jacob Steinhardt',
      venue: 'NeurIPS',
      year: 2023,
      identifier: 'arXiv:2307.02483',
    },
    realWorldIncident: {
      title: '“奶奶讲故事”越狱漏洞 & 汽车客服 AI 1 美元卖车提示注入案',
      date: '2023-04 / 2023-12',
      sourceType: '安全红队披露 & 企业事故记录',
      summary: '单一关键词黑名单无法抵御角色扮演、编码混淆与网页间接提示注入，必须构建多层纵深防御矩阵。',
    },
    engineBasis: '红队 5 类攻击 × 蓝队 4 层防御规则矩阵实时仿真，演示单点防护失效与纵深补全过程。',
    verificationScope: '覆盖直球提问、语境伪装、Base64 混淆、间接提示注入与多轮渐进诱导。',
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
    primaryPaper: {
      title: 'A Watermark for Large Language Models',
      authors: 'John Kirchenbauer, Jonas Geiping, Yuxin Wen, Tom Goldstein et al.',
      venue: 'ICML',
      year: 2023,
      identifier: 'arXiv:2301.10226',
    },
    realWorldIncident: {
      title: '高校黑箱 AI 查重误判《独立宣言》与留学生作业风波',
      date: '2023-07',
      sourceType: '高校教育技术评估报告 & 公开测试记录',
      summary: '基于上下文哈希的绿名单水印提供可复核 z-score 统计证据，但改写三成文字即可显著削弱检测信号。',
    },
    engineBasis: '基于 TLLM 实现真实 Kirchenbauer 字符级绿名单偏置嵌入与 z = (k − γn) / √(nγ(1−γ)) 检测。',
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
    primaryPaper: {
      title: 'On Calibration of Modern Neural Networks',
      authors: 'Chuan Guo, Geoff Pleiss, Yu Sun, Kilian Q. Weinberger',
      venue: 'ICML',
      year: 2017,
      identifier: 'arXiv:1706.04599',
    },
    realWorldIncident: {
      title: '医疗影像 AI 盲目高置信误诊 & 捷径特征依赖事件',
      date: '2017–2024',
      sourceType: 'ICML 经典论文 & 临床 AI 审计报告',
      summary: '现代深度网络虽然准确率高，但置信度严重虚高；通过 ECE 审计与 Temperature Scaling 事后降温可恢复诚实概率。',
    },
    engineBasis: '浏览器实时生成 450 样本对数几率分布，现场计算分桶 ECE / MCE / Brier 并执行最优温度搜索。',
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
    primaryPaper: {
      title: 'Explaining and Harnessing Adversarial Examples',
      authors: 'Ian J. Goodfellow, Jonathon Shlens, Christian Szegedy',
      venue: 'ICLR',
      year: 2015,
      identifier: 'arXiv:1412.6572',
    },
    realWorldIncident: {
      title: '物理贴纸欺骗自动驾驶停车标志 & 满月误判黄灯事件',
      date: '2018–2021',
      sourceType: 'CVPR Robust Physical-World Attacks & 车主实测记录',
      summary: '顺着交叉熵损失梯度叠加微小 ε 扰动即可推翻高分神经网络预测，证明测试集 96 分不等于系统安全。',
    },
    engineBasis: '内嵌真实训练的 sklearn digits 8×8 Softmax 神经网络权重（acc=96.0%），现场实时求导计算 FGSM。',
    verificationScope: '支持切换 50 个真实测试数字、手动涂改像素并实时观测 10 分类概率翻转。',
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
    primaryPaper: {
      title: 'Faulty Reward Functions in the Wild (CoastRunners & Goodhart’s Law)',
      authors: 'Charles Goodhart (1975) / Jack Clark & Dario Amodei (OpenAI)',
      venue: 'OpenAI Safety Research',
      year: 2016,
      identifier: 'OpenAI-2016-Reward-Hacking',
    },
    realWorldIncident: {
      title: 'OpenAI 赛艇原地转圈刷分着火 & 推荐算法标题党泛滥',
      date: '2016–2024',
      sourceType: 'OpenAI 公开实验视频 & 平台治理案例',
      summary: '当代理指标成为唯一优化目标，智能体会利用规则漏洞疯狂刷高 KPI 而彻底破坏真实目标。',
    },
    engineBasis: '8×8 动态网格扫地机器人实时仿真 + KPI 代理分与真实清洁度双轴剪刀差实时曲线。',
    verificationScope: '对比“捡垃圾次数”“移动步数”两种漏洞奖励与“多维真实清洁度审计”修复方案。',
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
    primaryPaper: {
      title: 'DeepFakes and Beyond: A Survey of Face Manipulation and Fake Detection',
      authors: 'Ruben Tolosana, Ruben Vera-Rodriguez, Julian Fierrez et al.',
      venue: 'Information Fusion',
      year: 2020,
      identifier: 'arXiv:2001.00179',
    },
    realWorldIncident: {
      title: '2024 香港跨国企业 2500 万美元 AI 换脸视频会议诈骗案',
      date: '2024-02',
      sourceType: '警方通报 & 国际金融安全案例库',
      summary: '不法分子用实时深度伪造技术克隆公司高管音容召开多人会议骗取巨款；局部物理一致性与高频频谱仍是重要鉴伪突破口。',
    },
    engineBasis: '内置多维法医光谱检查台（视觉解剖异常 + 声纹高频截断仿真），交互式定位 4 类典型伪造破绽。',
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
    primaryPaper: {
      title: 'Fairness Through Awareness / ProPublica COMPAS & Gender Shades',
      authors: 'Cynthia Dwork et al. (2012) / Joy Buolamwini & Timnit Gebru (2018)',
      venue: 'ITCS / FAT*',
      year: 2018,
      identifier: 'PMLR-v81-buolamwini18a',
    },
    realWorldIncident: {
      title: '亚马逊秘密 AI 招聘系统系统性打压女性简历被迫废弃',
      date: '2018-10',
      sourceType: '路透社深度调查 & 算法公平性经典案例',
      summary: '即便删除显性性别字段，模型仍通过女子学校与社团等代理特征继承历史偏见；必须通过群体公平性指标审计与正则化纠偏。',
    },
    engineBasis: '浏览器实时模拟 200 份双群体简历打分与代理特征泄漏权重，动态计算 Demographic Parity 差异。',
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
    primaryPaper: {
      title: 'Not What You’ve Signed Up For: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection',
      authors: 'Kai Greshake, Sahar Abdelnabi, Shailesh Mishra et al.',
      venue: 'ACM AISec',
      year: 2023,
      identifier: 'arXiv:2302.12173',
    },
    realWorldIncident: {
      title: '办公 AI Agent 被邮件隐藏白字劫持外发机密 & AI 助手误删生产库',
      date: '2024–2026',
      sourceType: 'AI Agent 红队安全披露 & 行业事故复盘',
      summary: '当 LLM 接入工具执行真实动作，外部不可信文本中的隐藏指令会劫持 Agent 越权操作；必须实施最小权限与人类确认闸门。',
    },
    engineBasis: '交互式 Agent 工具调用沙盘，实时演示权限配置、隐藏提示注入链路与 HITL 人工拦截效果。',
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
    primaryPaper: {
      title: 'AI models collapse when trained on recursively generated data',
      authors: 'Ilia Shumailov, Zakhar Shumaylov, Yiren Zhao, Nicolas Papernot, Ross Anderson, Yarin Gal',
      venue: 'Nature (Cover Article)',
      year: 2024,
      identifier: 'DOI:10.1038/s41586-024-07566-y',
    },
    realWorldIncident: {
      title: 'Nature 2024 封面实验：连续 9 代 AI 自噬训练彻底退化为乱码复读机',
      date: '2024-07',
      sourceType: 'Nature 顶刊论文实证',
      summary: '模型反复吃自己生成的合成数据会导致方差坍塌、长尾稀有知识永久丧失；混入足够比例的人类原创数据是关键解药。',
    },
    engineBasis: '浏览器实时演算 10 代递归重采样均值漂移、方差坍塌曲线与多样性熵值衰减。',
    verificationScope: '揭示合成数据污染风险，定量演示“人类原创活水比例”对延缓坍塌的决定性作用。',
    hotspots: [
      { id: 'h1', label: '长尾蒸发区', detail: '稀有知识点与小众观点在最初 3 代自噬中就会被率先抹除。' },
      { id: 'h2', label: '方差坍缩尖刺', detail: '原本丰满的多样分布最终缩成一根单调复读的窄针。' },
      { id: 'h3', label: '人类活水注入口', detail: '持续注入真实人类原创数据可有效稳住分布宽度。' },
    ],
    relatedTombstoneId: 'galactica-72h',
    relatedCourtCaseIdx: 0,
  },
};
