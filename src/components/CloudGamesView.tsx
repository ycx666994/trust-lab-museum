import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Cloud,
  Compass,
  FileSearch,
  Flame,
  Gavel,
  PenTool,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface CloudGamesViewProps {
  onBack: () => void;
  onLaunchGame: (game: 'maze3d' | 'murder' | 'rogue' | 'redpen' | 'courtroom') => void;
}

function getMazeBest(): string | null {
  try {
    const raw = Number(localStorage.getItem('trustlab.v10.maze_best') || '0');
    if (!raw) return null;
    const m = Math.floor(raw / 60);
    const s = raw % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  } catch {
    return null;
  }
}

export const CloudGamesView: React.FC<CloudGamesViewProps> = ({
  onBack,
  onLaunchGame,
}) => {
  const bestTime = getMazeBest();

  const companionGames: {
    id: 'rogue' | 'redpen' | 'courtroom';
    badge: string;
    title: string;
    desc: string;
    tags: string[];
    icon: React.ReactNode;
    accent: string;
  }[] = [
    {
      id: 'rogue',
      badge: '心理疫苗策略',
      title: '😈 黑心 AI 模拟器',
      desc: '借鉴剑桥 Bad News 理论：反串 5 关黑心 AI 平衡「人类盲信度」与「审计揭穿风险」，通关发放 5 针防骗抗体。',
      tags: ['5 关策略出牌', '双槽平衡博弈', '心理接种复盘'],
      icon: <Flame size={20} color="#dc2626" />,
      accent: '#dc2626',
    },
    {
      id: 'redpen',
      badge: '限时盲审排雷',
      title: '🖍️ 红笔排雷室',
      desc: '无任何虚线提示！3 处 AI 暗雷混在合规文档里，3 颗红心 + 60 秒倒计时 + 连击 S 级评定。',
      tags: ['3 红心容错', '60s 倒计时', '无剧透真盲审'],
      icon: <PenTool size={20} color="#be123c" />,
      accent: '#be123c',
    },
    {
      id: 'courtroom',
      badge: '回合制交叉质询',
      title: '⚖️ AI 审讯法庭',
      desc: '仅有 4 点行动点！小心会反杀自己的外行提问，压低陪审团轻信度并凑齐铁证拍桌「异议！」。',
      tags: ['4 AP 行动点', '陪审团轻信度', '防反噬陷阱'],
      icon: <Gavel size={20} color="#991b1b" />,
      accent: '#991b1b',
    },
  ];

  return (
    <div className="museum-container" style={{ maxWidth: 1120, paddingBottom: 80 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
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

        <span className="stamp-seal" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Trophy size={13} /> 3D 迷宫最快逃生：{bestTime || '尚未通关'}
        </span>
      </div>

      {/* Header */}
      <div className="vitrine-panel" style={{ padding: '22px 26px', marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: '#7d352b', fontWeight: 800, letterSpacing: '0.12em', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <Cloud size={15} /> MUSEUM CLOUD ARCADE · 博物馆云游戏专区
        </div>
        <h1 className="font-serif" style={{ margin: '0 0 6px', fontSize: 26 }}>
          在高压博弈与 3D 迷宫中，练就识破 AI 的实战直觉
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--stage-sub)' }}>
          100% 浏览器原生实时渲染、零等待即点即玩。五大原创高挑战互动云游戏，覆盖烧脑多支线剧本杀、3D 逃生、反派博弈、限时盲审与法庭断案。
        </p>
      </div>

      {/* NEW Flagship Murder Mystery Hero Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="vitrine-panel"
        style={{
          padding: 24,
          marginBottom: 18,
          background: 'linear-gradient(135deg, #1b131a 0%, #371925 55%, #161017 100%)',
          borderColor: 'rgba(242, 213, 126, 0.72)',
          color: '#fff8ee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 18,
        }}
      >
        <div style={{ flex: 1, minWidth: 280 }}>
          <div className="font-mono" style={{ fontSize: 11.5, color: '#f2d57e', letterSpacing: '0.14em', marginBottom: 6 }}>
            NEW FLAGSHIP · 多人物 × 三大案 × 多支线烧脑推理剧本杀
          </div>
          <h2 className="font-serif" style={{ margin: '0 0 8px', fontSize: 25, fontWeight: 900 }}>
            《黑箱罗生门》· AI 失效硬核侦探剧本杀
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: 13.8, color: 'rgba(255,244,226,0.85)', lineHeight: 1.7 }}>
            《千亿急诊室误诊》《500 万幽灵转账》《神迹大模型崩塌发布会》三大原创烧脑案宗！每案 5 位嫌疑人、有限 AP 搜证、当面出示证物击破谎言、触发隐藏支线与 S/A/冤案三重结局！
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 11.8, color: '#fde68a' }}>
            <span>🔎 3 桩完整大案</span>
            <span>·</span>
            <span>👥 15 位嫌疑人</span>
            <span>·</span>
            <span>⚡ 隐藏支线与多结局</span>
            <span>·</span>
            <span>🏆 殿试功名可享 +2 AP 特权</span>
          </div>
        </div>
        <button
          className="btn-brass"
          style={{ padding: '12px 24px', fontSize: 14.8 }}
          onClick={() => {
            museumAudio.chime();
            onLaunchGame('murder');
          }}
        >
          <FileSearch size={17} /> 启封案宗 · 开局推理 <ArrowRight size={16} />
        </button>
      </motion.div>

      {/* Flagship Featured Hero Game: 指标塔 · 3D 迷宫 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="vitrine-panel"
        style={{
          padding: 26,
          marginBottom: 22,
          background: 'linear-gradient(135deg, #241913 0%, #3a2319 52%, #1e1612 100%)',
          borderColor: 'rgba(242, 213, 126, 0.65)',
          color: '#fff8ee',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 12px',
              borderRadius: 999,
              background: 'rgba(242, 213, 126, 0.16)',
              border: '1px solid rgba(242, 213, 126, 0.5)',
              color: '#fde68a',
              fontSize: 11.5,
              fontWeight: 800,
              marginBottom: 12,
            }}
          >
            <Sparkles size={13} /> 旗舰新作 · 第一人称 3D 光线投射逃生
          </span>
          <h2 className="font-serif" style={{ margin: '0 0 10px', fontSize: 28, color: '#fff8ee' }}>
            🏛️ 指标塔 · 3D 迷宫逃生
          </h2>
          <p style={{ margin: '0 0 16px', fontSize: 14.2, lineHeight: 1.7, color: 'rgba(255, 244, 224, 0.86)' }}>
            置身 20×20 青铜石廊 3D 迷宫，寻找并破解散落八方的 <strong>8 道 AI 失效与指标判据知识门（304 道随机题库）</strong>。进塔倒计时结束后，BFS 寻路逮捕者将紧追不舍——听着随距离加速的心跳声，在大厅绕柱甩开追击、点亮翠玉出口逃出生天！
          </p>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
            {['304 道判据题库', 'Web Audio 距离心跳', 'BFS 追捕 + 15s 暴走', '三档难度 / 双模视角'].map((t) => (
              <span
                key={t}
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  fontSize: 12,
                  color: '#f5dfb0',
                }}
              >
                {t}
              </span>
            ))}
          </div>

          <button
            className="btn-brass"
            style={{ padding: '12px 26px', fontSize: 15 }}
            onClick={() => {
              museumAudio.chime();
              onLaunchGame('maze3d');
            }}
          >
            <Compass size={17} /> 立即开启 3D 迷宫逃生 <ArrowRight size={16} />
          </button>
        </div>

        {/* Stylized 3D Corridor Visual Emblem */}
        <div
          style={{
            height: 230,
            borderRadius: 16,
            background: 'radial-gradient(circle at 50% 45%, rgba(212,168,83,0.28) 0%, rgba(16,11,8,0.95) 75%)',
            border: '1.5px solid rgba(242,213,126,0.4)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <svg viewBox="0 0 260 160" style={{ width: '88%', height: 'auto' }}>
            {/* Perspective bronze corridor lines */}
            <rect x="20" y="12" width="220" height="136" fill="none" stroke="rgba(212,168,83,0.35)" strokeWidth="1.5" />
            <rect x="65" y="38" width="130" height="84" fill="none" stroke="rgba(212,168,83,0.5)" strokeWidth="1.5" />
            <rect x="102" y="60" width="56" height="40" fill="rgba(212,168,83,0.14)" stroke="#f2d57e" strokeWidth="2" />
            <line x1="20" y1="12" x2="102" y2="60" stroke="rgba(212,168,83,0.4)" />
            <line x1="240" y1="12" x2="158" y2="60" stroke="rgba(212,168,83,0.4)" />
            <line x1="20" y1="148" x2="102" y2="100" stroke="rgba(212,168,83,0.4)" />
            <line x1="240" y1="148" x2="158" y2="100" stroke="rgba(212,168,83,0.4)" />
            <text x="130" y="85" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="800" fontFamily="monospace">
              GATE 01–08
            </text>
          </svg>
          <div style={{ fontSize: 11.5, color: '#e6caa0', letterSpacing: '0.12em' }}>
            PROXY TOWER · 480-RAY REALTIME ENGINE
          </div>
        </div>
      </motion.div>

      {/* Other 3 Cloud Games Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {companionGames.map((g) => (
          <div
            key={g.id}
            className="vitrine-panel"
            style={{
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              borderTop: `3px solid ${g.accent}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11.5, fontWeight: 800, color: g.accent }}>{g.badge}</span>
              {g.icon}
            </div>
            <h3 className="font-serif" style={{ margin: 0, fontSize: 19.5, color: 'var(--stage-ink)' }}>
              {g.title}
            </h3>
            <p style={{ margin: 0, fontSize: 13.2, lineHeight: 1.65, color: 'var(--stage-sub)', flex: 1 }}>
              {g.desc}
            </p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {g.tags.map((t) => (
                <span
                  key={t}
                  style={{
                    fontSize: 11,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: 'var(--stage-panel-alt)',
                    border: '1px solid var(--stage-border)',
                    color: 'var(--stage-sub)',
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
            <button
              className="btn-glass"
              style={{ marginTop: 6, justifyContent: 'center', fontWeight: 700 }}
              onClick={() => {
                museumAudio.chime();
                onLaunchGame(g.id);
              }}
            >
              进入挑战 <ArrowRight size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
