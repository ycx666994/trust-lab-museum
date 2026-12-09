export type Lang = 'zh' | 'en';

export interface MuseumUiCopy {
  brandTitle: string;
  breadcrumbRoot: string;
  topGuidePick: string;
  topGuidePrefix: string;
  topTours: string;
  topRag: string;
  topAmbientOn: string;
  exteriorHeadline: string;
  exteriorSub: string;
  exteriorEnterBtn: string;
  exteriorToursBtn: string;
  exteriorRagBtn: string;
  drawerHeader: string;
  wings: [string, string, string, string, string];
}

export const MUSEUM_I18N: Record<Lang, MuseumUiCopy> = {
  zh: {
    brandTitle: 'AI 失效博物馆',
    breadcrumbRoot: '外观 › 大厅 › ',
    topGuidePick: '选导游',
    topGuidePrefix: '导游：',
    topTours: '游览方式',
    topRag: 'AI 智能问答 (RAG)',
    topAmbientOn: '声景开',
    exteriorHeadline: '一座可以亲手验证「AI 会在哪里失灵」的博物馆',
    exteriorSub: '十二大经典 AI 失效展馆 · 典藏文献知见录 · 离线 RAG 智能馆长 · 地下自主科研实验室',
    exteriorEnterBtn: '步入博物馆（迎宾择伴入馆）',
    exteriorToursBtn: '选择游览方式',
    exteriorRagBtn: 'AI 智能问答',
    drawerHeader: '五翼总目 · DIRECTORY',
    wings: [
      '一 · 导览与空间',
      '二 · 馆藏与学术',
      '三 · 互动与云游戏',
      '四 · 自主科研深潜',
      '五 · 我的馆藏与检索',
    ],
  },
  en: {
    brandTitle: 'AI Failure Museum',
    breadcrumbRoot: 'Exterior › Hall › ',
    topGuidePick: 'Pick Guide',
    topGuidePrefix: 'Guide: ',
    topTours: 'Tours',
    topRag: 'Offline RAG AI',
    topAmbientOn: 'Ambience',
    exteriorHeadline: 'A Hands-On Museum to Test Where AI Fails',
    exteriorSub: '12 Classic Failure Halls · 24 Bilingual Papers · Offline RAG Curator · Twin Research Labs',
    exteriorEnterBtn: 'Enter Museum (Meet Your 3D Guide)',
    exteriorToursBtn: 'Curated Tours',
    exteriorRagBtn: 'Offline AI Q&A',
    drawerHeader: 'FIVE WINGS · DIRECTORY',
    wings: [
      'I · Spaces & Guides',
      'II · Collections & Knowledge',
      'III · Cloud Arcade Games',
      'IV · Research Laboratories',
      'V · Passport & Tools',
    ],
  },
};

export const UI_TEXT: Record<Lang, Record<string, string>> = {
  zh: {
    brandTitle: 'AI 失效博物馆',
    heroTitle: 'AI 失效博物馆 · Trust Lab',
    heroDesc: '十二大经典 AI 失效展馆与地下自主科研实验室',
    heroTag1: '100% 纯离线白箱博物馆',
    heroTag2: '支持 Z 禅模式 & Ctrl+K 检索',
    ctaIcebreaker: '30 秒测测你有多容易被 AI 骗',
    ctaTimeline: '漫游 50 年时间长河',
    ctaMachine: '开机解剖 00 号裸机',
    ctaInfamy: '逛 AI 翻车墓碑廊',
    ctaCourtroom: '进审讯法庭断案',
  },
  en: {
    brandTitle: 'AI Failure Museum',
    heroTitle: 'AI Failure Museum · Trust Lab',
    heroDesc: '12 Classic AI Failure Halls & Twin Research Laboratories',
    heroTag1: '100% Offline White-Box Museum',
    heroTag2: 'Press Z for Zen Mode · Ctrl+K Search',
    ctaIcebreaker: '30s Test: Can AI Fool You?',
    ctaTimeline: 'Explore 50-Year Time River',
    ctaMachine: 'Boot Bare-Metal AI #00',
    ctaInfamy: 'Visit Hall of Infamy',
    ctaCourtroom: 'Enter AI Courtroom',
  },
};
