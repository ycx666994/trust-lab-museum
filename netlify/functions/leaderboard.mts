import type { Config, Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { EXAM_PAPERS } from '../../src/data/examBankData.ts';
import { checkPersistentRateLimit } from './_rateLimit.mts';

interface CloudExamRecord {
  id: string;
  nickname: string;
  avatar: string;
  paperId: string;
  score: number;
  durationSec: number;
  date: string;
  isCloud: true;
  serverVerified?: boolean;
}

const VALID_AVATARS = new Set(['🔍', '🦊', '📜', '⚖️', '🏮', '🛡️']);
const PAPER_MAP = new Map(EXAM_PAPERS.map((p) => [p.id, p]));

export default async (req: Request, context: Context) => {
  const store = getStore('trustlab-leaderboard');

  if (req.method === 'GET') {
    try {
      const url = new URL(req.url);
      const paperFilter = url.searchParams.get('paper') || 'all';

      const { blobs } = await store.list({ prefix: 'rec/' });
      const sorted = [...blobs].sort((a, b) => a.key.localeCompare(b.key));
      const recent = sorted.slice(-150);
      const loaded = await Promise.all(
        recent.map(async (b) => {
          try {
            return (await store.get(b.key, { type: 'json' })) as CloudExamRecord | null;
          } catch {
            return null;
          }
        })
      );

      const records = loaded
        .filter((r): r is CloudExamRecord => r !== null && typeof r.score === 'number')
        .filter((r) => paperFilter === 'all' || r.paperId === paperFilter);

      return Response.json(
        {
          mode: 'cloud',
          totalSubmissions: loaded.filter(Boolean).length,
          records,
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    } catch (err) {
      return Response.json(
        { mode: 'error', error: err instanceof Error ? err.message : 'Failed to read leaderboard' },
        { status: 500 }
      );
    }
  }

  if (req.method === 'POST') {
    try {
      const ip = context.ip || req.headers.get('x-forwarded-for') || 'unknown';
      const now = Date.now();
      const rl = await checkPersistentRateLimit({
        scope: 'leaderboard',
        ip,
        perIpLimit: 3,
        perIpWindow: 'minute',
      });
      if (!rl.allowed) {
        return Response.json({ error: rl.reason || '提交过于频繁，请稍后再试' }, { status: 429 });
      }

      const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
      if (!body) {
        return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
      }

      const nickname = String(body.nickname ?? '').trim().slice(0, 14);
      const avatarRaw = String(body.avatar ?? '🔍');
      const avatar = VALID_AVATARS.has(avatarRaw) ? avatarRaw : '🔍';
      const paperId = String(body.paperId ?? '');
      const durationSec = Math.max(1, Math.min(7200, Math.round(Number(body.durationSec) || 1)));

      if (nickname.length < 2) {
        return Response.json({ error: 'Nickname must be at least 2 characters' }, { status: 400 });
      }

      const paper = PAPER_MAP.get(paperId as (typeof EXAM_PAPERS)[number]['id']);
      if (!paper) {
        return Response.json({ error: 'Invalid exam paperId' }, { status: 400 });
      }

      // Anti-bot sanity: 20 hard questions cannot legitimately be read and aced in < 10s
      if (durationSec < 10 && Number(body.score) >= 80) {
        return Response.json({ error: '异常极速高分提交已被防作弊规则拦截' }, { status: 422 });
      }

      // Server-side authoritative grading when answer sheet is submitted
      let verifiedScore: number;
      let serverVerified = false;
      if (Array.isArray(body.answers) && body.answers.length === paper.questions.length) {
        let correct = 0;
        for (let i = 0; i < paper.questions.length; i++) {
          if (Number(body.answers[i]) === paper.questions[i].answer) correct++;
        }
        verifiedScore = correct * 5;
        serverVerified = true;
      } else {
        const rawScore = Number(body.score);
        if (!Number.isInteger(rawScore) || rawScore < 0 || rawScore > 100 || rawScore % 5 !== 0) {
          return Response.json({ error: 'Invalid exam score (must be 0..100 multiple of 5)' }, { status: 400 });
        }
        verifiedScore = rawScore;
      }

      const id = `cloud_${now.toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      const record: CloudExamRecord = {
        id,
        nickname,
        avatar,
        paperId,
        score: verifiedScore,
        durationSec,
        date: new Date().toISOString().slice(0, 10),
        isCloud: true,
        serverVerified,
      };

      await store.setJSON(`rec/${now}_${id}`, record);

      return Response.json({ ok: true, mode: 'cloud', serverVerified, record }, { status: 201 });
    } catch (err) {
      return Response.json(
        { error: err instanceof Error ? err.message : 'Failed to save score' },
        { status: 500 }
      );
    }
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 });
};

export const config: Config = {
  path: '/api/leaderboard',
  method: ['GET', 'POST'],
};
