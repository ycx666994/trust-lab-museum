import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Award,
  BookOpen,
  Bot,
  Clock,
  Cloud,
  Compass,
  Cpu,
  Crown,
  Flame,
  FlaskConical,
  Landmark,
  Languages,
  Map as MapIcon,
  MessageSquarePlus,
  Network,
  Palette,
  ScrollText,
  Search,
  ShieldCheck,
  Swords,
  UserCheck,
  X,
} from 'lucide-react';
import { Lang, MUSEUM_I18N } from '../data/i18n';
import { museumAudio } from '../engines/audio';
import { BackendHealthStatus, fetchBackendHealth } from '../engines/cloudApi';

export type DrawerRoute =
  | 'exterior'
  | 'guides'
  | 'prologue'
  | 'atrium'
  | 'tours'
  | 'graph'
  | 'literature'
  | 'glossary'
  | 'timeline'
  | 'machine'
  | 'infamy'
  | 'cloudgames'
  | 'murder'
  | 'exam'
  | 'wall'
  | 'arena'
  | 'studio'
  | 'passport'
  | 'vault'
  | 'audit-lab';

interface MuseumDrawerProps {
  currentView: string;
  lang?: Lang;
  onNavigate: (view: DrawerRoute) => void;
  onOpenSearch: () => void;
  onOpenRag: () => void;
  onClose: () => void;
}

interface DrawerItem {
  label: string;
  sub?: string;
  icon: React.ReactNode;
  action: () => void;
  active?: boolean;
}

interface DrawerWingGroup {
  wingTitle: string;
  items: DrawerItem[];
}

/**
 * Dunhuang Digital Library Cave inspired Vermilion Linen Left Drawer
 * Reorganized into 5 crisp functional wings (展览空间 / 馆藏学术 / 互动云游戏 / 自主科研 / 我的与检索)
 */
export const MuseumDrawer: React.FC<MuseumDrawerProps> = ({
  currentView,
  lang = 'zh',
  onNavigate,
  onOpenSearch,
  onOpenRag,
  onClose,
}) => {
  const t = MUSEUM_I18N[lang];
  const [health, setHealth] = useState<BackendHealthStatus>({ online: false, status: 'offline' });

  useEffect(() => {
    let alive = true;
    fetchBackendHealth().then((h) => {
      if (alive) setHealth(h);
    });
    return () => {
      alive = false;
    };
  }, []);
  const groups: DrawerWingGroup[] = [
    {
      wingTitle: t.wings[0],
      items: [
        {
          label: '博物馆外观',
          sub: '实景建筑广场',
          icon: <Landmark size={17} />,
          active: currentView === 'exterior',
          action: () => onNavigate('exterior'),
        },
        {
          label: '选择专属导游',
          sub: '4 位 3D 雕塑导游 / 静默漫游',
          icon: <UserCheck size={17} />,
          active: currentView === 'guides',
          action: () => onNavigate('guides'),
        },
        {
          label: '序厅 · 守馆人叙事',
          sub: '烛光启幕 · 进入 AI 失效世界观',
          icon: <ScrollText size={17} />,
          active: currentView === 'prologue',
          action: () => onNavigate('prologue'),
        },
        {
          label: '大厅三维地图',
          sub: '自由漫游 12 座经典展馆',
          icon: <MapIcon size={17} />,
          active: currentView === 'atrium',
          action: () => onNavigate('atrium'),
        },
        {
          label: '游览方式与评委速览',
          sub: '含 3 分钟精华速览路线',
          icon: <Compass size={17} />,
          active: currentView === 'tours',
          action: () => onNavigate('tours'),
        },
      ],
    },
    {
      wingTitle: t.wings[1],
      items: [
        {
          label: '织识 · 知识图谱',
          sub: '参观/微测验点亮全馆星图',
          icon: <Network size={17} />,
          active: currentView === 'graph',
          action: () => onNavigate('graph'),
        },
        {
          label: '文献知见录',
          sub: '24 篇顶会双语 PDF + 伴读智能体',
          icon: <BookOpen size={17} />,
          active: currentView === 'literature',
          action: () => onNavigate('literature'),
        },
        {
          label: '识词释义',
          sub: 'AI 黑话大白话翻翻卡',
          icon: <Languages size={17} />,
          active: currentView === 'glossary',
          action: () => onNavigate('glossary'),
        },
        {
          label: '50 年时间长河',
          sub: '1975–2026 编年星图',
          icon: <Clock size={17} />,
          active: currentView === 'timeline',
          action: () => onNavigate('timeline'),
        },
        {
          label: 'AI 翻车墓碑廊',
          sub: '12 大全球真实社死名场面',
          icon: <Flame size={17} />,
          active: currentView === 'infamy',
          action: () => onNavigate('infamy'),
        },
      ],
    },
    {
      wingTitle: t.wings[2],
      items: [
        {
          label: '☁️ 云游戏专区',
          sub: '黑箱罗生门剧本杀 · 3D 迷宫 · 黑心 AI · 审讯法庭',
          icon: <Cloud size={17} />,
          active:
            currentView === 'cloudgames' ||
            currentView === 'murder' ||
            currentView === 'maze3d' ||
            currentView === 'rogue' ||
            currentView === 'redpen' ||
            currentView === 'courtroom',
          action: () => onNavigate('cloudgames'),
        },
        {
          label: '🏛️ 科举殿试 · 考场与金榜',
          sub: '5 套 20 题满百考卷 · 状元/榜眼/探花实时榜',
          icon: <Crown size={17} />,
          active: currentView === 'exam',
          action: () => onNavigate('exam'),
        },
        {
          label: '鉴伪官挑战赛',
          sub: '6 案结业实战评测',
          icon: <Swords size={17} />,
          active: currentView === 'arena',
          action: () => onNavigate('arena'),
        },
      ],
    },
    {
      wingTitle: t.wings[3],
      items: [
        {
          label: '🔬 工业级模型体检台',
          sub: '上传真实 CSV · ECE / EEOC 合规审计报告',
          icon: <ShieldCheck size={17} />,
          active: currentView === 'audit-lab',
          action: () => onNavigate('audit-lab'),
        },
        {
          label: '地下自主科研实验室',
          sub: '涌现实验室 + 认证地平线工作台',
          icon: <FlaskConical size={17} />,
          active: currentView === 'vault',
          action: () => onNavigate('vault'),
        },
        {
          label: '00 号可开机裸机',
          sub: '单步解剖白箱语言模型 TLLM',
          icon: <Cpu size={17} />,
          active: currentView === 'machine',
          action: () => onNavigate('machine'),
        },
      ],
    },
    {
      wingTitle: t.wings[4],
      items: [
        {
          label: '审计护照与纪念票根',
          sub: '导出证书 / 烫金入馆票根',
          icon: <Award size={17} />,
          active: currentView === 'passport',
          action: () => onNavigate('passport'),
        },
        {
          label: '我的私人策展室',
          sub: '自建微展与海报',
          icon: <Palette size={17} />,
          active: currentView === 'studio',
          action: () => onNavigate('studio'),
        },
        {
          label: '观众翻车投稿墙',
          sub: '共创馆藏标本',
          icon: <MessageSquarePlus size={17} />,
          active: currentView === 'wall',
          action: () => onNavigate('wall'),
        },
        {
          label: 'AI 馆长 RAG 问答',
          sub: '100% 离线带出处答疑',
          icon: <Bot size={17} />,
          action: () => {
            onClose();
            onOpenRag();
          },
        },
        {
          label: '全馆语义检索',
          sub: '快捷键 Ctrl + K',
          icon: <Search size={17} />,
          action: () => {
            onClose();
            onOpenSearch();
          },
        },
      ],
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
          width: 336,
          maxWidth: '86vw',
          height: '100vh',
          overflowY: 'auto',
          padding: '22px 24px 36px',
          boxShadow: '16px 0 48px rgba(0,0,0,0.45)',
          borderRight: '3px solid #d9be8b',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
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
            <X size={24} strokeWidth={1.6} />
          </button>
          <span className="font-serif" style={{ fontSize: 13, letterSpacing: '0.18em', color: '#e6caa0' }}>
            {t.drawerHeader}
          </span>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {groups.map((grp) => (
            <div key={grp.wingTitle}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: '0.14em',
                  color: '#f2d57e',
                  paddingBottom: 6,
                  borderBottom: '1.5px solid rgba(242, 213, 126, 0.35)',
                  marginBottom: 4,
                }}
              >
                {grp.wingTitle}
              </div>
              {grp.items.map((item) => (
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
                    gap: 10,
                    width: '100%',
                    padding: '10px 6px',
                    background: item.active ? 'rgba(255, 240, 215, 0.14)' : 'transparent',
                    border: 'none',
                    borderBottom: '1px solid rgba(245, 224, 192, 0.16)',
                    color: item.active ? '#ffebc8' : '#f4e6d2',
                    cursor: 'pointer',
                    textAlign: 'left',
                    borderRadius: item.active ? 6 : 0,
                  }}
                >
                  <div>
                    <div className="font-serif" style={{ fontSize: 15, fontWeight: item.active ? 900 : 700 }}>
                      {item.label}
                    </div>
                    {item.sub && (
                      <div style={{ fontSize: 11, color: 'rgba(244, 230, 210, 0.68)', marginTop: 1 }}>
                        {item.sub}
                      </div>
                    )}
                  </div>
                  <span style={{ opacity: 0.85, flexShrink: 0 }}>{item.icon}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* System Observability & Backend Health Status Lamp */}
        <div
          style={{
            marginTop: 22,
            padding: '10px 12px',
            borderRadius: 10,
            background: 'rgba(0, 0, 0, 0.22)',
            border: '1px solid rgba(242, 213, 126, 0.26)',
            fontSize: 11.5,
            color: '#f4e6d2',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
              <Activity size={13} color={health.online ? '#4ade80' : '#fbbf24'} />
              {health.online ? '🟢 云端全栈在线' : '🟡 纯离线零依赖模式'}
            </span>
            <span className="font-mono" style={{ opacity: 0.72, fontSize: 10.5 }}>
              {health.online ? `v${health.version || '2.23.0'} · ${health.latencyMs ?? 0}ms` : 'v2.23.0'}
            </span>
          </div>
          <div style={{ fontSize: 10.5, opacity: 0.75 }}>
            {health.online
              ? `Blobs: ${health.services?.blobs || 'ok'} · Audit API: online · AI: ${health.services?.aiGateway || 'standby'}`
              : '所有 12 展馆、BM25、CSV 审计与 5 款云游戏均 100% 本地运行'}
          </div>
        </div>
      </motion.aside>
    </div>
  );
};
