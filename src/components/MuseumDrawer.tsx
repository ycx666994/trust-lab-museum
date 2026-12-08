import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Bot,
  Clock,
  Compass,
  Cpu,
  Flame,
  FlaskConical,
  Gavel,
  Landmark,
  Languages,
  Map as MapIcon,
  MessageSquarePlus,
  Network,
  Palette,
  PenTool,
  Search,
  Swords,
  X,
} from 'lucide-react';
import { museumAudio } from '../engines/audio';

export type DrawerRoute =
  | 'exterior'
  | 'atrium'
  | 'tours'
  | 'graph'
  | 'literature'
  | 'glossary'
  | 'timeline'
  | 'machine'
  | 'infamy'
  | 'courtroom'
  | 'redpen'
  | 'rogue'
  | 'wall'
  | 'arena'
  | 'studio'
  | 'passport'
  | 'vault';

interface MuseumDrawerProps {
  currentView: string;
  onNavigate: (view: DrawerRoute) => void;
  onOpenSearch: () => void;
  onOpenRag: () => void;
  onClose: () => void;
}

/**
 * Dunhuang Digital Library Cave inspired Vermilion Linen Left Drawer
 */
export const MuseumDrawer: React.FC<MuseumDrawerProps> = ({
  currentView,
  onNavigate,
  onOpenSearch,
  onOpenRag,
  onClose,
}) => {
  const items: {
    label: string;
    sub?: string;
    icon: React.ReactNode;
    action: () => void;
    active?: boolean;
  }[] = [
    {
      label: '博物馆外观',
      sub: '实景建筑广场',
      icon: <Landmark size={18} />,
      active: currentView === 'exterior',
      action: () => onNavigate('exterior'),
    },
    {
      label: '大厅三维地图',
      sub: '自由漫游 12 展馆',
      icon: <MapIcon size={18} />,
      active: currentView === 'atrium',
      action: () => onNavigate('atrium'),
    },
    {
      label: '游览方式选择',
      sub: '4 种主题路线',
      icon: <Compass size={18} />,
      active: currentView === 'tours',
      action: () => onNavigate('tours'),
    },
    {
      label: '织识 · 知识图谱',
      sub: '参观/微测验点亮星图',
      icon: <Network size={18} />,
      active: currentView === 'graph',
      action: () => onNavigate('graph'),
    },
    {
      label: '全馆语义检索',
      sub: 'Ctrl + K',
      icon: <Search size={18} />,
      action: () => {
        onClose();
        onOpenSearch();
      },
    },
    {
      label: 'AI 馆长 RAG 问答',
      sub: '离线带出处答疑',
      icon: <Bot size={18} />,
      action: () => {
        onClose();
        onOpenRag();
      },
    },
    {
      label: '文献知见录',
      sub: '24 篇顶会经典论文',
      icon: <BookOpen size={18} />,
      active: currentView === 'literature',
      action: () => onNavigate('literature'),
    },
    {
      label: '识词释义',
      sub: 'AI 黑话大白话翻翻卡',
      icon: <Languages size={18} />,
      active: currentView === 'glossary',
      action: () => onNavigate('glossary'),
    },
    {
      label: '50 年时间长河',
      sub: '1975–2026 星图',
      icon: <Clock size={18} />,
      active: currentView === 'timeline',
      action: () => onNavigate('timeline'),
    },
    {
      label: '00 号可开机裸机',
      sub: '单步解剖语言模型',
      icon: <Cpu size={18} />,
      active: currentView === 'machine',
      action: () => onNavigate('machine'),
    },
    {
      label: '红笔排雷室',
      sub: '无提示盲审 · 3红心限时',
      icon: <PenTool size={18} />,
      active: currentView === 'redpen',
      action: () => onNavigate('redpen'),
    },
    {
      label: '😈 黑心 AI 模拟器',
      sub: '剑桥心理疫苗反向策略',
      icon: <Flame size={18} />,
      active: currentView === 'rogue',
      action: () => onNavigate('rogue'),
    },
    {
      label: 'AI 翻车墓碑廊',
      sub: '12 大真实社死名场面',
      icon: <Flame size={18} />,
      active: currentView === 'infamy',
      action: () => onNavigate('infamy'),
    },
    {
      label: 'AI 审讯法庭',
      sub: '拍桌拆穿谎言',
      icon: <Gavel size={18} />,
      active: currentView === 'courtroom',
      action: () => onNavigate('courtroom'),
    },
    {
      label: '观众翻车投稿墙',
      sub: '共创馆藏标本',
      icon: <MessageSquarePlus size={18} />,
      active: currentView === 'wall',
      action: () => onNavigate('wall'),
    },
    {
      label: '鉴伪官挑战赛',
      sub: '6 案实战评测',
      icon: <Swords size={18} />,
      active: currentView === 'arena',
      action: () => onNavigate('arena'),
    },
    {
      label: '我的私人策展室',
      sub: '自建微展与海报',
      icon: <Palette size={18} />,
      active: currentView === 'studio',
      action: () => onNavigate('studio'),
    },
    {
      label: '审计护照与纪念票根',
      sub: '导出证书 / 烫金票根',
      icon: <Award size={18} />,
      active: currentView === 'passport',
      action: () => onNavigate('passport'),
    },
    {
      label: '地下自主科研实验室',
      sub: '涌现实验室 + 认证地平线',
      icon: <FlaskConical size={18} />,
      active: currentView === 'vault',
      action: () => onNavigate('vault'),
    },
  ];

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 95,
        background: 'rgba(20, 12, 8, 0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
      }}
    >
      <motion.aside
        initial={{ x: -340 }}
        animate={{ x: 0 }}
        exit={{ x: -340 }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        onClick={(e) => e.stopPropagation()}
        className="vermilion-linen"
        style={{
          width: 330,
          maxWidth: '86vw',
          height: '100vh',
          overflowY: 'auto',
          padding: '26px 28px 40px',
          boxShadow: '16px 0 48px rgba(0,0,0,0.45)',
          borderRight: '3px solid #d9be8b',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <button
            onClick={() => {
              museumAudio.click();
              onClose();
            }}
            aria-label="关闭侧边导览栏"
            style={{
              background: 'none',
              border: 'none',
              color: '#f5e6d0',
              cursor: 'pointer',
              padding: 4,
              display: 'inline-flex',
            }}
          >
            <X size={26} strokeWidth={1.5} />
          </button>
          <span className="font-serif" style={{ fontSize: 13, letterSpacing: '0.18em', color: '#e6caa0' }}>
            馆藏总目 · DIRECTORY
          </span>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column' }}>
          {items.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                museumAudio.chime();
                item.action();
                onClose();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                width: '100%',
                padding: '13px 4px',
                background: item.active ? 'rgba(255, 240, 215, 0.12)' : 'transparent',
                border: 'none',
                borderBottom: '1px solid rgba(245, 224, 192, 0.22)',
                color: item.active ? '#ffebc8' : '#f4e6d2',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background 0.15s ease, padding-left 0.15s ease',
              }}
            >
              <div>
                <div className="font-serif" style={{ fontSize: 16.5, fontWeight: item.active ? 900 : 700, letterSpacing: '0.04em' }}>
                  {item.label}
                </div>
                {item.sub && (
                  <div style={{ fontSize: 11.5, color: 'rgba(244, 230, 210, 0.68)', marginTop: 2 }}>
                    {item.sub}
                  </div>
                )}
              </div>
              <span style={{ opacity: 0.82, flexShrink: 0 }}>{item.icon}</span>
            </button>
          ))}
        </nav>
      </motion.aside>
    </div>
  );
};
