import React, { useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { PERSONAS, PersonaId } from '../data/museumData';
import { museumAudio } from '../engines/audio';

interface CuratorWidgetProps {
  messages: Record<PersonaId, string>;
  contextLabel: string;
}

export const CuratorWidget: React.FC<CuratorWidgetProps> = ({ messages, contextLabel }) => {
  const [open, setOpen] = useState(false);
  const [persona, setPersona] = useState<PersonaId>('wu');

  const active = PERSONAS.find((p) => p.id === persona) || PERSONAS[0];

  return (
    <div
      style={{
        position: 'fixed',
        right: 22,
        bottom: 22,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 10,
      }}
    >
      {open && (
        <div
          className="vitrine-panel"
          style={{
            width: 340,
            maxWidth: 'calc(100vw - 32px)',
            padding: 16,
            borderColor: `${active.color}55`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: `${active.color}22`,
                  border: `1px solid ${active.color}88`,
                  color: active.color,
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'var(--font-serif)',
                  fontWeight: 900,
                  fontSize: 14,
                }}
              >
                {active.avatarGlyph}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#f8fafc' }}>
                  {active.name} · <span style={{ color: active.color, fontWeight: 500 }}>{active.role}</span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>当前解说：{contextLabel}</div>
              </div>
            </div>
            <button
              onClick={() => {
                museumAudio.click();
                setOpen(false);
              }}
              aria-label="收起导览员"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: 4,
              }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  museumAudio.click();
                  setPersona(p.id);
                }}
                style={{
                  flex: 1,
                  padding: '5px 0',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: persona === p.id ? `${p.color}22` : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${persona === p.id ? p.color : 'rgba(255,255,255,0.08)'}`,
                  color: persona === p.id ? p.color : 'var(--text-secondary)',
                  transition: 'all 0.15s ease',
                }}
              >
                {p.name}
              </button>
            ))}
          </div>

          <p
            style={{
              margin: 0,
              fontSize: 13.5,
              lineHeight: 1.65,
              color: '#e2e8f0',
              background: 'rgba(255,255,255,0.03)',
              borderRadius: 10,
              padding: '10px 12px',
              borderLeft: `3px solid ${active.color}`,
            }}
          >
            {messages[persona]}
          </p>
        </div>
      )}

      <button
        onClick={() => {
          museumAudio.click();
          setOpen((v) => !v);
        }}
        className="btn-glass"
        style={{
          padding: '10px 16px',
          borderColor: open ? `${active.color}88` : 'rgba(212, 175, 55, 0.4)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
        }}
      >
        <MessageSquare size={16} color={active.color} />
        <span style={{ fontSize: 13, fontWeight: 600 }}>馆长解说 · {active.name}</span>
      </button>
    </div>
  );
};
