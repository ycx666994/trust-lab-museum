import React, { useState } from 'react';
import { ArrowLeft, Cpu, ExternalLink, FlaskConical, ShieldCheck } from 'lucide-react';
import { museumAudio } from '../engines/audio';

interface ResearchVaultViewProps {
  onBack: () => void;
}

type VaultTab = 'emergence' | 'horizon' | 'whitebox';

export const ResearchVaultView: React.FC<ResearchVaultViewProps> = ({ onBack }) => {
  const [tab, setTab] = useState<VaultTab>('emergence');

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

        <span className="museum-badge" style={{ color: 'var(--brass-bright)', borderColor: 'var(--border-brass)' }}>
          <FlaskConical size={13} /> 评委 / 研究者专属硬核通道 · 纯离线实时计算
        </span>
      </div>

      {/* Vault Header */}
      <div className="vitrine-panel" style={{ padding: '24px 28px', marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: 'var(--brass)', fontWeight: 700, letterSpacing: '0.12em', marginBottom: 6 }}>
          UNDERGROUND RESEARCH VAULT · 地下科研暗室
        </div>
        <h1 className="font-serif" style={{ margin: '0 0 8px', fontSize: 'clamp(24px, 3.2vw, 34px)' }}>
          双轨并行：地面科普互动 · 地下原版自主科研工作台
        </h1>
        <p style={{ margin: '0 0 18px', fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          为了不劝退普通参观者，本馆将论文级参数实验台优雅收拢至地下科研暗室。这里完整保留了两项自主科研交互工具及全部离线白箱引擎源码级透明校验。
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
            ⚙️ 白箱引擎与零 API 技术架构说明
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {tab === 'emergence' && (
        <div className="vitrine-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong style={{ fontSize: 16 }}>涌现实验室 · Emergence Lab（原版完整工作台）</strong>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                PELT / CUSUM / BinSeg 跳变检验 · Link 变换量纲假象判别 · 支持上传自定义缩放序列实时复核
              </div>
            </div>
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
          <div style={{ width: '100%', height: '75vh', minHeight: 580, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-subtle)', background: '#080b12' }}>
            <iframe src="./vendor/emergence-lab.html" title="Emergence Lab" style={{ width: '100%', height: '100%', border: 'none' }} />
          </div>
        </div>
      )}

      {tab === 'horizon' && (
        <div className="vitrine-panel" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong style={{ fontSize: 16 }}>认证地平线 · Certification Horizon（9 切面论文工作台）</strong>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                受保护切口 · 证据代价 Θ(ρ⁻²ℓ) · 写入预算前沿 · 三种时钟与认证边界 ℓ* 实时演算
              </div>
            </div>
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
          <div style={{ width: '100%', height: '75vh', minHeight: 580, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-subtle)', background: '#080b12' }}>
            <iframe src="./vendor/horizon-workbench.html" title="Certification Horizon Workbench" style={{ width: '100%', height: '100%', border: 'none' }} />
          </div>
        </div>
      )}

      {tab === 'whitebox' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
          <div className="vitrine-panel" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#38bdf8', fontWeight: 700, marginBottom: 10 }}>
              <Cpu size={18} /> 为什么坚持 100% 离线白箱，不调商用大模型 API？
            </div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.8, color: 'var(--text-secondary)' }}>
              研究“温度如何诱发幻觉”或“水印如何被改写洗掉”必须做到<strong>同参数、同输入、永远同输出</strong>才能做严格科学对照。商用云端 API 每次响应都带有不可控的服务端采样噪声且依赖网络 Key；而本馆自研的 <strong>TLLM 语言模型</strong> 与内嵌 <strong>96% 真实手写数字神经网络权重</strong> 全部在浏览器本地实时计算，零外部依赖、毫秒级响应、断网依然稳定运行。
            </p>
          </div>

          <div className="vitrine-panel" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#34d399', fontWeight: 700, marginBottom: 10 }}>
              <ShieldCheck size={18} /> 核心自研计算组件清单
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.9, color: 'var(--text-secondary)' }}>
              <li><strong>TLLM 确定性引擎</strong>：真实 Softmax(logits/T)、Top-P 核采样、mulberry32 定种子、Kirchenbauer 绿名单水印与 z-score 检测。</li>
              <li><strong>FGSM 对抗靶场</strong>：内置真实训练的 64×10 Softmax 权重矩阵（acc = 96%），现场计算交叉熵精确梯度 sign(∇L)。</li>
              <li><strong>校准与古德哈特仿真</strong>：实时 ECE / MCE / Brier 评分与温度缩放优化求解器；8×8 强化学习奖励劫持动态仿真。</li>
              <li><strong>Three.js + Web Audio</strong>：零贴图程序化 3D 展品雕塑、2.5D 策展空间视差与纯合成声学交互反馈。</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
