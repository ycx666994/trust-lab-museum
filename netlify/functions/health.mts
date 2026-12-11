import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';

export default async (_req: Request, _context: Context): Promise<Response> => {
  const started = Date.now();
  let blobsOk = false;

  try {
    const store = getStore({ name: 'trustlab-leaderboard', consistency: 'strong' });
    await store.list({ prefix: 'rec/', directories: false });
    blobsOk = true;
  } catch {
    blobsOk = false;
  }

  const hasGateway = Boolean(process.env.OPENAI_API_KEY || process.env.CUSTOM_LLM_API_KEY);
  const aiProvider = process.env.CUSTOM_LLM_API_KEY
    ? 'custom-openai-compatible'
    : process.env.OPENAI_API_KEY
    ? 'netlify-ai-gateway'
    : 'none';

  return new Response(
    JSON.stringify({
      status: blobsOk ? 'healthy' : 'degraded',
      service: 'trust-lab-museum-backend',
      version: '2.22.0',
      latencyMs: Date.now() - started,
      timestamp: new Date().toISOString(),
      services: {
        blobs: blobsOk ? 'online' : 'offline',
        aiGateway: hasGateway ? aiProvider : 'standby',
        auditApi: 'online',
      },
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-store',
      },
    }
  );
};

export const config: Config = {
  path: '/api/health',
};
