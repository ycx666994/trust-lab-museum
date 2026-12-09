import React from 'react';
import { ArrowRight, Compass, X } from 'lucide-react';
import { BlueprintTarget } from './SpatialBlueprintModal';
import { museumAudio } from '../engines/audio';

export type TourId = 'judge' | 'public' | 'geek';

export interface GuidedTourDef {
  id: TourId;
  name: string;
  badge: string;
  desc: string;
  color: string;
  stops: { label: string; target: BlueprintTarget }[];
}

export const GUIDED_TOURS: Record<TourId, GuidedTourDef> = {
  judge: {
    id: 'judge',
    name: '评委 3 分钟精华速览',
    badge: '国赛答辩首选',
    desc: '一键直达全馆 5 大王牌亮点：烛光序厅 → 深度伪造光学法医 → 指标塔 3D 迷宫 → 织识知识图谱 → 地下科研双子星实验室',
    color: '#d4af37',
    stops: [
      { label: '烛光序厅 · 守馆人开场', target: { view: 'prologue' } },
      { label: '09 深度伪造证物与 2.5× 放大镜', target: { view: 'exhibit', id: 'm9' } },
      { label: '指标塔 · 3D 迷宫逃生', target: { view: 'maze3d' } },
      { label: '织识 · 全馆 AI 失效知识图谱', target: { view: 'graph' } },
      { label: '地下自主科研双子星实验室', target: { view: 'vault' } },
    ],
  },
  public: {
    id: 'public',
    name: '大众吃瓜防骗游',
    badge: '零门槛爆笑',
    desc: '看 12 大 AI 社死名场面、拍桌审 AI、抓偷懒机器人、投稿自己的翻车标本',
    color: '#f59e0b',
    stops: [
      { label: '12 大翻车墓碑廊', target: { view: 'infamy' } },
      { label: 'AI 审讯法庭', target: { view: 'courtroom' } },
      { label: '偷懒员工 KPI 监控', target: { view: 'exhibit', id: 'm8' } },
      { label: '嘴硬 AI 医生诊所', target: { view: 'exhibit', id: 'm6' } },
      { label: '观众翻车投稿墙', target: { view: 'wall' } },
    ],
  },
  geek: {
    id: 'geek',
    name: '硬核极客解剖游',
    badge: '白箱源码控',
    desc: '50 年时间星图、TLLM 示波器、真实 96 分神经网络 FGSM 攻击与科研工作台',
    color: '#38bdf8',
    stops: [
      { label: '50 年失效时间长河', target: { view: 'timeline' } },
      { label: '00 号 TLLM 裸机', target: { view: 'machine' } },
      { label: '07 对抗样本靶场', target: { view: 'exhibit', id: 'm7' } },
      { label: '05 绿名单水印台', target: { view: 'exhibit', id: 'm5' } },
      { label: '地下科研暗室', target: { view: 'vault' } },
    ],
  },
};

interface GuidedTourBarProps {
  tourId: TourId;
  stepIdx: number;
  onStepTo: (nextIdx: number, target: BlueprintTarget) => void;
  onExit: () => void;
}

export const GuidedTourBar: React.FC<GuidedTourBarProps> = ({
  tourId,
  stepIdx,
  onStepTo,
  onExit,
}) => {
  const tour = GUIDED_TOURS[tourId];
  const current = tour.stops[stepIdx];
  const nextIdx = stepIdx + 1;
  const hasNext = nextIdx < tour.stops.length;

  return (
    <div
      className="vitrine-panel"
      style={{
        position: 'fixed',
        left: 20,
        bottom: 22,
        zIndex: 50,
        padding: '10px 16px',
        borderColor: `${tour.color}66`,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        maxWidth: 'calc(100vw - 210px)',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Compass size={16} color={tour.color} />
        <div style={{ fontSize: 12.5 }}>
          <span style={{ color: tour.color, fontWeight: 700 }}>{tour.name}</span>
          <span style={{ color: 'var(--text-secondary)', marginLeft: 8 }}>
            第 {stepIdx + 1}/{tour.stops.length} 站：{current?.label}
          </span>
        </div>
      </div>

      {hasNext ? (
        <button
          className="btn-brass"
          style={{ padding: '6px 13px', fontSize: 12 }}
          onClick={() => {
            museumAudio.chime();
            onStepTo(nextIdx, tour.stops[nextIdx].target);
          }}
        >
          下一站：{tour.stops[nextIdx].label} <ArrowRight size={13} />
        </button>
      ) : (
        <button
          className="btn-brass"
          style={{ padding: '6px 13px', fontSize: 12 }}
          onClick={() => {
            museumAudio.stamp();
            onExit();
          }}
        >
          🎉 导览完成 · 结束路线
        </button>
      )}

      <button
        onClick={() => {
          museumAudio.click();
          onExit();
        }}
        title="退出导览路线"
        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}
      >
        <X size={14} />
      </button>
    </div>
  );
};
