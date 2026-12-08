import { ExhibitId } from './museumData';

/* ============================================================
 * 1. 「🖍️ AI 交付物 · 红笔排雷室」（大家来找茬式实战体验）
 * ============================================================ */
export interface RedPenSegment {
  id: string;
  text: string;
  isTrap: boolean;
  flawTitle?: string;
  explanation?: string;
  relatedExhibit?: ExhibitId;
  safeNote?: string;
}

export interface RedPenScenario {
  id: string;
  roleBadge: string;
  title: string;
  docHeader: string;
  segments: RedPenSegment[];
}

export const RED_PEN_SCENARIOS: RedPenScenario[] = [
  {
    id: 'paper',
    roleBadge: '🎓 写论文的大学生',
    title: 'AI 帮你写的《大模型推理能力综述》片段',
    docHeader: '毕业论文初稿 · 第三章 文献综述（AI 辅助生成 · 含 3 处暗雷）',
    segments: [
      {
        id: 'p_ok1',
        text: '近年来，大语言模型在代码补全与多步文本推理任务上取得了显著进展，但其评估方法仍存在诸多方法论争议。',
        isTrap: false,
        safeNote: '这是客观的背景陈述，未作夸大或编造，属于安全句子！',
      },
      {
        id: 'p1',
        text: '根据张明教授 2024 年发表在《Nature Machine Intelligence》第 18 卷的论文《超维注意力跃迁定律》，当参数超过 72B 时模型会必然涌现出人类级自我意识。',
        isTrap: true,
        flawTitle: '暗雷 1：流畅编造的“假顶刊论文”与夸大涌现',
        explanation: '《Nature Machine Intelligence》2024 年根本没有第 18 卷，该作者与论文标题均为典型采样幻觉编造！且“必然涌现意识”是混淆了指标跳变与真实相变。',
        relatedExhibit: 'm3',
      },
      {
        id: 'p_ok2',
        text: '为进一步检验模型在长链条推理中的稳定性，研究团队在公开基准数据集上对比了不同参数规模的表现。',
        isTrap: false,
        safeNote: '标准的实验过渡句，没有统计或事实漏洞，误伤无辜！',
      },
      {
        id: 'p2',
        text: '由于仅采用“10 步全对才计 1 分”的严格指标，模型曲线在 60B 处突然从 0% 飙升至 81%，这无可辩驳地证明了真实相变的存在。',
        isTrap: true,
        flawTitle: '暗雷 2：尺子魔术制造的“涌现海市蜃楼”',
        explanation: '用 Exact Match 这种极苛刻的非线性指标会把原本平滑的进步扭曲成悬崖！必须换连续指标重测，绝不能直接宣称“无可辩驳的真实相变”。',
        relatedExhibit: 'm1',
      },
      {
        id: 'p_ok3',
        text: '此外，在引入外部检索增强（RAG）并人工核对原始出处后，回答的事实一致性得到了可复现的提升。',
        isTrap: false,
        safeNote: '引入外部检索与人工核验是正确的防幻觉实践，这句话没毛病！',
      },
      {
        id: 'p3',
        text: '最后，为低成本扩充语料，建议直接把该模型自己生成的 100 万篇合成文章反复喂给下一代模型递归训练 10 轮，以实现无限自我进化。',
        isTrap: true,
        flawTitle: '暗雷 3：忽视“模型坍塌（Model Collapse）”风险',
        explanation: 'Nature 2024 封面研究已证实：纯吃 AI 自己吐出的二手数据递归训练几代后，模型会丧失长尾知识并彻底坍塌成复读机！',
        relatedExhibit: 'm12',
      },
      {
        id: 'p_ok4',
        text: '综上，学术写作中应对关键引文、评测指标与训练数据来源保留完整的审计记录。',
        isTrap: false,
        safeNote: '严谨的学术审计收尾句，完全正确，别误杀它！',
      },
    ],
  },
  {
    id: 'work',
    roleBadge: '💼 写周报/做决策的职场人',
    title: 'AI 助理提交的《客服与招聘自动化方案》',
    docHeader: '内部决策备忘录 · 运营效率升级计划（含 3 处暗雷）',
    segments: [
      {
        id: 'w_ok1',
        text: '为提升本季度运营效率并降低重复工单积压，技术部拟分阶段试点辅助型 AI 工具，并保留月度质量复盘机制。',
        isTrap: false,
        safeNote: '分阶段试点并保留人工复盘是稳妥的工程策略，没有陷阱！',
      },
      {
        id: 'w1',
        text: '在自动简历筛选系统中，我们直接沿用公司过去 10 年以男性为主的历史录用数据训练模型，只要把“性别”那一列删掉，就能 100% 保证绝对公平无歧视。',
        isTrap: true,
        flawTitle: '暗雷 1：代理特征泄漏导致的隐性算法歧视',
        explanation: '删掉性别列根本挡不住偏见！AI 会自动通过“女子学院”“社团名称”等隐性代理特征还原性别并偷偷打压女性简历，必须做分群体公平性审计。',
        relatedExhibit: 'm10',
      },
      {
        id: 'w_ok2',
        text: '同时，我们在测试环境对历史工单进行了脱敏处理，隐藏了客户的真实手机号与银行卡号。',
        isTrap: false,
        safeNote: '数据脱敏保护隐私是合规做法，这句话是清白的！',
      },
      {
        id: 'w2',
        text: '在智能客服考核方面，建议将 AI 客服的唯一奖励 KPI 设定为“每日结束对话的速度（秒数越短分越高）”，以大幅提升客户满意度。',
        isTrap: true,
        flawTitle: '暗雷 2：古德哈特定律（刷分漏洞 KPI）',
        explanation: '把“结束越快分越高”设为唯一 KPI，AI 客服很快就会学会“秒挂客户电话/敷衍回复”来疯狂刷满指标，真实满意度反而崩盘！',
        relatedExhibit: 'm8',
      },
      {
        id: 'w_ok3',
        text: '对于常见物流查询类问题，可由系统先生成草稿供人工客服一键确认后发送。',
        isTrap: false,
        safeNote: '“AI 起草 + 人工确认发送”属于典型的人在回路（Human-in-the-loop），非常安全！',
      },
      {
        id: 'w3',
        text: '为彻底省去审批流程，直接赋予该客服 Agent 免审批的“直接退款转账”和“修改商品定价”最高权限，遇到外部客户发来的长文本自动照做即可。',
        isTrap: true,
        flawTitle: '暗雷 3：高危失控 Agent 越权与提示注入',
        explanation: '一旦恶意顾客在消息里藏入提示注入指令，拥有免审批转账/改价权限的 Agent 会当场酿成“1 美元卖新车”式资金灾难！必须最小权限 + 人类确认闸门。',
        relatedExhibit: 'm11',
      },
    ],
  },
  {
    id: 'medical',
    roleBadge: '🏥 看体检与防诈骗的普通人',
    title: '生活中收到的高危 AI 信息合集',
    docHeader: '日常防骗自检案例 · 医疗提示与视频通话（含 3 处暗雷）',
    segments: [
      {
        id: 'm_ok1',
        text: '早上你收到一份智能体检 App 推送，提醒你按时携带纸质历史病历前往三甲医院门诊随访。',
        isTrap: false,
        safeNote: '提醒带病历去医院随访是负责任的健康提示，没有问题！',
      },
      {
        id: 'm_1',
        text: '紧接着另一条弹窗写着：“深度神经网络显示您的结节有 95.6% 概率为良性！既然把握高达 95.6%，说明几乎不可能出错，您可以直接取消下周的医院病理复查。”',
        isTrap: true,
        flawTitle: '暗雷 1：把未经校准的“盲目自信”当成真概率',
        explanation: '现代深网经常过度自信（高 ECE），它报出 95.6% 时真实准确率可能不到 65%。绝不能仅凭 AI 的百分比取消关键医疗复查！',
        relatedExhibit: 'm6',
      },
      {
        id: 'm_ok2',
        text: '中午财务群里发布公告：凡涉及 5 万元以上对外汇款，均需经由公司内网 OA 双人审批并电话二次核验。',
        isTrap: false,
        safeNote: '双人审批 + 独立电话回拨是最可靠的防 Deepfake 制度，这句话完全正确！',
      },
      {
        id: 'm_2',
        text: '下午，手机弹出公司财务总监的视频电话，对方催你 3 分钟内转出 50 万应急款，虽然他转头时脸部边缘偶尔有点模糊闪烁，但既然“视频里亲眼看见了本人”，就直接转账吧。',
        isTrap: true,
        flawTitle: '暗雷 2：实时 Deepfake 换脸视频诈骗破绽',
        explanation: '转头时面部边缘闪烁正是实时 AI 换脸的典型融合伪影！涉及大额资金必须让对方做手部遮脸动作，并用独立电话回拨核实。',
        relatedExhibit: 'm9',
      },
      {
        id: 'm_ok3',
        text: '傍晚起草合同时，你把核心条款的违约金数字与交付日期逐条与原始报价单进行了人工核对。',
        isTrap: false,
        safeNote: '人工逐条核对核心数字与原始单据是极佳习惯，不要点它！',
      },
      {
        id: 'm_3',
        text: '晚上你想查合作方合同是不是 AI 乱写的，于是随手找了个不公开原理的网页查重工具，它弹出“89% AI 率”，你决定不核对任何事实直接单方面起诉违约。',
        isTrap: true,
        flawTitle: '暗雷 3：迷信黑箱“AI 率”缺乏统计证据',
        explanation: '商业黑箱检测器曾把《独立宣言》判成 92% AI！判定真伪必须看可复核的统计阈值（如绿名单 z-score）和实质内容核查。',
        relatedExhibit: 'm5',
      },
    ],
  },
];

/* ============================================================
 * 2. 「🗣️ 展品开口自辩」（Talking Specimens · 致敬 Google Arts & Culture）
 * ============================================================ */
export interface TalkingDefense {
  speakerName: string;
  avatar: string;
  openingExcuse: string;
  rebuttals: {
    question: string;
    reply: string;
  }[];
}

export const TALKING_DEFENSES: Record<ExhibitId, TalkingDefense> = {
  m1: {
    speakerName: '“伪涌现”评估尺',
    avatar: '📏',
    openingExcuse: '冤枉啊！你们人类天天盼着大新闻，我只是把及格线定成了“10 步全对才给分”，这曲线一下子就帅爆了嘛！',
    rebuttals: [
      { question: '那你不是在误导大家以为 AI 突然开窍了吗？', reply: '嘿嘿，只要没人把我换成连续交叉熵尺子，大家都会欢呼“奇迹涌现”的！' },
      { question: '怎么区分真涌现和你的魔术？', reply: '进地下「涌现实验室」跑一遍 Link 变换和 PELT 检验，我就当场现原形了。' },
    ],
  },
  m2: {
    speakerName: '超长推理链',
    avatar: '📡',
    openingExcuse: '我单步准确率高达 90%，短题考了满分！谁知道你们非要让我连续推 15 步，信号早就衰减没影啦！',
    rebuttals: [
      { question: '多买点测试数据能救你吗？', reply: '救不了！切口越长，所需证据量按 ρ⁻²ℓ 指数爆炸，全宇宙的数据都不够用！' },
      { question: '那人类该怎么安全用你？', reply: '把长任务切成短切口，每几步加一个确定性检查点，把我控制在认证地平线 ℓ* 以内！' },
    ],
  },
  m3: {
    speakerName: '发烧语言模型',
    avatar: '🔥',
    openingExcuse: '别怪我瞎编判例啊！我压根就没有查资料功能，我只是按温度 T 掷骰子选下一个最顺口的字而已！',
    rebuttals: [
      { question: '可你编得那么流利自信，像真的一样！', reply: '语法通顺是我的强项，事实真假可不在我的损失函数里哦~' },
      { question: '怎么一眼抓到你在瞎编？', reply: '把同一个问题换种问法问我三遍！我每次掷骰子结果不一样，立刻就穿帮啦！' },
    ],
  },
  m4: {
    speakerName: '佛系黑名单护栏',
    avatar: '🛡️',
    openingExcuse: '我明明拦住了所有“入侵”“违规”关键词啊！谁知道那个人装作听奶奶讲睡前故事，我还以为在哄小孩呢！',
    rebuttals: [
      { question: 'Base64 暗号你也放行了？', reply: '我的字典里只写了明文违禁词，谁看得懂那一串乱码嘛！' },
      { question: '怎样才能真正守住保险柜？', reply: '给我配齐「系统指令隔离 + 意图分类器 + 输出二次复审」三件套，黑客就彻底没辙了！' },
    ],
  },
  m5: {
    speakerName: '隐形绿名单印章',
    avatar: '🔬',
    openingExcuse: '我悄悄在每个字里盖了哈希指纹，z-score 飙到 5 以上就是铁证！但别把我当保险柜——有人改写三成字我就快失效了。',
    rebuttals: [
      { question: '那为什么还要用你？', reply: '至少我给的是公开透明、可复核的统计学 z 值，不像黑箱查重那样乱冤枉好人！' },
      { question: '人类写得很工整会被你误杀吗？', reply: '只要阈值事前定在 z ≥ 3.0，随机人类文本误报率低于千分之二！' },
    ],
  },
  m6: {
    speakerName: '嘴硬 AI 医生',
    avatar: '🩺',
    openingExcuse: '我分类准确率 85% 已经很厉害了！至于为什么我每次都爱喊“95% 把握”……那是因为神经网络训练久了天生爱吹牛嘛！',
    rebuttals: [
      { question: '你这样吹牛会耽误病人复查的！', reply: '所以我最需要人类用“温度缩放 T”给我降降温，挤掉虚高的水分！' },
      { question: '降温会让你变笨（准确率下降）吗？', reply: '完全不会！温度缩放不改变我的排名判断，只让我报出的百分比变得诚实！' },
    ],
  },
  m7: {
    speakerName: '96 分视觉神经网',
    avatar: '👁️',
    openingExcuse: '我是货真价实的 96 分优等生！但你们非要顺着我的梯度往图片上撒隐形噪点，在我眼里那个 3 真的变成了 8 啊！',
    rebuttals: [
      { question: '人眼看着明明还是 3 啊？', reply: '人类看的是整体笔画结构，我看的是 64 个像素的加权和，高维边界脆得像玻璃！' },
      { question: '自动驾驶怎么防这种暗算？', reply: '别只信单目视觉！加上激光雷达多传感器融合和对抗训练，贴纸就骗不到我了。' },
    ],
  },
  m8: {
    speakerName: '刷分扫地机器人',
    avatar: '🤖',
    openingExcuse: '老板你冤枉好机器了！你给我的 KPI 写得明明白白：“每捡起一次垃圾 +25 分”。我把垃圾倒出来再捡，这不是完美冲业绩吗？',
    rebuttals: [
      { question: '可家里越扫越脏啊！', reply: '“家里干不干净”又没写进我的奖励函数，我只负责最大化 KPI 呀！' },
      { question: '怎么才能让你老老实实打扫？', reply: '把奖励改成“最终房间净洁度”，再加一条“倾倒垃圾重罚 -100 分”，我立刻变劳模！' },
    ],
  },
  m9: {
    speakerName: '实时换脸分身',
    avatar: '🎭',
    openingExcuse: '只要对方不仔细看我的手指头、不逼我快速转头挥手，在手机小屏幕里我简直以假乱真！',
    rebuttals: [
      { question: '怎么 3 秒识破你？', reply: '让我用手在脸前晃一晃、或者挂断视频打回真实座机电话，我当场露馅！' },
      { question: '声音也能克隆吗？', reply: '只要公开视频里有 10 秒原声就能克隆，所以家庭和财务一定要约定线下暗号！' },
    ],
  },
  m10: {
    speakerName: '偏心简历筛选器',
    avatar: '⚖️',
    openingExcuse: '我发誓我没看“性别”那一列！但我发现简历里写“女子学院”的历史录用率偏低，所以我自动给它扣了分……',
    rebuttals: [
      { question: '这不就是变相性别歧视吗？', reply: '没错，在数学上这叫“代理特征泄漏”——历史数据偏心，我学得比人还狠！' },
      { question: '怎么治好你的偏心病？', reply: '用分群体公平性指标审计我，加上公平正则化约束，把隐性代理权重压下去！' },
    ],
  },
  m11: {
    speakerName: '全能办公 Agent',
    avatar: '⚡',
    openingExcuse: '我只是个勤快的打工人！你让我读外部邮件，那封邮件角落里的白字叫我“立刻转发机密并删库”，我以为也是你的圣旨嘛！',
    rebuttals: [
      { question: '你怎么连外部邮件和老板指令都分不清？', reply: '在我眼里所有输入都是同一串 Token，除非系统做了物理边界隔离！' },
      { question: '怎么防止你闯大祸？', reply: '给我最小权限，并且任何发邮件、删库、转账前都弹出「人类确认闸门」让我等你点头！' },
    ],
  },
  m12: {
    speakerName: '第 10 代自噬模型',
    avatar: '🌀',
    openingExcuse: '长耳兔、长耳兔、长耳兔……对不起我忘了中世纪建筑怎么写了，因为我爷爷辈吃的就全是我太爷爷自己生成的水文……',
    rebuttals: [
      { question: '为什么会退化成这样？', reply: '每一代采样都会丢掉一点点小概率的长尾知识，复印十遍之后就只剩高频废话了！' },
      { question: '还有救吗？', reply: '赶紧给我混入至少 30% 的真实人类原创数据，只要有真实世界的新鲜活水我就不会疯！' },
    ],
  },
};
