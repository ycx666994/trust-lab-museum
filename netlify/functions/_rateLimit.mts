import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';

const STORE_NAME = 'trustlab-ratelimit';

function hashIp(ip: string): string {
  return createHash('sha256').update(`trustlab_rl_v1:${ip}`).digest('hex').slice(0, 16);
}

function timeBucket(windowType: 'minute' | 'hour' | 'day'): string {
  const iso = new Date().toISOString(); // YYYY-MM-DDTHH:MM:SS.sssZ
  if (windowType === 'minute') return iso.slice(0, 16).replace(/[-:T]/g, '');
  if (windowType === 'hour') return iso.slice(0, 13).replace(/[-T]/g, '');
  return iso.slice(0, 10).replace(/-/g, '');
}

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  limit: number;
  reason?: string;
}

/**
 * Persistent Serverless rate limiter backed by Netlify Blobs.
 * Uses immutable per-hit keys (`<scope>/<bucket>/<ts>_<rand>`) so concurrent
 * isolates never suffer read-modify-write races and never leak isolate memory.
 */
export async function checkPersistentRateLimit(params: {
  scope: string;
  ip: string;
  perIpLimit: number;
  perIpWindow: 'minute' | 'hour';
  globalDailyLimit?: number;
  skipGlobalQuota?: boolean;
}): Promise<RateLimitResult> {
  try {
    const store = getStore({ name: STORE_NAME, consistency: 'strong' });
    const ipHash = hashIp(params.ip || 'unknown');
    const ipBucket = timeBucket(params.perIpWindow);
    const ipPrefix = `ip/${params.scope}/${ipBucket}/${ipHash}/`;

    const { blobs: ipHits } = await store.list({ prefix: ipPrefix });
    if (ipHits.length >= params.perIpLimit) {
      return {
        allowed: false,
        count: ipHits.length,
        limit: params.perIpLimit,
        reason: `当前 IP 请求过于频繁（${params.perIpWindow === 'minute' ? '每分钟' : '每小时'}上限 ${params.perIpLimit} 次），请稍后再试或使用离线模式。`,
      };
    }

    let dayPrefix: string | null = null;
    if (params.globalDailyLimit && !params.skipGlobalQuota) {
      const dayBucket = timeBucket('day');
      dayPrefix = `global/${params.scope}/${dayBucket}/`;
      const { blobs: globalHits } = await store.list({ prefix: dayPrefix });
      if (globalHits.length >= params.globalDailyLimit) {
        return {
          allowed: false,
          count: globalHits.length,
          limit: params.globalDailyLimit,
          reason: `今日全馆云端配额已达上限（${params.globalDailyLimit} 次/日），已为您自动保留 100% 离线模式。`,
        };
      }
    }

    const hitId = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const writes: Promise<unknown>[] = [store.set(`${ipPrefix}${hitId}`, '1')];
    if (dayPrefix) {
      writes.push(store.set(`${dayPrefix}${hitId}`, '1'));
    }
    await Promise.all(writes);

    return { allowed: true, count: ipHits.length + 1, limit: params.perIpLimit };
  } catch {
    // If Blobs is unavailable in a local dev environment, fail open gracefully
    return { allowed: true, count: 0, limit: params.perIpLimit };
  }
}
