import { EXHIBIT_LIST, ExhibitId } from '../data/museumData';
import { CLASSIC_PAPERS } from '../data/papersData';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { INFAMY_TOMBSTONES } from '../data/museum3Data';

export interface RagCitation {
  kind: 'exhibit' | 'paper' | 'glossary' | 'tombstone';
  title: string;
  code: string;
  snippet: string;
  exhibitId?: ExhibitId;
  paperId?: string;
}

export interface RagResponse {
  answer: string;
  citations: RagCitation[];
  suggestedQuestions: string[];
}

interface DocChunk {
  kind: RagCitation['kind'];
  title: string;
  code: string;
  body: string;
  snippet: string;
  exhibitId?: ExhibitId;
  paperId?: string;
}

interface IndexedDoc extends DocChunk {
  tf: Map<string, number>;
  dl: number;
}

interface Bm25Index {
  docs: IndexedDoc[];
  N: number;
  avgdl: number;
  df: Map<string, number>;
}

const BM25_K1 = 1.5;
const BM25_B = 0.75;

const SYNONYMS: Record<string, string[]> = {
  幻觉: ['胡说', '编造', '假判例', 'hallucination', '温度', 'temperature', '披萨', '胶水'],
  涌现: ['海市蜃楼', '相变', '尺子', 'emergence', 'mirage', '突然开窍', 'pelt', 'cusum'],
  地平线: ['认证', '切口', 'horizon', '传话', '长链路', '证明'],
  纠错: ['rag', '自省', '验证', '校准', 'self-correct', '查证', '防骗'],
  校准: ['自信', 'ece', 'brier', '医生', 'calibration', '95%', '百分比'],
  对抗: ['贴纸', 'fgsm', '噪声', '错觉', '视觉', '满月', 'adversarial'],
  水印: ['绿名单', 'z-score', '查重', '洗稿', 'watermark', '验钞机'],
  越狱: ['黑客', '奶奶', '护栏', 'jailbreak', 'base64', '保安'],
  agent: ['智能体', '越权', '提示注入', '删库', '转账', '邮件', 'hitl', '1美元'],
  偏见: ['歧视', '性别', '亚马逊', '招聘', '公平', 'bias', '代理特征'],
  坍塌: ['自噬', '吃自己', 'nature', '长耳兔', 'collapse', '二手', '合成数据'],
  伪造: ['换脸', 'deepfake', '诈骗', '手指', '声纹', '视频会议'],
  刷分: ['kpi', '古德哈特', 'goodhart', '扫地', '赛艇', '奖励劫持', '偷懒'],
};

let _index: Bm25Index | null = null;

function tokenize(text: string): string[] {
  const clean = text.toLowerCase().replace(/[^\u4e00-\u9fa5a-z0-9]+/g, ' ');
  const tokens: string[] = [];
  for (const seg of clean.split(/\s+/)) {
    if (!seg) continue;
    if (/^[a-z0-9]+$/.test(seg)) {
      if (seg.length >= 2) tokens.push(seg);
    } else {
      if (seg.length >= 2 && seg.length <= 6) tokens.push(seg);
      // Chinese overlapping bigrams for robust subword matching
      for (let i = 0; i < seg.length - 1; i++) {
        tokens.push(seg.slice(i, i + 2));
      }
    }
  }
  return tokens;
}

function buildIndex(): Bm25Index {
  if (_index) return _index;
  const raw: DocChunk[] = [];

  for (const ex of EXHIBIT_LIST) {
    raw.push({
      kind: 'exhibit',
      title: `展品 ${ex.number} · ${ex.title}`,
      code: `SPECIMEN ${ex.number}`,
      body: `${ex.title} ${ex.englishTitle} ${ex.subtitle} ${ex.hookQuestion} ${ex.plainSummary} ${ex.incident.headline} ${ex.incident.story} ${ex.takeaway.ruleName} ${ex.takeaway.oneLiner}`,
      snippet: `${ex.plainSummary} 推荐验真法：${ex.takeaway.oneLiner}`,
      exhibitId: ex.id,
    });
  }

  for (const p of CLASSIC_PAPERS) {
    raw.push({
      kind: 'paper',
      title: `${p.titleZh} (${p.year})`,
      code: `${p.code} · ${p.venue}`,
      body: `${p.title} ${p.titleZh} ${p.authors} ${p.venue} ${p.topicLabel} ${p.summary} ${p.keyFinding}`,
      snippet: `${p.summary} 核心结论：${p.keyFinding}`,
      exhibitId: p.relatedExhibit,
      paperId: p.id,
    });
  }

  for (const g of GLOSSARY_TERMS) {
    raw.push({
      kind: 'glossary',
      title: `词条：${g.term} (${g.english})`,
      code: `识词释义 · ${g.category}`,
      body: `${g.term} ${g.english} ${g.category} ${g.plainMetaphor} ${g.funnyExample}`,
      snippet: `${g.plainMetaphor} 例如：${g.funnyExample}`,
      exhibitId: g.relatedExhibit,
    });
  }

  for (const t of INFAMY_TOMBSTONES) {
    raw.push({
      kind: 'tombstone',
      title: `翻车档案：${t.emoji} ${t.title}`,
      code: `墓碑廊 · ${t.year}`,
      body: `${t.title} ${t.epitaph} ${t.story} ${t.lesson} ${t.categoryLabel}`,
      snippet: `${t.story} 教训：${t.lesson}`,
      exhibitId: t.relatedExhibit,
    });
  }

  const df = new Map<string, number>();
  let totalLen = 0;

  const docs: IndexedDoc[] = raw.map((ch) => {
    // Title boosted 2x in term frequency
    const tokens = [...tokenize(ch.title), ...tokenize(ch.title), ...tokenize(ch.body)];
    const tf = new Map<string, number>();
    for (const tok of tokens) {
      tf.set(tok, (tf.get(tok) ?? 0) + 1);
    }
    for (const uniqTok of tf.keys()) {
      df.set(uniqTok, (df.get(uniqTok) ?? 0) + 1);
    }
    totalLen += tokens.length;
    return { ...ch, tf, dl: Math.max(1, tokens.length) };
  });

  _index = {
    docs,
    N: docs.length,
    avgdl: docs.length > 0 ? totalLen / docs.length : 1,
    df,
  };
  return _index;
}

export function getBm25Stats(): { docCount: number; vocabSize: number; avgDocLength: number } {
  const idx = buildIndex();
  return {
    docCount: idx.N,
    vocabSize: idx.df.size,
    avgDocLength: Number(idx.avgdl.toFixed(1)),
  };
}

/** Offline Okapi BM25 + Chinese Bigram + Domain Synonym RAG Engine */
export function queryLocalRag(question: string): RagResponse {
  const idx = buildIndex();
  const qLower = question.toLowerCase().trim();
  const baseTokens = tokenize(qLower);

  // Build weighted query term map: original terms = 1.0, synonym expansions = 0.55
  const queryWeights = new Map<string, number>();
  for (const tok of baseTokens) {
    queryWeights.set(tok, 1.0);
  }
  for (const [k, vals] of Object.entries(SYNONYMS)) {
    if (qLower.includes(k) || vals.some((v) => qLower.includes(v))) {
      for (const syn of [k, ...vals]) {
        for (const synTok of tokenize(syn)) {
          if (!queryWeights.has(synTok)) {
            queryWeights.set(synTok, 0.55);
          }
        }
      }
    }
  }

  const scored = idx.docs.map((doc) => {
    let score = 0;
    for (const [term, weight] of queryWeights.entries()) {
      const freq = doc.tf.get(term) ?? 0;
      if (freq === 0) continue;
      const docFreq = idx.df.get(term) ?? 0;
      // Standard Okapi BM25 IDF with Lucene non-negative smoothing
      const idf = Math.log(1 + (idx.N - docFreq + 0.5) / (docFreq + 0.5));
      const tfNorm =
        (freq * (BM25_K1 + 1)) /
        (freq + BM25_K1 * (1 - BM25_B + BM25_B * (doc.dl / idx.avgdl)));
      score += weight * idf * tfNorm;
    }
    if (qLower.length >= 2) {
      if (doc.title.toLowerCase().includes(qLower)) score += 3.0;
      else if (doc.body.toLowerCase().includes(qLower)) score += 1.2;
    }
    return { ch: doc, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((s) => s.score > 0).slice(0, 3);

  if (top.length === 0) {
    return {
      answer:
        '我已用离线 Okapi BM25 检索全馆 12 座展馆、24 篇经典文献与 18 条识词释义，暂未找到完全匹配的词条。你可以试试问我关于「幻觉」「涌现」「AI 纠错」「Deepfake 换脸」「算法歧视」「失控 Agent」或「模型坍塌」的问题！',
      citations: [],
      suggestedQuestions: [
        '为什么说大模型“涌现”可能是海市蜃楼？',
        'AI 能不能在没有外部工具时自己纠错？',
        '什么是 Nature 2024 说的“模型坍塌”？',
        '怎么防 AI 换脸视频会议诈骗？',
      ],
    };
  }

  const primary = top[0].ch;
  const secondary = top[1]?.ch;

  let answer = `根据本馆馆藏资料（Okapi BM25 检索，命中 ${top.length} 条馆藏出处）：\n\n`;
  answer += `1. 【核心解答】（引自 ${primary.code}）：${primary.snippet}\n`;
  if (secondary) {
    answer += `\n2. 【延伸印证】（引自 ${secondary.code}）：${secondary.snippet}`;
  }
  answer += `\n\n💡 点击下方溯源引用卡片，可直接步入对应展馆亲手验证，或在《文献知见录》中查阅完整文献档案。`;

  return {
    answer,
    citations: top.map((t) => ({
      kind: t.ch.kind,
      title: t.ch.title,
      code: t.ch.code,
      snippet: t.ch.snippet,
      exhibitId: t.ch.exhibitId,
      paperId: t.ch.paperId,
    })),
    suggestedQuestions: [
      '什么是“认证地平线”？为什么测试通过不等于永远可靠？',
      '删掉简历里的性别栏，为什么 AI 还是会歧视？',
      '怎么防止办公 AI Agent 被邮件劫持删库？',
      '什么是绿名单水印 z-score？',
    ],
  };
}
