import type { Config, Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';

interface CloudWallSubmission {
  id: string;
  author: string;
  category: string;
  aiModel: string;
  prompt: string;
  aiFail: string;
  date: string;
  likes: number;
  isCloud: true;
}

export default async (req: Request, _context: Context) => {
  const store = getStore('trustlab-submissions');

  if (req.method === 'GET') {
    try {
      const [{ blobs: subBlobs }, { blobs: likeBlobs }] = await Promise.all([
        store.list({ prefix: 'sub/' }),
        store.list({ prefix: 'like/' }),
      ]);

      // Count cloud likes per submission ID from immutable like/<id>/<ts> keys
      const likeCounts = new Map<string, number>();
      for (const lb of likeBlobs) {
        const parts = lb.key.split('/');
        if (parts.length >= 2) {
          const targetId = parts[1];
          likeCounts.set(targetId, (likeCounts.get(targetId) || 0) + 1);
        }
      }

      const recent = [...subBlobs]
        .sort((a, b) => a.key.localeCompare(b.key))
        .slice(-100)
        .reverse();
      const loaded = await Promise.all(
        recent.map(async (b) => {
          try {
            return (await store.get(b.key, { type: 'json' })) as CloudWallSubmission | null;
          } catch {
            return null;
          }
        })
      );

      const items = loaded
        .filter((x): x is CloudWallSubmission => x !== null && Boolean(x.aiFail))
        .map((item) => ({
          ...item,
          likes: (item.likes || 1) + (likeCounts.get(item.id) || 0),
        }));

      return Response.json(
        { mode: 'cloud', items },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    } catch (err) {
      return Response.json(
        { mode: 'error', error: err instanceof Error ? err.message : 'Failed to load submissions' },
        { status: 500 }
      );
    }
  }

  if (req.method === 'POST') {
    try {
      const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
      if (!body) return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });

      const author = String(body.author ?? '匿名访客').trim().slice(0, 18) || '匿名访客';
      const category = String(body.category ?? '幻觉编造').trim().slice(0, 20);
      const aiModel = String(body.aiModel ?? '某对话大模型').trim().slice(0, 32);
      const prompt = String(body.prompt ?? '').trim().slice(0, 240);
      const aiFail = String(body.aiFail ?? '').trim().slice(0, 480);

      if (prompt.length < 2 || aiFail.length < 4) {
        return Response.json({ error: '请填写完整的提问与 AI 翻车现场描述' }, { status: 400 });
      }

      const id = `wall_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const item: CloudWallSubmission = {
        id,
        author,
        category,
        aiModel,
        prompt,
        aiFail,
        date: new Date().toISOString().slice(0, 10),
        likes: 1,
        isCloud: true,
      };

      await store.setJSON(`sub/${Date.now()}_${id}`, item);
      return Response.json({ ok: true, mode: 'cloud', item }, { status: 201 });
    } catch (err) {
      return Response.json(
        { error: err instanceof Error ? err.message : 'Failed to save submission' },
        { status: 500 }
      );
    }
  }

  if (req.method === 'PATCH') {
    try {
      const body = (await req.json().catch(() => null)) as { id?: string } | null;
      const targetId = String(body?.id || '').trim().slice(0, 64);
      if (!targetId || !/^[a-zA-Z0-9_-]+$/.test(targetId)) {
        return Response.json({ error: 'Invalid submission id' }, { status: 400 });
      }
      const key = `like/${targetId}/${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await store.set(key, '1');
      return Response.json({ ok: true, id: targetId });
    } catch {
      return Response.json({ error: 'Failed to persist like' }, { status: 500 });
    }
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 });
};

export const config: Config = {
  path: '/api/submissions',
  method: ['GET', 'POST', 'PATCH'],
};
