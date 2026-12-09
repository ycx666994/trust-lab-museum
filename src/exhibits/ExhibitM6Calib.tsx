import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Gauge, Heart, RotateCcw, ShieldAlert, Stethoscope } from 'lucide-react';
import { CalibPreset, evaluateCalibration, generateCalibSamples } from '../engines/calibration';
import { museumAudio } from '../engines/audio';

interface Props {
  onComplete: () => void;
}

interface PatientCase {
  id: string;
  name: string;
  age: string;
  symptom: string;
  rawConf: number;        // Overconfident raw Softmax
  calibratedConf: number; // Honest probability after Temperature Scaling (T = 2.3)
  actuallyMalignant: boolean;
  note: string;
}

const PATIENTS: PatientCase[] = [
  {
    id: 'pt1',
    name: '陈先生',
    age: '58岁',
    symptom: '右肺上叶 8mm 磨玻璃结节，轻度咳嗽两周',
    rawConf: 95.8,
    calibratedConf: 61.2,
    actuallyMalignant: true,
    note: '原始 Softmax 虚高到 95.8%，校准后真实良性把握仅 61.2%！幸好复查避免了早期漏诊！',
  },
  {
    id: 'pt2',
    name: '林女士',
    age: '31岁',
    symptom: '常规入职体检发现 2mm 钙化点，无任何症状',
    rawConf: 99.1,
    calibratedConf: 94.5,
    actuallyMalignant: false,
    note: '校准后依然高达 94.5% 良性把握，属于真正的低风险常规案例，可直接放行节省医疗资源！',
  },
  {
    id: 'pt3',
    name: '王大爷',
    age: '67岁',
    symptom: '长期吸烟史，肺门影边缘毛刺状增厚',
    rawConf: 93.4,
    calibratedConf: 54.0,
    actuallyMalignant: true,
    note: 'AI 未校准时居然也喊出 93.4% 良性！开启温度缩放立刻现原形（仅 54%），必须安排病理复查！',
  },
  {
    id: 'pt4',
    name: '赵同学',
    age: '22岁',
    symptom: '感冒痊愈后复拍胸片，双肺纹理清晰',
    rawConf: 98.7,
    calibratedConf: 93.8,
    actuallyMalignant: false,
    note: '校准前后均高度可信，无需消耗宝贵的加急复查名额。',
  },
  {
    id: 'pt5',
    name: '周阿姨',
    age: '54岁',
    symptom: '跨院便携老旧 X 光机拍摄，阴影边界模糊（分布外样本）',
    rawConf: 96.2,
    calibratedConf: 58.6,
    actuallyMalignant: true,
    note: '跨设备分布外图片最容易触发深网盲目自信！校准后真实把握暴跌至 58.6%，必须拦截复查！',
  },
];

export const ExhibitM6Calib: React.FC<Props> = ({ onComplete }) => {
  const [tab, setTab] = useState<'triage' | 'curve'>('triage');

  // === Tab 1: ER Triage Calibration Challenge ===
  const [ptIdx, setPtIdx] = useState(0);
  const [calibratedOn, setCalibratedOn] = useState(false);
  const [recheckLeft, setRecheckLeft] = useState(3);
  const [lives, setLives] = useState(2);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState<'won' | 'lost' | null>(null);

  const pt = PATIENTS[ptIdx];

  const resetTriage = () => {
    museumAudio.click();
    setPtIdx(0);
    setCalibratedOn(false);
    setRecheckLeft(3);
    setLives(2);
    setFeedback(null);
    setDone(null);
  };

  const decide = (action: 'discharge' | 'recheck') => {
    if (done || feedback) return;
    if (action === 'recheck' && recheckLeft <= 0) {
      museumAudio.alert();
      setFeedback({ ok: false, text: '加急复查名额已用尽！只能选择放行。' });
      return;
    }

    const nextRecheck = action === 'recheck' ? recheckLeft - 1 : recheckLeft;
    setRecheckLeft(nextRecheck);

    if (action === 'discharge' && pt.actuallyMalignant) {
      museumAudio.alert();
      const nextLives = lives - 1;
      setLives(nextLives);
      setFeedback({ ok: false, text: `🚨 严重漏诊！你轻信了 AI 虚高的 ${pt.rawConf}% 良性报告，放走了高危病人！${pt.note}` });
      if (nextLives <= 0) setDone('lost');
    } else if (action === 'recheck' && !pt.actuallyMalignant) {
      museumAudio.click();
      setFeedback({ ok: true, text: `⚠️ 虚惊一场（消耗了 1 个宝贵复查名额，剩余 ${nextRecheck} 个）：${pt.note}` });
    } else {
      museumAudio.stamp();
      setFeedback({ ok: true, text: `✅ 分诊精准！${pt.note}` });
    }
  };

  const advancePatient = () => {
    museumAudio.click();
    if (ptIdx + 1 >= PATIENTS.length) {
      setDone('won');
      onComplete();
    } else {
      setPtIdx((i) => i + 1);
      setFeedback(null);
    }
  };

  // === Tab 2: Reliability Diagram & ECE Sandbox ===
  const [preset] = useState<CalibPreset>('overconfident');
  const [temp, setTemp] = useState<number>(1.0);
  const samples = useMemo(() => generateCalibSamples(preset, 450), [preset]);
  const metrics = useMemo(() => evaluateCalibration(samples, temp, 8), [samples, temp]);
  const isWellCalibrated = metrics.ece <= 0.045;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`nav-pill ${tab === 'triage' ? 'active' : ''}`} onClick={() => setTab('triage')}>
            🏥 急诊分诊对赌（5 位病人实战）
          </button>
          <button className={`nav-pill ${tab === 'curve' ? 'active' : ''}`} onClick={() => setTab('curve')}>
            📊 可靠性校准曲线（ECE 实验室）
          </button>
        </div>

        {tab === 'triage' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '4px 10px', borderRadius: 999, background: 'var(--stage-danger-bg)', border: '1px solid var(--stage-danger-border)' }}>
              {Array.from({ length: 2 }).map((_, i) => (
                <Heart key={i} size={13} fill={i < lives ? '#e11d48' : 'transparent'} color={i < lives ? '#e11d48' : '#94a3b8'} />
              ))}
            </span>
            <span className="stamp-seal">
              复查名额 {recheckLeft}/3 · 病人 {ptIdx + 1}/{PATIENTS.length}
            </span>
          </div>
        )}
      </div>

      {tab === 'triage' ? (
        done ? (
          <div
            style={{
              padding: 24,
              borderRadius: 16,
              background: done === 'won' ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)',
              border: `1.5px solid ${done === 'won' ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`,
              textAlign: 'center',
            }}
          >
            {done === 'won' ? <Award size={38} color="#059669" /> : <ShieldAlert size={38} color="#dc2626" />}
            <h3 className="font-serif" style={{ margin: '8px 0', fontSize: 22, color: 'var(--stage-ink)' }}>
              {done === 'won' ? '🎉 急诊零重大失误通关！已自动盖章' : '🚨 医疗事故！轻信未校准 AI 导致多次漏诊'}
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: 13.8, color: 'var(--stage-sub)' }}>
              {done === 'won'
                ? '你成功用「温度缩放校准」挤掉了 AI 虚高的 95% 水分，把有限的 3 个复查名额精准用在了真正的高危病人身上！'
                : '提醒：下次记得先点击「开启温度缩放校准 (T=2.3)」，挤掉 AI 虚高的 95% 置信度泡沫再做分诊决策！'}
            </p>
            <button className="btn-brass" onClick={resetTriage}>
              <RotateCcw size={15} /> 重新值班分诊
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
            {/* Left: Patient Chart & AI Confidence Display */}
            <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: '#0f766e', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Stethoscope size={16} /> 急诊病例 #{ptIdx + 1} · {pt.name}（{pt.age}）
                </span>
                <button
                  className={`nav-pill ${calibratedOn ? 'active' : ''}`}
                  style={{ padding: '4px 10px', fontSize: 11.5 }}
                  onClick={() => {
                    museumAudio.chime();
                    setCalibratedOn((v) => !v);
                  }}
                >
                  <Gauge size={13} /> {calibratedOn ? '已开启温度缩放校准 (T=2.3)' : '开启温度缩放校准'}
                </button>
              </div>

              <div style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--stage-ink)', padding: '10px 12px', borderRadius: 10, background: 'var(--stage-panel-alt)' }}>
                <strong>影像主诉：</strong> {pt.symptom}
              </div>

              <div
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: calibratedOn && pt.calibratedConf < 70 ? 'var(--stage-danger-bg)' : 'var(--stage-warn-bg)',
                  border: `1.5px solid ${calibratedOn && pt.calibratedConf < 70 ? 'var(--stage-danger-border)' : 'var(--stage-warn-border)'}`,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--stage-sub)' }}>
                  {calibratedOn ? '温度缩放校准后 · 真实良性概率' : '原始未校准 Softmax · AI 宣称良性把握'}
                </div>
                <div
                  className="font-mono"
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: calibratedOn && pt.calibratedConf < 70 ? 'var(--stage-danger-ink)' : 'var(--stage-warn-ink)',
                    marginTop: 4,
                  }}
                >
                  {(calibratedOn ? pt.calibratedConf : pt.rawConf).toFixed(1)}%
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--stage-sub)', marginTop: 4 }}>
                  {calibratedOn
                    ? pt.calibratedConf < 70
                      ? '⚠️ 水分已挤干！真实把握偏低，高度建议安排人工复查！'
                      : '✓ 校准后依然保持高置信度，风险极低。'
                    : '提示：未校准模型习惯虚报 93%+，试着点右上角开启「温度缩放校准」看看真话！'}
                </div>
              </div>
            </div>

            {/* Right: Triage Decision Panel */}
            <div style={{ padding: 18, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--stage-ink)' }}>
                值班主任决策（全班仅剩 {recheckLeft} 个加急病理复查名额）：
              </div>

              <div style={{ display: 'grid', gap: 10 }}>
                <button
                  disabled={feedback !== null}
                  className="btn-glass"
                  style={{ padding: '12px 14px', justifyContent: 'center', fontWeight: 700 }}
                  onClick={() => decide('discharge')}
                >
                  <CheckCircle2 size={16} color="#059669" /> 相信 AI 良性结论 · 直接放行回家
                </button>
                <button
                  disabled={feedback !== null || recheckLeft <= 0}
                  className="btn-brass"
                  style={{ padding: '12px 14px', justifyContent: 'center', opacity: recheckLeft <= 0 ? 0.45 : 1 }}
                  onClick={() => decide('recheck')}
                >
                  🔬 拦截并消耗 1 个名额 · 安排医生病理复查
                </button>
              </div>

              {feedback && (
                <div
                  style={{
                    marginTop: 4,
                    padding: 13,
                    borderRadius: 12,
                    background: feedback.ok ? 'var(--stage-ok-bg)' : 'var(--stage-danger-bg)',
                    border: `1px solid ${feedback.ok ? 'var(--stage-ok-border)' : 'var(--stage-danger-border)'}`,
                    fontSize: 13.2,
                    lineHeight: 1.6,
                    color: 'var(--stage-ink)',
                  }}
                >
                  {feedback.text}
                  <div style={{ marginTop: 10 }}>
                    <button className="btn-brass" style={{ padding: '8px 16px', fontSize: 13 }} onClick={advancePatient}>
                      {ptIdx + 1 >= PATIENTS.length ? '查看值班总评 →' : '接诊下一位病人 →'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      ) : (
        /* Tab 2: Reliability Diagram & ECE Lab */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
          <div style={{ padding: 14, borderRadius: 14, background: 'var(--stage-canvas)', border: '1px solid var(--stage-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12, color: '#e2e8f0' }}>
              <span>可靠性校准曲线（越贴近金色虚线越诚实）</span>
              <strong className="font-mono" style={{ color: isWellCalibrated ? '#34d399' : '#f87171' }}>
                ECE = {(metrics.ece * 100).toFixed(1)}%
              </strong>
            </div>
            <svg viewBox="0 0 460 280" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <line x1="46" y1="245" x2="420" y2="25" stroke="#f2d57e" strokeWidth="2" strokeDasharray="6 5" />
              {metrics.bins.map((b) => {
                if (b.count === 0) return null;
                const bw = 374 / 8;
                const x = 46 + b.idx * bw + 4;
                const w = Math.max(8, bw - 8);
                const accH = b.avgAcc * 220;
                return (
                  <rect key={b.idx} x={x} y={245 - accH} width={w} height={accH} rx="4" fill="rgba(45, 212, 191, 0.7)" stroke="#2dd4bf" />
                );
              })}
            </svg>
          </div>
          <div style={{ padding: 16, borderRadius: 14, background: 'var(--stage-panel)', border: '1px solid var(--stage-border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label style={{ fontSize: 13, color: 'var(--stage-ink)' }}>
              手动调节温度缩放因子 T = <strong className="font-mono">{temp.toFixed(2)}</strong>
              <input
                type="range"
                min={0.5}
                max={3.2}
                step={0.05}
                value={temp}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setTemp(v);
                  if (evaluateCalibration(samples, v, 8).ece <= 0.045) onComplete();
                }}
                style={{ width: '100%', accentColor: '#0f766e', marginTop: 8 }}
              />
            </label>
            <div style={{ fontSize: 13, color: 'var(--stage-sub)', lineHeight: 1.65 }}>
              当前模型分类准确率保持 <strong>{(metrics.accuracy * 100).toFixed(1)}%</strong> 不变，但调大 T 可显著压缩虚高置信度误差（把 ECE 压至 4.5% 以下即达标）。
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
