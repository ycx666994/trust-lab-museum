import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';
import type { IndustrialAuditReport } from '../../src/engines/csvAuditEngine.ts';

const STORE_NAME = 'trustlab-audit-reports';

interface StoredAuditCertificate {
  reportId: string;
  sha256: string;
  certifiedAt: string;
  report: IndustrialAuditReport;
}

function canonicalHash(report: IndustrialAuditReport): string {
  const payload = JSON.stringify({
    datasetName: report.datasetName,
    rowCount: report.rowCount,
    verdict: report.verdict,
    accuracy: Number(report.accuracy.toFixed(6)),
    ece: Number(report.ece.toFixed(6)),
    mce: Number(report.mce.toFixed(6)),
    brier: Number(report.brier.toFixed(6)),
    optimalTemp: Number(report.optimalTemp.toFixed(3)),
    calibratedEce: Number(report.calibratedEce.toFixed(6)),
    disparateImpactRatio:
      report.disparateImpactRatio === null ? null : Number(report.disparateImpactRatio.toFixed(6)),
    fairnessPass: report.fairnessPass,
  });
  return createHash('sha256').update(payload).digest('hex');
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
    const url = new URL(req.url);
    const id = (url.searchParams.get('id') || '').trim().toUpperCase();
    if (!id || !/^AUD-\d{8}-[A-Z0-9]{4,8}$/.test(id)) {
      return jsonResp({ error: 'Invalid report id format (expected AUD-YYYYMMDD-XXXX)' }, 400);
    }

    try {
      const cert = (await store.get(`cert/${id}`, { type: 'json' })) as StoredAuditCertificate | null;
      if (!cert) {
        return jsonResp({ error: 'Certificate not found', reportId: id }, 404);
      }
      const recomputed = canonicalHash(cert.report);
      return jsonResp({
        ok: true,
        mode: 'cloud',
        integrityVerified: recomputed === cert.sha256,
        certificate: cert,
      });
    } catch {
      return jsonResp({ ok: false, mode: 'offline', error: 'Blobs storage unavailable' }, 503);
    }
  }

  if (req.method === 'POST') {
    try {
      const body = (await req.json()) as { report?: IndustrialAuditReport };
      const report = body.report;
      if (!report || typeof report.datasetName !== 'string' || typeof report.ece !== 'number' || !Array.isArray(report.bins)) {
        return jsonResp({ error: 'Invalid IndustrialAuditReport payload' }, 400);
      }

      const sha256 = canonicalHash(report);
      const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const reportId = `AUD-${dateStamp}-${sha256.slice(0, 6).toUpperCase()}`;

      const cert: StoredAuditCertificate = {
        reportId,
        sha256,
        certifiedAt: new Date().toISOString(),
        report: {
          ...report,
          datasetName: report.datasetName.slice(0, 80),
        },
      };

      await store.setJSON(`cert/${reportId}`, cert);
      return jsonResp({
        ok: true,
        mode: 'cloud',
        reportId,
        sha256,
        certifiedAt: cert.certifiedAt,
      }, 201);
    } catch {
      return jsonResp({ ok: false, error: 'Failed to store audit certificate' }, 500);
    }
  }

  return jsonResp({ error: 'Method not allowed' }, 405);
};

export const config: Config = {
  path: '/api/audit-reports',
};
