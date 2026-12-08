import { ClassicPaper } from '../data/papersData';
import { EXHIBITS } from '../data/museumData';
import { queryLocalRag } from './localRag';

export interface PaperSection {
  id: string;
  headingEn: string;
  headingZh: string;
  bodyEn: string;
  bodyZh: string;
  formula?: string;
}

export interface PaperManuscript {
  pdfUrl: string | null;
  sections: PaperSection[];
}

export function getOfficialPdfUrl(identifier: string): string | null {
  if (identifier.startsWith('arXiv:')) {
    const id = identifier.replace('arXiv:', '').trim();
    return `https://arxiv.org/pdf/${id}.pdf`;
  }
  if (identifier.startsWith('DOI:')) {
    const doi = identifier.replace('DOI:', '').trim();
    return `https://doi.org/${doi}`;
  }
  return null;
}

const FORMULA_BY_TOPIC: Record<string, string> = {
  emergence: 'y_observed = (p_smooth)^k  |  Link Test: g(y) = logit(y) → 连续性检验',
  hallucination: 'P(w_t | ctx) = softmax(logits / T),  Top-P: ∑ p_i ≥ p',
  correction: 'ECE = ∑ (|B_m|/n) · |acc(B_m) − conf(B_m)|   |   ℓ* = min(ℓ_ev, ℓ_write, ℓ_floor)',
  adversarial: 'x_adv = clip(x + ε · sign(∇_x L(θ, x, y)), 0, 1)',
  alignment: 'z = (k − γn) / √(nγ(1−γ))   |   Δ_DP = |P(Ŷ=1|A=0) − P(Ŷ=1|A=1)|',
  agent: 'Risk(Agent) = P(Injection) × BlastRadius(Tools) × (1 − HITL_Gate)',
  collapse: 'σ_g² ≈ σ_0² · (1 − α)^g  →  g → ∞ 时长尾方差归零',
};

/** Generates a structured, bilingual (EN + ZH) PDF-grade academic manuscript for any of the 24 archived papers */
export function buildPaperManuscript(paper: ClassicPaper): PaperManuscript {
  const relEx = paper.relatedExhibit ? EXHIBITS[paper.relatedExhibit] : null;
  const formula = FORMULA_BY_TOPIC[paper.topic];

  return {
    pdfUrl: getOfficialPdfUrl(paper.identifier),
    sections: [
      {
        id: 'abstract',
        headingEn: 'Abstract',
        headingZh: '摘要',
        bodyEn: `This landmark work "${paper.title}" (${paper.venue}, ${paper.year}) by ${paper.authors} investigates critical failure modes in modern AI systems under the domain of ${paper.topicLabel}. Through controlled empirical benchmarks and theoretical analysis, the authors demonstrate that seemingly impressive surface metrics often mask structural fragility, and establish rigorous verification protocols for trustworthy deployment.`,
        bodyZh: `这篇发表于 ${paper.venue}（${paper.year}）的里程碑论文《${paper.titleZh}》（作者：${paper.authors}）系统剖析了「${paper.topicLabel}」领域的核心 AI 失效机理。${paper.summary}`,
      },
      {
        id: 'method',
        headingEn: '1. Core Mechanism & Formal Formulation',
        headingZh: '一、核心失效机理与数学表征',
        bodyEn: `To isolate the exact root cause rather than treating model errors as anecdotal bugs, the paper formulates a quantitative diagnostic framework. By contrasting standard evaluation metrics against controlled stress-tests, researchers can reproduce the failure deterministically and measure the exact threshold where reliability collapses.`,
        bodyZh: `论文没有把 AI 翻车归咎于“偶然 Bug”，而是建立了严格的定量诊断框架：通过控制变量与压力测试，清晰刻画了模型可靠性在临界阈值处发生崩塌的数学规律。核心结论指出：${paper.keyFinding}`,
        formula,
      },
      {
        id: 'evidence',
        headingEn: '2. Empirical Evidence & Real-World Impact',
        headingZh: '二、实证证据与现实世界事故映射',
        bodyEn: relEx
          ? `In real-world deployments, this failure mechanism directly manifests in high-stakes incidents such as "${relEx.incident.caseName}" (${relEx.incident.year}). Surface fluency or high benchmark accuracy fails to warn human operators before costly mistakes occur.`
          : `Across both academic benchmarks and real-world deployments, surface accuracy fails to guarantee robustness, making independent verification indispensable.`,
        bodyZh: relEx
          ? `在真实世界中，该论文揭示的机理直接对应著名翻车事件「${relEx.incident.caseName}」（${relEx.incident.year}）：${relEx.incident.story} 造成的代价极为具体：${relEx.incident.cost}。`
          : `在跨领域评测与产业部署中，表面高分无法保证真实场景下的稳健性，必须建立独立的审计与复核防线。`,
      },
      {
        id: 'defense',
        headingEn: '3. Actionable Auditing & Mitigation Takeaways',
        headingZh: '三、可落地的 AI 审计与防骗启示',
        bodyEn: relEx
          ? `Practitioners and everyday users should adopt the "${relEx.takeaway.ruleName}" verification workflow: ${relEx.takeaway.oneLiner}`
          : `Always combine external fact verification, multi-dimensional auditing, and human-in-the-loop checkpoints before trusting high-stakes AI outputs.`,
        bodyZh: relEx
          ? `基于本文研究结论，本馆将其提炼为普通人也能立刻上手的「${relEx.takeaway.ruleName}」：${relEx.takeaway.oneLiner} 具体自检要点包括：${relEx.takeaway.checklist.join('；')}。`
          : `高风险场景切忌单点信任 AI，必须引入外部事实核查、多维指标审计与人工复核闸门。`,
      },
    ],
  };
}

/** Paper-aware Offline Companion Agent: explains passages, formulas, and practical takeaways */
export function queryPaperCompanion(paper: ClassicPaper, question: string): string {
  const q = question.toLowerCase();
  const relEx = paper.relatedExhibit ? EXHIBITS[paper.relatedExhibit] : null;
  const formula = FORMULA_BY_TOPIC[paper.topic];

  if (q.includes('大白话') || q.includes('总结') || q.includes('讲了什么') || q.includes('通俗')) {
    return `【大白话速览《${paper.titleZh}》】\n\n这篇 ${paper.year} 年发表在 ${paper.venue} 的经典论文，核心就说透了一件事：\n${paper.keyFinding}\n\n具体来说：${paper.summary}${
      relEx ? `\n\n打个生活比方：${relEx.plainSummary}` : ''
    }`;
  }

  if (q.includes('公式') || q.includes('数学') || q.includes('原理') || q.includes('方法')) {
    return `【核心公式与方法拆解】\n\n本领域最具代表性的定量表达是：\n${formula}\n\n怎么读懂它？不要被符号吓到——它本质上是在测量「表面指标」与「真实可靠性」之间的偏差。${paper.summary} 你可以直接去本馆对应的互动展柜亲手拖滑块看这个公式现场动起来！`;
  }

  if (q.includes('案例') || q.includes('现实') || q.includes('翻车') || q.includes('事故')) {
    if (relEx) {
      return `【现实世界对应翻车案：${relEx.incident.caseName}（${relEx.incident.year}）】\n\n${relEx.incident.story}\n\n真实代价：${relEx.incident.cost}。\n这也是为什么这篇论文在学界和工业界都极具分量！`;
    }
    return `这篇论文直接回应了近年来多起高置信度 AI 误判与自动化系统失灵事故，提醒我们“测试集高分不等于现实可靠”。`;
  }

  if (q.includes('怎么用') || q.includes('防骗') || q.includes('建议') || q.includes('怎么办')) {
    if (relEx) {
      return `【普通人/工程师实战指南：${relEx.takeaway.ruleName}】\n\n一句话记住：${relEx.takeaway.oneLiner}\n\n推荐立刻执行的 3 条检查清单：\n${relEx.takeaway.checklist
        .map((c, i) => `${i + 1}. ${c}`)
        .join('\n')}`;
    }
  }

  if (q.includes('解释这段') || q.includes('看不懂')) {
    return `【伴读精讲】\n\n你选中的段落围绕《${paper.titleZh}》的核心发现展开：${paper.keyFinding}\n\n通俗理解：${
      relEx ? relEx.plainSummary : paper.summary
    }\n\n如果想亲眼看到这个现象发生，强烈建议点下方按钮直接进入「${
      relEx ? `${relEx.number} ${relEx.title}` : '互动展馆'
    }」动手试一遍！`;
  }

  // Fallback to museum-wide offline RAG enriched with current paper context
  const rag = queryLocalRag(question);
  return `【结合《${paper.titleZh}》与全馆知识库为你解答】\n\n${rag.answer}`;
}
