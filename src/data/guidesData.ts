import { ExhibitId, PersonaId } from './museumData';
import { speakGuideAudio, stopGuideAudio } from '../engines/guideVoice';

export type GuideSelection = PersonaId | 'none';

export interface GuideQuickQA {
  q: string;
  a: string;
}

export interface GuideProfile {
  id: PersonaId;
  name: string;
  gender: '女' | '男';
  portraitUrl: string;
  englishName: string;
  title: string;
  audience: string;
  tagline: string;
  greetingLine: string;
  bio: string;
  sculptureNote: string;
  color: string;
  colorSoft: string;
  badgeGlyph: string;
  voiceStyle: string;
  voice: { rate: number; pitch: number };
  radar: { label: string; score: number }[];
  preferredOrder: (ExhibitId | 'redpen' | 'courtroom' | 'rogue' | 'literature' | 'vault' | 'graph' | 'timeline' | 'infamy')[];
  stampCheers: string[];
  routeTips: Record<string, string>;
  quickQAs: GuideQuickQA[];
}

export const GUIDE_PROFILES: Record<PersonaId, GuideProfile> = {
  wu: {
    id: 'wu',
    name: '璃音',
    gender: '女',
    portraitUrl: './art/guides/guide-wu.jpg',
    englishName: 'LI YIN · THE CURATOR',
    title: '馆长 · 折光见真的灵动少女',
    audience: '零基础观众 / 全馆破冰首选',
    tagline: '琉璃折光，见伪存真——今天我带你亲手拆穿 AI 最爱犯的 12 种蠢错！',
    greetingLine: '你好呀，我是馆长璃音！别被 AI 流畅自信的语气唬住——今天让我陪你亲手揭开那些看似完美的谎言吧！',
    bio: '身着敦煌朱红与象牙白鎏金礼裙的新国风少女馆长，指尖常悬一枚金色折射棱镜。擅长把晦涩的 AI 论文翻译成生动接地气的生活防骗口诀。',
    sculptureNote: '新国风二次元立绘 · 敦煌朱红鎏金礼裙 · 琥珀星眸 · 悬浮折射金棱镜',
    color: '#b45309',
    colorSoft: 'rgba(180, 83, 9, 0.14)',
    badgeGlyph: '璃',
    voiceStyle: '清甜元气少女音 · Neural CV',
    voice: { rate: 1.04, pitch: 1.15 },
    radar: [
      { label: '大白话亲和力', score: 98 },
      { label: '生活防骗实用度', score: 94 },
      { label: '科研硬核深度', score: 74 },
      { label: '攻防挑衅指数', score: 78 },
    ],
    preferredOrder: ['m3', 'm6', 'm9', 'redpen', 'm1', 'm8', 'graph', 'm10', 'rogue', 'm4', 'm11', 'm12', 'm5', 'm7', 'm2'],
    stampCheers: [
      '漂亮！又一处 AI 盲区被你亲手盖章拿下啦！',
      '太稳了！记住这个防坑口诀，下次遇到 AI 自信胡说可别上当哦~',
      '哇塞！你已经比 90% 只会无脑信 AI 的人清醒多啦！',
    ],
    routeTips: {
      atrium: '在大厅三维地图里，我建议新手先点左上角的「03 温度与幻觉」或左下角的「06 校准放大器」开开胃！',
      tours: '不知道从哪逛起？选「新手 10 分钟防骗速成」准没错，我会全程用大白话陪你！',
      graph: '每逛完一座展馆这里就会自动点亮一颗星，点击灰色小圆点答对一题也能当场点亮哦！',
      redpen: '小心！这里没有任何虚线提示啦，仔细分辨哪几句是 AI 自信胡编的暗雷，别误伤无辜句子！',
      courtroom: '上庭别急着拍桌，先把陪审团对 AI 的轻信度压到 35% 以下再喊「异议」！',
      rogue: '哈哈，轮到你反串一次黑心 AI 啦！看懂骗子怎么出牌，现实里就永远不会被骗~',
      literature: '这里收了 24 篇顶会经典论文，点开任意一篇还能切中文翻译和伴读助手，不用怕看不懂英文！',
      vault: '哇，欢迎来到地下科研实验室！这里藏着馆长团队真正的硬核数学工作台，随时点右下角就能回博物馆！',
    },
    quickQAs: [
      {
        q: '普通人日常用 AI 最该记住哪一条铁律？',
        a: '记住「三遍重问 + 外部溯源」：凡是涉及论文出处、法律条文、医疗建议或大额资金，绝对不要只信 AI 的第一句自信回答！',
      },
      {
        q: '为什么 AI 瞎编的时候语气还那么笃定？',
        a: '因为大模型训练时只学了“下一个字怎么接最像人类专家”，并没有把“事实真假”写进它的核心损失函数里。',
      },
    ],
  },

  ce: {
    id: 'ce',
    name: '清衡',
    gender: '女',
    portraitUrl: './art/guides/guide-ce.jpg',
    englishName: 'QING HENG · CHIEF AUDITOR',
    title: '首席审计官 · 执天平的银发御姐',
    audience: '科研人员 / 评委 / 硬核技术控',
    tagline: '清澄如玉，权衡尺度——没有对照组、校准误差与一手文献，绝不下结论。',
    greetingLine: '你好，我是首席审计官清衡。今天的参观我们只认三样硬标准：可复现的统计口径、期望校准误差 ECE，以及原始顶会文献。',
    bio: '冰银高马尾配青玉发簪、右眼轻垂金链单片眼镜的清冷高智御姐，掌中悬浮精密黄金天平。擅长从数学指标、统计检验与论文出处切入剖析 AI 失效。',
    sculptureNote: '新国风二次元立绘 · 冰银高马尾 · 天青暗纹风衣 · 金链单片镜与黄金天平',
    color: '#0f766e',
    colorSoft: 'rgba(15, 118, 110, 0.14)',
    badgeGlyph: '清',
    voiceStyle: '清冷知性御姐音 · Neural CV',
    voice: { rate: 0.98, pitch: 1.04 },
    radar: [
      { label: '大白话亲和力', score: 76 },
      { label: '生活防骗实用度', score: 88 },
      { label: '科研硬核深度', score: 99 },
      { label: '攻防挑衅指数', score: 82 },
    ],
    preferredOrder: ['m1', 'm2', 'm6', 'm5', 'vault', 'literature', 'm10', 'm8', 'm12', 'graph', 'm7', 'm3', 'm4', 'm9', 'm11'],
    stampCheers: [
      '审计通过。该失效模式的统计边界已记录入你的审计护照。',
      '严谨的验证！建议顺手查阅《文献知见录》中的对应一手论文。',
      '实证闭环完成。记住：无校准、无对照组的高分没有任何说服力。',
    ],
    routeTips: {
      atrium: '推荐直接切入「01 涌现与海市蜃楼」与「02 认证地平线」，随后进入地下双子星科研实验室复现定量边界。',
      tours: '如果你关注方法论与科研深度，请选择「科研深潜与定量审计线」。',
      graph: '知识图谱直观展示了「失效机理 → 经典展馆 → 验真铁律」的因果拓扑，建议优先点亮所有“验真铁律”节点。',
      redpen: '审计文档时重点排查三类漏洞：无出处的绝对断言、非线性阶跃指标偷换概念、以及未经校准的概率声明。',
      courtroom: '交叉质询的核心是用“分布外测试”和“历史校准统计”击穿对手，千万别问模型擅长的参数量或背诵题。',
      rogue: '从对抗激励视角观察“代理指标”与“监管审计风险”的博弈，非常有启发。',
      literature: '24 篇文献均按主题编目，点开任意卡片即可进入双语对照 PDF 阅览器与离线伴读助手。',
      vault: '这里是整座博物馆的学术核心：涌现实验室（Link 变换 + PELT 检验）与认证地平线工作台（ℓ* 定量边界）。',
    },
    quickQAs: [
      {
        q: '如何快速区分“真涌现”还是“指标海市蜃楼”？',
        a: '把 Exact Match 等苛刻阶跃尺子换成连续代理指标（如交叉熵或 Brier 分数）重绘曲线；如果悬崖变平滑，就是尺子魔术！',
      },
      {
        q: '怎么判断一个医疗/风控 AI 报出的 95% 概率靠不靠谱？',
        a: '看它的期望校准误差（ECE）与可靠性曲线，并用验证集做温度缩放（Temperature Scaling）挤掉虚高自信水分。',
      },
    ],
  },

  pi: {
    id: 'pi',
    name: '赤曜',
    gender: '男',
    portraitUrl: './art/guides/guide-pi.jpg',
    englishName: 'CHI YAO · RED TEAM HACKER',
    title: '红队渗透官 · 狐面破盾少年',
    audience: '爱玩挑战 / 攻防与云游戏玩家',
    tagline: '规则就是拿来找漏洞的！别光看说明牌，跟我把 AI 逼到现原形！',
    greetingLine: '嘿，终于来个敢动手的搭档了！我是红队赤曜——今天不背枯燥定义，我带你直奔越狱攻防、3D 迷宫和审讯法庭！',
    bio: '曜石黑短发挑染一缕朱砂红、发侧斜戴雕花赤金狐面的俊朗少年，指尖旋转发光的赤金破解多面骰。热衷红队渗透与对抗挑战，从不剧透答案，专爱给你下战书。',
    sculptureNote: '新国风二次元立绘 · 挑染赤金狐面 · 玄黑机能立领外套 · 悬浮破解多面骰',
    color: '#be123c',
    colorSoft: 'rgba(190, 18, 60, 0.14)',
    badgeGlyph: '赤',
    voiceStyle: '桀骜清朗少年音 · Neural CV',
    voice: { rate: 1.1, pitch: 1.02 },
    radar: [
      { label: '大白话亲和力', score: 90 },
      { label: '生活防骗实用度', score: 86 },
      { label: '科研硬核深度', score: 80 },
      { label: '攻防挑衅指数', score: 99 },
    ],
    preferredOrder: ['m4', 'm9', 'm8', 'm7', 'rogue', 'courtroom', 'redpen', 'm11', 'm10', 'infamy', 'm3', 'm1', 'm6', 'm5', 'm12'],
    stampCheers: [
      '漂亮！防线当场被你撕开一道口子，红队徽章给你盖上！',
      '我就知道你行！敢不敢再去「😈 黑心 AI 模拟器」挑战 90% 盲信度不被查封？',
      '干得漂亮！AI 嘴硬的样子被你拆穿得体无完肤！',
    ],
    routeTips: {
      atrium: '别犹豫了！先去右下角「04 越狱攻防」手打提示词连闯 5 关，或者直奔底部「😈 黑心 AI 模拟器」过把反派瘾！',
      tours: '想要心跳加速？直接冲「红队攻防与极限排雷路线」！',
      graph: '把星图当成你的技能树，点亮所有攻防与反制节点，看看你能拿到什么段位！',
      redpen: '3 颗红心 + 60 秒倒计时，没有任何提示虚线——敢不敢一滴血不掉拿下 S 级？',
      courtroom: '注意！有 2 个看似专业的问题其实是给 AI 送人头的反噬陷阱，4 点行动点省着花！',
      rogue: '欢迎来到我的主场！高调造假涨盲信最快，但审计风险一满 100% 就会被拔网线查封哦~',
      literature: '虽然我爱实战，但这些顶会论文里藏着所有越狱和对抗样本的“武功秘籍”原出处！',
      vault: '没想到吧，地下实验室也能自己调参数把模型曲线玩出花来！',
    },
    quickQAs: [
      {
        q: '为什么只靠“违禁词黑名单”根本挡不住提示词越狱？',
        a: '黑名单只认死板字面量！换个隐喻代称、套层虚构叙事，再让模型把敏感词拆分或倒序输出，单层防线瞬间形同虚设。',
      },
      {
        q: '怎么防止 AI 办公 Agent 被一封恶意邮件远程劫持？',
        a: '绝不给它免审批的转账/删库/发信权限！坚持「最小权限 + 人类确认闸门」，就算它中了提示注入也掀不起风浪。',
      },
    ],
  },

  dang: {
    id: 'dang',
    name: '墨轩',
    gender: '男',
    portraitUrl: './art/guides/guide-dang.jpg',
    englishName: 'MO XUAN · ARCHIVIST',
    title: '典藏主理人 · 执卷温润公子',
    audience: '文博爱好者 / 历史与宏观思考者',
    tagline: '模型年年换代，参数涨了一万倍，但人类轻信机器的套路五十年没变过。',
    greetingLine: '幸会，我是典藏主理人墨轩。从 1975 年古德哈特定律到 2026 年失控代理，请随我翻开这卷跨越半个世纪的 AI 失效编年史。',
    bio: '半束墨发配青铜发冠、架着细边金丝圆框眼镜的温润国风学者，身着敦煌墨绿织锦长衫，手执微光古籍经卷。善于把技术失效放进历史纵深与人文视角中娓娓道来。',
    sculptureNote: '新国风二次元立绘 · 半束墨发金丝眼镜 · 敦煌墨绿长衫 · 发光古籍经卷',
    color: '#6d28d9',
    colorSoft: 'rgba(109, 40, 217, 0.14)',
    badgeGlyph: '墨',
    voiceStyle: '温润书卷公子音 · Neural CV',
    voice: { rate: 0.92, pitch: 0.88 },
    radar: [
      { label: '大白话亲和力', score: 86 },
      { label: '生活防骗实用度', score: 84 },
      { label: '科研硬核深度', score: 92 },
      { label: '攻防挑衅指数', score: 72 },
    ],
    preferredOrder: ['timeline', 'infamy', 'm10', 'm12', 'm3', 'literature', 'graph', 'm8', 'm1', 'm6', 'm9', 'm4', 'm11', 'm5', 'm7', 'm2'],
    stampCheers: [
      '善哉，又一件经典失效标本归档入册。以史为鉴，方知边界。',
      '这枚印章背后，是无数真实行业付出昂贵代价换来的教训。',
      '观今宜鉴古。你对 AI 局限的认知又深了一层。',
    ],
    routeTips: {
      atrium: '若论观展脉络，不妨先从「10 偏心算法」与「12 模型坍塌」看起，再去左侧总目翻阅「50 年时间长河」与「文献知见录」。',
      tours: '若想纵览全局演变，建议开启「经典全景编年史路线」。',
      graph: '这张「织识星图」犹如藏经洞的目录总纲，把分散在各馆的因果脉络收于一图之中。',
      redpen: '纸上得来终觉浅，拿起红笔亲自批改这份 AI 交付物，方知审稿之难。',
      courtroom: '2023 年纽约资深律师因轻信 AI 假判例遭法庭处罚，今日审讯法庭正是那段历史的再现。',
      rogue: '站在反方视角走一遍这五关，便能体会监管审计与人性盲信之间永恒的拉锯。',
      literature: '《AI 失效文献知见录》犹如数字藏经洞，24 篇奠基之作皆可展开双语对照细读。',
      vault: '地下双子星实验室将当代前沿科研化作可触摸的仪器，值得静心一观。',
    },
    quickQAs: [
      {
        q: '这 50 年来 AI 失效反复出现的根本原因是什么？',
        a: '人类总习惯把“流畅的统计拟合”误认成“真正的因果理解”，并在尚未建立外部审计防线前就仓促交出决策权。',
      },
      {
        q: '为什么说“模型坍塌”关乎未来互联网知识生态？',
        a: '当互联网充斥着 AI 生成的二手内容并反哺下一代训练时，稀有的长尾人类智慧会被层层抹平，保护原创语料就是保护文明多样性。',
      },
    ],
  },
};

export const GUIDE_LIST: GuideProfile[] = [
  GUIDE_PROFILES.wu,
  GUIDE_PROFILES.ce,
  GUIDE_PROFILES.pi,
  GUIDE_PROFILES.dang,
];

/**
 * Speak text using pre-rendered offline Neural TTS MP3s tailored to each guide's persona,
 * with automatic fallback to gender-matched Web Speech API.
 */
export function speakGuideLine(
  text: string,
  profile: GuideProfile,
  onEnd?: () => void,
  clipKey?: string,
): void {
  speakGuideAudio(text, profile, onEnd, clipKey);
}

export function stopGuideSpeech(): void {
  stopGuideAudio();
}
