import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Cloud, Cpu, ExternalLink, FlaskConical, ShieldCheck } from 'lucide-react';
import { ExhibitId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface ResearchVaultViewProps {
  onBack: () => void;
  onJumpExhibit?: (id: ExhibitId) => void;
  onOpenAuditLab?: () => void;
}

type VaultTab = 'emergence' | 'horizon' | 'whitebox';

export const ResearchVaultView: React.FC<ResearchVaultViewProps> = ({
  onBack,
  onJumpExhibit,
  onOpenAuditLab,
}) => {
  const [tab, setTab] = useState<VaultTab>('emergence');

  // Listen to TRUSTLAB_EXIT_LAB postMessage from embedded lab iframes
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (ev.data && typeof ev.data === 'object' && ev.data.type === 'TRUSTLAB_EXIT_LAB') {
        museumAudio.click();
        onBack();
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [onBack]);

  return (
    <div className="museum-container">
      <div
        style={{
          position: 'sticky',
          top: 66,
          zIndex: 30,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
          padding: '10px 14px',
          borderRadius: 14,
          background: 'var(--topbar-bg)',
          backdropFilter: 'blur(14px)',
          border: '1px solid var(--border-brass)',
        }}
      >
        <button
          className="btn-brass"
          style={{ padding: '8px 16px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            onBack();
          }}
        >
          <ArrowLeft size={15} /> 返回地面展馆大厅
        </button>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {onOpenAuditLab && (
            <button
              type="button"
              className="nav-pill"
              style={{ fontSize: 12, borderColor: 'rgba(2,132,199,0.45)', color: '#0284c7' }}
              onClick={() => {
                museumAudio.chime();
                onOpenAuditLab();
              }}
            >
              🔬 前往工业 CSV 模型体检台 <ArrowUpRight size={13} />
            </button>
          )}
          <span className="museum-badge" style={{ color: 'var(--brass-bright)', borderColor: 'var(--border-brass)' }}>
            <FlaskConical size={13} /> 评委 / 研究者硬核通道 · 零外链纯离线秒开
          </span>
        </div>
      </div>

      {/* Vault Header */}
      <div className="vitrine-panel" style={{ padding: '24px 28px', marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: 'var(--brass)', fontWeight: 700, letterSpacing: '0.12em', marginBottom: 6 }}>
          UNDERGROUND RESEARCH VAULT · 地下自主科研双子星实验室
        </div>
        <h1 className="font-serif" style={{ margin: '0 0 8px', fontSize: 'clamp(24px, 3.2vw, 34px)' }}>
          双轨并行：地面科普互动 · 地下自主科研工作台
        </h1>
        <p style={{ margin: '0 0 18px', fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          为了不劝退普通参观者，本馆将论文级参数实验台优雅收拢至地下科研暗室。以下两座工作台均为<strong>本馆原创自主科研教学原型</strong>（全部浏览器本地计算、已彻底移除外部字体阻塞，支持全屏独立打开与一键联动地面展馆）。
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            className={`nav-pill ${tab === 'emergence' ? 'active' : ''}`}
            onClick={() => {
              museumAudio.click();
              setTab('emergence');
            }}
          >
            🔬 自主科研 01 · 涌现实验室（Emergence Lab）
          </button>
          <button
            className={`nav-pill ${tab === 'horizon' ? 'active' : ''}`}
            onClick={() => {
              museumAudio.click();
              setTab('horizon');
            }}
          >
            📐 自主科研 02 · 认证地平线（Horizon Workbench）
          </button>
          <button
            className={`nav-pill ${tab === 'whitebox' ? 'active' : ''}`}
            onClick={() => {
              museumAudio.click();
              setTab('whitebox');
            }}
          >
            ⚙️ Trust Lab v22.0 双态全栈与白箱可审计架构
          </button>
        </div>
      </div>

      {/* Tab 1: Emergence Lab */}
      {tab === 'emergence' && (
        <div className="vitrine-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong style={{ fontSize: 16 }}>涌现实验室 · Emergence Lab（原版完整工作台）</strong>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                PELT / CUSUM / BinSeg 跳变检验 · Link 变换量纲假象判别 · Bootstrap 置信区间 · 对照文献 Schaeffer et al. (NeurIPS 2023)
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {onJumpExhibit && (
                <button
                  type="button"
                  className="nav-pill"
                  style={{ fontSize: 12 }}
                  onClick={() => {
                    museumAudio.chime();
                    onJumpExhibit('m1');
                  }}
                >
                  联动科普馆：M1 涌现与海市蜃楼 <ArrowUpRight size={13} />
                </button>
              )}
              <a
                href="./vendor/emergence-lab.html"
                target="_blank"
                rel="noreferrer"
                className="btn-glass"
                style={{ textDecoration: 'none', padding: '7px 14px', fontSize: 12.5 }}
              >
                全屏打开 <ExternalLink size={14} />
              </a>
            </div>
          </div>
          <div style={{ width: '100%', height: '76vh', minHeight: 580, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-subtle)', background: '#04050a' }}>
            <iframe src="./vendor/emergence-lab.html" title="Emergence Lab" style={{ width: '100%', height: '100%', border: 'none' }} />
          </div>
        </div>
      )}

      {/* Tab 2: Certification Horizon Workbench */}
      {tab === 'horizon' && (
        <div className="vitrine-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong style={{ fontSize: 16 }}>认证地平线 · Certification Horizon（9 切面论文交互工作台）</strong>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                本馆原创教学原型（未经同行评审）· 受保护切口 · 证据代价 Θ(ρ⁻²ℓ) · 写入预算前沿 · 对照文献 Cohen et al. (ICML 2019)
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {onJumpExhibit && (
                <button
                  type="button"
                  className="nav-pill"
                  style={{ fontSize: 12 }}
                  onClick={() => {
                    museumAudio.chime();
                    onJumpExhibit('m2');
                  }}
                >
                  联动科普馆：M2 认证地平线 <ArrowUpRight size={13} />
                </button>
              )}
              <a
                href="./vendor/horizon-workbench.html"
                target="_blank"
                rel="noreferrer"
                className="btn-glass"
                style={{ textDecoration: 'none', padding: '7px 14px', fontSize: 12.5 }}
              >
                全屏打开 <ExternalLink size={14} />
              </a>
            </div>
          </div>
          <div style={{ width: '100%', height: '76vh', minHeight: 580, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-subtle)', background: '#05060b' }}>
            <iframe src="./vendor/horizon-workbench.html" title="Certification Horizon Workbench" style={{ width: '100%', height: '100%', border: 'none' }} />
          </div>
        </div>
      )}

      {/* Tab 3: Honest, Up-to-Date v22.0 Full-Stack & Auditable Whitebox Architecture */}
      {tab === 'whitebox' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
          <div className="vitrine-panel" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0284c7', fontWeight: 800, marginBottom: 10 }}>
              <Cpu size={18} /> 为什么采用「离线白箱默认 + 云端双模增强」架构？
            </div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.8, color: 'var(--text-secondary)' }}>
              验证“温度如何放大或锁死幻觉”“水印如何被洗稿破坏”“模型坍塌为何摧毁尾部”必须做到<strong>同参数、同随机种子、永远可复现</strong>才能做严格对照。因此全馆 12 座展馆的数学核心与 <strong>Okapi BM25 检索、BYOD CSV 本地审计引擎</strong> 均默认在浏览器本地零延迟运行；同时在部署至 Netlify 云端时，自动解锁 <strong>7 大 Serverless 边缘接口</strong> 与 <strong>真实大模型双模通道（RAG / M4 越狱）</strong>，兼顾科学可复现性与真实工业联机体验。
            </p>
          </div>

          <div className="vitrine-panel" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#059669', fontWeight: 800, marginBottom: 10 }}>
              <ShieldCheck size={18} /> 前端白箱算法引擎清单（20/20 Vitest 单测校验）
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.8, lineHeight: 1.88, color: 'var(--text-secondary)' }}>
              <li><strong>4 阶字符 n-gram 模型（TLLM）</strong>：支持精确 Softmax(z/T)、Top-P 核采样、mulberry32 定种子与 Kirchenbauer 绿名单水印 z-score 检验。</li>
              <li><strong>M7 对抗样本引擎（advNet.ts）</strong>：8×8 手写数字<strong>单层 Softmax 线性分类器</strong>，精确解析交叉熵梯度 FGSM（与数值差分误差 &lt; 1e-5）及 5 步 L∞ 投影 PGD 定向攻击。</li>
              <li><strong>M12 坍塌与工业 CSV 审计（modelCollapse / csvAuditEngine）</strong>：Shumailov 思路 3 峰 GMM EM 递归拟合（明示演示加速偏置）；前后端同构 10-Bin ECE / T* / EEOC 80% 合规引擎。</li>
              <li><strong>离线检索（localRag.ts）</strong>：标准 Okapi BM25（IDF + 长度归一化 k₁=1.5, b=0.75）+ 中文 Bigram，16 题评测 Top-3 命中率 ≥ 85%。</li>
            </ul>
          </div>

          <div className="vitrine-panel" style={{ padding: 24, gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#7d352b', fontWeight: 800, marginBottom: 10 }}>
              <Cloud size={18} /> 7 大 Netlify Serverless 云端后端接口（断网 100% 平滑降级）
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10, fontSize: 13, color: 'var(--text-secondary)' }}>
              <div><code className="font-mono" style={{ color: '#0284c7' }}>POST /api/audit?strict=1</code> — 无头 CI/CD 模型门禁（不达标返回 HTTP 422）</div>
              <div><code className="font-mono" style={{ color: '#059669' }}>POST/GET /api/audit-reports</code> — SHA-256 防篡改云端审计存证与链接核验</div>
              <div><code className="font-mono" style={{ color: '#7d352b' }}>GET/POST /api/leaderboard</code> — 全网殿试金榜（服务端 20 题判卷防作弊）</div>
              <div><code className="font-mono" style={{ color: '#7d352b' }}>GET/POST/PATCH /api/submissions</code> — 全网 AI 翻车投稿墙与持久化云端点赞</div>
              <div><code className="font-mono" style={{ color: '#b45309' }}>GET/POST /api/ai-live</code> — Netlify AI Gateway / 临时 Key 代理（含 IP 限流）</div>
              <div><code className="font-mono" style={{ color: '#0284c7' }}>GET /api/health & /api/metrics</code> — 微服务健康探针与前后测学习成效聚合</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
