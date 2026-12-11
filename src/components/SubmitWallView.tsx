import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, Heart, Plus, Sparkles } from 'lucide-react';
import { INITIAL_SPECIMENS, UserSpecimen } from '../data/museum3Data';
import { fetchCloudSubmissions, likeCloudSubmission, postCloudSubmission } from '../engines/cloudApi';
import { museumAudio } from '../engines/audio';

interface SubmitWallViewProps {
  onBack: () => void;
}

const STORAGE_KEY = 'trustlab.v3.ugc_specimens';
const TAGS = ['学术幻觉', '死循环写代码', '情商翻车', '视觉鬼畜', '盲目自信', '离谱生活建议'];

export const SubmitWallView: React.FC<SubmitWallViewProps> = ({ onBack }) => {
  const [specimens, setSpecimens] = useState<UserSpecimen[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as UserSpecimen[];
    } catch {
      // ignore
    }
    return INITIAL_SPECIMENS;
  });

  const [showForm, setShowForm] = useState(false);
  const [author, setAuthor] = useState('');
  const [tag, setTag] = useState(TAGS[0]);
  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [cloudOnline, setCloudOnline] = useState(false);

  // Pull shared global submissions from Netlify Blobs on mount (graceful fallback offline)
  useEffect(() => {
    let alive = true;
    fetchCloudSubmissions().then((res) => {
      if (!alive || !res.online) return;
      setCloudOnline(true);
      if (res.items.length > 0) {
        const mapped: UserSpecimen[] = res.items.map((it, idx) => ({
          id: it.id,
          code: `CLOUD #${String(res.items.length - idx).padStart(3, '0')}`,
          author: it.author,
          tag: it.category,
          title: it.prompt,
          story: it.aiFail,
          likes: it.likes || 1,
          createdAt: it.date,
        }));
        setSpecimens((prev) => {
          const seen = new Set(mapped.map((m) => m.id));
          return [...mapped, ...prev.filter((p) => !seen.has(p.id))];
        });
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const saveList = (next: UserSpecimen[]) => {
    setSpecimens(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !story.trim()) return;
    museumAudio.stamp();
    const num = String(specimens.length + 1).padStart(3, '0');
    const newItem: UserSpecimen = {
      id: `u-${Date.now()}`,
      code: `SPECIMEN #2026-${num}`,
      author: author.trim() || '匿名热心馆友',
      tag,
      title: title.trim(),
      story: story.trim(),
      likes: 1,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    saveList([newItem, ...specimens]);
    postCloudSubmission({
      author: newItem.author,
      category: newItem.tag,
      aiModel: '用户实测 AI',
      prompt: newItem.title,
      aiFail: newItem.story,
    }).then((res) => {
      if (res.synced) setCloudOnline(true);
    });
    setAuthor('');
    setTitle('');
    setStory('');
    setShowForm(false);
  };

  const handleLike = (id: string) => {
    museumAudio.click();
    if (likedIds.has(id)) return;
    setLikedIds((prev) => new Set(prev).add(id));
    saveList(specimens.map((s) => (s.id === id ? { ...s, likes: s.likes + 1 } : s)));
    likeCloudSubmission(id).catch(() => {});
  };

  const exportSpecimenPoster = (item: UserSpecimen) => {
    museumAudio.stamp();
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 960, 640);
    grad.addColorStop(0, '#0a0e18');
    grad.addColorStop(1, '#161e30');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 640);

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 904, 584);

    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`AI 失效博物馆 · 观众共创标本馆藏  |  ${item.code}`, 60, 82);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`# ${item.tag}`, 60, 128);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 34px serif';
    ctx.fillText(item.title.slice(0, 22), 60, 185);
    if (item.title.length > 22) {
      ctx.fillText(item.title.slice(22, 44), 60, 232);
    }

    // Wrap story text cleanly
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '22px sans-serif';
    const chars = item.story.split('');
    let line = '';
    let y = 295;
    for (const ch of chars) {
      if (ctx.measureText(line + ch).width > 820) {
        ctx.fillText(line, 60, y);
        line = ch;
        y += 38;
        if (y > 490) break;
      } else {
        line += ch;
      }
    }
    if (line && y <= 490) ctx.fillText(line, 60, y);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px sans-serif';
    ctx.fillText(`捐赠馆友：${item.author}  ·  入馆日期：${item.createdAt}`, 60, 560);

    ctx.fillStyle = '#f2d57e';
    ctx.font = 'bold 18px serif';
    ctx.textAlign = 'right';
    ctx.fillText('TRUST LAB · 亲手验证 AI 边界', 900, 560);

    const a = document.createElement('a');
    a.download = `${item.code.replace(/[^a-zA-Z0-9-]/g, '')}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div className="museum-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <button
          className="btn-glass"
          style={{ padding: '8px 15px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            onBack();
          }}
        >
          <ArrowLeft size={15} /> 返回博物馆大厅
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span
            className="font-mono"
            style={{
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 999,
              background: cloudOnline ? 'rgba(5,150,105,0.14)' : 'rgba(180,83,9,0.12)',
              color: cloudOnline ? '#047857' : '#92400e',
              fontWeight: 700,
            }}
          >
            {cloudOnline ? '🟢 全网云端同步中' : '🟡 本地投稿模式'}
          </span>
          <button
            className="btn-brass"
            onClick={() => {
              museumAudio.click();
              setShowForm((v) => !v);
            }}
          >
            <Plus size={16} /> {showForm ? '收起投稿表' : '捐赠我的 AI 翻车标本'}
          </button>
        </div>
      </div>

      <div className="vitrine-panel" style={{ padding: '26px 28px', marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: '#a78bfa', fontWeight: 700, letterSpacing: '0.12em', marginBottom: 6 }}>
          COMMUNITY SPECIMEN WALL · 观众共创翻车墙
        </div>
        <h1 className="font-serif" style={{ margin: '0 0 8px', fontSize: 'clamp(26px, 3.4vw, 36px)' }}>
          你也曾被 AI 坑过吗？把它做成博物馆标本！
        </h1>
        <p style={{ margin: 0, fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          每个人都是 AI 时代的质检员。写下你亲身经历过的搞笑或离谱 AI 翻车瞬间，系统会自动为你颁发带编号的黄铜展柜卡片，并支持一键导出分享海报！
        </p>

        {showForm && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            style={{
              marginTop: 20,
              padding: 20,
              borderRadius: 14,
              background: 'rgba(167, 139, 250, 0.08)',
              border: '1px solid rgba(167, 139, 250, 0.32)',
              display: 'grid',
              gap: 12,
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="你的昵称（如：熬夜写PPT的打工人）"
                style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'rgba(0,0,0,0.22)',
                  border: '1px solid var(--border-subtle)',
                  color: 'inherit',
                  fontSize: 14,
                }}
              />
              <select
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: '#121826',
                  border: '1px solid var(--border-subtle)',
                  color: '#f8fafc',
                  fontSize: 14,
                }}
              >
                {TAGS.map((t) => (
                  <option key={t} value={t}>
                    分类：{t}
                  </option>
                ))}
              </select>
            </div>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="一句话标题（如：让 AI 帮我算旅游预算，它算出机票要花 80 万）"
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'rgba(0,0,0,0.22)',
                border: '1px solid var(--border-subtle)',
                color: 'inherit',
                fontSize: 14,
              }}
            />
            <textarea
              required
              rows={3}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="详细讲讲当时发生了什么离谱的事……"
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'rgba(0,0,0,0.22)',
                border: '1px solid var(--border-subtle)',
                color: 'inherit',
                fontSize: 14,
                resize: 'vertical',
                fontFamily: 'inherit',
              }}
            />
            <div>
              <button type="submit" className="btn-brass">
                <Sparkles size={15} /> 正式入馆并生成编号标本卡
              </button>
            </div>
          </motion.form>
        )}
      </div>

      {/* Specimen Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: 18 }}>
        {specimens.map((item) => {
          const liked = likedIds.has(item.id);
          return (
            <article
              key={item.id}
              className="vitrine-card"
              style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="font-mono" style={{ fontSize: 11.5, color: 'var(--brass)', fontWeight: 700 }}>
                  {item.code}
                </span>
                <span className="museum-badge" style={{ color: '#a78bfa', borderColor: 'rgba(167,139,250,0.35)' }}>
                  #{item.tag}
                </span>
              </div>

              <h3 className="font-serif" style={{ margin: 0, fontSize: 19, lineHeight: 1.4 }}>
                {item.title}
              </h3>

              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                {item.story}
              </p>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: 10,
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12,
                  color: 'var(--text-muted)',
                }}
              >
                <span>捐赠者：{item.author}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => handleLike(item.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '5px 10px',
                      borderRadius: 999,
                      cursor: 'pointer',
                      background: liked ? 'rgba(239,68,68,0.18)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${liked ? '#ef4444' : 'var(--border-subtle)'}`,
                      color: liked ? '#f87171' : 'var(--text-secondary)',
                      fontSize: 12,
                    }}
                  >
                    <Heart size={13} fill={liked ? '#f87171' : 'none'} /> {item.likes}
                  </button>
                  <button
                    onClick={() => exportSpecimenPoster(item)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '5px 10px',
                      borderRadius: 999,
                      cursor: 'pointer',
                      background: 'rgba(212,175,55,0.12)',
                      border: '1px solid var(--border-brass)',
                      color: 'var(--brass-bright)',
                      fontSize: 12,
                    }}
                  >
                    <Download size={13} /> 存海报
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
