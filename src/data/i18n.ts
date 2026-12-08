export type Lang = 'zh' | 'en';

export const UI_TEXT: Record<
  Lang,
  {
    brandTitle: string;
    brandSub: string;
    navAtrium: string;
    navTimeline: string;
    navMachine: string;
    navInfamy: string;
    navCourtroom: string;
    navWall: string;
    navArena: string;
    navVault: string;
    heroTag1: string;
    heroTag2: string;
    heroTitle: string;
    heroDesc: string;
    ctaIcebreaker: string;
    ctaTimeline: string;
    ctaMachine: string;
    ctaInfamy: string;
    ctaCourtroom: string;
    searchPlaceholder: string;
    zenHint: string;
    zenBtn: string;
  }
> = {
  zh: {
    brandTitle: 'AI 失效博物馆',
    brandSub: 'TRUST LAB 4.0 · DIGITAL MUSEUM',
    navAtrium: '大厅',
    navTimeline: '时间长河',
    navMachine: '00号裸机',
    navInfamy: '翻车墓碑',
    navCourtroom: '审讯法庭',
    navWall: '投稿墙',
    navArena: '鉴伪挑战',
    navVault: '科研暗室',
    heroTag1: '零门槛 AI 翻车游乐场 + 真实科研暗室',
    heroTag2: '100% 纯离线白箱 · 支持 Z 禅模式 & Ctrl+K 检索',
    heroTitle: 'AI 失效博物馆 · Trust Lab',
    heroDesc:
      '不用懂任何代码或公式——在这里，你可以沿着 50 年时间长河看 AI 翻车史、开机解剖 00 号语言模型裸机、在审讯法庭拍桌抓 AI 撒谎；如果你想看硬核论文模型，推开地下科研暗室即可直达完整工作台！',
    ctaIcebreaker: '30 秒测测你有多容易被 AI 骗',
    ctaTimeline: '漫游 50 年失效时间长河',
    ctaMachine: '开机解剖 00 号 AI 裸机',
    ctaInfamy: '逛 AI 翻车墓碑廊',
    ctaCourtroom: '进审讯法庭断案',
    searchPlaceholder: '搜索症状、展品、翻车事故（Ctrl+K）...',
    zenHint: '禅模式已开启 · 按 Z 键恢复博物馆界面',
    zenBtn: '禅模式 (Z)',
  },
  en: {
    brandTitle: 'AI Failure Museum',
    brandSub: 'TRUST LAB 4.0 · DIGITAL MUSEUM',
    navAtrium: 'Atrium',
    navTimeline: 'Time River',
    navMachine: 'Machine #00',
    navInfamy: 'Hall of Infamy',
    navCourtroom: 'Courtroom',
    navWall: 'Submit Wall',
    navArena: 'Arena',
    navVault: 'Research Vault',
    heroTag1: 'Zero-Barrier AI Failure Playground + Research Vault',
    heroTag2: '100% Offline White-Box · Press Z for Zen Mode · Ctrl+K Search',
    heroTitle: 'AI Failure Museum · Trust Lab',
    heroDesc:
      'No ML degree required — explore 50 years of AI failure history on the River of Time, boot up & dissect Bare-Metal LM #00 step-by-step, cross-examine arrogant AI suspects in Courtroom, or enter the Underground Research Vault for full paper-grade workbenches.',
    ctaIcebreaker: '30s Test: Can AI Fool You?',
    ctaTimeline: 'Explore 50-Year Time River',
    ctaMachine: 'Boot Bare-Metal AI #00',
    ctaInfamy: 'Visit Hall of Infamy',
    ctaCourtroom: 'Enter AI Courtroom',
    searchPlaceholder: 'Search symptoms, exhibits, incidents (Ctrl+K)...',
    zenHint: 'Zen Mode Active · Press Z to restore UI',
    zenBtn: 'Zen (Z)',
  },
};
