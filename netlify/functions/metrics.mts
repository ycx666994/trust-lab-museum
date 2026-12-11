import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';

const STORE_NAME = 'trustlab-learning-metrics';

interface MetricSample {
  id: string;
  stage: 'pre' | 'post';
  accuracyPct: number; // 0..100
  createdAt: string;
}

function jsonResp(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store',
    },
  });
}

export default async (req: Request, _context: Context): Promise<Response> => {
  if (req.method === 'OPTIONS') return jsonResp({ ok: true }, 204);

  const store = getStore({ name: STORE_NAME, consistency: 'strong' });

  if (req.method === 'GET') {
    try {
      const { blobs } = await store.list({ prefix: 'm/' });
      const recent = blobs.slice(-200);
      const samples = (
        await Promise.all(
          recent.map(async (b) => {
            try {
              return (await store.get(b.key, { type: 'json' })) as MetricSample | null;
            } catch {
              return null;
            }
          })
        )
      ).filter((x): x is MetricSample => x !== null);

      const pre = samples.filter((s) => s.stage === 'pre');
      const post = samples.filter((s) => s.stage === 'post');
      const preAvg = pre.length > 0 ? pre.reduce((a, b) => a + b.accuracyPct, 0) / pre.length : null;
      const postAvg = post.length > 0 ? post.reduce((a, b) => a + b.accuracyPct, 0) / post.length : null;

      return jsonResp({
        mode: 'cloud',
        preCount: pre.length,
        postCount: post.length,
        preAvgPct: preAvg !== null ? Number(preAvg.toFixed(1)) : null,
        postAvgPct: postAvg !== null ? Number(postAvg.toFixed(1)) : null,
        gainPct: preAvg !== null && postAvg !== null ? Number((postAvg - preAvg).toFixed(1)) : null,
      });
    } catch {
      return jsonResp({ mode: 'offline', preCount: 0, postCount: 0, preAvgPct: null, postAvgPct: null, gainPct: null });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = (await req.json()) as { stage?: string; accuracyPct?: number };
      const stage = body.stage === 'pre' ? 'pre' : body.stage === 'post' ? 'post' : null;
      const pct = Number(body.accuracyPct);
      if (!stage || !Number.isFinite(pct) || pct < 0 || pct > 100) {
        return jsonResp({ error: 'Invalid stage or accuracyPct (0..100)' }, 400);
      }
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const sample: MetricSample = {
        id,
        stage,
        accuracyPct: Math.round(pct),
        createdAt: new Date().toISOString(),
      };
      await store.setJSON(`m/${id}`, sample);
      return jsonResp({ ok: true, id }, 201);
    } catch {
      return jsonResp({ error: 'Invalid JSON payload' }, 400);
    }
  }

  return jsonResp({ error: 'Method not allowed' }, 405);
};

export const config: Config = {
  path: '/api/metrics',
};
