import React from 'react';
import {
  Award,
  Clock,
  Compass,
  Cpu,
  Flame,
  FlaskConical,
  Gavel,
  Landmark,
  MessageSquarePlus,
  Palette,
  PenTool,
  Swords,
  X,
} from 'lucide-react';
import { ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

export type BlueprintTarget =
  | { view: 'exterior' }
  | { view: 'prologue' }
  | { view: 'atrium' }
  | { view: 'graph' }
  | { view: 'cloudgames' }
  | { view: 'maze3d' }
  | { view: 'timeline' }
  | { view: 'machine' }
  | { view: 'infamy' }
  | { view: 'courtroom' }
  | { view: 'wall' }
  | { view: 'arena' }
  | { view: 'vault' }
  | { view: 'passport' }
  | { view: 'studio' }
  | { view: 'redpen' }
  | { view: 'exhibit'; id: ExhibitId };

interface SpatialBlueprintModalProps {
  currentView: string;
  stampedCount: number;
  studioCount: number;
  onNavigate: (target: BlueprintTarget) => void;
  onClose: () => void;
}

export const SpatialBlueprintModal: React.FC<SpatialBlueprintModalProps> = ({
  currentView,
  stampedCount,
  studioCount,
  onNavigate,
  onClose,
}) => {
  const go = (target: BlueprintTarget) => {
    museumAudio.chime();
    onNavigate(target);
    onClose();
  };

  const zones: {
    floor: string;
    floorColor: string;
    items: { label: string; desc: string; viewKey: string; target: BlueprintTarget; icon: React.ReactNode; color: string }[];
  }[] = [
    {
      floor: '室外广场 & 地上中庭 · LEVEL 01',
      floorColor: '#d4af37',
      items: [
        {
          label: '3D 建筑外观（裂隙穹顶）',
          desc: '重温推开青铜大门的 3D 入馆仪式',
          viewKey: 'exterior',
          target: { view: 'exterior' },
          icon: <Landmark size={16} />,
          color: '#d4af37',
        },
        {
          label: '中央策展大厅',
          desc: '八大互动展柜 + 30 秒破冰盲测',
          viewKey: 'atrium',
          target: { view: 'atrium' },
          icon: <Compass size={16} />,
          color: '#d4af37',
        },
        {
          label: '我的私人策展室',
          desc: `已收藏 ${studioCount} 件标本 · 导出个人微展海报`,
          viewKey: 'studio',
          target: { view: 'studio' },
          icon: <Palette size={16} />,
          color: '#f472b6',
        },
        {
          label: '审计护照与证书',
          desc: `已盖章 ${stampedCount}/12 · 下载防骗自检清单`,
          viewKey: 'passport',
          target: { view: 'passport' },
          icon: <Award size={16} />,
          color: '#34d399',
        },
      ],
    },
    {
      floor: '西翼 · 大众故事与剧情剧场 · WEST WING',
      floorColor: '#f59e0b',
      items: [
        {
          label: 'AI 翻车墓碑廊',
          desc: '全球 12 大真实爆笑社死事故 + 点蜡投票',
          viewKey: 'infamy',
          target: { view: 'infamy' },
          icon: <Flame size={16} />,
          color: '#f59e0b',
        },
        {
          label: 'AI 审讯法庭',
          desc: '逆转裁判式 3 案断案，拍桌大喊异议！',
          viewKey: 'courtroom',
          target: { view: 'courtroom' },
          icon: <Gavel size={16} />,
          color: '#ef4444',
        },
        {
          label: '观众翻车投稿墙',
          desc: '捐赠你的翻车经历，生成编号海报卡',
          viewKey: 'wall',
          target: { view: 'wall' },
          icon: <MessageSquarePlus size={16} />,
          color: '#a78bfa',
        },
        {
          label: 'AI 鉴伪官挑战赛',
          desc: '6 道高还原实战情景题，测防骗段位',
          viewKey: 'arena',
          target: { view: 'arena' },
          icon: <Swords size={16} />,
          color: '#fb923c',
        },
      ],
    },
    {
      floor: '东翼 · 引擎解剖与时空星图 · EAST WING',
      floorColor: '#38bdf8',
      items: [
        {
          label: 'AI 失效时间长河（1975–2026）',
          desc: '致敬大英博物馆三轨时空星图',
          viewKey: 'timeline',
          target: { view: 'timeline' },
          icon: <Clock size={16} />,
          color: '#d4af37',
        },
        {
          label: '00 号镇馆之宝：TLLM 裸机',
          desc: '致敬古董电脑室，开机单步透视 AI 大脑',
          viewKey: 'machine',
          target: { view: 'machine' },
          icon: <Cpu size={16} />,
          color: '#38bdf8',
        },
        {
          label: 'AI 交付物·红笔排雷室',
          desc: '论文/周报/体检单大家来找茬，红笔圈出隐藏 AI 暗雷',
          viewKey: 'redpen',
          target: { view: 'redpen' },
          icon: <PenTool size={16} />,
          color: '#fb7185',
        },
      ],
    },
    {
      floor: '地下一层 · 科研暗室 · SUBTERRANEAN B1',
      floorColor: '#34d399',
      items: [
        {
          label: '地下科研暗室（评委/专家通道）',
          desc: '原版涌现实验室 + 认证地平线 9 切面工作台 + 白箱源码架构',
          viewKey: 'vault',
          target: { view: 'vault' },
          icon: <FlaskConical size={16} />,
          color: '#34d399',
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
        zIndex: 90,
        background: 'rgba(5, 7, 12, 0.8)',
        backdropFilter: 'blur(12px)',
        display: 'grid',
        placeItems: 'center',
        padding: 18,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="vitrine-panel"
        style={{
          width: '100%',
          maxWidth: 860,
          maxHeight: '86vh',
          overflowY: 'auto',
          padding: 26,
          borderColor: 'var(--border-brass)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <div className="font-mono" style={{ fontSize: 11.5, color: 'var(--brass)', fontWeight: 700, letterSpacing: '0.12em' }}>
              ARCHITECTURAL SPATIAL BLUEPRINT · 全馆立体空间蓝图
            </div>
            <h2 className="font-serif" style={{ margin: '3px 0 0', fontSize: 22 }}>
              一键直达博物馆群任意楼层与展厅
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 6 }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gap: 18 }}>
          {zones.map((z) => (
            <div key={z.floor}>
              <div
                className="font-mono"
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: z.floorColor,
                  marginBottom: 8,
                  paddingBottom: 4,
                  borderBottom: `1px solid ${z.floorColor}33`,
                }}
              >
                {z.floor}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                {z.items.map((item) => {
                  const active = currentView === item.viewKey;
                  return (
                    <button
                      key={item.label}
                      onClick={() => go(item.target)}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 12,
                        cursor: 'pointer',
                        background: active ? `${item.color}1c` : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${active ? item.color : 'var(--border-subtle)'}`,
                        color: 'var(--text-primary)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 700, color: item.color }}>
                        {item.icon}
                        <span style={{ color: 'var(--text-primary)' }}>{item.label}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                        {item.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
