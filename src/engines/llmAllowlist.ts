/**
 * Strict HTTPS Allowlist for Optional User-Supplied OpenAI-Compatible LLM Endpoints.
 * Prevents SSRF (Server-Side Request Forgery) by rejecting arbitrary hosts, private IPs,
 * non-HTTPS protocols, credentials-in-URL, and non-standard ports.
 */

export interface AllowedLlmProvider {
  id: string;
  label: string;
  baseUrl: string;
  defaultModel: string;
}

export const ALLOWED_LLM_PROVIDERS: AllowedLlmProvider[] = [
  {
    id: 'openai',
    label: 'OpenAI 官方 (api.openai.com)',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
  },
  {
    id: 'deepseek',
    label: 'DeepSeek 官方 (api.deepseek.com)',
    baseUrl: 'https://api.deepseek.com',
    defaultModel: 'deepseek-chat',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter (openrouter.ai)',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'openai/gpt-4o-mini',
  },
  {
    id: 'gemini',
    label: 'Google Gemini (generativelanguage.googleapis.com)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.0-flash',
  },
];

const ALLOWED_EXACT_URLS = new Set(ALLOWED_LLM_PROVIDERS.map((p) => p.baseUrl));

export function validateAllowedBaseUrl(raw?: string): { ok: true; baseUrl?: string } | { ok: false; error: string } {
  if (!raw || !raw.trim()) {
    return { ok: true, baseUrl: undefined };
  }
  const normalized = raw.trim().replace(/\/+$/, '');
  try {
    const u = new URL(normalized);
    if (u.protocol !== 'https:') {
      return { ok: false, error: '仅允许受信任的 HTTPS 官方接口地址（已拦截非 HTTPS 请求）' };
    }
    if (u.username || u.password || u.port) {
      return { ok: false, error: '不允许包含自定义端口或 URL 凭据' };
    }
    if (!ALLOWED_EXACT_URLS.has(normalized)) {
      return {
        ok: false,
        error: '为防范 SSRF，自定义 Base URL 仅支持官方白名单（OpenAI / DeepSeek / OpenRouter / Gemini）',
      };
    }
    return { ok: true, baseUrl: normalized };
  } catch {
    return { ok: false, error: '无效的 Base URL 格式' };
  }
}
