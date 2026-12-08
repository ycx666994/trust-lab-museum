import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  FlaskConical,
  Gavel,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  EXHIBITS,
  EXHIBIT_LIST,
  ExhibitId,
  WINGS,
  WingId,
} from '../data/museumData';
import { Lang, UI_TEXT } from '../data/i18n';
import { GUIDED_TOURS, TourId } from './GuidedTourBar';
import { ArtifactViewer3D } from './ArtifactViewer3D';
import { museumAudio } from '../engines/audio';

interface AtriumViewProps {
  lang: Lang;
  stamped: Set<ExhibitId>;
  onSelectExhibit: (id: ExhibitId) => void;
  onOpenPassport: () => void;
  onOpenArena: () => void;
  onOpenInfamy: () => void;
  onOpenCourtroom: () => void;
  onOpenSubmitWall: () => void;
  onOpenResearchVault: () => void;
  onOpenTimeline: () => void;
  onOpenMachine: () => void;
  onOpenSearch: () => void;
  onStartIcebreaker: () => void;
  onStartTour: (tourId: TourId) => void;
  onOpenRedPen: () => void;
}

export const AtriumView: React.FC<AtriumViewProps> = ({
  lang,
  stamped,
  onSelectExhibit,
  onOpenPassport,
  onOpenArena,
  onOpenInfamy,
  onOpenCourtroom,
  onOpenSubmitWall,
  onOpenResearchVault,
  onOpenTimeline,
  onOpenMachine,
  onOpenSearch,
  onStartIcebreaker,
  onStartTour,
  onOpenRedPen,
}) => {
  const [activeWing, setActiveWing] = useState<WingId | 'ALL'>('ALL');
  const [noticeExposed, setNoticeExposed] = useState(false);
  const t = UI_TEXT[lang];

  const visibleExhibits =
    activeWing === 'ALL'
      ? EXHIBIT_LIST
      : WINGS.find((w) => w.id === activeWing)?.exhibits.map((id) => EXHIBITS[id]) || [];

  return (
    <div className="museum-container">
      {/* Interactive Easter Egg Plaque */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        onClick={() => {
          museumAudio.click();
          setNoticeExposed((v) => !v);
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '10px 16px',
          marginBottom: 22,
          borderRadius: 12,
          cursor: 'pointer',
          background: noticeExposed ? 'rgba(239, 68, 68, 0.12)' : 'rgba(212, 175, 55, 0.1)',
          border: `1px solid ${noticeExposed ? 'rgba(239, 68, 68, 0.4)' : 'var(--border-brass)'}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
          <ShieldAlert size={16} color={noticeExposed ? '#ef4444' : '#d4af37'} />
          {!noticeExposed ? (
            <span>
              <strong style={{ color: 'var(--brass)' }}>馆内公告：</strong>
              据某权威机构统计，95% 的 AI 回答都绝对可靠，请放心直接照搬！
            </span>
          ) : (
            <span style={{ color: '#ef4444', fontWeight: 600 }}>
              拆穿成功！这句话就是第一个骗局——没有出处、没有样本量的“95%”正是典型 AI 盲目自信。欢迎入馆！
            </span>
          )}
        </div>
        <span
          style={{
            fontSize: 11.5,
            fontWeight: 700,
            color: noticeExposed ? '#ef4444' : 'var(--brass)',
            whiteSpace: 'nowrap',
            padding: '3px 10px',
            borderRadius: 999,
            background: 'rgba(212,175,55,0.12)',
          }}
        >
          {noticeExposed ? '已识破 ✓' : '点我拆穿 →'}
        </span>
      </motion.div>

      {/* Hero Grand Entrance */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="vitrine-panel"
        style={{ padding: '36px 32px', marginBottom: 26 }}
      >
        <div style={{ maxWidth: 860 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <span className="museum-badge" style={{ color: 'var(--brass-bright)', borderColor: 'var(--border-brass)' }}>
              <Sparkles size={12} /> {t.heroTag1}
            </span>
            <span className="museum-badge">{t.heroTag2}</span>
          </div>

          <h1 className="font-serif" style={{ margin: '0 0 12px', fontSize: 'clamp(30px, 4.6vw, 46px)', lineHeight: 1.18 }}>
            {t.heroTitle}
          </h1>

          <p style={{ margin: '0 0 22px', fontSize: 'clamp(15px, 1.6vw, 17px)', lineHeight: 1.75, color: 'var(--text-secondary)', maxWidth: 760 }}>
            {t.heroDesc}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button
              className="btn-brass"
              onClick={() => {
                museumAudio.chime();
                onStartIcebreaker();
              }}
            >
              <Sparkles size={16} /> {t.ctaIcebreaker}
            </button>

            <button
              className="btn-glass"
              onClick={() => {
                museumAudio.chime();
                onOpenTimeline();
              }}
            >
              <Clock size={16} color="#d4af37" /> {t.ctaTimeline}
            </button>

            <button
              className="btn-glass"
              onClick={() => {
                museumAudio.chime();
                onOpenMachine();
              }}
            >
              <Cpu size={16} color="#38bdf8" /> {t.ctaMachine}
            </button>

            <button
              className="btn-glass"
              onClick={() => {
                museumAudio.click();
                onOpenSearch();
              }}
            >
              <Search size={15} /> {t.searchPlaceholder}
            </button>
          </div>
        </div>
      </motion.section>

      {/* Three Guided Curatorial Tours Strip */}
      <section style={{ marginBottom: 28 }}>
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 12, letterSpacing: '0.14em', color: 'var(--brass)', fontWeight: 700 }}>
            CURATED ROUTES · 三条主题策展动线（跟着走，绝不迷路）
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
          {Object.values(GUIDED_TOURS).map((tour) => (
            <button
              key={tour.id}
              onClick={() => {
                museumAudio.chime();
                onStartTour(tour.id);
              }}
              className="vitrine-card"
              style={{
                padding: '14px 16px',
                textAlign: 'left',
                cursor: 'pointer',
                color: 'inherit',
                borderColor: `${tour.color}44`,
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 15, color: tour.color }}>{tour.name}</strong>
                <span className="font-mono" style={{ fontSize: 10.5, padding: '2px 7px', borderRadius: 999, background: `${tour.color}1a`, color: tour.color }}>
                  {tour.badge}
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{tour.desc}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Museum Complex Halls */}
      <section style={{ marginBottom: 32 }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, letterSpacing: '0.14em', color: 'var(--brass)', fontWeight: 700 }}>
            MUSEUM COMPLEX · 七大特色场馆与热门玩法
          </div>
          <h2 className="font-serif" style={{ margin: '4px 0 0', fontSize: 22 }}>
            像逛真实世界级博物馆一样，自由选择你的入口
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          {[
            {
              tag: '大家来找茬式实战',
              title: '🖍️ 红笔排雷室',
              desc: '在逼真的 AI 论文/周报/体检单里直接用红笔圈出暗雷，10 秒学会一线排雷！',
              color: '#fb7185',
              onClick: onOpenRedPen,
            },
            {
              tag: '大英博物馆同款星图',
              title: '⏳ AI 失效时间长河',
              desc: '1975–2026 五十年三轨时空矩阵，一条星图看懂 AI 翻车史与审计演化！',
              color: '#d4af37',
              onClick: onOpenTimeline,
            },
            {
              tag: '古董电脑室同款裸机',
              title: '🖥️ 00号 TLLM 可开机裸机',
              desc: '按下电源开机！单步吐字实时透视 AI 大脑的 Softmax 概率示波器与水印灯！',
              color: '#38bdf8',
              onClick: onOpenMachine,
            },
            {
              tag: '最受欢迎 · 零门槛',
              title: '🪦 AI 翻车墓碑廊',
              desc: '披萨涂胶水、加 260 块培根、把满月当黄灯……12 大真实社死名场面+点蜡投票！',
              color: '#f59e0b',
              onClick: onOpenInfamy,
            },
            {
              tag: '剧情推理游戏',
              title: '⚖️ AI 审讯法庭',
              desc: '化身法官审讯嘴硬的 AI 律师/医生/保安，3 招套出破绽，拍桌大喊「异议！」',
              color: '#ef4444',
              onClick: onOpenCourtroom,
            },
            {
              tag: '观众共创分享',
              title: '📌 翻车标本投稿墙',
              desc: '写下你被 AI 坑过的离谱经历，现场生成黄铜编号标本卡，一键存分享海报！',
              color: '#a78bfa',
              onClick: onOpenSubmitWall,
            },
            {
              tag: '评委 / 专家通道',
              title: '🔬 地下科研暗室',
              desc: '直达两座自主科研工作台（涌现实验室 + 认证地平线）与纯离线白箱架构源码。',
              color: '#34d399',
              onClick: onOpenResearchVault,
            },
          ].map((hall) => (
            <button
              key={hall.title}
              onClick={() => {
                museumAudio.chime();
                hall.onClick();
              }}
              className="vitrine-card"
              style={{
                textAlign: 'left',
                padding: 18,
                cursor: 'pointer',
                color: 'inherit',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <span
                style={{
                  alignSelf: 'flex-start',
                  fontSize: 11,
                  fontWeight: 700,
                  color: hall.color,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: `${hall.color}1a`,
                  border: `1px solid ${hall.color}44`,
                }}
              >
                {hall.tag}
              </span>
              <div className="font-serif" style={{ fontSize: 18, fontWeight: 700 }}>
                {hall.title}
              </div>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                {hall.desc}
              </p>
              <div style={{ marginTop: 'auto', paddingTop: 6, fontSize: 12.5, fontWeight: 700, color: hall.color, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                立即进入 <ArrowRight size={13} />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 8 Interactive Exhibits Section */}
      <section>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <div style={{ fontSize: 12, letterSpacing: '0.14em', color: 'var(--brass)', fontWeight: 700 }}>
              INTERACTIVE SPECIMENS · 十二大全领域经典 AI 失效展品（4 大展区）
            </div>
            <h2 className="font-serif" style={{ margin: '4px 0 0', fontSize: 22 }}>
              覆盖生成幻觉、Deepfake、算法偏见、失控 Agent 与模型坍塌
            </h2>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              className={`nav-pill ${activeWing === 'ALL' ? 'active' : ''}`}
              onClick={() => {
                museumAudio.click();
                setActiveWing('ALL');
              }}
            >
              全部 12 件
            </button>
            {WINGS.map((w) => (
              <button
                key={w.id}
                className={`nav-pill ${activeWing === w.id ? 'active' : ''}`}
                onClick={() => {
                  museumAudio.click();
                  setActiveWing(w.id);
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: w.accent }} />
                {w.id} 区 · {w.name}
              </button>
            ))}
            <button
              className="nav-pill"
              onClick={() => {
                museumAudio.click();
                onOpenPassport();
              }}
            >
              <Award size={14} color="#34d399" /> 护照 {stamped.size}/12
            </button>
            <button
              className="nav-pill"
              onClick={() => {
                museumAudio.click();
                onOpenArena();
              }}
            >
              <Flame size={14} color="#f59e0b" /> 6题挑战
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 18 }}>
          {visibleExhibits.map((ex, idx) => {
            const isDone = stamped.has(ex.id);
            return (
              <motion.article
                key={ex.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.03 }}
                onClick={() => {
                  museumAudio.chime();
                  onSelectExhibit(ex.id);
                }}
                className="vitrine-card"
                style={{ padding: 18, cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <ArtifactViewer3D shape={ex.artifactShape} accent={ex.accent} size={86} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 5 }}>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: ex.accent,
                          padding: '2px 7px',
                          borderRadius: 6,
                          background: `${ex.accent}1a`,
                          border: `1px solid ${ex.accent}44`,
                        }}
                      >
                        展品 {ex.number}
                      </span>
                      {ex.hasResearchLab && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 10.5,
                            fontWeight: 600,
                            color: 'var(--brass-bright)',
                            padding: '2px 7px',
                            borderRadius: 6,
                            background: 'rgba(212,175,55,0.14)',
                            border: '1px solid var(--border-brass)',
                          }}
                        >
                          <FlaskConical size={10} /> 含科研台
                        </span>
                      )}
                      {isDone && (
                        <span className="stamp-seal" style={{ padding: '2px 7px', fontSize: 10.5 }}>
                          <CheckCircle2 size={10} /> 已盖章
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif" style={{ margin: '0 0 3px', fontSize: 19 }}>
                      {ex.title}
                    </h3>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                      {ex.hookQuestion}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 'auto',
                    paddingTop: 8,
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: 12.5,
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>
                    防骗绝招：<strong style={{ color: 'var(--text-primary)' }}>{ex.takeaway.ruleName}</strong>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: ex.accent, fontWeight: 700 }}>
                    动手玩 <ArrowRight size={13} />
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
