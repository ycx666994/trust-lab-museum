import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Download, ArrowLeft, KeyRound, Lock, Sparkles, Ticket, TrendingUp } from 'lucide-react';
import { EXHIBIT_LIST, ExhibitId } from '../data/museumData';
import { GUIDE_PROFILES, GuideSelection } from '../data/guidesData';
import { museumAudio } from '../engines/audio';
import { computePersonalLearningGain, loadLocalLearningMetrics } from '../data/learningMetrics';
import { CloudLearningSummary, fetchCloudLearningSummary } from '../engines/cloudApi';

interface PassportViewProps {
  stamped: Set<ExhibitId>;
  arenaScore: number | null;
  selectedGuide?: GuideSelection;
  litKgCount?: number;
  onSelectExhibit: (id: ExhibitId) => void;
  onBack: () => void;
}

const EPILOGUE_NOTES: Record<GuideSelection, string> = {
  wu: '“一路逛下来，你已经亲手拆穿了我们 AI 最爱犯的那些蠢错！收好这枚可信之钥——以后不管谁拿 AI 的流利回答吓唬你，你都能淡定拆穿它！”',
  ce: '“审计闭环完成。希望这份带统计口径与 12 条验真法则的护照，成为你日后做技术选型与科研评审的常备标尺。”',
  pi: '“干得漂亮，红队搭档！从越狱攻防到 3D 迷宫，你已经学会用攻击者的视角守护系统安全了——随时欢迎回来刷最快纪录！”',
  dang: '“观今宜鉴古，无古不成今。愿你带着这枚可信之钥走出展馆，在算法浪潮中始终保有一双清醒的眼睛。”',
  none: '“从序厅掌中烛光到十二馆实地校验，你以独立审慎的目光完成了这场 AI 失效之旅。可信之钥已归位，愿清醒常伴。”',
};

export const PassportView: React.FC<PassportViewProps> = ({
  stamped,
  arenaScore,
  selectedGuide = 'wu',
  litKgCount = 1,
  onSelectExhibit,
  onBack,
}) => {
  const [visitorName, setVisitorName] = useState('特邀 AI 审计员');
  const [cloudSummary, setCloudSummary] = useState<CloudLearningSummary | null>(null);
  const personalMetrics = useMemo(() => loadLocalLearningMetrics(), []);
  const personalGain = useMemo(() => computePersonalLearningGain(personalMetrics), [personalMetrics]);

  useEffect(() => {
    let alive = true;
    fetchCloudLearningSummary().then((s) => {
      if (alive) setCloudSummary(s);
    });
    return () => {
      alive = false;
    };
  }, []);
  const guideProfile = selectedGuide === 'none' ? null : GUIDE_PROFILES[selectedGuide];
  const rankTitle =
    stamped.size >= 10
      ? '首席可信审计大师'
      : stamped.size >= 5
      ? '资深 AI 鉴伪官'
      : stamped.size >= 1
      ? '见习可信审计官'
      : '初入馆藏探索者';

  const downloadCertificate = () => {
    museumAudio.stamp();
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep luxury museum background
    const grad = ctx.createLinearGradient(0, 0, 1400, 920);
    grad.addColorStop(0, '#090d16');
    grad.addColorStop(1, '#121928');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1400, 920);

    // Double brass border
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 1328, 848);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, 1296, 816);

    // Header
    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TRUST LAB · AI FAILURE MUSEUM · AUDIT CERTIFICATE', 700, 118);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 50px serif';
    ctx.fillText('AI 可信审计员认证证书', 700, 188);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '24px sans-serif';
    ctx.fillText(`兹证明  ${visitorName || '特邀审计员'}  已完成 AI 失效博物馆实景校验`, 700, 252);

    ctx.fillStyle = '#f2d57e';
    ctx.font = 'bold 22px monospace';
    const scoreText = arenaScore !== null ? ` · 鉴伪官挑战 ${arenaScore}/6` : '';
    ctx.fillText(`已识破失效标本：${stamped.size} / 12${scoreText}`, 700, 298);

    // Checklist box
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(96, 340, 1208, 420);
    ctx.strokeStyle = 'rgba(212,175,55,0.28)';
    ctx.strokeRect(96, 340, 1208, 420);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('随身防骗自检清单（8 条核心验真法则）', 130, 386);

    EXHIBIT_LIST.forEach((ex, i) => {
      const col = i < 4 ? 0 : 1;
      const row = i % 4;
      const x = 130 + col * 585;
      const y = 440 + row * 78;
      const done = stamped.has(ex.id);

      ctx.fillStyle = done ? '#34d399' : '#64748b';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(`${done ? '✓' : '○'} [${ex.number}] ${ex.takeaway.ruleName}`, x, y);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '15px sans-serif';
      ctx.fillText(ex.takeaway.oneLiner.slice(0, 34), x + 22, y + 26);
    });

    // Footer & Stamp
    ctx.fillStyle = '#94a3b8';
    ctx.font = '16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`签发日期：${new Date().toLocaleDateString('zh-CN')} · 100% 本地离线生成`, 96, 822);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 20px serif';
    ctx.fillText('AI 失效博物馆 · Trust Lab 馆长签章', 1304, 822);

    const link = document.createElement('a');
    link.download = `TrustLab-AI审计员证书-${stamped.size}of12.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const downloadTicketStub = () => {
    museumAudio.stamp();
    const canvas = document.createElement('canvas');
    canvas.width = 1100;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm parchment & vermilion luxury museum ticket stub
    ctx.fillStyle = '#f6efe2';
    ctx.fillRect(0, 0, 1100, 420);
    ctx.fillStyle = '#7d352b';
    ctx.fillRect(0, 0, 280, 420);

    // Gold inner frame
    ctx.strokeStyle = '#c5973b';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 1064, 384);

    // Perforated tear line
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = 'rgba(125,53,43,0.45)';
    ctx.beginPath();
    ctx.moveTo(280, 18);
    ctx.lineTo(280, 402);
    ctx.stroke();
    ctx.setLineDash([]);

    // Left Vermilion Stub
    ctx.fillStyle = '#fde4b0';
    ctx.font = 'bold 20px serif';
    ctx.fillText('AI 失效博物馆', 48, 86);
    ctx.font = '14px monospace';
    ctx.fillText('ADMIT ONE · VIP', 48, 122);
    ctx.font = 'bold 46px monospace';
    ctx.fillText(`#${String(202600 + stamped.size * 17)}`, 48, 224);
    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#f4dec0';
    ctx.fillText(`入馆日期：${new Date().toLocaleDateString('zh-CN')}`, 48, 344);

    // Right Parchment Body
    ctx.fillStyle = '#7d352b';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('TRUST LAB DIGITAL MUSEUM · COMMEMORATIVE TICKET', 325, 76);

    ctx.fillStyle = '#241c16';
    ctx.font = 'bold 40px serif';
    ctx.fillText('AI 失效博物馆 · 游览纪念票根', 325, 138);

    ctx.fillStyle = '#5c4e43';
    ctx.font = '22px sans-serif';
    ctx.fillText(`持票观众：${visitorName || '特邀审计员'}`, 325, 206);
    ctx.fillText(`已盖章展馆：${stamped.size} / 12 座   ·   鉴伪战绩：${arenaScore !== null ? arenaScore + '/6' : '自由漫游'}`, 325, 250);

    ctx.fillStyle = '#a87a24';
    ctx.font = 'bold 18px serif';
    ctx.fillText('“怀疑不是挑刺，而是 AI 时代最珍贵的清醒。”', 325, 336);

    const a = document.createElement('a');
    a.download = `TrustLab-博物馆纪念票根-${stamped.size}of12.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div className="museum-container">
      <div style={{ marginBottom: 20 }}>
        <button
          className="btn-glass"
          style={{ padding: '8px 15px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            onBack();
          }}
        >
          <ArrowLeft size={15} /> 返回中庭导览图
        </button>
      </div>

      {/* Epilogue Ceremony Banner — Echoing the Prologue's "Key of Trust" */}
      <div
        className="vitrine-panel"
        style={{
          padding: '22px 26px',
          marginBottom: 20,
          background: 'linear-gradient(135deg, #241913 0%, #3d2219 55%, #1d1511 100%)',
          borderColor: 'rgba(242, 213, 126, 0.55)',
          color: '#fff8ee',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
          <span className="font-mono" style={{ fontSize: 11.5, color: '#fde68a', letterSpacing: '0.16em', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <KeyRound size={14} /> EPILOGUE · 结业终章与可信之钥授勋
          </span>
          <span style={{ padding: '4px 12px', borderRadius: 999, background: 'rgba(242,213,126,0.18)', border: '1px solid rgba(242,213,126,0.55)', color: '#fde68a', fontSize: 12, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Sparkles size={13} /> 当前授勋头衔：{rankTitle}
          </span>
        </div>
        <div style={{ fontSize: 14.5, lineHeight: 1.75, color: '#fde8c8', marginBottom: 10 }}>
          <strong style={{ color: '#f2d57e' }}>
            {guideProfile ? `${guideProfile.name} 结业寄语：` : '守馆人结业手记：'}
          </strong>
          {EPILOGUE_NOTES[selectedGuide]}
        </div>
        <div className="font-mono" style={{ fontSize: 12, color: 'rgba(245,230,208,0.75)' }}>
          展馆盖章：{stamped.size} / 12 · 织识星图已点亮：{litKgCount} 节点{arenaScore !== null ? ` · 鉴伪官挑战：${arenaScore}/6` : ''}
        </div>
      </div>

      <div className="vitrine-panel" style={{ padding: 26, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 18 }}>
          <div>
            <div style={{ fontSize: 12, color: '#7d352b', fontWeight: 700, letterSpacing: '0.1em' }}>
              AUDIT PASSPORT · 审计护照与防骗手册
            </div>
            <h1 className="font-serif" style={{ margin: '6px 0 8px', fontSize: 28, color: 'var(--stage-ink)' }}>
              已盖章收藏 {stamped.size} / 12 件失效标本
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--stage-sub)' }}>
              每在展柜中亲手复现一次 AI 失效，即可解锁对应印章与实战检验法；随时可导出高清 PNG 证书与实体烫金纪念票根。
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 260 }}>
            <input
              type="text"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="输入你的证书署名"
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--stage-panel-alt)',
                border: '1px solid var(--border-brass)',
                color: 'var(--stage-ink)',
                fontSize: 14,
              }}
            />
            <button className="btn-brass" onClick={downloadCertificate}>
              <Download size={16} /> 导出高清证书 + 防骗清单 PNG
            </button>
            <button className="btn-glass" onClick={downloadTicketStub}>
              <Ticket size={16} color="#7d352b" /> 导出实体烫金纪念票根 PNG
            </button>
          </div>
        </div>
      </div>

      {/* Pre-Test vs Post-Test Learning Gain Telemetry Card */}
      <div
        className="vitrine-panel"
        style={{
          padding: '20px 24px',
          marginBottom: 22,
          borderColor: 'rgba(16,185,129,0.35)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          alignItems: 'center',
        }}
      >
        <div>
          <div className="font-mono" style={{ fontSize: 11, color: '#059669', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <TrendingUp size={13} /> LEARNING IMPACT · 前后测学习成效闭环
          </div>
          <h3 className="font-serif" style={{ margin: '6px 0 4px', fontSize: 18 }}>
            AI 失效识别力成长对比
          </h3>
          <div style={{ fontSize: 12.2, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            串联「入馆 30 秒盲测（前测）」与「科举殿试（后测）」，量化参观前后的真实辨伪提升。
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 96, padding: '10px 12px', borderRadius: 10, background: 'var(--stage-panel-alt)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>本机入馆前测</div>
            <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: '#b45309' }}>
              {personalGain.preAvg !== null ? `${personalGain.preAvg}%` : '未测'}
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 96, padding: '10px 12px', borderRadius: 10, background: 'var(--stage-panel-alt)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>本机殿试后测</div>
            <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: '#059669' }}>
              {personalGain.bestPost !== null ? `${personalGain.bestPost}%` : '未考'}
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 96, padding: '10px 12px', borderRadius: 10, background: 'var(--stage-panel-alt)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>个人成长增幅</div>
            <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: personalGain.deltaPct !== null && personalGain.deltaPct >= 0 ? '#059669' : '#7d352b' }}>
              {personalGain.deltaPct !== null ? `${personalGain.deltaPct >= 0 ? '+' : ''}${personalGain.deltaPct}%` : '--'}
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          {cloudSummary?.online && cloudSummary.preCount > 0 && cloudSummary.postCount > 0 ? (
            <>
              <strong style={{ color: '#059669' }}>🟢 全网匿名聚合实证：</strong>
              已统计 {cloudSummary.preCount} 人次前测（均值 {cloudSummary.preAvgPct}%）与 {cloudSummary.postCount} 人次殿试（均值 {cloudSummary.postAvgPct}%），平均提升{' '}
              <strong>{cloudSummary.gainPct !== null && cloudSummary.gainPct >= 0 ? `+${cloudSummary.gainPct}%` : `${cloudSummary.gainPct}%`}</strong>。
            </>
          ) : (
            <>
              <strong>🟡 本地隐私记录模式：</strong>
              数据仅存于本机浏览器；完成大厅「30 秒防骗盲测」与「科举殿试」即可自动点亮个人成长对比（部署云端后同步全馆匿名均值）。
            </>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 16 }}>
        {EXHIBIT_LIST.map((ex) => {
          const done = stamped.has(ex.id);
          return (
            <div
              key={ex.id}
              onClick={() => {
                museumAudio.chime();
                onSelectExhibit(ex.id);
              }}
              className="vitrine-card"
              style={{
                padding: 18,
                cursor: 'pointer',
                borderColor: done ? 'rgba(52,211,153,0.4)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span className="font-mono" style={{ fontSize: 12, color: ex.accent, fontWeight: 700 }}>
                  SPECIMEN {ex.number} · {ex.wing}区
                </span>
                {done ? (
                  <span className="stamp-seal">
                    <CheckCircle2 size={12} /> 已盖章
                  </span>
                ) : (
                  <span className="museum-badge">
                    <Lock size={11} /> 待探索
                  </span>
                )}
              </div>
              <div className="font-serif" style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
                {ex.title}
              </div>
              <div style={{ fontSize: 13, color: '#34d399', fontWeight: 600, marginBottom: 6 }}>
                <Award size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                {ex.takeaway.ruleName}
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {ex.takeaway.oneLiner}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
