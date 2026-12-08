import React from 'react';
import { Keyboard, X } from 'lucide-react';

interface ShortcutModalProps {
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'Ctrl + K / ⌘K', desc: '呼出全馆症状语义检索面板（快速定位展品/墓碑/法庭）' },
  { key: 'Z', desc: '一键切换「禅模式 Zen Mode」（隐藏全部顶栏与浮窗，纯享展品/答辩截屏）' },
  { key: 'T', desc: '一键切换「策展暗厅 / 美术馆日光白厅」' },
  { key: 'M', desc: '开启 / 关闭展馆程序化声效' },
  { key: '← / →', desc: '在展柜内快速切换上一件 / 下一件展品' },
  { key: 'Esc', desc: '关闭弹窗，或从任意场馆一键返回中央大厅' },
  { key: '?', desc: '打开 / 关闭本快捷键速查表' },
];

export const ShortcutModal: React.FC<ShortcutModalProps> = ({ onClose }) => (
  <div
    onClick={onClose}
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: 90,
      background: 'rgba(5, 7, 12, 0.78)',
      backdropFilter: 'blur(10px)',
      display: 'grid',
      placeItems: 'center',
      padding: 18,
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="vitrine-panel"
      style={{ width: '100%', maxWidth: 520, padding: 24, borderColor: 'var(--border-brass)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 16 }}>
          <Keyboard size={18} color="var(--brass)" /> 博物馆键盘快捷键（noclip 范式）
        </div>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <X size={16} />
        </button>
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {SHORTCUTS.map((s) => (
          <div
            key={s.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
              padding: '9px 12px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--border-subtle)',
              fontSize: 13,
            }}
          >
            <span style={{ color: 'var(--text-secondary)' }}>{s.desc}</span>
            <kbd
              className="font-mono"
              style={{
                padding: '3px 8px',
                borderRadius: 6,
                background: 'rgba(212,175,55,0.14)',
                border: '1px solid var(--border-brass)',
                color: 'var(--brass-bright)',
                fontSize: 11.5,
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              {s.key}
            </kbd>
          </div>
        ))}
      </div>
    </div>
  </div>
);
