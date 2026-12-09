import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  ExternalLink,
  FileText,
  Flame,
  FlaskConical,
  Gavel,
  MessageCircle,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { EXHIBIT_LIST, ExhibitId, ExhibitInfo } from '../data/museumData';
import { PROVENANCE } from '../data/provenance';
import { COURT_CASES, INFAMY_TOMBSTONES } from '../data/museum3Data';
import { TALKING_DEFENSES } from '../data/redPenData';
import { EXHIBIT_RELICS } from '../data/relicData';
import { ArtifactViewer3D } from './ArtifactViewer3D';
import { RelicVitrineCard } from './RelicVitrineCard';
import { museumAudio } from '../engines/audio';

interface ExhibitShellProps {
  exhibit: ExhibitInfo;
  isStamped: boolean;
  onStamp: (id: ExhibitId) => void;
  onBack: () => void;
  onNavigate: (id: ExhibitId) => void;
  onOpenInfamy: () => void;
  onOpenCourtroom: () => void;
  isCurated?: boolean;
  onToggleCurate?: () => void;
  children: React.ReactNode;
}

export const ExhibitShell: React.FC<ExhibitShellProps> = ({
  exhibit,
  isStamped,
  onStamp,
  onBack,
  onNavigate,
  onOpenInfamy,
  onOpenCourtroom,
  isCurated,
  onToggleCurate,
  children,
}) => {
  const [act, setAct] = useState<1 | 2 | 3>(2);
  const [showVoyager, setShowVoyager] = useState(false);
  const [showProvenance, setShowProvenance] = useState(false);
  const [showTalking, setShowTalking] = useState(false);
  const [talkingReply, setTalkingReply] = useState<string | null>(null);

  const idx = EXHIBIT_LIST.findIndex((e) => e.id === exhibit.id);
  const prevEx = EXHIBIT_LIST[(idx - 1 + EXHIBIT_LIST.length) % EXHIBIT_LIST.length];
  const nextEx = EXHIBIT_LIST[(idx + 1) % EXHIBIT_LIST.length];
  const prov = PROVENANCE[exhibit.id];
  const talk = TALKING_DEFENSES[exhibit.id];
  const relTomb = INFAMY_TOMBSTONES.find((t) => t.id === prov.relatedTombstoneId);
  const relCourt = COURT_CASES[prov.relatedCourtCaseIdx];

  return (
    <div className="museum-container">
      {/* Top Exhibit Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
        }}
      >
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

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`nav-pill ${showTalking ? 'active' : ''}`}
            onClick={() => {
              museumAudio.click();
              setShowTalking((v) => !v);
            }}
          >
            <MessageCircle size={14} color="#f59e0b" /> 听标本自辩
          </button>

          <button
            className={`nav-pill ${showVoyager ? 'active' : ''}`}
            onClick={() => {
              museumAudio.click();
              setShowVoyager((v) => !v);
            }}
          >
            <Box size={14} /> 360° 标本检视台
          </button>

          <button
            className={`nav-pill ${showProvenance ? 'active' : ''}`}
            onClick={() => {
              museumAudio.click();
              setShowProvenance((v) => !v);
            }}
          >
            <FileText size={14} /> 溯源卷宗 ({prov.catalogCode})
          </button>

          {onToggleCurate && (
            <button
              className={`nav-pill ${isCurated ? 'active' : ''}`}
              onClick={() => {
                museumAudio.click();
                onToggleCurate();
              }}
            >
              {isCurated ? '★ 已入微展' : '☆ 收入微展'}
            </button>
          )}

          {isStamped ? (
            <span className="stamp-seal">
              <CheckCircle2 size={14} /> 已盖章
            </span>
          ) : (
            <button
              className="nav-pill"
              onClick={() => onStamp(exhibit.id)}
              title="完成互动体验后将自动盖章，也可手动盖章"
            >
              未盖章 · 点击认证
            </button>
          )}
          <button
            className="nav-pill"
            onClick={() => {
              museumAudio.chime();
              onNavigate(prevEx.id);
            }}
          >
            ← {prevEx.number}
          </button>
          <button
            className="nav-pill"
            onClick={() => {
              museumAudio.chime();
              onNavigate(nextEx.id);
            }}
          >
            {nextEx.number} →
          </button>
        </div>
      </div>

      {/* Exhibit Header Vitrine */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="vitrine-panel"
        style={{
          padding: '22px 26px',
          marginBottom: 18,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          flexWrap: 'wrap',
          borderColor: `${exhibit.accent}44`,
        }}
      >
        <div
          onClick={() => {
            museumAudio.click();
            setShowVoyager((v) => !v);
          }}
          style={{ cursor: 'pointer' }}
          title="点击展开 360° 交互检视台"
        >
          <ArtifactViewer3D shape={exhibit.artifactShape} accent={exhibit.accent} size={88} />
        </div>
        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
            <span
              className="font-mono"
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                color: exhibit.accent,
                padding: '3px 10px',
                borderRadius: 999,
                background: `${exhibit.accent}1c`,
                border: `1px solid ${exhibit.accent}44`,
              }}
            >
              SPECIMEN {exhibit.number} · {exhibit.englishTitle}
            </span>
            <span className="museum-badge">{exhibit.wing} 区展品</span>
          </div>
          <h1 className="font-serif" style={{ margin: '0 0 6px', fontSize: 'clamp(24px, 3vw, 32px)' }}>
            {exhibit.title}
          </h1>
          <p style={{ margin: 0, fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {exhibit.plainSummary}
          </p>
        </div>
      </motion.div>

      {/* Expandable Talking Specimen Defense (Google Arts & Culture style) */}
      {showTalking && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="vitrine-panel"
          style={{ padding: 20, marginBottom: 18, borderColor: 'rgba(245, 158, 11, 0.45)' }}
        >
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: 'rgba(245,158,11,0.14)',
                border: '1px solid rgba(245,158,11,0.4)',
                display: 'grid',
                placeItems: 'center',
                fontSize: 26,
                flexShrink: 0,
              }}
            >
              {talk.avatar}
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#f59e0b', fontWeight: 700, marginBottom: 4 }}>
                TALKING SPECIMEN · 「{talk.speakerName}」开口喊冤：
              </div>
              <div style={{ fontSize: 14.5, lineHeight: 1.7 }}>
                {talkingReply || talk.openingExcuse}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {talk.rebuttals.map((r) => (
              <button
                key={r.question}
                className="btn-glass"
                style={{ padding: '7px 14px', fontSize: 12.5 }}
                onClick={() => {
                  museumAudio.chime();
                  setTalkingReply(`【你反问】${r.question}\n【${talk.speakerName}回应】${r.reply}`);
                }}
              >
                💬 反问：{r.question}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Expandable Smithsonian Voyager 3D Inspector */}
      {showVoyager && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 18 }}
        >
          <ArtifactViewer3D
            shape={exhibit.artifactShape}
            accent={exhibit.accent}
            size={380}
            interactive
            hotspots={prov.hotspots}
          />
        </motion.div>
      )}

      {/* Expandable Structured Provenance Dossier (s010s paradigm) */}
      {showProvenance && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="vitrine-panel"
          style={{
            padding: 20,
            marginBottom: 18,
            borderColor: 'var(--border-brass)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          <div>
            <div className="font-mono" style={{ fontSize: 11, color: 'var(--brass)', fontWeight: 700, marginBottom: 4 }}>
              ACADEMIC PROVENANCE · 原始学术出处 ({prov.catalogCode})
            </div>
            <div style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 4 }}>{prov.primaryPaper.title}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              {prov.primaryPaper.authors} · {prov.primaryPaper.venue} ({prov.primaryPaper.year})
            </div>
            <div className="font-mono" style={{ fontSize: 11.5, color: '#38bdf8', marginTop: 4 }}>
              ID: {prov.primaryPaper.identifier}
            </div>
          </div>

          <div>
            <div className="font-mono" style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700, marginBottom: 4 }}>
              INCIDENT RECORD · 真实事故来源
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
              {prov.realWorldIncident.title}（{prov.realWorldIncident.date}）
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              {prov.realWorldIncident.summary}
            </div>
          </div>

          <div>
            <div className="font-mono" style={{ fontSize: 11, color: '#34d399', fontWeight: 700, marginBottom: 4 }}>
              WHITE-BOX ENGINE · 本地计算与验证口径
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              {prov.engineBasis}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              适用边界：{prov.verificationScope}
            </div>
          </div>
        </motion.div>
      )}

      {/* 3-Act Curatorial Stepper */}
      <div className="act-stepper">
        <button
          className={`act-tab ${act === 1 ? 'active' : ''}`}
          onClick={() => {
            museumAudio.click();
            setAct(1);
          }}
        >
          <span className="act-num">01</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <BookOpen size={14} /> 真实事故档案
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              15 秒看懂 AI 怎么在现实中翻车
            </div>
          </div>
        </button>

        <button
          className={`act-tab ${act === 2 ? 'active' : ''}`}
          onClick={() => {
            museumAudio.click();
            setAct(2);
          }}
        >
          <span className="act-num">02</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sliders size={14} /> 交互式拆解装置
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              零门槛亲手触发故障并验证
            </div>
          </div>
        </button>

        <button
          className={`act-tab ${act === 3 ? 'active' : ''}`}
          onClick={() => {
            museumAudio.click();
            setAct(3);
          }}
        >
          <span className="act-num">03</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              {exhibit.hasResearchLab ? <FlaskConical size={14} /> : <ShieldCheck size={14} />}
              {exhibit.hasResearchLab ? '自主科研工作台 (硬核)' : '防骗验真法则 & 清单'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {exhibit.hasResearchLab ? '进入完整论文级参数实验室' : '带走可落地的检测清单'}
            </div>
          </div>
        </button>
      </div>

      {/* ACT 1: 看 · 镇馆证物与事故现场 */}
      {act === 1 && (
        <motion.div
          key="act1"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="vitrine-panel"
          style={{ padding: 26 }}
        >
          <RelicVitrineCard relic={EXHIBIT_RELICS[exhibit.id]} accent={exhibit.accent} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <AlertTriangle size={18} color="#d97706" />
            <span className="font-mono" style={{ fontSize: 12, color: '#b45309', fontWeight: 700 }}>
              INCIDENT ARCHIVE · {exhibit.incident.year} · {exhibit.incident.caseName}
            </span>
          </div>

          <h2 className="font-serif" style={{ margin: '0 0 14px', fontSize: 24, lineHeight: 1.4 }}>
            {exhibit.incident.headline}
          </h2>

          <p style={{ fontSize: 15.5, lineHeight: 1.85, color: 'var(--text-secondary)', margin: '0 0 20px' }}>
            {exhibit.incident.story}
          </p>

          <div
            style={{
              padding: '14px 18px',
              borderRadius: 12,
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              marginBottom: 24,
            }}
          >
            <div style={{ fontSize: 12, color: '#ef4444', fontWeight: 700, marginBottom: 4 }}>
              真实代价 · WHY IT MATTERS
            </div>
            <div style={{ fontSize: 14.5 }}>{exhibit.incident.cost}</div>
          </div>

          <button
            className="btn-brass"
            onClick={() => {
              museumAudio.chime();
              setAct(2);
            }}
          >
            进入交互装置 · 亲自复现它 <ArrowRight size={16} />
          </button>
        </motion.div>
      )}

      {/* ACT 2 */}
      {act === 2 && (
        <motion.div key="act2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              padding: '13px 18px',
              marginBottom: 16,
              borderRadius: 14,
              background: `${exhibit.accent}12`,
              border: `1px solid ${exhibit.accent}38`,
            }}
          >
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: exhibit.accent, marginBottom: 2 }}>
                参观任务：{exhibit.mission.title}
              </div>
              <div style={{ fontSize: 13.5 }}>{exhibit.mission.goal}</div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 380 }}>
              提示：{exhibit.mission.hint}
            </div>
          </div>

          <div className="vitrine-panel" style={{ padding: 24 }}>
            {children}
          </div>
        </motion.div>
      )}

      {/* ACT 3 */}
      {act === 3 && (
        <motion.div
          key="act3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
        >
          {exhibit.hasResearchLab && exhibit.researchLabPath && (
            <div className="vitrine-panel" style={{ padding: 18 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div>
                  <div style={{ fontSize: 12, color: 'var(--brass)', fontWeight: 700 }}>
                    AUTONOMOUS RESEARCH WORKBENCH · 自主科研成果原版工作台
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>
                    {exhibit.researchLabTitle}
                  </div>
                </div>
                <a
                  href={exhibit.researchLabPath}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-glass"
                  style={{ textDecoration: 'none', padding: '7px 14px', fontSize: 12.5 }}
                >
                  新标签全屏打开 <ExternalLink size={14} />
                </a>
              </div>
              <div
                style={{
                  width: '100%',
                  height: '74vh',
                  minHeight: 580,
                  borderRadius: 12,
                  overflow: 'hidden',
                  border: '1px solid var(--border-subtle)',
                  background: '#080b12',
                }}
              >
                <iframe
                  src={exhibit.researchLabPath}
                  title={exhibit.researchLabTitle}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                />
              </div>
            </div>
          )}

          <div className="vitrine-panel" style={{ padding: 26 }}>
            <div style={{ fontSize: 12, color: '#34d399', fontWeight: 700, marginBottom: 6 }}>
              FIELD AUDIT CHECKLIST · 离馆可带走的实战防骗清单
            </div>
            <h3 className="font-serif" style={{ margin: '0 0 10px', fontSize: 22 }}>
              {exhibit.takeaway.ruleName}
            </h3>
            <p style={{ margin: '0 0 18px', fontSize: 15, color: 'var(--text-secondary)' }}>
              {exhibit.takeaway.oneLiner}
            </p>
            <div style={{ display: 'grid', gap: 10 }}>
              {exhibit.takeaway.checklist.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 15px',
                    borderRadius: 10,
                    background: 'rgba(52, 211, 153, 0.08)',
                    border: '1px solid rgba(52, 211, 153, 0.25)',
                    fontSize: 14,
                  }}
                >
                  <CheckCircle2 size={17} color="#34d399" style={{ flexShrink: 0 }} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Curatorial Pull-Through Narrative Thread (Palace Museum / British Museum continuity!) */}
      <div
        style={{
          marginTop: 22,
          padding: 20,
          borderRadius: 16,
          background: 'rgba(212, 175, 55, 0.06)',
          border: '1px solid var(--border-brass)',
        }}
      >
        <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--brass)', marginBottom: 12 }}>
          CURATORIAL THREAD · 看完这件去哪逛？（策展叙事牵引）
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
          {relTomb && (
            <button
              onClick={() => {
                museumAudio.chime();
                onOpenInfamy();
              }}
              className="vitrine-card"
              style={{ padding: 14, textAlign: 'left', cursor: 'pointer', color: 'inherit' }}
            >
              <div style={{ fontSize: 11.5, color: '#f59e0b', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                <Flame size={13} /> 关联真实翻车墓碑
              </div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{relTomb.emoji} {relTomb.title}</div>
            </button>
          )}

          {relCourt && (
            <button
              onClick={() => {
                museumAudio.chime();
                onOpenCourtroom();
              }}
              className="vitrine-card"
              style={{ padding: 14, textAlign: 'left', cursor: 'pointer', color: 'inherit' }}
            >
              <div style={{ fontSize: 11.5, color: '#ef4444', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                <Gavel size={13} /> 关联审讯法庭实战
              </div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{relCourt.suspectEmoji} {relCourt.title}</div>
            </button>
          )}

          <button
            onClick={() => {
              museumAudio.chime();
              onNavigate(nextEx.id);
            }}
            className="vitrine-card"
            style={{ padding: 14, textAlign: 'left', cursor: 'pointer', color: 'inherit', borderColor: `${nextEx.accent}55` }}
          >
            <div style={{ fontSize: 11.5, color: nextEx.accent, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
              下一站递进展品 <ArrowRight size={13} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>
              {nextEx.number} · {nextEx.title}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
