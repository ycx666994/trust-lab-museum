import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Compass, Map as MapIcon, Sparkles } from 'lucide-react';
import { GUIDED_TOURS, TourId } from './GuidedTourBar';
import { museumAudio } from '../engines/audio';

interface TourSelectorViewProps {
  onBackToMap: () => void;
  onStartTour: (tourId: TourId) => void;
}

/**
 * Dedicated independent "Choose Your Way to Explore" page as requested:
 * Exterior -> Hall (3D Map Free Mode) <-> Tour Selector Page (4 curated ways)
 */
export const TourSelectorView: React.FC<TourSelectorViewProps> = ({
  onBackToMap,
  onStartTour,
}) => {
  return (
    <div className="museum-container" style={{ maxWidth: 1060 }}>
      <div style={{ marginBottom: 20 }}>
        <button
          className="btn-glass"
          style={{ padding: '8px 15px', fontSize: 13 }}
          onClick={() => {
            museumAudio.click();
            onBackToMap();
          }}
        >
          <ArrowLeft size={15} /> 返回大厅三维地图
        </button>
      </div>

      <div className="vitrine-panel" style={{ padding: '30px 32px', marginBottom: 24, textAlign: 'center' }}>
        <div style={{ fontSize: 12, color: '#7d352b', fontWeight: 700, letterSpacing: '0.14em', marginBottom: 8 }}>
          CURATED WAYS TO EXPLORE · 选择你的专属游览方式
        </div>
        <h1 className="font-serif" style={{ margin: '0 0 10px', fontSize: 'clamp(26px, 3.6vw, 38px)' }}>
          四条沉浸游览方式，总有一条适合你
        </h1>
        <p style={{ margin: '0 auto', maxWidth: 660, fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          你可以沿着策展人编排的主题动线一站站深入，也可以随时切回大厅三维室内地图自由点选任意展馆。
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 18 }}>
        {/* Free Roam Mode Card */}
        <motion.article
          whileHover={{ y: -4 }}
          className="vitrine-card"
          style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12, borderColor: 'var(--border-brass)' }}
        >
          <span className="museum-badge" style={{ alignSelf: 'flex-start', color: '#7d352b', borderColor: 'rgba(125,53,43,0.35)' }}>
            <MapIcon size={12} /> 自由游览模式
          </span>
          <h2 className="font-serif" style={{ margin: 0, fontSize: 22 }}>
            🏛️ 三维室内地图自由漫游
          </h2>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
            在大厅三维俯视全景图中自由点击 12 座经典 AI 失效展馆外观，想去哪一馆就进哪一馆，不受任何步骤束缚。
          </p>
          <div style={{ marginTop: 'auto', paddingTop: 10 }}>
            <button
              className="btn-brass"
              style={{ width: '100%' }}
              onClick={() => {
                museumAudio.chime();
                onBackToMap();
              }}
            >
              回到三维地图自由逛展 <ArrowRight size={15} />
            </button>
          </div>
        </motion.article>

        {/* 3 Guided Curatorial Tours */}
        {Object.values(GUIDED_TOURS).map((tour) => (
          <motion.article
            key={tour.id}
            whileHover={{ y: -4 }}
            className="vitrine-card"
            style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <span
              className="museum-badge"
              style={{
                alignSelf: 'flex-start',
                color: '#7d352b',
                background: 'rgba(125,53,43,0.08)',
                borderColor: 'rgba(125,53,43,0.3)',
              }}
            >
              <Sparkles size={12} /> {tour.badge}
            </span>
            <h2 className="font-serif" style={{ margin: 0, fontSize: 22 }}>
              <Compass size={18} style={{ verticalAlign: -3, marginRight: 6, color: '#7d352b' }} />
              {tour.name}
            </h2>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
              {tour.desc}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {tour.stops.map((st, idx) => (
                <span
                  key={st.label}
                  className="font-mono"
                  style={{
                    fontSize: 11.5,
                    padding: '3px 8px',
                    borderRadius: 6,
                    background: 'rgba(125,53,43,0.06)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {idx + 1}. {st.label}
                </span>
              ))}
            </div>

            <div style={{ marginTop: 'auto', paddingTop: 10 }}>
              <button
                className="btn-brass"
                style={{ width: '100%' }}
                onClick={() => {
                  museumAudio.chime();
                  onStartTour(tour.id);
                }}
              >
                按此路线启程（共 {tour.stops.length} 站） <ArrowRight size={15} />
              </button>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
};
