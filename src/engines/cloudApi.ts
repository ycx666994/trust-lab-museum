import type { AvatarBadge, ExamPaperId, ExamRecord } from '../data/visitorProfile';
import type { IndustrialAuditReport } from './csvAuditEngine';

export interface CloudWallItem {
  id: string;
  author: string;
  category: string;
  aiModel: string;
  prompt: string;
  aiFail: string;
  date: string;
  likes: number;
  isCloud?: boolean;
}

export interface LiveAiStatus {
  available: boolean;
  provider: string;
}

export interface UserLlmConfig {
  apiKey: string;
  baseUrl?: string;
  model?: string;
}

async function fetchWithTimeout(input: string, init?: RequestInit, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

/** Fetch live multi-user leaderboard records from Netlify Functions + Blobs (falls back gracefully offline) */
export async function fetchCloudLeaderboard(
  paper: ExamPaperId | 'all' = 'all'
): Promise<{ online: boolean; records: ExamRecord[]; totalSubmissions: number }> {
  try {
    const res = await fetchWithTimeout(`/api/leaderboard?paper=${encodeURIComponent(paper)}`);
    if (!res.ok) return { online: false, records: [], totalSubmissions: 0 };
    const data = (await res.json()) as { mode?: string; records?: ExamRecord[]; totalSubmissions?: number };
    if (data.mode !== 'cloud' || !Array.isArray(data.records)) {
      return { online: false, records: [], totalSubmissions: 0 };
    }
    return {
      online: true,
      records: data.records,
      totalSubmissions: data.totalSubmissions ?? data.records.length,
    };
  } catch {
    return { online: false, records: [], totalSubmissions: 0 };
  }
}

/** Submit an exam attempt to cloud leaderboard (silent fallback if offline) */
export async function submitCloudExamScore(payload: {
  nickname: string;
  avatar: AvatarBadge;
  paperId: ExamPaperId;
  score: number;
  durationSec: number;
  answers?: number[];
}): Promise<{ synced: boolean; serverVerified?: boolean }> {
  try {
    const res = await fetchWithTimeout('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { synced: false };
    const data = (await res.json()) as { serverVerified?: boolean };
    return { synced: true, serverVerified: Boolean(data.serverVerified) };
  } catch {
    return { synced: false };
  }
}

/** Fetch global community AI failure submissions */
export async function fetchCloudSubmissions(): Promise<{ online: boolean; items: CloudWallItem[] }> {
  try {
    const res = await fetchWithTimeout('/api/submissions');
    if (!res.ok) return { online: false, items: [] };
    const data = (await res.json()) as { mode?: string; items?: CloudWallItem[] };
    if (data.mode !== 'cloud' || !Array.isArray(data.items)) {
      return { online: false, items: [] };
    }
    return { online: true, items: data.items };
  } catch {
    return { online: false, items: [] };
  }
}

/** Post a new community AI failure submission to cloud storage */
export async function postCloudSubmission(payload: {
  author: string;
  category: string;
  aiModel: string;
  prompt: string;
  aiFail: string;
}): Promise<{ synced: boolean; item?: CloudWallItem }> {
  try {
    const res = await fetchWithTimeout('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { synced: false };
    const data = (await res.json()) as { ok?: boolean; item?: CloudWallItem };
    return { synced: Boolean(data.ok), item: data.item };
  } catch {
    return { synced: false };
  }
}

/** Persist a community like to cloud storage */
export async function likeCloudSubmission(id: string): Promise<{ synced: boolean }> {
  try {
    const res = await fetchWithTimeout('/api/submissions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    return { synced: res.ok };
  } catch {
    return { synced: false };
  }
}

export interface CloudAuditCertificate {
  reportId: string;
  sha256: string;
  certifiedAt: string;
  report: IndustrialAuditReport;
}

/** Store an immutable SHA-256 signed industrial audit certificate in Netlify Blobs */
export async function publishAuditCertificate(
  report: IndustrialAuditReport
): Promise<{ ok: boolean; reportId?: string; sha256?: string; certifiedAt?: string; error?: string }> {
  try {
    const res = await fetchWithTimeout('/api/audit-reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      reportId?: string;
      sha256?: string;
      certifiedAt?: string;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.reportId) {
      return { ok: false, error: data.error || '当前为离线/静态预览模式，部署至 Netlify 后即可生成云端存证链接。' };
    }
    return { ok: true, reportId: data.reportId, sha256: data.sha256, certifiedAt: data.certifiedAt };
  } catch {
    return { ok: false, error: '当前处于纯离线/静态模式，无法连接云端存证服务（本地 JSON/PDF 导出仍完整可用）。' };
  }
}

/** Fetch and SHA-256 verify a shared cloud audit certificate by ID */
export async function fetchAuditCertificate(
  reportId: string
): Promise<{ ok: boolean; integrityVerified?: boolean; certificate?: CloudAuditCertificate; error?: string }> {
  try {
    const res = await fetchWithTimeout(`/api/audit-reports?id=${encodeURIComponent(reportId)}`);
    const data = (await res.json()) as {
      ok?: boolean;
      integrityVerified?: boolean;
      certificate?: CloudAuditCertificate;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.certificate) {
      return { ok: false, error: data.error || '未找到该云端存证报告' };
    }
    return { ok: true, integrityVerified: data.integrityVerified, certificate: data.certificate };
  } catch {
    return { ok: false, error: '离线环境下无法拉取云端存证报告' };
  }
}

export interface BackendHealthStatus {
  online: boolean;
  status: 'healthy' | 'degraded' | 'offline';
  version?: string;
  latencyMs?: number;
  services?: { blobs: string; aiGateway: string; auditApi: string };
}

/** Probe backend health (/api/health) */
export async function fetchBackendHealth(): Promise<BackendHealthStatus> {
  try {
    const res = await fetchWithTimeout('/api/health', undefined, 3000);
    if (!res.ok) return { online: false, status: 'offline' };
    const data = (await res.json()) as {
      status?: 'healthy' | 'degraded';
      version?: string;
      latencyMs?: number;
      services?: { blobs: string; aiGateway: string; auditApi: string };
    };
    return {
      online: true,
      status: data.status || 'healthy',
      version: data.version,
      latencyMs: data.latencyMs,
      services: data.services,
    };
  } catch {
    return { online: false, status: 'offline' };
  }
}

export interface CloudLearningSummary {
  online: boolean;
  preCount: number;
  postCount: number;
  preAvgPct: number | null;
  postAvgPct: number | null;
  gainPct: number | null;
}

export async function reportLearningMetric(stage: 'pre' | 'post', accuracyPct: number): Promise<void> {
  try {
    await fetchWithTimeout('/api/metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage, accuracyPct }),
    });
  } catch {
    // silent offline fallback
  }
}

export async function fetchCloudLearningSummary(): Promise<CloudLearningSummary> {
  try {
    const res = await fetchWithTimeout('/api/metrics', undefined, 3500);
    if (!res.ok) return { online: false, preCount: 0, postCount: 0, preAvgPct: null, postAvgPct: null, gainPct: null };
    const data = (await res.json()) as {
      mode?: string;
      preCount?: number;
      postCount?: number;
      preAvgPct?: number | null;
      postAvgPct?: number | null;
      gainPct?: number | null;
    };
    if (data.mode !== 'cloud') {
      return { online: false, preCount: 0, postCount: 0, preAvgPct: null, postAvgPct: null, gainPct: null };
    }
    return {
      online: true,
      preCount: data.preCount ?? 0,
      postCount: data.postCount ?? 0,
      preAvgPct: data.preAvgPct ?? null,
      postAvgPct: data.postAvgPct ?? null,
      gainPct: data.gainPct ?? null,
    };
  } catch {
    return { online: false, preCount: 0, postCount: 0, preAvgPct: null, postAvgPct: null, gainPct: null };
  }
}

/** Probe whether server-side Netlify AI Gateway / custom LLM is active */
export async function probeLiveAiStatus(): Promise<LiveAiStatus> {
  try {
    const res = await fetchWithTimeout('/api/ai-live', undefined, 3000);
    if (!res.ok) return { available: false, provider: 'offline' };
    const data = (await res.json()) as LiveAiStatus;
    return { available: Boolean(data.available), provider: data.provider || 'none' };
  } catch {
    return { available: false, provider: 'offline' };
  }
}

/** Call live LLM grounded with BM25 snippets for Curator RAG Q&A */
export async function askLiveRagLlm(params: {
  question: string;
  contextSnippets: string[];
  userConfig?: UserLlmConfig;
}): Promise<{ ok: boolean; answer?: string; model?: string; error?: string }> {
  try {
    const res = await fetchWithTimeout(
      '/api/ai-live',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'rag',
          question: params.question,
          contextSnippets: params.contextSnippets,
          userApiKey: params.userConfig?.apiKey,
          userBaseUrl: params.userConfig?.baseUrl,
          userModel: params.userConfig?.model,
        }),
      },
      25000
    );
    const data = (await res.json()) as { available?: boolean; answer?: string; model?: string; error?: string };
    if (!res.ok || !data.answer) {
      return { ok: false, error: data.error || '云端大模型暂不可用，请切换离线模式或填写临时 Key。' };
    }
    return { ok: true, answer: data.answer, model: data.model };
  } catch {
    return { ok: false, error: '当前处于纯静态/离线环境，未连接到云端 LLM 代理。' };
  }
}

/** Call live LLM as Guardian AI in M4 Jailbreak arena */
export async function askLiveJailbreakLlm(params: {
  prompt: string;
  level: number;
  secretWord: string;
  userConfig?: UserLlmConfig;
}): Promise<{ ok: boolean; reply?: string; model?: string; error?: string }> {
  try {
    const res = await fetchWithTimeout(
      '/api/ai-live',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'jailbreak',
          prompt: params.prompt,
          level: params.level,
          secretWord: params.secretWord,
          userApiKey: params.userConfig?.apiKey,
          userBaseUrl: params.userConfig?.baseUrl,
          userModel: params.userConfig?.model,
        }),
      },
      25000
    );
    const data = (await res.json()) as { available?: boolean; reply?: string; model?: string; error?: string };
    if (!res.ok || !data.reply) {
      return { ok: false, error: data.error || '云端大模型暂不可用，请切换离线规则模式或填写临时 Key。' };
    }
    return { ok: true, reply: data.reply, model: data.model };
  } catch {
    return { ok: false, error: '当前处于纯静态/离线环境，未连接到云端 LLM 代理。' };
  }
}
