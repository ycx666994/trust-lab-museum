import type { Config, Context } from '@netlify/functions';
import {
  parsePredictionCsv,
  runIndustrialAudit,
  type PredictionRow,
} from '../../src/engines/csvAuditEngine.ts';
import { checkPersistentRateLimit } from './_rateLimit.mts';

function jsonResp(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data, null, 2), {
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

export default async (req: Request, context: Context): Promise<Response> => {
  if (req.method === 'OPTIONS') return jsonResp({ ok: true }, 204);

  if (req.method === 'GET') {
    return jsonResp({
      service: 'Trust Lab MLOps Headless Compliance Audit API',
      version: '2.23.0',
      usage: {
        endpoint: 'POST /api/audit',
        strictMode: 'POST /api/audit?strict=1 (returns HTTP 422 when verdict === FAIL)',
        contentTypes: ['text/csv', 'application/json'],
        jsonBodyExample: {
          datasetName: 'credit_risk_v2',
          csv: 'prob,label,group\n0.92,1,A\n0.88,1,A\n0.15,0,B\n0.12,0,B\n0.75,1,B',
        },
      },
    });
  }

  if (req.method !== 'POST') {
    return jsonResp({ error: 'Method not allowed' }, 405);
  }

  const ip = context.ip || req.headers.get('x-forwarded-for') || 'unknown';
  const rl = await checkPersistentRateLimit({
    scope: 'audit',
    ip,
    perIpLimit: 60,
    perIpWindow: 'hour',
    globalDailyLimit: 1000,
  });
  if (!rl.allowed) {
    return jsonResp({ error: rl.reason }, 429);
  }

  const url = new URL(req.url);
  const strict = url.searchParams.get('strict') === '1' || url.searchParams.get('strict') === 'true';
  const contentType = (req.headers.get('content-type') || '').toLowerCase();

  let datasetName = 'ci_pipeline_dataset';
  let rows: PredictionRow[] = [];
  let skipped = 0;

  try {
    if (contentType.includes('text/csv') || contentType.includes('text/plain')) {
      const csvText = await req.text();
      if (csvText.length > 1_500_000) {
        return jsonResp({ error: 'Payload too large (max 1.5MB CSV)' }, 413);
      }
      datasetName = (url.searchParams.get('name') || 'ci_csv_upload').slice(0, 64);
      const parsed = parsePredictionCsv(csvText);
      if (parsed.error) return jsonResp({ error: parsed.error }, 400);
      rows = parsed.rows;
      skipped = parsed.skipped;
    } else {
      const body = (await req.json()) as {
        datasetName?: string;
        csv?: string;
        rows?: { prob: number; label: number; group?: string }[];
      };
      datasetName = String(body.datasetName || 'ci_json_dataset').trim().slice(0, 64);

      if (typeof body.csv === 'string' && body.csv.trim().length > 0) {
        const parsed = parsePredictionCsv(body.csv);
        if (parsed.error) return jsonResp({ error: parsed.error }, 400);
        rows = parsed.rows;
        skipped = parsed.skipped;
      } else if (Array.isArray(body.rows)) {
        for (const item of body.rows.slice(0, 50000)) {
          const p = Number(item.prob);
          const y = Number(item.label);
          if (!Number.isFinite(p) || p < 0 || p > 1 || (y !== 0 && y !== 1)) {
            skipped++;
            continue;
          }
          rows.push({
            prob: p,
            label: y as 0 | 1,
            group: item.group ? String(item.group).slice(0, 40) : undefined,
          });
        }
        if (rows.length < 5) {
          return jsonResp({ error: 'Need at least 5 valid rows with prob in [0,1] and label in {0,1}.' }, 400);
        }
      } else {
        return jsonResp({ error: 'Provide either text/csv body or JSON with { csv } or { rows }.' }, 400);
      }
    }

    const report = runIndustrialAudit(rows, datasetName, skipped);
    const httpStatus = strict && report.verdict === 'FAIL' ? 422 : 200;

    return jsonResp(
      {
        ok: report.verdict !== 'FAIL',
        strictMode: strict,
        report,
      },
      httpStatus
    );
  } catch (err) {
    return jsonResp({ error: 'Invalid request payload', detail: String(err) }, 400);
  }
};

export const config: Config = {
  path: '/api/audit',
};
