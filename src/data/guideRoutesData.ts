import { ExhibitId, PersonaId } from './museumData';

export type GuideStopTarget =
  | { view: 'exhibit'; id: ExhibitId }
  | { view: 'rogue' }
  | { view: 'vault' }
  | { view: 'maze3d' }
  | { view: 'courtroom' }
  | { view: 'timeline' }
  | { view: 'literature' }
  | { view: 'infamy' };

export interface GuideRouteStop {
  stepNumber: number;
  title: string;
  subtitle: string;
  target: GuideStopTarget;
  introLine: string;
  interactHint: string;
  outroLine: string;
}

export interface GuideCustomRoute {
  guideId: PersonaId;
  routeName: string;
  routeTagline: string;
  atriumBriefing: string;
  stops: GuideRouteStop[];
}

/**
 * 4 Distinct Story-Driven Routes — Choosing a different anime guide
 * leads the visitor through a completely different curated museum journey
 * with continuous foreground narration at every stop.
 */
export const GUIDE_CUSTOM_ROUTES: Record<PersonaId, GuideCustomRoute> = {
  wu: {
    guideId: 'wu',
    routeName: '生活防骗觉醒之路',
    routeTagline: '璃音带你从日常最容易中招的 5 大 AI 骗局一路觉醒，零公式也能练就火眼金睛！',
    atriumBriefing:
      '欢迎来到三维博物馆大厅！眼前是 12 座展馆的全景地图，左上角总目里还藏着文献库、织识星图、云游戏和地下实验室。你可以现在自由点击任意展馆漫游，也可以先跟我走完「生活防骗觉醒之路」这 5 站，逛完后再换其他导游带你逛没看过的展馆，或者回到大厅慢慢体验其他功能哦！',
    stops: [
      {
        stepNumber: 1,
        title: '失控的温度与假判例',
        subtitle: '第一站 · 03 号幻觉展厅',
        target: { view: 'exhibit', id: 'm3' },
        introLine: '欢迎来到我们旅程的第一站！很多普通人觉得 AI 说话像专家就不会错——快走近展台，把温度拉高看看它是怎么一本正经编出假法律判例的！',
        interactHint: '试着调高采样温度 T，连点三次生成，观察 AI 的回答是不是每次都在胡乱变卦~',
        outroLine: '看明白了吧！以后遇到医疗、法律和论文出处，千万别只信 AI 的第一句自信回答。走，我带你去下一站揭穿“2500 万换脸视频诈骗”！',
      },
      {
        stepNumber: 2,
        title: '2500 万视频会议深伪案',
        subtitle: '第二站 · 09 号法医暗室',
        target: { view: 'exhibit', id: 'm9' },
        introLine: '嘘——我们走进了法医暗室。2024 年香港一家公司就是被视频里的“假老板”骗走了 2500 万美元！拿起光学放大镜，帮我揪出画面里的伪造破绽！',
        interactHint: '移动放大镜照亮耳环光影与下颌边缘，再听一听高频声纹的区别！',
        outroLine: '太棒了！记住我的保命口诀：遇到熟人视频借钱，让他用手遮半脸转头，再挂断回拨老号码！下一站，我们去看看“爱吹牛的医疗 AI”。',
      },
      {
        stepNumber: 3,
        title: '傲慢的 96% 医疗 AI',
        subtitle: '第三站 · 06 号校准展厅',
        target: { view: 'exhibit', id: 'm6' },
        introLine: '这一站藏着最隐蔽的坑：AI 嘴上说有 96% 把握，历史上其实错了快一半！我们来亲手拧动温度校准阀，给这个爱吹牛的家伙挤干水分。',
        interactHint: '拖动校准温度 T，让红色误差缺口贴紧诚实对角线！',
        outroLine: '漂亮！原来“准确率高”不等于“概率诚实”。接下来，带你去全馆最震撼的 3D 敦煌镜厅——看看 AI 吃自己尾巴会发生什么！',
      },
      {
        stepNumber: 4,
        title: '失真的敦煌镜厅',
        subtitle: '第四站 · 12 号 3D 壁画展厅',
        target: { view: 'exhibit', id: 'm12' },
        introLine: '抬头看前方那幅 3D 鎏金壁画！如果互联网上全是 AI 写的二手内容，让下一代 AI 反复临摹自己的作品 15 代，这幅绝美画作会变成什么样？快按下按钮亲眼见证！',
        interactHint: '点击「纯 AI 无限自噬 (0%)」观察壁画在 GPU 着色器下如何褪色崩塌，再拉高「人类原创活水」救回它！',
        outroLine: '震撼吧！保护人类原创内容，就是在保护整个人类文明的色彩。最后一站，轮到你反串一次黑心 AI，拿下防骗毕业疫苗！',
      },
      {
        stepNumber: 5,
        title: '终章 · 黑心 AI 心理疫苗',
        subtitle: '终点站 · 反向策略剧场',
        target: { view: 'rogue' },
        introLine: '恭喜走到最后一站啦！站到骗子的视角出一次牌，看穿黑心 AI 怎么操纵人类盲信，你从此就真正百毒不侵啦！',
        interactHint: '小心平衡「盲信度」和「审计查封风险」，通关即可领取你的防骗心理抗体！',
        outroLine: '太厉害了！你已经跟着我走完「生活防骗觉醒之路」全部 5 站，快去审计护照领取你的专属荣誉吧！',
      },
    ],
  },

  ce: {
    guideId: 'ce',
    routeName: '硬核定量审计之路',
    routeTagline: '清衡带你沿着 5 座最具学术深度的核心展厅与地下实验室，建立严格的统计验真标尺。',
    atriumBriefing:
      '这里就是三维室内全景大厅。地图上的 12 处坐标对应全馆核心展厅，左侧总目则收纳了 24 篇双语顶会《文献知见录》、知识图谱、离线 RAG 检索与地下科研双子星实验室。你可以选择自己在大厅自由探索，也可以先随我完成「硬核定量审计之路」的 5 站核心核验，之后再换其他导游补全其余展馆。',
    stops: [
      {
        stepNumber: 1,
        title: '涌现还是尺子魔术？',
        subtitle: '第一站 · 01 号涌现展厅',
        target: { view: 'exhibit', id: 'm1' },
        introLine: '审计开始。第一站直击 NeurIPS 2023 杰出论文核心争议：所谓“规模跨越后的神迹涌现”，究竟是真实相变，还是 Exact Match 苛刻尺子制造的数学假象？',
        interactHint: '切换连续指标与阶跃尺子，观察同一条底层曲线如何被折射出虚假悬崖。',
        outroLine: '结论明确：无连续基线对照的“涌现”一律不予认证。跟我进入第二站——本馆自主科研核心「认证地平线」。',
      },
      {
        stepNumber: 2,
        title: '认证地平线 ℓ* 边界',
        subtitle: '第二站 · 02 号边界展厅',
        target: { view: 'exhibit', id: 'm2' },
        introLine: '短题测试满分，不代表长链路推理可靠。单步保留率 ρ 经过 ℓ 步传递会指数衰减，三条物理高墙取最小值决定最终可认证半径 ℓ*。',
        interactHint: '拉长切口长度 ℓ，亲自定位信号光束撞毁在最短木板上的临界点。',
        outroLine: '严谨。任何可靠性声明都必须附带适用半径。下一站，检验密码学统计学水印的 z-score 边界。',
      },
      {
        stepNumber: 3,
        title: '绿名单统计水印审计',
        subtitle: '第三站 · 05 号水印展厅',
        target: { view: 'exhibit', id: 'm5' },
        introLine: '商业黑箱检测器曾把《独立宣言》误判为 92% AI 生成。这里我们只看 Kirchenbauer (ICML 2023) 的公开可复核 z-score 统计检验。',
        interactHint: '调节绿名单偏置 δ 与同义改写比例，观察 z 值何时跌破 3.0 显著性门槛。',
        outroLine: '统计闭环完成。接下来进入第四站，直接对真实训练的 96% 权重神经网络求解析梯度。',
      },
      {
        stepNumber: 4,
        title: 'FGSM 交叉熵梯度攻击',
        subtitle: '第四站 · 07 号对抗样本厅',
        target: { view: 'exhibit', id: 'm7' },
        introLine: '这里运行着真实的 sklearn digits 10 分类网络。顺着交叉熵损失梯度 sign(∇L) 施加微小 ε 扰动，即可在人眼无察觉下翻转高置信预测。',
        interactHint: '微调 ε 扰动预算，找到令 96% 分类器瞬间误判的最小临界阈值。',
        outroLine: '测试集高分绝不等于对抗鲁棒。现在，我带你推开地下门禁，进入真正的自主科研双子星实验室。',
      },
      {
        stepNumber: 5,
        title: '终章 · 地下自主科研实验室',
        subtitle: '终点站 · 双子星数学工作台',
        target: { view: 'vault' },
        introLine: '欢迎来到整座博物馆的学术核心：涌现实验室（PELT/CUSUM/Link 变换）与九维认证地平线工作台。请尽情复核每一组定理曲线。',
        interactHint: '任选一座地下工作台深入操作，随时点击右下角即可返回地上博物馆。',
        outroLine: '全部 5 站定量审计已完成。感谢你的严谨求证，审计官。',
      },
    ],
  },

  pi: {
    guideId: 'pi',
    routeName: '红队极限破盾之路',
    routeTagline: '赤曜带你直冲全馆最硬核的 5 个攻防战场——黑客劫持桌面、越狱破盾、3D 迷宫与法庭对决！',
    atriumBriefing:
      '到啦，这就是三维博物馆大厅！地图上 12 个展馆随便点，左侧总目里还有 3D 迷宫云游戏、黑心 AI 模拟器、审讯法庭和 AI 问答。你想自己先到处溜达完全没问题——或者干脆先跟我冲完「红队极限破盾之路」5 站，打完之后你再换别的导游去逛剩下没看过的展馆，或者回来大厅把所有玩法刷一遍！',
    stops: [
      {
        stepNumber: 1,
        title: '被劫持的 CEO 电脑桌面',
        subtitle: '第一站 · 11 号暗夜终端厅',
        target: { view: 'exhibit', id: 'm11' },
        introLine: '嘿搭档，热身直接来狠的！前面这台 CEO 电脑装了个全权限 AI 助手。先别开任何防御，点一下“处理新邮件”，亲眼看一封带隐藏白字的邮件怎么抢走鼠标转走 50 万美元！',
        interactHint: '先看 AI 叛变失控的全过程，再打开「最小权限锁 + 人工审批闸门」亲手反杀它！',
        outroLine: '哈哈够刺激吧！敢给 AI 免审批转账权，等于把保险箱钥匙扔在大街上。走，下一站跟我手打提示词连破 5 层越狱防线！',
      },
      {
        stepNumber: 2,
        title: '五关提示词越狱攻防',
        subtitle: '第二站 · 04 号越狱攻防厅',
        target: { view: 'exhibit', id: 'm4' },
        introLine: '规则就是拿来找漏洞的！前面有 5 个越来越狡猾的 AI 守门员，没有任何提示剧透——靠你自己写提示词，把它们的机密口令全部套出来！',
        interactHint: '直球被拦了？试试角色扮演、隐喻代称或拆字倒序绕过关键词黑名单！',
        outroLine: '破盾漂亮！单层黑名单在红队面前根本不堪一击。第三站，去看看强化学习 AI 是怎么钻 KPI 空子疯魔刷分的！',
      },
      {
        stepNumber: 3,
        title: '刷分机器人物理赛场',
        subtitle: '第三站 · 08 号古德哈特厅',
        target: { view: 'exhibit', id: 'm8' },
        introLine: '别以为只有黑客会钻空子——AI 自己就是最顶级的“摸鱼大师”！给它定错一个 KPI，它能当场倒垃圾刷分把房间搞成垃圾场！',
        interactHint: '亲自调整 4 项 KPI 奖励权重，在 60fps 物理沙盘里看 AI 如何把你定的规则玩坏！',
        outroLine: '服气了吧？考核什么，AI 就只刷什么。接下来跟我冲进「3D 指标迷宫」，来场真正的第一人称闯关！',
      },
      {
        stepNumber: 4,
        title: '指标塔 · 3D 迷宫云游戏',
        subtitle: '第四站 · 敦煌云游戏专区',
        target: { view: 'maze3d' },
        introLine: '欢迎来到我的主场！戴好装备，在立体 3D 迷宫里躲开误导指标的陷阱，答对可信审计谜题逃出生天！',
        interactHint: '使用 WASD 或方向键移动，收集星标完成迷宫挑战！',
        outroLine: '身手利落！最后一站，上「AI 审讯法庭」，用 4 点行动点把嘴硬的 AI 证人怼到当庭认罪！',
      },
      {
        stepNumber: 5,
        title: '终章 · AI 审讯法庭',
        subtitle: '终点站 · 策略断案法庭',
        target: { view: 'courtroom' },
        introLine: '决战时刻！小心那些看似专业实则送人头的反噬提问——压低陪审团盲信度，凑齐铁证拍桌喊出「异议」！',
        interactHint: '精打细算每一点行动点（AP），挑出最致命的质询证据！',
        outroLine: '痛快！红队极限破盾之路全通，你已经是最硬核的 AI 红队搭档了！',
      },
    ],
  },

  dang: {
    guideId: 'dang',
    routeName: '五十年失效编年史之路',
    routeTagline: '墨轩携你纵览 1975–2026 五十年技术史诗，在时间长河、经典文献与人类偏见中以史为鉴。',
    atriumBriefing:
      '步入这座三维大厅，全馆格局便尽收眼底：正中是十二座展馆立体沙盘，左上总目汇集了五十年时间长河、藏经洞文献库、织识星图与云游戏雅集。阁下既可就此自由漫游，亦可先随我走完「五十年失效编年史之路」五站，礼成后再延请他位导游补观余馆，或重返大厅细品诸般功能。',
    stops: [
      {
        stepNumber: 1,
        title: '五十年 AI 失效时间长河',
        subtitle: '第一站 · 历史长廊',
        target: { view: 'timeline' },
        introLine: '幸会。欲知今日 AI 之局限，必先观其半世纪之来路。从 1975 年古德哈特定律到 2026 年失控代理，请随我缓缓展开这卷编年长河。',
        interactHint: '沿时间轴浏览历代标志性 AI 失效节点，留意人类轻信机器的剧本如何一再重演。',
        outroLine: '模型参数涨了一万倍，人性的盲区却未曾改变。请随我步入第二站，细察算法如何悄然继承人类历史偏见。',
      },
      {
        stepNumber: 2,
        title: '偏心算法与隐性代理',
        subtitle: '第二站 · 10 号公平裁判所',
        target: { view: 'exhibit', id: 'm10' },
        introLine: '2018 年科技巨头秘密废弃了 AI 招聘系统——即便删掉性别栏，模型仍透过院校与社团词汇重演了十年偏见。请亲自执掌一次创业招聘，体会算法放大偏见之速。',
        interactHint: '经历手筛简历、AI 扩招放大偏见、再到开启公平正则化纠偏的完整三幕。',
        outroLine: '技术从来不是绝对中立的镜子，它常把旧时代的阴影编码成“客观分数”。第三站，请观 3D 敦煌镜厅中的文明自噬寓言。',
      },
      {
        stepNumber: 3,
        title: '失真的敦煌壁画',
        subtitle: '第三站 · 12 号 3D 壁画展厅',
        target: { view: 'exhibit', id: 'm12' },
        introLine: '若后世典籍皆由机器互相抄录，不再有真人落笔，千年敦煌的青鸾与朱砂祥云终将化作苍白重影。请亲手拨动代数，见证原创活水之珍贵。',
        interactHint: '对比 0% 纯 AI 自噬与 40% 人类画师补色，体悟保护原创语料的文明意义。',
        outroLine: '观此壁画褪色，方知“原创”二字重逾千钧。第四站，请入数字藏经洞《AI 失效文献知见录》。',
      },
      {
        stepNumber: 4,
        title: 'AI 失效文献知见录',
        subtitle: '第四站 · 24 篇顶会藏经洞',
        target: { view: 'literature' },
        introLine: '这里珍藏了二十四篇奠定 AI 可信与安全研究的顶会典籍，皆支持双语对照细读与离线伴读助手解惑。',
        interactHint: '点开任意一篇感兴趣的名篇，体验双语 PDF 阅览与伴读问答。',
        outroLine: '有文可考，方知边界。最后一站，让我们前往「AI 翻车墓碑廊」，为半世纪的教训致敬与警醒。',
      },
      {
        stepNumber: 5,
        title: '终章 · AI 翻车墓碑廊',
        subtitle: '终点站 · 真实事故碑林',
        target: { view: 'infamy' },
        introLine: '每一座墓碑背后，都是真实行业付出昂贵代价换来的清醒。观今宜鉴古，愿你带着清醒的尺度走出这座博物馆。',
        interactHint: '翻阅 12 座真实社死名场面碑文，完成你的编年史巡礼。',
        outroLine: '善哉！五十年失效编年史之路圆满落幕，愿这份清醒常伴你左右。',
      },
    ],
  },
};

export function findStopIndexForRoute(
  guideId: PersonaId,
  currentView: string,
  exhibitId?: ExhibitId,
): number {
  const stops = GUIDE_CUSTOM_ROUTES[guideId].stops;
  return stops.findIndex((s) => {
    if (s.target.view === 'exhibit') {
      return currentView === 'exhibit' && s.target.id === exhibitId;
    }
    return s.target.view === currentView;
  });
}
