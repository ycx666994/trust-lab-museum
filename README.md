# 🏛️ Trust Lab · AI 失效博物馆（v2.23.0 工业级全栈版）

[![Trust Lab CI](https://github.com/ycx666994/trust-lab-museum/actions/workflows/ci.yml/badge.svg)](https://github.com/ycx666994/trust-lab-museum/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](./LICENSE)

> **一座教人亲手验证「AI 会在哪里出错、为什么出错、以及如何工程化审计与拦截」的交互式数字博物馆 + MLOps 合规审计平台。**

🌐 **全栈生产版（Netlify 全球 CDN + 7 大云端接口）**：https://trust-lab-museum.netlify.app  
📦 **GitHub 开源仓库**：https://github.com/ycx666994/trust-lab-museum （注：GitHub Pages 镜像仅提供纯离线静态模式，云端功能自动优雅降级）

---

## 一、全栈系统架构（Offline-First + Cloud-Native Serverless）

本项目采用 **React 18 + TypeScript 严格模式 + Vite 6 + Three.js + Netlify Functions / Blobs / AI Gateway** 双态架构：
- **离线零退化（默认）**：全部 12 座展馆的数学仿真、Okapi BM25 馆藏检索引擎、BYOD CSV 本地模型体检台、184 条神经网络离线导览配音、5 款云游戏与科举考场均在浏览器本地运行，断网零报错。
- **云端全栈增强（部署至 Netlify 自动激活）**：自动启用 7 个 Serverless 边缘接口，提供全网实时殿试金榜（服务端作答复核与耗时合理性校验）、云端持久化投稿墙点赞、无头 MLOps 合规门禁 API、SHA-256 防篡改审计存证、SSRF 白名单双模大模型代理（Netlify Blobs 持久化限流 + 每日总配额保护）与访客学习成效聚合。

```mermaid
flowchart LR
  subgraph Client["前端双态 SPA (React 18 + TS Strict + Three.js)"]
    A["12 座两展间互动展馆\nFGSM/PGD · GMM EM · Softmax · Watermark"]
    B["BYOD 工业级模型审计体检台\nCSV 解析 · 10-Bin ECE · EEOC 80%"]
    C["科举殿试(100题) + 剧本杀 + 3D迷宫\n+ 4位新国风导游(184条离线配音)"]
    D["AI 馆长 RAG 问答\nOkapi BM25 + 真实 LLM 双模"]
  end

  subgraph Edge["Netlify Serverless Functions (/api/*)"]
    F1["POST /api/audit\n无头 CI/CD 合规门禁 (422 阻断)"]
    F2["POST/GET /api/audit-reports\nSHA-256 防篡改云端存证"]
    F3["GET/POST /api/leaderboard\n服务端作答复核与耗时校验"]
    F4["GET/POST/PATCH /api/submissions\n全网投稿墙与持久化点赞"]
    F5["GET/POST /api/ai-live\n白名单 LLM 代理 + Blobs 限流"]
    F6["GET /api/health & /api/metrics\n健康探针与前后测学习成效聚合"]
  end

  subgraph Store["Netlify Blobs 分布式持久化"]
    S1["trustlab-audit-reports"]
    S2["trustlab-leaderboard"]
    S3["trustlab-submissions"]
    S4["trustlab-learning-metrics"]
  end

  B --> F1
  B --> F2 --> S1
  C --> F3 --> S2
  C --> F4 --> S3
  D --> F5
  A --> F6 --> S4
```

---

## 二、核心功能矩阵

| 模块 | 核心亮点与真实计算引擎 |
| :--- | :--- |
| **12 座主题展馆（M1–M12）** | 两展间递进叙事（先体验中招 → 再揭秘源码/论文）+ 大众/进阶/专家三层视角；覆盖涌现海市蜃楼、认证地平线、温度与幻觉（A/B 对照组反转实验）、提示词越狱、Kirchenbauer 绿名单水印、置信度校准（ECE/T*）、FGSM/PGD 对抗样本、Goodhart 刷分、Deepfake、算法代理偏见、失控 Agent 与 Shumailov GMM 模型坍塌。 |
| **BYOD 工业模型体检台（`#/audit-lab`）** | 上传真实业务预测日志 `.csv`（`prob,label,group`），纯本地计算 10-Bin Reliability Diagram、ECE/MCE/Brier、最优温度 $T^*$、EEOC 80% 公平红线；支持导出 JSON/PDF、一键生成 **SHA-256 云端存证分享链接**，并提供 **CI/CD 无头 `curl` 门禁 API**。 |
| **科举殿试与学习成效闭环（`#/exam`）** | 5 套高难抗猜题考卷（100 题，每卷严格 `5A/5B/5C/5D` 分布，经 Vitest 校验抗“选最长项”偏差）；支持本地免密码入场昵称牌、服务端作答复核与耗时校验、状元/榜眼/探花实时金榜，并与入馆「30 秒盲测」联动在护照页生成前后测识别力成长对比。 |
| **互动云游戏与馆藏体系** | 含《黑箱罗生门》3 案多支线烧脑剧本杀、Three.js 3D 指标迷宫、黑心 AI 模拟器、红笔排雷室、AI 审讯法庭、24 篇双语顶会《文献知见录》、织识知识图谱、4 位 2K 新国风动漫导游（184 条离线语音）。 |
| **双模 AI 能力** | AI 馆长 RAG 问答与 M4 越狱攻防均支持「⚡ 离线默认（Okapi BM25 / 规则引擎）」与「🌐 真实 LLM 增强」无缝切换。 |

---

## 三、Serverless 后端 API 一览

| 路径 | 方法 | 说明 |
| :--- | :--- | :--- |
| `/api/audit` | `GET`, `POST` | 无头 MLOps 模型合规审计 API（支持 `text/csv` 或 JSON；加 `?strict=1` 时 FAIL 返回 `422`） |
| `/api/audit-reports` | `GET`, `POST` | 生成与核验带 **SHA-256 指纹** 的不可篡改云端审计存证（`#/audit-lab?report=AUD-...`） |
| `/api/leaderboard` | `GET`, `POST` | 全网科举实时金榜（服务端复核作答数组与耗时合理性，Blobs 持久化限流） |
| `/api/submissions` | `GET`, `POST`, `PATCH` | 全网 AI 翻车投稿墙发布与独立 Key 持久化云端点赞 |
| `/api/ai-live` | `GET`, `POST` | 真实大模型安全代理（严格 HTTPS 官方白名单防 SSRF + Blobs 持久化限流与每日总配额保护） |
| `/api/metrics` | `GET`, `POST` | 访客入馆前测 vs 殿试后测匿名学习成效聚合统计 |
| `/api/health` | `GET` | 后端微服务健康探针（检测 Blobs 存储、AI Gateway 状态与接口延迟） |

---

## 四、本地开发、自动化测试与构建

```bash
# 1. 安装依赖
npm ci

# 2. 运行 Vitest 核心算法与工程完整性测试
npm test

# 3. TypeScript 严格类型检查 + Vite 生产构建（0 Error / 0 Warning）
npm run build

# 4. 本地预览
npm run preview
```

- **代码质量**：TypeScript `strict: true`，零 `any`、零 `@ts-ignore`，路由级懒加载（各展馆单包约 `2.8–8.4 KB gzip`，主包 `~129 KB gzip`）。
- **自动化测试**：通过 GitHub Actions CI（[ci.yml](.github/workflows/ci.yml)）自动校验 FGSM 数值梯度误差（`< 1e-5`）、PGD $L_\infty$ 约束、Kirchenbauer 水印 z-score、Shumailov GMM 确定性、Okapi BM25 Top-3 命中率（`≥ 85%`）、100 题抗长度偏差、CSV 审计引擎与前后测计算。

---

## 五、教学简化与诚实边界声明（Auditability & Limitations）

作为一座倡导**“验证而非盲信”**的博物馆，我们主动在各展馆「本展的简化与局限」折叠栏与本文档中公开教学建模边界：
1. **TLLM（00 号裸机 / M5 水印）**：为浏览器内 4 阶字符级 n-gram 语言模型（带 stupid backoff 系数 0.4），用于白箱直观演示概率分布与绿名单统计检验，不代表十亿参数 Transformer 的完整语义能力。
2. **M7 对抗样本引擎**：采用在 8×8 手写数字集上训练的单层 Softmax 线性分类器，完整实现精确交叉熵解析梯度、FGSM 与多步投影 PGD（非大型 ResNet）。
3. **M12 模型坍塌引擎**：基于 Shumailov et al. (Nature 2024) 思路实现真实蒙特卡洛抽样与 GMM EM 递归拟合，为在 15 代内直观展示尾部坍塌引入了显式标注的演示加速偏置项。
4. **M4 越狱攻防默认模式**：离线默认模式为多维规则教学引擎（口令经运行时编码与 FNV-1a 哈希校验，无明文硬编码），可一键切换至「🌐 真实 LLM 红队实战」体验真实大模型安全对齐。
5. **访客名牌与考场离线权衡**：首页“入场登记”为纯本地免密码访客昵称牌（存于 `localStorage`，用于全馆名牌与榜单署名，非密码鉴权账号体系）；为确保 100% 断网可考与即时解析，考题解析保留在客户端，服务端 `/api/leaderboard` 仅作答复核与耗时合理性校验（防止直接伪造分数接口）。
6. **国际化范围**：导航框架与界面壳层支持中英切换，展馆深度策展正文与科举题库以简体中文为主。
