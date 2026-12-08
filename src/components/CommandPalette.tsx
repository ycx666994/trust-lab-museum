import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowRight, X, Flame, Gavel, Cpu, Clock, FlaskConical } from 'lucide-react';
import { EXHIBIT_LIST, ExhibitId } from '../data/museumData';
import { COURT_CASES, INFAMY_TOMBSTONES } from '../data/museum3Data';
import { PROVENANCE } from '../data/provenance';
import { museumAudio } from '../engines/audio';

export type PaletteAction =
  | { type: 'exhibit'; id: ExhibitId }
  | { type: 'infamy' }
  | { type: 'courtroom' }
  | { type: 'timeline' }
  | { type: 'machine' }
  | { type: 'vault' }
  | { type: 'wall' };

interface SearchEntry {
  key: string;
  kind: string;
  title: string;
  subtitle: string;
  keywords: string;
  accent: string;
  action: PaletteAction;
}

interface CommandPaletteProps {
  onClose: () => void;
  onExecute: (action: PaletteAction) => void;
}

const HOT_SYMPTOMS = ['涂胶水', '假判例', '满月', '盲目自信', '刷分', '越狱', '水印', '涌现', '裸机'];

export const CommandPalette: React.FC<CommandPaletteProps> = ({ onClose, onExecute }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const entries = useMemo<SearchEntry[]>(() => {
    const list: SearchEntry[] = [
      {
        key: 'hall-machine',
        kind: '00号镇馆裸机',
        title: '可开机解剖的 TLLM 语言模型机',
        subtitle: '像开机古董电脑一样单步透视 AI 内部概率抽签与绿名单水印',
        keywords: '裸机 模拟器 开机 TLLM softmax 单步 引擎 原理 00',
        accent: '#38bdf8',
        action: { type: 'machine' },
      },
      {
        key: 'hall-timeline',
        kind: '时空展厅',
        title: 'AI 失效时间长河（1975–2026）',
        subtitle: '大英博物馆风格三轨时空星图，50 年 AI 翻车演进脉络',
        keywords: '时间轴 时间长河 历史 1975 2026 星图 演进 大英博物馆',
        accent: '#d4af37',
        action: { type: 'timeline' },
      },
      {
        key: 'hall-vault',
        kind: '地下科研暗室',
        title: '自主科研工作台（涌现实验室 + 认证地平线）',
        subtitle: '评委/研究者专属：PELT/CUSUM/Link 变换与 9 切面认证地平线',
        keywords: '科研 论文 涌现实验室 认证地平线 PELT CUSUM horizon emergence',
        accent: '#38bdf8',
        action: { type: 'vault' },
      },
    ];

    EXHIBIT_LIST.forEach((ex) => {
      const prov = PROVENANCE[ex.id];
      list.push({
        key: `ex-${ex.id}`,
        kind: `展品 ${ex.number}`,
        title: ex.title,
        subtitle: `${ex.englishTitle} · ${ex.takeaway.ruleName}`,
        keywords: `${ex.title} ${ex.englishTitle} ${ex.hookQuestion} ${ex.plainSummary} ${ex.takeaway.ruleName} ${prov.primaryPaper.title} ${prov.realWorldIncident.title}`,
        accent: ex.accent,
        action: { type: 'exhibit', id: ex.id },
      });
    });

    INFAMY_TOMBSTONES.forEach((t) => {
      list.push({
        key: `tomb-${t.id}`,
        kind: `翻车墓碑 · ${t.year}`,
        title: `${t.emoji} ${t.title}`,
        subtitle: t.epitaph,
        keywords: `${t.title} ${t.story} ${t.lesson} ${t.categoryLabel} 墓碑 社死`,
        accent: '#f59e0b',
        action: { type: 'infamy' },
      });
    });

    COURT_CASES.forEach((c) => {
      list.push({
        key: `court-${c.id}`,
        kind: '审讯法庭',
        title: `${c.suspectEmoji} ${c.title}`,
        subtitle: c.secretFlaw,
        keywords: `${c.title} ${c.suspectName} ${c.openingClaim} ${c.secretFlaw} 法庭 异议 审讯`,
        accent: '#ef4444',
        action: { type: 'courtroom' },
      });
    });

    return list;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 10);
    return entries
      .filter((e) => (e.title + ' ' + e.subtitle + ' ' + e.keywords).toLowerCase().includes(q))
      .slice(0, 12);
  }, [entries, query]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(5, 7, 12, 0.78)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '10vh 16px 24px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="vitrine-panel"
        style={{
          width: '100%',
          maxWidth: 640,
          overflow: 'hidden',
          borderColor: 'var(--border-brass)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 18px',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <Search size={18} color="var(--brass)" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入任何症状或关键词（如：涂胶水、假判例、满月、盲目自信、刷分、裸机）..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: 15,
            }}
          />
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Hot Symptom Pills */}
        <div
          style={{
            display: 'flex',
            gap: 6,
            flexWrap: 'wrap',
            padding: '10px 18px',
            borderBottom: '1px solid var(--border-subtle)',
            background: 'rgba(255,255,255,0.02)',
          }}
        >
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)', alignSelf: 'center', marginRight: 4 }}>
            热门症状速查：
          </span>
          {HOT_SYMPTOMS.map((s) => (
            <button
              key={s}
              onClick={() => {
                museumAudio.click();
                setQuery(s);
              }}
              style={{
                padding: '3px 9px',
                borderRadius: 999,
                fontSize: 11.5,
                cursor: 'pointer',
                background: 'rgba(212,175,55,0.1)',
                border: '1px solid var(--border-brass)',
                color: 'var(--brass-bright)',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Results */}
        <div style={{ maxHeight: '52vh', overflowY: 'auto', padding: 10, display: 'grid', gap: 6 }}>
          {results.length === 0 ? (
            <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              未找到匹配标本。试试搜索“幻觉”“越狱”“涂胶水”“满月”或“涌现”。
            </div>
          ) : (
            results.map((r) => (
              <button
                key={r.key}
                onClick={() => {
                  museumAudio.chime();
                  onExecute(r.action);
                  onClose();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  width: '100%',
                  textAlign: 'left',
                  padding: '11px 14px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                    <span
                      className="font-mono"
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        color: r.accent,
                        padding: '1px 7px',
                        borderRadius: 5,
                        background: `${r.accent}1c`,
                      }}
                    >
                      {r.kind}
                    </span>
                    <strong style={{ fontSize: 14 }}>{r.title}</strong>
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {r.subtitle}
                  </div>
                </div>
                <ArrowRight size={15} color={r.accent} style={{ flexShrink: 0 }} />
              </button>
            ))
          )}
        </div>

        <div
          style={{
            padding: '8px 18px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11.5,
            color: 'var(--text-muted)',
          }}
        >
          <span>灵感源自 dispict 语义画廊检索 · 纯本地即时索引</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <Flame size={12} /> <Gavel size={12} /> <Cpu size={12} /> <Clock size={12} /> <FlaskConical size={12} />
          </span>
        </div>
      </div>
    </div>
  );
};
