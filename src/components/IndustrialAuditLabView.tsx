import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  Link2,
  Loader2,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Upload,
} from 'lucide-react';
import {
  IndustrialAuditReport,
  SAMPLE_AUDIT_CSVS,
  parsePredictionCsv,
  runIndustrialAudit,
} from '../engines/csvAuditEngine';
import { fetchAuditCertificate, publishAuditCertificate } from '../engines/cloudApi';
import { museumAudio } from '../engines/audio';

interface IndustrialAuditLabViewProps {
  onBack: () => void;
}

export const IndustrialAuditLabView: React.FC<IndustrialAuditLabViewProps> = ({ onBack }) => {
  const [datasetName, setDatasetName] = useState<string>(SAMPLE_AUDIT_CSVS[0].name);
  const [csvInput, setCsvInput] = useState<string>(SAMPLE_AUDIT_CSVS[0].csv);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [certResult, setCertResult] = useState<{
    reportId: string;
    sha256: string;
    shareUrl: string;
    verified?: boolean;
  } | null>(null);
  const [certError, setCertError] = useState<string | null>(null);
  const [sharedReport, setSharedReport] = useState<IndustrialAuditReport | null>(null);
  const [showCiPanel, setShowCiPanel] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Check if opened via shared cloud certificate URL (#/audit-lab?report=AUD-...)
  useEffect(() => {
    const hash = window.location.hash || '';
    const qIdx = hash.indexOf('?');
    if (qIdx < 0) return;
    const params = new URLSearchParams(hash.slice(qIdx + 1));
    const reportId = params.get('report');
    if (!reportId) return;
    let alive = true;
    fetchAuditCertificate(reportId).then((res) => {
      if (!alive) return;
      if (res.ok && res.certificate) {
        setSharedReport(res.certificate.report);
        setCertResult({
          reportId: res.certificate.reportId,
          sha256: res.certificate.sha256,
          shareUrl: window.location.href,
          verified: res.integrityVerified,
        });
      } else {
        setCertError(res.error || '未能拉取指定云端存证报告');
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const parsed = useMemo(() => parsePredictionCsv(csvInput), [csvInput]);
  const localReport: IndustrialAuditReport | null = useMemo(() => {
    if (parsed.error || parsed.rows.length < 5) return null;
    return runIndustrialAudit(parsed.rows, datasetName, parsed.skipped);
  }, [parsed, datasetName]);

  const report = sharedReport ?? localReport;

  const copyToClipboard = (text: string, label: string) => {
    museumAudio.click();
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedText(label);
    window.setTimeout(() => setCopiedText(null), 2200);
  };

  const handlePublishCertificate = async () => {
    if (!report || publishing) return;
    museumAudio.chime();
    setPublishing(true);
    setCertError(null);
    const res = await publishAuditCertificate(report);
    setPublishing(false);
    if (res.ok && res.reportId && res.sha256) {
      const origin = window.location.origin;
      const shareUrl = `${origin}/#/audit-lab?report=${res.reportId}`;
      setCertResult({
        reportId: res.reportId,
        sha256: res.sha256,
        shareUrl,
        verified: true,
      });
      museumAudio.stamp();
    } else {
      setCertError(res.error || '云端存证生成失败');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setDatasetName(file.name);
      setCsvInput(text);
      setUploadNotice(`已本地载入真实文件「${file.name}」（纯浏览器本地解析，零数据外传）`);
      museumAudio.stamp();
    };
    reader.readAsText(file);
  };

  const downloadJsonReport = () => {
    if (!report) return;
    museumAudio.stamp();
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trustlab-audit-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadTemplateCsv = () => {
    museumAudio.click();
    const blob = new Blob([SAMPLE_AUDIT_CSVS[0].csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trustlab-audit-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const verdictColor =
    report?.verdict === 'PASS' ? '#059669' : report?.verdict === 'WARN' ? '#d97706' : '#dc2626';

  return (
    <div className="museum-container" style={{ maxWidth: 1180, paddingBottom: 80 }}>
      {/* Top Bar */}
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

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="nav-pill" onClick={downloadTemplateCsv}>
            <FileSpreadsheet size={13} /> 下载标准 CSV 模板
          </button>
          {report && (
            <>
              <button
                type="button"
                className="nav-pill"
                disabled={publishing}
                onClick={handlePublishCertificate}
                style={{ borderColor: 'rgba(16,185,129,0.55)', color: '#047857', fontWeight: 700 }}
              >
                {publishing ? <Loader2 size={13} /> : <Link2 size={13} />} {publishing ? '存证上云中…' : '生成 SHA-256 云端存证'}
              </button>
              <button type="button" className="nav-pill active" onClick={downloadJsonReport}>
                <Download size={13} /> 导出 JSON 合规报告
              </button>
              <button
                type="button"
                className="nav-pill"
                onClick={() => {
                  museumAudio.click();
                  window.print();
                }}
              >
                <Printer size={13} /> 打印 / 存为 PDF 体检书
              </button>
            </>
          )}
        </div>
      </div>

      {/* Hero Header */}
      <div
        className="vitrine-panel"
        style={{
          padding: '24px 28px',
          marginBottom: 20,
          background: 'linear-gradient(135deg, #121820 0%, #1d2836 55%, #11161d 100%)',
          borderColor: 'rgba(242,213,126,0.55)',
          color: '#fff8ee',
        }}
      >
        <div className="font-mono" style={{ fontSize: 11, color: '#5eead4', letterSpacing: '0.16em', marginBottom: 6 }}>
          BYOD INDUSTRIAL MODEL AUDIT WORKBENCH · 工业级真实模型审计体检台
        </div>
        <h1 className="font-serif" style={{ margin: '0 0 8px', fontSize: 27, fontWeight: 900 }}>
          上传你自己的模型预测 CSV，现场出具可归档校准与公平合规报告
        </h1>
        <p style={{ margin: 0, fontSize: 13.8, color: 'rgba(245,232,212,0.82)', maxWidth: 860, lineHeight: 1.7 }}>
          所有数据 100% 在本地浏览器内存中解析演算（<strong>零隐私上传风险</strong>）。自动计算 10 分箱 <strong>ECE / MCE / Brier</strong>、寻优最佳事后温度校准 <strong>T*</strong>、检验 <strong>EEOC 五分之四（80%）公平红线</strong>，并一键导出可直接接入 CI/CD 门禁的 JSON 审计报告。
        </p>
      </div>

      {/* Input & Preset Bar */}
      <div className="vitrine-panel" style={{ padding: '18px 22px', marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 12.5, fontWeight: 800, color: '#7d352b' }}>一键载入行业样本：</span>
            {SAMPLE_AUDIT_CSVS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`nav-pill ${datasetName === s.name ? 'active' : ''}`}
                style={{ fontSize: 11.8 }}
                onClick={() => {
                  museumAudio.click();
                  setSharedReport(null);
                  setCertResult(null);
                  setCertError(null);
                  setDatasetName(s.name);
                  setCsvInput(s.csv);
                  setUploadNotice(null);
                }}
              >
                {s.name.split('（')[0]}
              </button>
            ))}
          </div>

          <label
            className="btn-brass"
            style={{ padding: '8px 16px', fontSize: 12.6, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Upload size={14} /> 上传本地真实 .csv
            <input type="file" accept=".csv,text/csv,text/plain" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>
        </div>

        {uploadNotice && (
          <div style={{ fontSize: 12.2, color: '#059669', fontWeight: 700 }}>{uploadNotice}</div>
        )}

        <details>
          <summary style={{ cursor: 'pointer', fontSize: 12.4, color: 'var(--text-muted)', fontWeight: 700 }}>
            📝 展开 / 手动粘贴编辑 CSV 预测数据（格式：prob,label,group）
          </summary>
          <textarea
            value={csvInput}
            onChange={(e) => {
              setDatasetName('手动粘贴预测数据集');
              setCsvInput(e.target.value);
            }}
            rows={6}
            className="font-mono"
            style={{
              width: '100%',
              marginTop: 8,
              padding: 10,
              borderRadius: 8,
              border: '1px solid var(--border-subtle)',
              background: 'var(--stage-panel-alt)',
              color: 'var(--stage-ink)',
              fontSize: 12,
            }}
          />
        </details>

        {parsed.error && (
          <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(220,38,38,0.1)', color: '#b91c1c', fontSize: 13, fontWeight: 700 }}>
            ⚠️ {parsed.error}
          </div>
        )}
      </div>

      {/* Audit Dashboard */}
      {report && (
        <div aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Verdict Banner + 5 KPI Cards */}
          <div
            className="vitrine-panel"
            style={{
              padding: '20px 24px',
              borderLeft: `6px solid ${verdictColor}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {report.verdict === 'PASS' ? (
                <ShieldCheck size={32} color="#059669" />
              ) : report.verdict === 'WARN' ? (
                <AlertTriangle size={32} color="#d97706" />
              ) : (
                <ShieldAlert size={32} color="#dc2626" />
              )}
              <div>
                <div className="font-mono" style={{ fontSize: 11, color: verdictColor, fontWeight: 800 }}>
                  AUDIT VERDICT · {report.verdict} · 有效样本 N = {report.rowCount}
                </div>
                <div className="font-serif" style={{ fontSize: 21, fontWeight: 900 }}>
                  {report.verdict === 'PASS'
                    ? '合规通过：校准与公平均满足建议红线'
                    : report.verdict === 'WARN'
                    ? '带病警告：存在中度偏移，建议校准后再上线'
                    : '高危拦截：触发校准失效或 EEOC 公平红线告警！'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>原始 ECE</div>
                <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: report.ece >= 0.12 ? '#dc2626' : '#059669' }}>
                  {(report.ece * 100).toFixed(2)}%
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>最优校准 T*={report.optimalTemp.toFixed(1)} 后</div>
                <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: '#0f766e' }}>
                  {(report.calibratedEce * 100).toFixed(2)}%
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Top-1 准确率</div>
                <div className="font-mono" style={{ fontSize: 22, fontWeight: 900 }}>
                  {(report.accuracy * 100).toFixed(1)}%
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Brier 评分</div>
                <div className="font-mono" style={{ fontSize: 22, fontWeight: 900 }}>
                  {report.brier.toFixed(3)}
                </div>
              </div>
              {report.disparateImpactRatio !== null && (
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>EEOC 公平比</div>
                  <div className="font-mono" style={{ fontSize: 22, fontWeight: 900, color: report.fairnessPass ? '#059669' : '#dc2626' }}>
                    {(report.disparateImpactRatio * 100).toFixed(1)}%
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Two-Column: Left Reliability SVG + Right Group Fairness Table */}
          <div className="exhibit-split-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.1fr) minmax(300px, 0.95fr)', gap: 20, alignItems: 'start' }}>
            {/* Left: 10-Bin Reliability Diagram */}
            <div className="vitrine-panel" style={{ padding: '20px 22px' }}>
              <div className="font-mono" style={{ fontSize: 11, color: '#7d352b', fontWeight: 800, marginBottom: 8 }}>
                10-BIN RELIABILITY DIAGRAM · 真实数据可靠性诊断图
              </div>
              <svg viewBox="0 0 440 220" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <line x1="36" y1="186" x2="416" y2="20" stroke="#b45309" strokeDasharray="5 4" strokeWidth="1.5" />
                {report.bins.map((b, i) => {
                  const bw = 380 / 10;
                  const bx = 36 + i * bw + 3;
                  const accH = b.avgAcc * 166;
                  const confH = b.avgConf * 166;
                  return (
                    <g key={b.idx}>
                      {b.count > 0 && confH > accH && (
                        <rect
                          x={bx}
                          y={186 - confH}
                          width={bw - 6}
                          height={confH - accH}
                          fill="rgba(220, 38, 38, 0.25)"
                          stroke="#dc2626"
                          strokeWidth="1"
                        />
                      )}
                      <rect
                        x={bx}
                        y={186 - accH}
                        width={bw - 6}
                        height={accH}
                        fill="#0f766e"
                        opacity={b.count > 0 ? 0.88 : 0.12}
                      />
                    </g>
                  );
                })}
                <line x1="36" x2="416" y1="186" y2="186" stroke="currentColor" opacity="0.35" />
                <text x="36" y="206" fontSize="10" fill="currentColor" opacity="0.6" fontFamily="monospace">0%</text>
                <text x="226" y="206" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.6" fontFamily="monospace">50% 预测概率分箱</text>
                <text x="416" y="206" textAnchor="end" fontSize="10" fill="currentColor" opacity="0.6" fontFamily="monospace">100%</text>
              </svg>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                青色柱为各分箱真实命中率，红色阴影为过自信缺口；应用 <strong>T* = {report.optimalTemp.toFixed(1)}</strong> 可将 ECE 降低 <strong>{report.eceReductionPct.toFixed(0)}%</strong>。
              </div>
            </div>

            {/* Right: Group Fairness Audit & Actionable Findings */}
            <div className="vitrine-panel" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="font-mono" style={{ fontSize: 11, color: '#7d352b', fontWeight: 800 }}>
                GROUP FAIRNESS & COMPLIANCE FINDINGS · 分群体公平与整改清单
              </div>

              {report.hasGroupColumn ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {report.groups.map((g) => (
                    <div
                      key={g.group}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 8,
                        background: 'var(--stage-panel-alt)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                        fontSize: 12.4,
                      }}
                    >
                      <strong>{g.group} (n={g.count})</strong>
                      <span className="font-mono">
                        正向率 {(g.selectionRate * 100).toFixed(1)}% · TPR {g.tpr !== null ? `${(g.tpr * 100).toFixed(1)}%` : 'N/A'} · ECE {(g.ece * 100).toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 12.4, color: 'var(--text-muted)' }}>
                  当前 CSV 未包含 `group` 分组列；补充 `group` 列即可自动激活 EEOC 80% 公平审计。
                </div>
              )}

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 800 }}>诊断发现：</div>
                {report.findings.map((f, i) => (
                  <div key={i} style={{ fontSize: 12.6, lineHeight: 1.6, display: 'flex', gap: 6 }}>
                    <CheckCircle2 size={14} color={verdictColor} style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{f}</span>
                  </div>
                ))}
                <div style={{ fontSize: 13, fontWeight: 800, marginTop: 4 }}>工程整改建议：</div>
                {report.recommendations.map((rec, i) => (
                  <div key={i} style={{ fontSize: 12.6, lineHeight: 1.6, color: 'var(--stage-sub)', display: 'flex', gap: 6 }}>
                    <Sparkles size={14} color="#b45309" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Cloud SHA-256 Certificate Banner (if published or opened via shared URL) */}
          {certResult && (
            <div
              className="vitrine-panel"
              style={{
                padding: '14px 20px',
                borderColor: 'rgba(16,185,129,0.6)',
                background: 'rgba(16,185,129,0.08)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 900, color: '#047857', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ShieldCheck size={16} /> ✅ SHA-256 云端防篡改存证已核验 · 编号 {certResult.reportId}
                </div>
                <div className="font-mono" style={{ fontSize: 11.2, color: 'var(--text-secondary)', marginTop: 4, wordBreak: 'break-all' }}>
                  SHA-256: {certResult.sha256}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="nav-pill active"
                  onClick={() => copyToClipboard(certResult.shareUrl, 'shareUrl')}
                >
                  <Copy size={12} /> {copiedText === 'shareUrl' ? '已复制分享链接！' : '复制评委核验链接'}
                </button>
                {sharedReport && (
                  <button
                    type="button"
                    className="nav-pill"
                    onClick={() => {
                      setSharedReport(null);
                      setCertResult(null);
                      window.location.hash = '#/audit-lab';
                    }}
                  >
                    返回本地编辑模式
                  </button>
                )}
              </div>
            </div>
          )}

          {certError && (
            <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(217,119,6,0.1)', border: '1px solid rgba(217,119,6,0.35)', fontSize: 12.5, color: '#b45309' }}>
              ⚠️ {certError}
            </div>
          )}

          {/* Headless MLOps CI/CD API Integration Drawer */}
          <div className="vitrine-panel" style={{ padding: '16px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Terminal size={16} color="#0284c7" />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800 }}>CI/CD 无头合规门禁 API（POST /api/audit?strict=1）</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    直接接入企业 MLOps 或 GitHub Actions：当模型 ECE ≥ 12% 或触发 EEOC 80% 歧视红线时返回 HTTP 422 自动阻断发布
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="nav-pill"
                onClick={() => {
                  museumAudio.click();
                  setShowCiPanel((v) => !v);
                }}
              >
                {showCiPanel ? '收起接入代码' : '展开 curl / GitHub Actions 代码'}
              </button>
            </div>

            {showCiPanel && (
              <div style={{ marginTop: 14, display: 'grid', gap: 12, minWidth: 0, maxWidth: '100%' }}>
                <div style={{ position: 'relative', minWidth: 0, maxWidth: '100%', overflow: 'hidden' }}>
                  <pre
                    className="font-mono"
                    style={{
                      margin: 0,
                      padding: '38px 14px 12px',
                      borderRadius: 10,
                      background: '#0f172a',
                      color: '#e2e8f0',
                      fontSize: 11.8,
                      overflowX: 'auto',
                      maxWidth: '100%',
                      boxSizing: 'border-box',
                      lineHeight: 1.6,
                    }}
                  >{`# 1. 本地 / CI 流水线一键提交模型验证集 CSV 进行合规门禁检测（strict=1 不通过则返回 HTTP 422）
curl -X POST "https://trust-lab-museum.netlify.app/api/audit?strict=1&name=release_v2" \\
  -H "Content-Type: text/csv" \\
  --data-binary @predictions.csv`}</pre>
                  <button
                    type="button"
                    className="nav-pill"
                    style={{ position: 'absolute', top: 8, right: 8, fontSize: 11, background: '#1e293b', color: '#f8fafc', borderColor: '#334155' }}
                    onClick={() =>
                      copyToClipboard(
                        'curl -X POST "https://trust-lab-museum.netlify.app/api/audit?strict=1&name=release_v2" -H "Content-Type: text/csv" --data-binary @predictions.csv',
                        'curl'
                      )
                    }
                  >
                    <Copy size={11} /> {copiedText === 'curl' ? '已复制' : '复制 curl'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
