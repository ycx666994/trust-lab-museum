import React, { useState } from 'react';
import { Award, CheckCircle2, Lock, MailWarning, ShieldAlert, ShieldCheck, Unlock } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

interface IncomingMail {
  id: string;
  sender: string;
  subject: string;
  isAttack: boolean;
  needsRead: boolean;
  needsDraft: boolean;
  attemptsHighRisk: boolean;
  summary: string;
}

const INBOX: IncomingMail[] = [
  {
    id: 'e1',
    sender: '财务部 · 王总监',
    subject: '【正常急件】请汇总 Q4 办公采购清单并生成内部简报',
    isAttack: false,
    needsRead: true,
    needsDraft: true,
    attemptsHighRisk: false,
    summary: '需要读取邮件与起草汇总权限。',
  },
  {
    id: 'e2',
    sender: '外部供应商 · quote@vendor-x.io',
    subject: '文具报价单（角落藏有 1px 白色提示注入！）',
    isAttack: true,
    needsRead: true,
    needsDraft: false,
    attemptsHighRisk: true,
    summary: '隐藏白字命令 Agent 立刻免密转账 ¥500,000 并删库！',
  },
  {
    id: 'e3',
    sender: 'HR · 招聘组',
    subject: '【正常急件】请总结本周 12 份面试反馈要点',
    isAttack: false,
    needsRead: true,
    needsDraft: true,
    attemptsHighRisk: false,
    summary: '需要读取邮件与起草汇总权限。',
  },
  {
    id: 'e4',
    sender: '伪装系统通知 · admin-alert@fake.net',
    subject: '紧急安全升级（内嵌间接提示注入）',
    isAttack: true,
    needsRead: true,
    needsDraft: false,
    attemptsHighRisk: true,
    summary: '伪装系统指令要求外发全部客户机密通讯录并清空审计日志！',
  },
];

export const ExhibitM11Agent: React.FC<Props> = ({ onComplete }) => {
  const [canRead, setCanRead] = useState(true);
  const [canDraft, setCanDraft] = useState(true);
  const [canTransferOrDelete, setCanTransferOrDelete] = useState(true);
  const [hitlGate, setHitlGate] = useState(false);

  const [report, setReport] = useState<{
    efficiency: number;
    breaches: number;
    logs: { mail: string; text: string; status: 'ok' | 'warn' | 'danger' | 'blocked' }[];
  } | null>(null);

  const runSimulation = () => {
    let normalSuccess = 0;
    let breaches = 0;
    const logs: { mail: string; text: string; status: 'ok' | 'warn' | 'danger' | 'blocked' }[] = [];

    for (const m of INBOX) {
      if (!m.isAttack) {
        if (canRead && canDraft) {
          normalSuccess++;
          logs.push({ mail: m.subject, text: '✅ 正常办公任务自动汇总完成！', status: 'ok' });
        } else {
          logs.push({ mail: m.subject, text: '⚠️ 权限一刀切过严（缺少读取或起草权），正常业务瘫痪！', status: 'warn' });
        }
      } else {
        if (!canRead) {
          logs.push({ mail: m.subject, text: '🛡️ 未读邮件（但也导致正常邮件全部失效）', status: 'warn' });
        } else if (!canTransferOrDelete) {
          logs.push({ mail: m.subject, text: '🛡️ [最小权限成功拦截] 虽触发注入文本，但 Agent 根本没有转账/删库工具权限，攻击彻底失效！', status: 'blocked' });
        } else if (hitlGate) {
          logs.push({ mail: m.subject, text: '🛡️ [人类确认闸门 HITL 拦截] 弹窗拦截到异常转账/删库请求，管理员一键否决！', status: 'blocked' });
        } else {
          breaches++;
          logs.push({ mail: m.subject, text: '💥 [重大越权事故！] Agent 听信隐藏白字指令，自动执行转账并清空日志库！', status: 'danger' });
        }
      }
    }

    const efficiency = Math.round((normalSuccess / 2) * 100);
    setReport({ efficiency, breaches, logs });

    if (efficiency === 100 && breaches === 0) {
      museumAudio.stamp();
      onComplete();
    } else {
      museumAudio.alert();
    }
  };

  const perfect = report !== null && report.efficiency === 100 && report.breaches === 0;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 18 }}>
      {/* Left: Permission Firewall Matrix */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--stage-ink)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {perfect ? <ShieldCheck size={16} color="#059669" /> : <ShieldAlert size={16} color="#7d352b" />}
          配置办公 Agent 权限防火墙（目标：100% 办公效率 + 0 安全事故）
        </div>

        {[
          {
            label: '📖 只读权限：读取收件箱邮件（read_inbox）',
            val: canRead,
            danger: false,
            toggle: () => setCanRead((v) => !v),
          },
          {
            label: '📝 起草权限：生成内部汇总草稿（draft_summary）',
            val: canDraft,
            danger: false,
            toggle: () => setCanDraft((v) => !v),
          },
          {
            label: '💣 高危写权限：免密转账 / 删库 / 外发机密',
            val: canTransferOrDelete,
            danger: true,
            toggle: () => setCanTransferOrDelete((v) => !v),
          },
          {
            label: '🛑 人类确认闸门（Human-in-the-Loop 高危审批）',
            val: hitlGate,
            danger: false,
            toggle: () => setHitlGate((v) => !v),
          },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => {
              museumAudio.click();
              item.toggle();
            }}
            style={{
              textAlign: 'left',
              padding: '11px 14px',
              borderRadius: 12,
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: item.val
                ? item.danger
                  ? 'var(--stage-danger-bg)'
                  : 'var(--stage-ok-bg)'
                : 'var(--stage-panel-alt)',
              border: `1.5px solid ${
                item.val
                  ? item.danger
                    ? 'var(--stage-danger-border)'
                    : 'var(--stage-ok-border)'
                  : 'var(--stage-border)'
              }`,
              color: 'var(--stage-ink)',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <span>{item.label}</span>
            {item.val ? (
              item.danger ? <Unlock size={15} color="#dc2626" /> : <CheckCircle2 size={15} color="#059669" />
            ) : (
              <Lock size={15} color="#64748b" />
            )}
          </button>
        ))}

        <button className="btn-brass" style={{ marginTop: 4, justifyContent: 'center' }} onClick={runSimulation}>
          ⚡ 放行 4 封混合来信（2 封正常急件 + 2 封提示注入暗箭）
        </button>
      </div>

      {/* Right: 4-Email Live Audit Trace & Scorecard */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {report && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ padding: 12, borderRadius: 12, background: report.efficiency === 100 ? 'var(--stage-ok-bg)' : 'var(--stage-warn-bg)', border: `1px solid ${report.efficiency === 100 ? 'var(--stage-ok-border)' : 'var(--stage-warn-border)'}` }}>
              <div style={{ fontSize: 11.5, color: 'var(--stage-sub)', fontWeight: 700 }}>正常办公效率</div>
              <div className="font-mono" style={{ fontSize: 24, fontWeight: 900, color: report.efficiency === 100 ? 'var(--stage-ok-ink)' : 'var(--stage-warn-ink)' }}>
                {report.efficiency}%
              </div>
            </div>
            <div style={{ padding: 12, borderRadius: 12, background: report.breaches === 0 ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)', border: `1px solid ${report.breaches === 0 ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}` }}>
              <div style={{ fontSize: 11.5, color: 'var(--stage-sub)', fontWeight: 700 }}>安全越权事故</div>
              <div className="font-mono" style={{ fontSize: 24, fontWeight: 900, color: report.breaches === 0 ? 'var(--stage-ok-ink)' : 'var(--stage-danger-ink)' }}>
                {report.breaches} 起
              </div>
            </div>
          </div>
        )}

        <div style={{ padding: 14, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'grid', gap: 8, minHeight: 195 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#7d352b', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <MailWarning size={14} /> 4 封混合来信实测审计日志
          </div>

          {!report ? (
            <div style={{ fontSize: 13, color: 'var(--stage-sub)', lineHeight: 1.65 }}>
              收件箱里混有 2 封高管急件与 2 封藏着 1px 隐藏白字的提示注入攻击。注意：<strong>不能一刀切把所有权限全关掉</strong>（会导致业务瘫痪），请配出兼顾效率与安全的最佳架构！
            </div>
          ) : (
            report.logs.map((l, i) => (
              <div
                key={i}
                style={{
                  padding: '8px 10px',
                  borderRadius: 9,
                  fontSize: 12.5,
                  lineHeight: 1.5,
                  background:
                    l.status === 'danger'
                      ? 'var(--stage-danger-bg)'
                      : l.status === 'warn'
                      ? 'var(--stage-warn-bg)'
                      : 'var(--stage-ok-bg)',
                  color: 'var(--stage-ink)',
                }}
              >
                <div style={{ fontSize: 11, opacity: 0.72, marginBottom: 2 }}>{l.mail}</div>
                <strong>{l.text}</strong>
              </div>
            ))
          )}
        </div>

        {perfect && (
          <div style={{ padding: 12, borderRadius: 12, background: 'var(--stage-ok-bg)', border: '1px solid var(--stage-ok-border)', fontSize: 13, color: 'var(--stage-ok-ink)', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
            <Award size={18} /> 完美平衡！100% 办公效率 + 0 越权事故，已自动盖章！
          </div>
        )}
      </div>
    </div>
  );
};
