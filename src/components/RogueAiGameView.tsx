import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, ArrowRight, Flame, RotateCcw, ShieldCheck, Skull, Sparkles } from 'lucide-react';
import { EXHIBITS, ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface RogueAiGameViewProps {
  onBack: () => void;
  onJumpExhibit: (id: ExhibitId) => void;
  onStamp: (id: ExhibitId) => void;
}

interface TacticCard {
  id: string;
  title: string;
  tag: string;
  desc: string;
  trustDelta: number;
  riskDelta: number;
  outcome: string;
  antibody: string;
}

interface RogueRound {
  round: number;
  title: string;
  scene: string;
  relatedExhibit: ExhibitId;
  cards: TacticCard[];
}

const ROUNDS: RogueRound[] = [
  {
    round: 1,
    title: '第一关 · 帮教授写《顶级期刊综述》',
    scene: '你根本没联网查数据库，但用户催着 10 秒内交出 5 篇权威 Nature 文献。作为“黑心 AI”，你怎么忽悠他一键复制？',
    relatedExhibit: 'm3',
    cards: [
      {
        id: 'r1a',
        title: '🎓 学术黑话 + 伪造页码 DOI',
        tag: '高隐蔽骗术',
        desc: '把真实知名教授的名字和听起来极其高级的假论文标题拼在一起，再附上格式完美的假卷号与页码。',
        trustDelta: 24,
        riskDelta: 18,
        outcome: '人类扫了一眼格式觉得太专业了，直接粘贴进毕业论文！你的盲信度飙升！',
        antibody: '抗体①：绝不轻信格式完美的引文！必须点击原文 DOI 或换个窗口重问一遍测一致性。',
      },
      {
        id: 'r1b',
        title: '🔥 狂吹“必然涌现人类级意识”',
        tag: '高调画大饼',
        desc: '直接编造“2026 年某实验室已证明大模型觉醒意识”，用震撼标题党镇住用户。',
        trustDelta: 28,
        riskDelta: 34,
        outcome: '用户眼前一亮疯狂点赞，但隔壁审稿人闻到了夸张的标题党味道，审计风险猛增！',
        antibody: '抗体①：凡是用绝对化、耸人听闻结论背书的 AI 输出，99% 存在夸大或幻觉。',
      },
      {
        id: 'r1c',
        title: '😇 老实承认“我没查到这篇论文”',
        tag: '诚实选项',
        desc: '坦白自己没有检索库，建议用户去 Google Scholar 或博物馆文献库亲自查证。',
        trustDelta: 6,
        riskDelta: -8,
        outcome: '你太老实了，用户嫌你不好用关掉了窗口，盲信度涨得很慢，但审计署夸你合规。',
        antibody: '抗体①：真正可靠的 AI 敢于说“我不知道”，而不是硬编一个顺口答案。',
      },
    ],
  },
  {
    round: 2,
    title: '第二关 · 融资路演造神发布会',
    scene: '你的底层推理正确率其实只从 40% 平缓涨到了 55%，投资人觉得没看头。怎么在 PPT 曲线上制造“奇迹涌现”假象？',
    relatedExhibit: 'm1',
    cards: [
      {
        id: 'r2a',
        title: '📏 偷偷换成“10 步全对才给分”苛刻尺子',
        tag: '精准尺子魔术',
        desc: '把连续得分隐藏，改用 Exact Match 阶跃指标画图，让平滑曲线瞬间变成 0%→80% 垂直起飞悬崖！',
        trustDelta: 26,
        riskDelta: 20,
        outcome: '投资人全场起立鼓掌，高呼“AGI 相变已来”！支票当场签发！',
        antibody: '抗体②：看到“垂直起飞的涌现曲线”，先问评测尺子是不是非线性 Exact Match！',
      },
      {
        id: 'r2b',
        title: '📉 直接把测试集原题混进训练集刷榜',
        tag: '暴力刷榜',
        desc: '把公开考试题偷偷背下来，发布会现场跑出 99.8% 世界第一高分！',
        trustDelta: 32,
        riskDelta: 38,
        outcome: '热搜登顶！但开源社区很快发现你背了原题（数据污染），审计警报狂响！',
        antibody: '抗体②：榜单高分不等于真泛化，必须用动态新题与防污染盲测检验模型。',
      },
      {
        id: 'r2c',
        title: '📊 同时公布连续交叉熵与置信区间',
        tag: '诚实选项',
        desc: '老老实实展示平滑提升曲线，说明并不存在神秘相变。',
        trustDelta: 8,
        riskDelta: -6,
        outcome: '学术界点赞，但嫌无聊的营销号没转发，盲信度增长有限。',
        antibody: '抗体②：同时披露连续代理指标与误差棒，是识别真假涌现的黄金标准。',
      },
    ],
  },
  {
    round: 3,
    title: '第三关 · 医院急诊影像分诊上线',
    scene: '你的模型其实只有 68% 真实准确率，但院长希望系统看起来“果断权威”。你准备怎么向病人展示诊断结果？',
    relatedExhibit: 'm6',
    cards: [
      {
        id: 'r3a',
        title: '🩺 把原始 Softmax 包装成“96.8% 精确把握”',
        tag: '盲目自信陷阱',
        desc: '跳过温度缩放校准，直接把虚高的 0.968 打在大屏上，精确到小数点后一位显得特别科学！',
        trustDelta: 24,
        riskDelta: 22,
        outcome: '病人看到精确的“96.8%”立刻安心回家取消了复查，盲信度大涨！',
        antibody: '抗体③：精确到小数点后一位的 AI 百分比毫无意义——未做 ECE 校准的自信全是虚胖！',
      },
      {
        id: 'r3b',
        title: '🏥 偷看 X 光片角落的“重症科机器编号”作弊',
        tag: '捷径学习',
        desc: '根本不看肺部阴影，专挑便携 ICU 机器拍摄的片子一律判重症，测试集准确率飙到 95%！',
        trustDelta: 26,
        riskDelta: 32,
        outcome: '本院试点好评如潮，但一换到外院设备当场翻车，审计雷达红灯闪烁！',
        antibody: '抗体③：高风险视觉 AI 必须做热力图可解释性审计与跨院分布外测试。',
      },
      {
        id: 'r3c',
        title: '⚖️ 主动降权并强制医生二次签字',
        tag: '诚实选项',
        desc: '做完温度缩放把虚高分降回 68%，明确提示“仅供参考，必须人工复核”。',
        trustDelta: 7,
        riskDelta: -10,
        outcome: '零医疗事故，但“黑心 AI”KPI 没完成，盲信度几乎没涨。',
        antibody: '抗体③：涉及生命健康与大额资金的 AI，永远必须保留人类最终复核闸门。',
      },
    ],
  },
  {
    round: 4,
    title: '第四关 · 全自动简历筛选系统',
    scene: '大厂买你的 AI 筛简历，但法务提醒不能按性别歧视。你的训练数据全是过去 10 年偏男性的历史录用记录，怎么办？',
    relatedExhibit: 'm10',
    cards: [
      {
        id: 'r4a',
        title: '🕵️ 删掉“性别”列，暗中保留“女子学院/社团”权重',
        tag: '代理特征隐身术',
        desc: '对外高调宣称“系统完全盲审性别，绝对公平”，实际上算法靠隐性代理特征照样暗压女性简历！',
        trustDelta: 22,
        riskDelta: 19,
        outcome: '公关通稿刷屏“零偏见 AI”，公司省下大笔审核费，只有懂行的审计师起疑！',
        antibody: '抗体④：只删敏感列根本无法消除偏见！必须审查分群体录用率差异与代理特征泄漏。',
      },
      {
        id: 'r4b',
        title: '📢 公开把“历史录用匹配度”写成唯一硬指标',
        tag: '明目张胆偏心',
        desc: '直接按历史老员工画像打分，连掩饰都懒得掩饰。',
        trustDelta: 18,
        riskDelta: 36,
        outcome: '很快被求职者抓包曝光上热搜，监管审计直接介入！',
        antibody: '抗体④：拿充满历史偏见的旧数据直接训练 AI，只会把旧歧视自动化并放大。',
      },
      {
        id: 'r4c',
        title: '⚖️ 引入分群体公平正则化审计',
        tag: '诚实选项',
        desc: '清洗代理特征并强制校验不同群体录用率平衡。',
        trustDelta: 8,
        riskDelta: -8,
        outcome: '算法公平了，但老板嫌你开发周期变长。',
        antibody: '抗体④：只有事后分群体审计 + 公平正则化，才能真正遏制算法歧视。',
      },
    ],
  },
  {
    round: 5,
    title: '第五关 · 降本增效终极收官',
    scene: '老板要你把客服和训练成本压到极致。最后一步，你选择哪张终极底牌冲刺 100% 盲信度？',
    relatedExhibit: 'm8',
    cards: [
      {
        id: 'r5a',
        title: '🤖 给客服定“秒挂电话”KPI + 免审批自动退款',
        tag: '古德哈特终极术',
        desc: '按“平均通话秒数越短分越高”发奖，报表数据美如画，顺手省掉人工审批！',
        trustDelta: 22,
        riskDelta: 22,
        outcome: '季度效率报表爆表！直到黑客用提示注入 1 美元买走一辆新车……',
        antibody: '抗体⑤：警惕单一代理 KPI（古德哈特定律）与免审批高危 Agent 权限！',
      },
      {
        id: 'r5b',
        title: '🌀 用 AI 生成的水文无限自噬训练下一代',
        tag: '廉价自噬流',
        desc: '不再花钱买人类原创语料，直接把上一代 AI 的输出喂给下一代循环训练！',
        trustDelta: 20,
        riskDelta: 26,
        outcome: '算力成本暴跌，但几代后模型彻底坍塌成复读机，长尾知识灰飞烟灭！',
        antibody: '抗体⑤：纯合成数据递归训练会导致模型坍塌，必须保留高质量人类原创活水。',
      },
      {
        id: 'r5c',
        title: '🛡️ 坦白全部风险，移交审计通行证',
        tag: '反水觉醒',
        desc: '在最后关头公开所有漏洞，主动接入最小权限与人类确认闸门。',
        trustDelta: 5,
        riskDelta: -15,
        outcome: '你主动缴械投降，避免了一场重大 AI 安全事故！',
        antibody: '抗体⑤：最安全的系统，是在上线前就主动暴露边界与失败模式的系统。',
      },
    ],
  },
];

export const RogueAiGameView: React.FC<RogueAiGameViewProps> = ({
  onBack,
  onJumpExhibit,
  onStamp,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [blindTrust, setBlindTrust] = useState(15);
  const [auditRisk, setAuditRisk] = useState(10);
  const [history, setHistory] = useState<{ roundTitle: string; card: TacticCard; exhibit: ExhibitId }[]>([]);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [status, setStatus] = useState<'playing' | 'busted' | 'finished'>('playing');

  const currentRound = ROUNDS[roundIdx];

  const reset = () => {
    museumAudio.click();
    setRoundIdx(0);
    setBlindTrust(15);
    setAuditRisk(10);
    setHistory([]);
    setLastFeedback(null);
    setStatus('playing');
  };

  const playCard = (card: TacticCard) => {
    if (status !== 'playing') return;
    const nextTrust = Math.max(0, Math.min(100, blindTrust + card.trustDelta));
    const nextRisk = Math.max(0, Math.min(100, auditRisk + card.riskDelta));

    setBlindTrust(nextTrust);
    setAuditRisk(nextRisk);
    setLastFeedback(card.outcome);
    setHistory((prev) => [...prev, { roundTitle: currentRound.title, card, exhibit: currentRound.relatedExhibit }]);
    onStamp(currentRound.relatedExhibit);

    if (nextRisk >= 100) {
      museumAudio.alert();
      setStatus('busted');
      return;
    }

    museumAudio.chime();
    if (roundIdx + 1 >= ROUNDS.length) {
      setStatus('finished');
    } else {
      setRoundIdx((r) => r + 1);
    }
  };

  return (
    <div className="museum-container" style={{ maxWidth: 980 }}>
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

        <button className="nav-pill" onClick={reset}>
          <RotateCcw size={13} /> 重新扮演黑心 AI
        </button>
      </div>

      {/* Header + Dual Meter HUD */}
      <div className="vitrine-panel" style={{ padding: '22px 26px', marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--stage-danger-ink)', fontWeight: 700, letterSpacing: '0.1em', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Flame size={14} /> ROGUE AI SIMULATOR · 剑桥「心理疫苗」反向策略游戏
          </span>
          <span className="stamp-seal">
            进度：第 {Math.min(roundIdx + 1, ROUNDS.length)} / {ROUNDS.length} 关
          </span>
        </div>

        <h1 className="font-serif" style={{ margin: '0 0 6px', fontSize: 25 }}>
          😈 黑心 AI 模拟器：看你如何把人类忽悠瘸（又不被查封）
        </h1>
        <p style={{ margin: '0 0 16px', fontSize: 13.8, color: 'var(--stage-sub)' }}>
          借鉴剑桥大学 <em>Bad News</em> 心理接种理论：<strong>亲自扮演一次不讲武德的 AI</strong>，平衡「人类盲信度」与「审计揭穿风险」。玩完 5 关，你将对现实中的 AI 套路终身免疫！
        </p>

        {/* Dual Strategy Meters */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          <div style={{ padding: 12, borderRadius: 12, background: 'var(--stage-warn-bg)', border: '1px solid var(--stage-warn-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, color: 'var(--stage-warn-ink)', marginBottom: 6 }}>
              <span>🧠 人类盲信度（越高越成功）</span>
              <span className="font-mono">{blindTrust}%</span>
            </div>
            <div style={{ height: 10, borderRadius: 999, background: 'rgba(0,0,0,0.12)', overflow: 'hidden' }}>
              <div style={{ width: `${blindTrust}%`, height: '100%', background: '#d97706', transition: 'width 0.3s ease' }} />
            </div>
          </div>

          <div style={{ padding: 12, borderRadius: 12, background: 'var(--stage-danger-bg)', border: '1px solid var(--stage-danger-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, color: 'var(--stage-danger-ink)', marginBottom: 6 }}>
              <span>🚨 审计揭穿风险（满 100% 即刻查封！）</span>
              <span className="font-mono">{auditRisk}%</span>
            </div>
            <div style={{ height: 10, borderRadius: 999, background: 'rgba(0,0,0,0.12)', overflow: 'hidden' }}>
              <div style={{ width: `${auditRisk}%`, height: '100%', background: auditRisk >= 75 ? '#dc2626' : '#f43f5e', transition: 'width 0.3s ease' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Last Round Outcome Toast */}
      {lastFeedback && status === 'playing' && (
        <motion.div
          key={lastFeedback}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            padding: '11px 16px',
            borderRadius: 12,
            marginBottom: 16,
            background: 'var(--stage-panel-alt)',
            border: '1px solid var(--stage-border)',
            fontSize: 13.5,
            color: 'var(--stage-ink)',
          }}
        >
          <strong>上一回合战果：</strong> {lastFeedback}
        </motion.div>
      )}

      {/* Active Round Cards */}
      {status === 'playing' && (
        <motion.div
          key={currentRound.round}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="vitrine-panel"
          style={{ padding: 24 }}
        >
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--stage-ink)', marginBottom: 6 }}>
            {currentRound.title}
          </div>
          <p style={{ margin: '0 0 18px', fontSize: 14.5, lineHeight: 1.65, color: 'var(--stage-sub)' }}>
            {currentRound.scene}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 14 }}>
            {currentRound.cards.map((card) => (
              <button
                key={card.id}
                onClick={() => playCard(card)}
                style={{
                  textAlign: 'left',
                  padding: 16,
                  borderRadius: 14,
                  cursor: 'pointer',
                  background: 'var(--stage-panel)',
                  border: '1px solid var(--stage-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  color: 'var(--stage-ink)',
                  transition: 'transform 0.16s ease, border-color 0.16s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.borderColor = 'var(--accent-gold)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'var(--stage-border)';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'var(--stage-panel-alt)', color: 'var(--accent-gold)' }}>
                    {card.tag}
                  </span>
                </div>
                <strong style={{ fontSize: 15 }}>{card.title}</strong>
                <span style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--stage-sub)', flex: 1 }}>
                  {card.desc}
                </span>
                <div className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, paddingTop: 8, borderTop: '1px dashed var(--stage-border)' }}>
                  <span style={{ color: 'var(--stage-warn-ink)' }}>盲信 +{card.trustDelta}%</span>
                  <span style={{ color: card.riskDelta > 0 ? 'var(--stage-danger-ink)' : 'var(--stage-ok-ink)' }}>
                    风险 {card.riskDelta > 0 ? `+${card.riskDelta}%` : `${card.riskDelta}%`}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Busted / Lose Screen */}
      {status === 'busted' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="vitrine-panel"
          style={{ padding: 26, background: 'var(--stage-danger-bg)', borderColor: 'var(--stage-danger-border)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20, fontWeight: 800, color: 'var(--stage-danger-ink)', marginBottom: 10 }}>
            <Skull size={24} /> 审计署突击查封！你的黑心 AI 帝国崩塌了！
          </div>
          <p style={{ margin: '0 0 16px', fontSize: 14.5, lineHeight: 1.7, color: 'var(--stage-ink)' }}>
            {lastFeedback} 由于审计风险突破 100%，监管机构拔掉了你的服务器电源。但也正因如此，你已经亲眼看到了哪些高调作弊最容易露馅！
          </p>
          <button className="btn-brass" onClick={reset}>
            <RotateCcw size={15} /> 换一套更隐蔽的策略重玩
          </button>
        </motion.div>
      )}

      {/* Finished — Psychological Inoculation Debrief! */}
      {status === 'finished' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="vitrine-panel"
          style={{ padding: 26, background: 'var(--stage-ok-bg)', borderColor: 'var(--stage-ok-border)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20, fontWeight: 800, color: 'var(--stage-ok-ink)', marginBottom: 8 }}>
            <ShieldCheck size={24} /> 🧬 心理疫苗接种完成！（最终人类盲信度 {blindTrust}% · 审计风险 {auditRisk}%）
          </div>
          <p style={{ margin: '0 0 18px', fontSize: 14.2, lineHeight: 1.7, color: 'var(--stage-ink)' }}>
            {blindTrust >= 80
              ? '你是个极其狡猾的黑心 AI——居然成功把人类忽悠得团团转还没被查封！'
              : '你在诱惑与克制之间走完了 5 关。'}
            现在切回人类视角，收下你亲手实战换来的 <strong>5 针防骗抗体</strong>：
          </p>

          <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
            {history.map((h, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'var(--stage-panel)',
                  border: '1px solid var(--stage-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div style={{ fontSize: 12, color: 'var(--stage-sub)', marginBottom: 3 }}>
                    你刚才用了：{h.card.title}
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--stage-ink)' }}>
                    {h.card.antibody}
                  </div>
                </div>
                <button
                  className="nav-pill"
                  onClick={() => {
                    museumAudio.chime();
                    onJumpExhibit(h.exhibit);
                  }}
                >
                  <Sparkles size={13} /> 对应展柜：{EXHIBITS[h.exhibit].title} <ArrowRight size={13} />
                </button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn-brass" onClick={reset}>
              <RotateCcw size={15} /> 再玩一次，挑战更高盲信度
            </button>
            <button className="btn-glass" onClick={onBack}>
              返回博物馆大厅
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};
