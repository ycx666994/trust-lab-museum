import React, { useCallback, useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Compass,
  Menu,
  Moon,
  Search,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EXHIBIT_LIST, EXHIBITS, ExhibitId, PersonaId } from './data/museumData';
import { ExteriorDestination, MuseumExteriorView } from './components/MuseumExteriorView';
import { IndoorMapAtriumView } from './components/IndoorMapAtriumView';
import { TourSelectorView } from './components/TourSelectorView';
import { MuseumDrawer, DrawerRoute } from './components/MuseumDrawer';
import { LiteratureArchiveView } from './components/LiteratureArchiveView';
import { RagAssistantModal } from './components/RagAssistantModal';
import { GlossaryView } from './components/GlossaryView';
import { ExhibitShell } from './components/ExhibitShell';
import { PassportView } from './components/PassportView';
import { ArenaView } from './components/ArenaView';
import { InfamyHallView } from './components/InfamyHallView';
import { CourtroomView } from './components/CourtroomView';
import { SubmitWallView } from './components/SubmitWallView';
import { ResearchVaultView } from './components/ResearchVaultView';
import { TimelineRiverView } from './components/TimelineRiverView';
import { LiveMachineView } from './components/LiveMachineView';
import { RedPenAuditView } from './components/RedPenAuditView';
import { RogueAiGameView } from './components/RogueAiGameView';
import { KnowledgeGraphView } from './components/KnowledgeGraphView';
import { CuratedRef, CuratorStudioView } from './components/CuratorStudioView';
import { BlueprintTarget } from './components/SpatialBlueprintModal';
import { GUIDED_TOURS, GuidedTourBar, TourId } from './components/GuidedTourBar';
import { IcebreakerModal } from './components/IcebreakerModal';
import { CommandPalette, PaletteAction } from './components/CommandPalette';
import { ShortcutModal } from './components/ShortcutModal';
import { CuratorWidget } from './components/CuratorWidget';
import { ExhibitM1Mirage } from './exhibits/ExhibitM1Mirage';
import { ExhibitM2Horizon } from './exhibits/ExhibitM2Horizon';
import { ExhibitM3Temp } from './exhibits/ExhibitM3Temp';
import { ExhibitM4Jailbreak } from './exhibits/ExhibitM4Jailbreak';
import { ExhibitM5Watermark } from './exhibits/ExhibitM5Watermark';
import { ExhibitM6Calib } from './exhibits/ExhibitM6Calib';
import { ExhibitM7Adv } from './exhibits/ExhibitM7Adv';
import { ExhibitM8Goodhart } from './exhibits/ExhibitM8Goodhart';
import { ExhibitM9Deepfake } from './exhibits/ExhibitM9Deepfake';
import { ExhibitM10Bias } from './exhibits/ExhibitM10Bias';
import { ExhibitM11Agent } from './exhibits/ExhibitM11Agent';
import { ExhibitM12Collapse } from './exhibits/ExhibitM12Collapse';
import { museumAudio } from './engines/audio';

type Route =
  | BlueprintTarget
  | { view: 'tours' }
  | { view: 'graph' }
  | { view: 'literature' }
  | { view: 'glossary' }
  | { view: 'rogue' };

const ATRIUM_GUIDES: Record<PersonaId, string> = {
  wu: '欢迎来到全新 7.0 实体感线上博物馆！在三维室内全景图里直接点击任意金色地标就能进馆，不懂的概念随时点右上角「AI 智能问答」！',
  ce: '点击左上角「≡」打开敦煌风格馆藏总目，内含 24 篇顶会《文献知见录》、识词释义翻翻卡与地下自主科研双子星实验室。',
  pi: '强推「红笔排雷室」和「AI 审讯法庭」，还可以去「审计护照」导出你的实体烫金入馆纪念票根！',
  dang: '按 Ctrl+K 全馆检索，按 Z 禅模式隐去界面，按 T 随时切换温润白昼文博厅与夜间暗厅。',
};

const STORAGE_STAMP = 'trustlab.v2.stamped';
const STORAGE_STUDIO = 'trustlab.v5.studio';
const STORAGE_KG_LIT = 'trustlab.v8.kg_lit';

export const App: React.FC = () => {
  const [route, setRoute] = useState<Route>({ view: 'exterior' });
  const [soundOn, setSoundOn] = useState(true);
  const [theme, setTheme] = useState<'day' | 'night'>('day');
  const [zenMode, setZenMode] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showRag, setShowRag] = useState(false);
  const [showIcebreaker, setShowIcebreaker] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [activeTour, setActiveTour] = useState<{ id: TourId; step: number } | null>(null);
  const [arenaScore, setArenaScore] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [stamped, setStamped] = useState<Set<ExhibitId>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_STAMP);
      if (raw) return new Set(JSON.parse(raw) as ExhibitId[]);
    } catch {
      // ignore
    }
    return new Set();
  });

  const [litKgNodes, setLitKgNodes] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KG_LIT);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore
    }
    return new Set(['core']);
  });

  const lightKgNode = useCallback((nodeId: string) => {
    setLitKgNodes((prev) => {
      if (prev.has(nodeId)) return prev;
      const next = new Set(prev);
      next.add(nodeId);
      try {
        localStorage.setItem(STORAGE_KG_LIT, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const [studioItems, setStudioItems] = useState<CuratedRef[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_STUDIO);
      if (raw) return JSON.parse(raw) as CuratedRef[];
    } catch {
      // ignore
    }
    return [
      { kind: 'exhibit', id: 'm1' },
      { kind: 'tombstone', id: 'pizza-glue' },
      { kind: 'exhibit', id: 'm9' },
    ];
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Listen for exit signal from embedded vendor research labs
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data && e.data.type === 'TRUSTLAB_EXIT_LAB') {
        museumAudio.click();
        setRoute({ view: 'atrium' });
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const stampExhibit = useCallback(
    (id: ExhibitId) => {
      setStamped((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        try {
          localStorage.setItem(STORAGE_STAMP, JSON.stringify([...next]));
        } catch {
          // ignore
        }
        museumAudio.stamp();
        showToast(`已盖章解锁「${EXHIBITS[id].number} ${EXHIBITS[id].title}」并收入审计护照！`);
        return next;
      });
    },
    [showToast]
  );

  const toggleStudioItem = useCallback(
    (ref: CuratedRef) => {
      setStudioItems((prev) => {
        const exists = prev.some((x) => x.kind === ref.kind && x.id === ref.id);
        const next = exists
          ? prev.filter((x) => !(x.kind === ref.kind && x.id === ref.id))
          : [...prev, ref];
        try {
          localStorage.setItem(STORAGE_STUDIO, JSON.stringify(next));
        } catch {
          // ignore
        }
        showToast(exists ? '已从我的私人微展移除' : '已收藏进「我的私人策展室」！');
        return next;
      });
    },
    [showToast]
  );

  const startTour = useCallback((tourId: TourId) => {
    const first = GUIDED_TOURS[tourId].stops[0];
    setActiveTour({ id: tourId, step: 0 });
    setRoute(first.target);
  }, []);

  const handleExteriorEnter = (dest: ExteriorDestination) => {
    setRoute({ view: dest });
  };

  const handleDrawerNav = (v: DrawerRoute) => {
    setRoute({ view: v });
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowPalette((v) => !v);
        return;
      }

      if (e.key === 'Escape') {
        if (showDrawer) setShowDrawer(false);
        else if (showRag) setShowRag(false);
        else if (showPalette) setShowPalette(false);
        else if (showShortcuts) setShowShortcuts(false);
        else if (showIcebreaker) setShowIcebreaker(false);
        else if (zenMode) setZenMode(false);
        else if (route.view !== 'atrium' && route.view !== 'exterior') setRoute({ view: 'atrium' });
        return;
      }

      if (isInput || route.view === 'exterior') return;
      if (e.key.toLowerCase() === 'z') setZenMode((v) => !v);
      else if (e.key === '?' || (e.shiftKey && e.key === '/')) setShowShortcuts((v) => !v);
      else if (e.key.toLowerCase() === 't') setTheme((th) => (th === 'day' ? 'night' : 'day'));
      else if (e.key.toLowerCase() === 'm') {
        setSoundOn((s) => {
          museumAudio.enabled = !s;
          return !s;
        });
      } else if (route.view === 'exhibit' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const idx = EXHIBIT_LIST.findIndex((x) => x.id === route.id);
        const nextIdx =
          e.key === 'ArrowRight'
            ? (idx + 1) % EXHIBIT_LIST.length
            : (idx - 1 + EXHIBIT_LIST.length) % EXHIBIT_LIST.length;
        setRoute({ view: 'exhibit', id: EXHIBIT_LIST[nextIdx].id });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [route, showDrawer, showIcebreaker, showPalette, showRag, showShortcuts, zenMode]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route]);

  const handlePaletteAction = (act: PaletteAction) => {
    if (act.type === 'exhibit') setRoute({ view: 'exhibit', id: act.id });
    else setRoute({ view: act.type });
  };

  // Distinct Photorealistic Museum Gallery Background per Zone!
  const getBackdrop = (): { img: string; filter: string } => {
    if (route.view === 'exhibit') {
      const wing = EXHIBITS[route.id].wing;
      if (wing === 'A') return { img: './art/bg-wing-a.jpg', filter: 'none' };
      if (wing === 'B') return { img: './art/bg-wing-b.jpg', filter: 'none' };
      if (wing === 'C') return { img: './art/bg-wing-a.jpg', filter: 'brightness(1.06) saturate(0.7)' };
      return { img: './art/bg-wing-b.jpg', filter: 'hue-rotate(18deg) saturate(0.75) contrast(1.04)' };
    }
    if (route.view === 'infamy' || route.view === 'courtroom') {
      return { img: './art/bg-wing-b.jpg', filter: 'sepia(0.18)' };
    }
    return { img: './art/bg-wing-a.jpg', filter: 'brightness(1.04)' };
  };

  const backdrop = getBackdrop();

  const breadcrumbLabel =
    route.view === 'atrium'
      ? '大厅三维地图'
      : route.view === 'tours'
      ? '选择游览方式'
      : route.view === 'graph'
      ? '织识 · 知识图谱'
      : route.view === 'literature'
      ? 'AI 失效文献知见录'
      : route.view === 'glossary'
      ? '识词释义'
      : route.view === 'exhibit'
      ? `展馆 ${EXHIBITS[route.id].number} · ${EXHIBITS[route.id].title}`
      : route.view === 'vault'
      ? '地下自主科研实验室'
      : route.view === 'redpen'
      ? '红笔排雷室'
      : route.view === 'rogue'
      ? '黑心 AI 模拟器'
      : route.view === 'machine'
      ? '00 号可开机裸机'
      : route.view === 'infamy'
      ? 'AI 翻车墓碑廊'
      : route.view === 'courtroom'
      ? 'AI 审讯法庭'
      : route.view === 'timeline'
      ? '50 年时间长河'
      : route.view === 'studio'
      ? '我的私人策展室'
      : route.view === 'passport'
      ? '审计护照与纪念票根'
      : route.view === 'wall'
      ? '观众翻车投稿墙'
      : '鉴伪官挑战赛';

  const renderExhibitBody = (id: ExhibitId) => {
    const done = () => stampExhibit(id);
    switch (id) {
      case 'm1': return <ExhibitM1Mirage onComplete={done} />;
      case 'm2': return <ExhibitM2Horizon onComplete={done} />;
      case 'm3': return <ExhibitM3Temp onComplete={done} />;
      case 'm4': return <ExhibitM4Jailbreak onComplete={done} />;
      case 'm5': return <ExhibitM5Watermark onComplete={done} />;
      case 'm6': return <ExhibitM6Calib onComplete={done} />;
      case 'm7': return <ExhibitM7Adv onComplete={done} />;
      case 'm8': return <ExhibitM8Goodhart onComplete={done} />;
      case 'm9': return <ExhibitM9Deepfake onComplete={done} />;
      case 'm10': return <ExhibitM10Bias onComplete={done} />;
      case 'm11': return <ExhibitM11Agent onComplete={done} />;
      case 'm12': return <ExhibitM12Collapse onComplete={done} />;
    }
  };

  return (
    <>
      {/* L0 Monumental Exterior */}
      {route.view === 'exterior' && (
        <MuseumExteriorView
          onEnter={handleExteriorEnter}
          onOpenDrawer={() => setShowDrawer(true)}
          onOpenRag={() => setShowRag(true)}
        />
      )}

      {/* Per-Zone Photorealistic Museum Gallery Backdrop */}
      {route.view !== 'exterior' && route.view !== 'atrium' && (
        <>
          <div
            className="gallery-photo-backdrop"
            style={{ backgroundImage: `url('${backdrop.img}')`, filter: backdrop.filter }}
          />
          <div className="gallery-photo-veil" />
        </>
      )}

      {/* Ultra-Minimal Dunhuang × Palace Museum Top Header */}
      {route.view !== 'exterior' && !zenMode && (
        <header className="museum-topbar">
          {/* Left: Dunhuang Drawer Trigger + Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => {
                museumAudio.click();
                setShowDrawer(true);
              }}
              aria-label="打开左侧馆藏目录抽屉"
              style={{
                width: 36,
                height: 36,
                borderRadius: 9,
                background: '#7d352b',
                border: '1px solid rgba(212,175,55,0.45)',
                color: '#fff8ee',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
              }}
            >
              <Menu size={19} />
            </button>

            <button
              onClick={() => {
                museumAudio.click();
                setRoute({ view: 'atrium' });
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                background: 'none',
                border: 'none',
                color: 'inherit',
                cursor: 'pointer',
                padding: 0,
                textAlign: 'left',
              }}
            >
              <div className="brand-emblem">失</div>
              <div>
                <div className="font-serif" style={{ fontSize: 15.5, fontWeight: 900, whiteSpace: 'nowrap' }}>
                  AI 失效博物馆
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  外观 › 大厅 › <strong style={{ color: '#7d352b' }}>{breadcrumbLabel}</strong>
                </div>
              </div>
            </button>
          </div>

          {/* Right: Clean Functional Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              className={`nav-pill ${route.view === 'tours' ? 'active' : ''}`}
              onClick={() => {
                museumAudio.click();
                setRoute({ view: 'tours' });
              }}
            >
              <Compass size={14} /> 游览方式
            </button>

            <button
              onClick={() => {
                museumAudio.chime();
                setShowRag(true);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 15px',
                borderRadius: 999,
                background: '#7d352b',
                border: '1px solid rgba(212,175,55,0.55)',
                color: '#fff8ee',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Bot size={14} color="#fde4b0" /> AI 智能问答 (RAG)
            </button>

            <button
              className="nav-pill"
              title="全馆检索 (Ctrl+K)"
              onClick={() => {
                museumAudio.click();
                setShowPalette(true);
              }}
              style={{ padding: '7px 10px' }}
            >
              <Search size={14} />
            </button>

            <button
              className="nav-pill"
              title="切换白昼文博厅 / 夜间暗厅 (T)"
              onClick={() => {
                museumAudio.click();
                setTheme((th) => (th === 'day' ? 'night' : 'day'));
              }}
              style={{ padding: '7px 10px' }}
            >
              {theme === 'day' ? <Moon size={14} /> : <Sun size={14} color="#f59e0b" />}
            </button>

            <button
              className="nav-pill"
              aria-label="声效开关"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                museumAudio.enabled = next;
                if (next) museumAudio.click();
              }}
              style={{ padding: '7px 10px' }}
            >
              {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
          </div>
        </header>
      )}

      {zenMode && route.view !== 'exterior' && (
        <button
          onClick={() => {
            museumAudio.click();
            setZenMode(false);
          }}
          className="btn-glass"
          style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 70, padding: '8px 14px', fontSize: 12 }}
        >
          禅模式已开启 · 按 Z 恢复界面
        </button>
      )}

      {/* Main 4-Layer View Router */}
      {route.view !== 'exterior' && (
        <main style={{ position: 'relative', zIndex: 2 }}>
          {route.view === 'atrium' && (
            <IndoorMapAtriumView
              stamped={stamped}
              onSelectExhibit={(id) => setRoute({ view: 'exhibit', id })}
              onOpenTours={() => setRoute({ view: 'tours' })}
              onOpenGraph={() => setRoute({ view: 'graph' })}
              onOpenLiterature={() => setRoute({ view: 'literature' })}
              onOpenGlossary={() => setRoute({ view: 'glossary' })}
              onOpenIcebreaker={() => setShowIcebreaker(true)}
              onOpenInfamy={() => setRoute({ view: 'infamy' })}
              onOpenCourtroom={() => setRoute({ view: 'courtroom' })}
              onOpenRedPen={() => setRoute({ view: 'redpen' })}
              onOpenRogue={() => setRoute({ view: 'rogue' })}
              onOpenMachine={() => setRoute({ view: 'machine' })}
              onOpenVault={() => setRoute({ view: 'vault' })}
            />
          )}

          {route.view === 'tours' && (
            <TourSelectorView
              onBackToMap={() => setRoute({ view: 'atrium' })}
              onStartTour={startTour}
            />
          )}

          {route.view === 'graph' && (
            <KnowledgeGraphView
              stamped={stamped}
              litNodeIds={litKgNodes}
              onLightNode={lightKgNode}
              onBack={() => setRoute({ view: 'atrium' })}
              onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
              onNavigateView={(view) => setRoute({ view })}
            />
          )}

          {route.view === 'literature' && (
            <LiteratureArchiveView
              onBack={() => setRoute({ view: 'atrium' })}
              onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
            />
          )}

          {route.view === 'glossary' && (
            <GlossaryView
              onBack={() => setRoute({ view: 'atrium' })}
              onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
            />
          )}

          {route.view === 'timeline' && (
            <TimelineRiverView
              onBack={() => setRoute({ view: 'atrium' })}
              onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
            />
          )}

          {route.view === 'machine' && <LiveMachineView onBack={() => setRoute({ view: 'atrium' })} />}

          {route.view === 'redpen' && (
            <RedPenAuditView
              onBack={() => setRoute({ view: 'atrium' })}
              onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
              onStamp={stampExhibit}
            />
          )}

          {route.view === 'rogue' && (
            <RogueAiGameView
              onBack={() => setRoute({ view: 'atrium' })}
              onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
              onStamp={stampExhibit}
            />
          )}

          {route.view === 'infamy' && (
            <InfamyHallView
              onBack={() => setRoute({ view: 'atrium' })}
              onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
            />
          )}

          {route.view === 'courtroom' && (
            <CourtroomView
              onBack={() => setRoute({ view: 'atrium' })}
              onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
              onStamp={stampExhibit}
            />
          )}

          {route.view === 'wall' && <SubmitWallView onBack={() => setRoute({ view: 'atrium' })} />}

          {route.view === 'vault' && <ResearchVaultView onBack={() => setRoute({ view: 'atrium' })} />}

          {route.view === 'studio' && (
            <CuratorStudioView
              items={studioItems}
              onToggleItem={toggleStudioItem}
              onBack={() => setRoute({ view: 'atrium' })}
              onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
            />
          )}

          {route.view === 'exhibit' && (
            <ExhibitShell
              key={route.id}
              exhibit={EXHIBITS[route.id]}
              isStamped={stamped.has(route.id)}
              onStamp={stampExhibit}
              onBack={() => setRoute({ view: 'atrium' })}
              onNavigate={(id) => setRoute({ view: 'exhibit', id })}
              onOpenInfamy={() => setRoute({ view: 'infamy' })}
              onOpenCourtroom={() => setRoute({ view: 'courtroom' })}
              isCurated={studioItems.some((x) => x.kind === 'exhibit' && x.id === route.id)}
              onToggleCurate={() => toggleStudioItem({ kind: 'exhibit', id: route.id })}
            >
              {renderExhibitBody(route.id)}
            </ExhibitShell>
          )}

          {route.view === 'passport' && (
            <PassportView
              stamped={stamped}
              arenaScore={arenaScore}
              onSelectExhibit={(id) => setRoute({ view: 'exhibit', id })}
              onBack={() => setRoute({ view: 'atrium' })}
            />
          )}

          {route.view === 'arena' && (
            <ArenaView
              onBack={() => setRoute({ view: 'atrium' })}
              onFinish={(s) => setArenaScore(s)}
              onSelectExhibit={(id) => setRoute({ view: 'exhibit', id })}
            />
          )}
        </main>
      )}

      {/* Dunhuang Vermilion Left Drawer */}
      {showDrawer && (
        <MuseumDrawer
          currentView={route.view}
          onNavigate={handleDrawerNav}
          onOpenSearch={() => setShowPalette(true)}
          onOpenRag={() => setShowRag(true)}
          onClose={() => setShowDrawer(false)}
        />
      )}

      {/* 100% Offline Local RAG Assistant */}
      {showRag && (
        <RagAssistantModal
          onClose={() => setShowRag(false)}
          onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
          onOpenLiterature={() => setRoute({ view: 'literature' })}
        />
      )}

      {showIcebreaker && (
        <IcebreakerModal
          onClose={() => setShowIcebreaker(false)}
          onJumpExhibit={(id) => {
            setShowIcebreaker(false);
            setRoute({ view: 'exhibit', id });
          }}
        />
      )}

      {showPalette && (
        <CommandPalette onClose={() => setShowPalette(false)} onExecute={handlePaletteAction} />
      )}

      {showShortcuts && <ShortcutModal onClose={() => setShowShortcuts(false)} />}

      {!zenMode && route.view !== 'exterior' && activeTour && (
        <GuidedTourBar
          tourId={activeTour.id}
          stepIdx={activeTour.step}
          onStepTo={(nextIdx, target) => {
            setActiveTour({ id: activeTour.id, step: nextIdx });
            setRoute(target);
          }}
          onExit={() => setActiveTour(null)}
        />
      )}

      {!zenMode && route.view !== 'exterior' && route.view !== 'atrium' && (
        <CuratorWidget
          messages={route.view === 'exhibit' ? EXHIBITS[route.id].guides : ATRIUM_GUIDES}
          contextLabel={breadcrumbLabel}
        />
      )}

      {toast && (
        <div
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 26,
            transform: 'translateX(-50%)',
            zIndex: 60,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 20px',
            borderRadius: 999,
            background: '#7d352b',
            border: '1px solid #f2d57e',
            color: '#fff8ee',
            fontSize: 13.5,
            fontWeight: 600,
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
          }}
        >
          <CheckCircle2 size={18} color="#fde4b0" />
          {toast}
        </div>
      )}
    </>
  );
};

export default App;
