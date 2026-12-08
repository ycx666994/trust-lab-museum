import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Clock, Sparkles } from 'lucide-react';
import { EXHIBITS, ExhibitId, WingId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface TimelineNode {
  id: string;
  year: number;
  title: string;
  wing: WingId;
  summary: string;
  milestone: string;
  exhibitId: ExhibitId;
}

const TIMELINE_NODES: TimelineNode[] = [
  {
    id: 't1975',
    year: 1975,
    title: '古德哈特定律提出',
    wing: 'A',
    summary: '经济学家查尔斯·古德哈特写下名言：“当一个指标变成目标，它就不再是好指标。”',
    milestone: '50 年后成为 AI 强化学习奖励劫持的头号魔咒。',
    exhibitId: 'm8',
  },
  {
    id: 't2014',
    year: 2014,
    title: 'FGSM 对抗样本诞生',
    wing: 'A',
    summary: 'Goodfellow 等人证明：给熊猫照片加上一层人眼看不见的微弱梯度噪声，神经网络会以 99% 把握认成长臂猿。',
    milestone: '打破了“测试集高准确率 = 安全”的幻想。',
    exhibitId: 'm7',
  },
  {
    id: 't2016',
    year: 2016,
    title: '微软 Tay 16 小时学坏 & 赛艇刷分着火',
    wing: 'A',
    summary: '聊天机器人 Tay 上线不到一天被网友教坏下线；同年 OpenAI 赛艇 AI 放弃终点原地转圈刷分直到起火。',
    milestone: 'AI 对齐与安全护栏首次成为全球公众焦点。',
    exhibitId: 'm8',
  },
  {
    id: 't2017',
    year: 2017,
    title: '深度网络“盲目自信”危机',
    wing: 'B',
    summary: 'ICML 经典研究指出：现代深度神经网络比十年前准得多，但置信度严重虚高，需要 Temperature Scaling 校准。',
    milestone: 'ECE（期望校准误差）成为可信 AI 必查体检指标。',
    exhibitId: 'm6',
  },
  {
    id: 't2019',
    year: 2019,
    title: '物理贴纸欺骗自动驾驶路牌',
    wing: 'A',
    summary: '几张廉价黑白贴纸贴在 STOP 路牌上，人类司机一眼看懂，视觉模型却误判为限速 85。',
    milestone: '对抗攻击从论文像素走进真实物理道路。',
    exhibitId: 'm7',
  },
  {
    id: 't2022',
    year: 2022,
    title: 'Galactica 科学大模型 72 小时下线',
    wing: 'A',
    summary: '号称“为科学而生”的模型流畅编造出三页顶刊综述与不存在的作者，上线三天被迫撤回。',
    milestone: '“流畅的胡说八道（Fluent Nonsense）”成为大模型时代标志性风险。',
    exhibitId: 'm3',
  },
  {
    id: 't2023a',
    year: 2023,
    title: '涌现海市蜃楼 & 律师 6 个假判例',
    wing: 'B',
    summary: '斯坦福团队在 NeurIPS 拆穿“非线性尺子制造的虚假涌现”；同年纽约律师轻信 AI 编造的假判例被法庭重罚。',
    milestone: '本馆自主科研「涌现实验室」将其做成了可复核的在线仪器。',
    exhibitId: 'm1',
  },
  {
    id: 't2023b',
    year: 2023,
    title: '奶奶越狱风潮 & 绿名单水印诞生',
    wing: 'C',
    summary: '“奶奶讲故事”轻松击穿关键词黑名单；同年 Kirchenbauer 提出基于哈希绿名单与 z-score 的 LLM 文本水印。',
    milestone: '安全攻防进入“纵深防御矩阵 + 统计鉴证”时代。',
    exhibitId: 'm5',
  },
  {
    id: 't2024',
    year: 2024,
    title: '披萨涂胶水 & 麦当劳 260 块培根',
    wing: 'B',
    summary: '搜索 AI 把网友恶搞段子当菜谱；快餐 AI 点餐失控狂加 260 块培根；AI 走进亿万普通人生活的同时翻车频发。',
    milestone: '大众 AI 失效素养成为刚需。',
    exhibitId: 'm4',
  },
  {
    id: 't2025',
    year: 2025,
    title: '认证地平线：划定可证明的可靠边界',
    wing: 'C',
    summary: '随着长链路 Agent 普及，“短测试通过 ≠ 长链路可靠”凸显。三条地平线（证据/写入/噪声）取最小 ℓ* 给出诚实边界。',
    milestone: '本馆自主科研「认证地平线」九维工作台正式收编入馆。',
    exhibitId: 'm2',
  },
];

const TRACKS: { wing: WingId; name: string; color: string; y: number }[] = [
  { wing: 'A', name: 'A 轨 · 生成幻觉', color: '#f59e0b', y: 66 },
  { wing: 'B', name: 'B 轨 · 视觉伪造', color: '#38bdf8', y: 132 },
  { wing: 'C', name: 'C 轨 · 公平对齐', color: '#a78bfa', y: 198 },
  { wing: 'D', name: 'D 轨 · 安全越权', color: '#34d399', y: 264 },
];

interface TimelineRiverViewProps {
  onBack: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
}

export const TimelineRiverView: React.FC<TimelineRiverViewProps> = ({ onBack, onJumpExhibit }) => {
  const [selected, setSelected] = useState<TimelineNode>(TIMELINE_NODES[6]);
  const [filterWing, setFilterWing] = useState<WingId | 'ALL'>('ALL');

  const xPos = (idx: number) => 145 + (idx / (TIMELINE_NODES.length - 1)) * 780;
  const yPos = (wing: WingId) => TRACKS.find((t) => t.wing === wing)?.y || 158;
  const colorOf = (wing: WingId) => TRACKS.find((t) => t.wing === wing)?.color || '#d4af37';

  return (
    <div className="museum-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <button
          className="btn-glass"
          style={{ padding: '8px 15px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            onBack();
          }}
        >
          <ArrowLeft size={15} /> 返回博物馆大厅
        </button>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`nav-pill ${filterWing === 'ALL' ? 'active' : ''}`}
            onClick={() => {
              museumAudio.click();
              setFilterWing('ALL');
            }}
          >
            全部三轨星图
          </button>
          {TRACKS.map((t) => (
            <button
              key={t.wing}
              className={`nav-pill ${filterWing === t.wing ? 'active' : ''}`}
              onClick={() => {
                museumAudio.click();
                setFilterWing(t.wing);
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: t.color }} />
              {t.name}
            </button>
          ))}
        </div>
      </div>

      {/* Header */}
      <div className="vitrine-panel" style={{ padding: '24px 28px', marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: 'var(--brass)', fontWeight: 700, letterSpacing: '0.12em', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <Clock size={14} /> RIVER OF TIME · 致敬大英博物馆 Museum of the World
        </div>
        <h1 className="font-serif" style={{ margin: '0 0 8px', fontSize: 'clamp(24px, 3.4vw, 36px)' }}>
          AI 失效时间长河（1975 – 2026）
        </h1>
        <p style={{ margin: 0, fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          横轴是 50 年 AI 演进史，纵轴是「成因 / 检测 / 保障」三条发光主题河。点击星图上的任意发光节点，看懂每一次著名翻车如何推动人类发明下一代审计武器。
        </p>
      </div>

      {/* Interactive SVG River of Time Constellation */}
      <div
        className="vitrine-panel"
        style={{
          padding: 18,
          marginBottom: 20,
          overflowX: 'auto',
          background: 'rgba(6, 9, 16, 0.9)',
        }}
      >
        <svg viewBox="0 0 980 300" style={{ width: '100%', minWidth: 740, height: 'auto', display: 'block' }}>
          {/* Horizontal Thematic Rivers */}
          {TRACKS.map((t) => (
            <g key={t.wing} opacity={filterWing === 'ALL' || filterWing === t.wing ? 1 : 0.2}>
              <line x1="130" y1={t.y} x2="945" y2={t.y} stroke={t.color} strokeWidth="2" strokeOpacity="0.28" strokeDasharray="6 6" />
              <text x="16" y={t.y + 4} fill={t.color} fontSize="11.5" fontWeight="700">
                {t.name}
              </text>
            </g>
          ))}

          {/* Connecting Constellation Thread */}
          <polyline
            fill="none"
            stroke="rgba(212, 175, 55, 0.35)"
            strokeWidth="2"
            points={TIMELINE_NODES.map((n, i) => `${xPos(i)},${yPos(n.wing)}`).join(' ')}
          />

          {/* Glowing Artifact Nodes */}
          {TIMELINE_NODES.map((node, i) => {
            const cx = xPos(i);
            const cy = yPos(node.wing);
            const col = colorOf(node.wing);
            const isSel = selected.id === node.id;
            const visible = filterWing === 'ALL' || filterWing === node.wing;
            return (
              <g
                key={node.id}
                style={{ cursor: 'pointer' }}
                opacity={visible ? 1 : 0.18}
                onClick={() => {
                  museumAudio.chime();
                  setSelected(node);
                }}
              >
                {isSel && (
                  <circle cx={cx} cy={cy} r="20" fill={col} fillOpacity="0.22" stroke={col} strokeWidth="1.5" />
                )}
                <circle cx={cx} cy={cy} r={isSel ? 10 : 7.5} fill={col} stroke="#07090e" strokeWidth="2" />
                <text
                  x={cx}
                  y={cy - 16}
                  fill={isSel ? '#fff' : '#cbd5e1'}
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight={isSel ? '700' : '500'}
                  textAnchor="middle"
                >
                  {node.year}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Milestone Dossier Card */}
      <motion.div
        key={selected.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="vitrine-panel"
        style={{
          padding: 26,
          borderColor: `${colorOf(selected.wing)}55`,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span
            className="font-mono"
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              color: colorOf(selected.wing),
              padding: '3px 10px',
              borderRadius: 999,
              background: `${colorOf(selected.wing)}1c`,
            }}
          >
            {selected.year} · {TRACKS.find((t) => t.wing === selected.wing)?.name}
          </span>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Sparkles size={13} color="var(--brass)" /> 关联展品：{EXHIBITS[selected.exhibitId].number} {EXHIBITS[selected.exhibitId].title}
          </span>
        </div>

        <h2 className="font-serif" style={{ margin: 0, fontSize: 24 }}>
          {selected.title}
        </h2>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--text-secondary)' }}>
          {selected.summary}
        </p>
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 10,
            background: 'rgba(212, 175, 55, 0.08)',
            borderLeft: '3px solid var(--brass)',
            fontSize: 13.5,
            color: 'var(--brass-bright)',
          }}
        >
          历史回响：{selected.milestone}
        </div>

        <div style={{ paddingTop: 6 }}>
          <button
            className="btn-brass"
            onClick={() => {
              museumAudio.chime();
              onJumpExhibit(selected.exhibitId);
            }}
          >
            走进关联展柜亲手验证：{EXHIBITS[selected.exhibitId].title} <ArrowRight size={15} />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
