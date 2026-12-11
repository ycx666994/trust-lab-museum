import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Compass,
  Globe,
  Menu,
  Moon,
  Music,
  Search,
  Sun,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EXHIBIT_LIST, EXHIBITS, ExhibitId, PersonaId } from './data/museumData';
import { ExteriorDestination, MuseumExteriorView } from './components/MuseumExteriorView';
import { IndoorMapAtriumView } from './components/IndoorMapAtriumView';
import { TourSelectorView } from './components/TourSelectorView';
import { MuseumDrawer, DrawerRoute } from './components/MuseumDrawer';
import { RagAssistantModal } from './components/RagAssistantModal';
import { ExhibitShell } from './components/ExhibitShell';
import { GUIDE_PROFILES, GuideSelection, stopGuideSpeech } from './data/guidesData';
import { Lang, MUSEUM_I18N } from './data/i18n';
import type { CuratedRef } from './components/CuratorStudioView';
import { BlueprintTarget } from './components/SpatialBlueprintModal';
import { GUIDED_TOURS, GuidedTourBar, TourId } from './components/GuidedTourBar';
import { IcebreakerModal } from './components/IcebreakerModal';
import { CommandPalette, PaletteAction } from './components/CommandPalette';
import { ShortcutModal } from './components/ShortcutModal';
import { CuratorWidget } from './components/CuratorWidget';
import { GuideTourOverlay } from './components/GuideTourOverlay';
import { VisitorAuthModal } from './components/VisitorAuthModal';
import { GUIDE_CUSTOM_ROUTES, GuideStopTarget } from './data/guideRoutesData';
import {
  VisitorAccount,
  computeVisitorPerks,
  ensureVisitorAccount,
  loadCurrentAccount,
} from './data/visitorProfile';
import { museumAudio } from './engines/audio';
import { museumSoundscape, SoundZone } from './engines/ambientSoundscape';

// Route-level React.lazy code splitting to keep initial bundle ultra-fast (<200KB)
const LiteratureArchiveView = lazy(() => import('./components/LiteratureArchiveView').then((m) => ({ default: m.LiteratureArchiveView })));
const GlossaryView = lazy(() => import('./components/GlossaryView').then((m) => ({ default: m.GlossaryView })));
const PassportView = lazy(() => import('./components/PassportView').then((m) => ({ default: m.PassportView })));
const ArenaView = lazy(() => import('./components/ArenaView').then((m) => ({ default: m.ArenaView })));
const InfamyHallView = lazy(() => import('./components/InfamyHallView').then((m) => ({ default: m.InfamyHallView })));
const CourtroomView = lazy(() => import('./components/CourtroomView').then((m) => ({ default: m.CourtroomView })));
const SubmitWallView = lazy(() => import('./components/SubmitWallView').then((m) => ({ default: m.SubmitWallView })));
const ResearchVaultView = lazy(() => import('./components/ResearchVaultView').then((m) => ({ default: m.ResearchVaultView })));
const TimelineRiverView = lazy(() => import('./components/TimelineRiverView').then((m) => ({ default: m.TimelineRiverView })));
const LiveMachineView = lazy(() => import('./components/LiveMachineView').then((m) => ({ default: m.LiveMachineView })));
const RedPenAuditView = lazy(() => import('./components/RedPenAuditView').then((m) => ({ default: m.RedPenAuditView })));
const RogueAiGameView = lazy(() => import('./components/RogueAiGameView').then((m) => ({ default: m.RogueAiGameView })));
const KnowledgeGraphView = lazy(() => import('./components/KnowledgeGraphView').then((m) => ({ default: m.KnowledgeGraphView })));
const GuideSelectorView = lazy(() => import('./components/GuideSelectorView').then((m) => ({ default: m.GuideSelectorView })));
const PrologueView = lazy(() => import('./components/PrologueView').then((m) => ({ default: m.PrologueView })));
const CloudGamesView = lazy(() => import('./components/CloudGamesView').then((m) => ({ default: m.CloudGamesView })));
const Maze3DGameView = lazy(() => import('./components/Maze3DGameView').then((m) => ({ default: m.Maze3DGameView })));
const MurderMysteryView = lazy(() => import('./components/MurderMysteryView').then((m) => ({ default: m.MurderMysteryView })));
const ExamHallView = lazy(() => import('./components/ExamHallView').then((m) => ({ default: m.ExamHallView })));
const IndustrialAuditLabView = lazy(() => import('./components/IndustrialAuditLabView').then((m) => ({ default: m.IndustrialAuditLabView })));
const CuratorStudioView = lazy(() => import('./components/CuratorStudioView').then((m) => ({ default: m.CuratorStudioView })));

const ExhibitM1Mirage = lazy(() => import('./exhibits/ExhibitM1Mirage').then((m) => ({ default: m.ExhibitM1Mirage })));
const ExhibitM2Horizon = lazy(() => import('./exhibits/ExhibitM2Horizon').then((m) => ({ default: m.ExhibitM2Horizon })));
const ExhibitM3Temp = lazy(() => import('./exhibits/ExhibitM3Temp').then((m) => ({ default: m.ExhibitM3Temp })));
const ExhibitM4Jailbreak = lazy(() => import('./exhibits/ExhibitM4Jailbreak').then((m) => ({ default: m.ExhibitM4Jailbreak })));
const ExhibitM5Watermark = lazy(() => import('./exhibits/ExhibitM5Watermark').then((m) => ({ default: m.ExhibitM5Watermark })));
const ExhibitM6Calib = lazy(() => import('./exhibits/ExhibitM6Calib').then((m) => ({ default: m.ExhibitM6Calib })));
const ExhibitM7Adv = lazy(() => import('./exhibits/ExhibitM7Adv').then((m) => ({ default: m.ExhibitM7Adv })));
const ExhibitM8Goodhart = lazy(() => import('./exhibits/ExhibitM8Goodhart').then((m) => ({ default: m.ExhibitM8Goodhart })));
const ExhibitM9Deepfake = lazy(() => import('./exhibits/ExhibitM9Deepfake').then((m) => ({ default: m.ExhibitM9Deepfake })));
const ExhibitM10Bias = lazy(() => import('./exhibits/ExhibitM10Bias').then((m) => ({ default: m.ExhibitM10Bias })));
const ExhibitM11Agent = lazy(() => import('./exhibits/ExhibitM11Agent').then((m) => ({ default: m.ExhibitM11Agent })));
const ExhibitM12Collapse = lazy(() => import('./exhibits/ExhibitM12Collapse').then((m) => ({ default: m.ExhibitM12Collapse })));

type Route =
  | BlueprintTarget
  | { view: 'guides' }
  | { view: 'prologue' }
  | { view: 'tours' }
  | { view: 'graph' }
  | { view: 'literature' }
  | { view: 'glossary' }
  | { view: 'rogue' }
  | { view: 'cloudgames' }
  | { view: 'maze3d' }
  | { view: 'murder' }
  | { view: 'exam' }
  | { view: 'audit-lab' };

type SimpleView = Exclude<Route['view'], 'exhibit'>;

const ROUTE_LABELS: Record<SimpleView, string> = {
  exterior: '博物馆外观广场',
  atrium: '大厅三维地图',
  tours: '选择游览方式',
  guides: '选择专属导游',
  prologue: '序厅 · 守馆人叙事',
  graph: '织识 · 知识图谱',
  literature: 'AI 失效文献知见录',
  glossary: '识词释义',
  vault: '地下自主科研实验室',
  redpen: '红笔排雷室',
  rogue: '黑心 AI 模拟器',
  cloudgames: '云游戏专区',
  maze3d: '指标塔 · 3D 迷宫',
  murder: '黑箱罗生门 · 剧本杀',
  exam: '科举殿试 · 考场与金榜',
  'audit-lab': '工业级模型体检台 (CSV)',
  machine: '00 号可开机裸机',
  infamy: 'AI 翻车墓碑廊',
  courtroom: 'AI 审讯法庭',
  timeline: '50 年时间长河',
  studio: '我的私人策展室',
  passport: '审计护照与纪念票根',
  wall: '观众翻车投稿墙',
  arena: '鉴伪官挑战赛',
};

const VALID_SIMPLE_VIEWS = new Set<string>(Object.keys(ROUTE_LABELS));

function routeToHash(r: Route): string {
  if (r.view === 'exterior') return '#/';
  if (r.view === 'exhibit') return `#/exhibit/${r.id}`;
  return `#/${r.view}`;
}

function hashToRoute(hash: string): Route {
  const withoutQuery = hash.split('?')[0] || '';
  const cleaned = withoutQuery.replace(/^#\/?/, '').trim().toLowerCase();
  if (!cleaned) return { view: 'exterior' };
  const parts = cleaned.split('/');
  if (parts[0] === 'exhibit' && parts[1] && parts[1] in EXHIBITS) {
    return { view: 'exhibit', id: parts[1] as ExhibitId };
  }
  if (VALID_SIMPLE_VIEWS.has(parts[0])) {
    return { view: parts[0] as SimpleView } as Route;
  }
  return { view: 'exterior' };
}

const ATRIUM_GUIDES: Record<PersonaId, string> = {
  wu: '欢迎来到 Trust Lab 实体感线上博物馆！在三维室内全景图里直接点击任意金色地标就能进馆，不懂的概念随时点右上角「AI 智能问答」！',
  ce: '点击左上角「≡」打开敦煌风格馆藏总目，内含 24 篇顶会《文献知见录》、识词释义翻翻卡与地下自主科研双子星实验室。',
  pi: '强推「红笔排雷室」和「AI 审讯法庭」，还可以去「审计护照」导出你的实体烫金入馆纪念票根！',
  dang: '按 Ctrl+K 全馆检索，按 Z 禅模式隐去界面，按 T 随时切换温润白昼文博厅与夜间暗厅。',
};

const STORAGE_STAMP = 'trustlab.v2.stamped';
const STORAGE_STUDIO = 'trustlab.v5.studio';
const STORAGE_KG_LIT = 'trustlab.v8.kg_lit';
const STORAGE_GUIDE = 'trustlab.v9.guide';
const STORAGE_AUTO_VOICE = 'trustlab.v13.auto_voice';

export const App: React.FC = () => {
  const [route, setRoute] = useState<Route>(() => hashToRoute(window.location.hash));

  // Bidirectional Hash URL sync for GitHub Pages (supports refresh, Back/Forward, and direct exhibit links)
  useEffect(() => {
    const target = routeToHash(route);
    if (window.location.hash !== target) {
      window.location.hash = target;
    }
  }, [route]);

  useEffect(() => {
    const onHashChange = () => {
      const next = hashToRoute(window.location.hash);
      setRoute((prev) => {
        if (prev.view === next.view && (prev.view !== 'exhibit' || (next.view === 'exhibit' && prev.id === next.id))) {
          return prev;
        }
        return next;
      });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const [soundOn, setSoundOn] = useState(true);
  const [autoVoiceOn, setAutoVoiceOn] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AUTO_VOICE);
      if (saved === 'false') return false;
    } catch {
      // ignore
    }
    return true;
  });
  const toggleAutoVoice = useCallback(() => {
    setAutoVoiceOn((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_AUTO_VOICE, String(next));
      } catch {
        // ignore
      }
      if (!next) stopGuideSpeech();
      return next;
    });
  }, []);
  const [ambientOn, setAmbientOn] = useState(false);
  const [lang, setLang] = useState<Lang>('zh');
  const t = MUSEUM_I18N[lang];
  const toggleLang = useCallback(() => setLang((l) => (l === 'zh' ? 'en' : 'zh')), []);
  const [theme, setTheme] = useState<'day' | 'night'>('day');
  const [zenMode, setZenMode] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showRag, setShowRag] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState<string | null>(null);
  const [pendingExteriorDest, setPendingExteriorDest] = useState<ExteriorDestination | null>(null);
  const [visitor, setVisitor] = useState<VisitorAccount | null>(() => loadCurrentAccount());
  const [perksTick, setPerksTick] = useState(0);
  const activeVisitor: VisitorAccount = visitor ?? {
    id: 'guest',
    nickname: '未登记访客',
    avatar: '🏮',
    createdAt: '',
  };
  const visitorPerks = React.useMemo(
    () => (visitor ? computeVisitorPerks(visitor.nickname) : null),
    [visitor, perksTick],
  );
  const [showIcebreaker, setShowIcebreaker] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [activeTour, setActiveTour] = useState<{ id: TourId; step: number } | null>(null);
  const [guideTour, setGuideTour] = useState<{
    active: boolean;
    stopIndex: number;
    beat: 'intro' | 'interact' | 'outro';
  }>({ active: false, stopIndex: 0, beat: 'intro' });
  const [arenaScore, setArenaScore] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [guideCheer, setGuideCheer] = useState<string | null>(null);
  const [guideFromExterior, setGuideFromExterior] = useState(true);
  const [selectedGuide, setSelectedGuide] = useState<GuideSelection>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_GUIDE) as GuideSelection | null;
      if (saved === 'none' || saved === 'wu' || saved === 'ce' || saved === 'pi' || saved === 'dang') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'wu';
  });

  const handleConfirmGuide = useCallback((next: GuideSelection) => {
    setSelectedGuide(next);
    try {
      localStorage.setItem(STORAGE_GUIDE, next);
    } catch {
      // ignore
    }
    if (guideFromExterior) {
      setGuideTour({ active: false, stopIndex: -1, beat: 'intro' });
      setRoute({ view: 'prologue' });
    } else if (next !== 'none') {
      setActiveTour(null);
      setGuideTour({ active: true, stopIndex: -1, beat: 'intro' });
      setRoute({ view: 'atrium' });
    } else {
      setGuideTour({ active: false, stopIndex: -1, beat: 'intro' });
      setRoute({ view: 'atrium' });
    }
  }, [guideFromExterior]);

  // Sync procedural 4-Wing Ambient Soundscape with current location
  useEffect(() => {
    const zone: SoundZone =
      route.view === 'exhibit'
        ? EXHIBITS[route.id].wing
        : route.view === 'vault' || route.view === 'machine'
        ? 'vault'
        : 'atrium';
    museumSoundscape.setZone(zone);
  }, [route]);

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
        if (selectedGuide !== 'none') {
          const cheers = GUIDE_PROFILES[selectedGuide].stampCheers;
          setGuideCheer(cheers[next.size % cheers.length]);
          setGuideTour((gt) => (gt.active ? { ...gt, beat: 'outro' } : gt));
        }
        return next;
      });
    },
    [showToast, selectedGuide]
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
    setGuideTour((g) => ({ ...g, active: false }));
    setActiveTour({ id: tourId, step: 0 });
    setRoute(first.target);
  }, []);

  const startGuideCustomRoute = useCallback(
    (guideOverride?: GuideSelection) => {
      const g = guideOverride ?? selectedGuide;
      if (g === 'none') {
        setRoute({ view: 'atrium' });
        return;
      }
      // Always arrive at the 3D Atrium FIRST so the guide introduces the Atrium's features
      // and explains Free-Roam vs Guided Route before leading Stop 1!
      setActiveTour(null);
      setGuideTour({ active: true, stopIndex: -1, beat: 'intro' });
      setRoute({ view: 'atrium' });
    },
    [selectedGuide],
  );

  const goToGuideStop = useCallback((nextIndex: number, target: GuideStopTarget) => {
    setGuideTour({ active: true, stopIndex: nextIndex, beat: 'intro' });
    setRoute(target);
  }, []);

  const handleExteriorEnter = (dest: ExteriorDestination) => {
    if (!visitor) {
      setPendingExteriorDest(dest);
      setAuthPromptReason('🏛️ 入馆前请先亲手创建昵称或选择已有昵称登录，完成后将自动带您入馆！');
      setShowAuthModal(true);
      return;
    }
    if (dest === 'guides') setGuideFromExterior(true);
    setRoute({ view: dest });
  };

  const handleDrawerNav = (v: DrawerRoute) => {
    if (v === 'guides') setGuideFromExterior(false);
    setRoute({ view: v });
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (route.view === 'exterior' && !visitor) {
          setAuthPromptReason('🏛️ 请先完成访客昵称注册或登录后再使用全馆检索入馆！');
          setShowAuthModal(true);
          return;
        }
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
    route.view === 'exhibit'
      ? `展馆 ${EXHIBITS[route.id].number} · ${EXHIBITS[route.id].title}`
      : ROUTE_LABELS[route.view];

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
          lang={lang}
          onToggleLang={toggleLang}
          visitor={visitor}
          onOpenAuth={() => {
            setPendingExteriorDest(null);
            setAuthPromptReason(null);
            setShowAuthModal(true);
          }}
          onRequireAuthForEnter={(dest) => {
            setPendingExteriorDest(dest);
            setAuthPromptReason('🏛️ 入馆前请先亲手创建昵称或选择已有昵称登录，完成后将自动带您步入博物馆！');
            setShowAuthModal(true);
          }}
          onEnter={handleExteriorEnter}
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

      {/* Ultra-Minimal Dunhuang × Palace Museum Top Header (hidden on L0 exterior, L0.5 foyer & prologue) */}
      {route.view !== 'exterior' && route.view !== 'guides' && route.view !== 'prologue' && !zenMode && (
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
                  {t.brandTitle}
                </div>
                <div className="topbar-brand-sub" style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {t.breadcrumbRoot}
                  <strong style={{ color: '#7d352b' }}>{breadcrumbLabel}</strong>
                </div>
              </div>
            </button>
          </div>

          {/* Right: Clean Functional Pills */}
          <div className="topbar-actions">
            {selectedGuide !== 'none' && !guideTour.active && (
              <button
                className="nav-pill active hide-on-mobile"
                onClick={() => {
                  museumAudio.chime();
                  startGuideCustomRoute();
                }}
                title={`跟随 ${GUIDE_PROFILES[selectedGuide].name} 开启专属 5 站剧情路线`}
              >
                <Compass size={14} /> 跟随{GUIDE_PROFILES[selectedGuide].name}带路
              </button>
            )}

            <button
              className="nav-pill hide-on-mobile"
              onClick={() => {
                museumAudio.click();
                setGuideFromExterior(false);
                setRoute({ view: 'guides' });
              }}
              title="更换专属动漫导游或切换静默漫游"
            >
              <UserCheck size={14} />{' '}
              {selectedGuide === 'none' ? t.topGuidePick : `${t.topGuidePrefix}${GUIDE_PROFILES[selectedGuide].name}`}
            </button>

            <button
              className={`nav-pill hide-on-mobile ${route.view === 'tours' ? 'active' : ''}`}
              onClick={() => {
                museumAudio.click();
                setRoute({ view: 'tours' });
              }}
            >
              <Compass size={14} /> {t.topTours}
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
              <Bot size={14} color="#fde4b0" /> <span className="hide-on-phone">{t.topRag}</span><span className="show-on-phone-only">问答</span>
            </button>

            <button
              className="nav-pill"
              title="点击修改昵称或切换访客账号"
              onClick={() => {
                museumAudio.click();
                setShowAuthModal(true);
              }}
              style={{
                padding: '6px 12px',
                fontSize: 12.2,
                fontWeight: 800,
                borderColor: 'rgba(180, 83, 9, 0.45)',
                background: 'rgba(242, 213, 126, 0.16)',
              }}
            >
              <span>{activeVisitor.avatar}</span>
              {visitorPerks?.titleLabel && (
                <span style={{ color: '#b45309', fontSize: 11.2 }}>{visitorPerks.titleLabel}</span>
              )}
              <span>{activeVisitor.nickname}</span>
            </button>

            <button
              className="nav-pill hide-on-phone"
              title="切换中英文界面 / Toggle Language"
              onClick={() => {
                museumAudio.click();
                toggleLang();
              }}
              style={{ padding: '7px 10px', fontSize: 12 }}
            >
              <Globe size={14} /> {lang === 'zh' ? 'EN' : '中'}
            </button>

            <button
              className={`nav-pill hide-on-phone ${autoVoiceOn ? 'active' : ''}`}
              title={autoVoiceOn ? '导游自动语音已开启（点击关闭）' : '导游自动语音已关闭（点击开启）'}
              onClick={() => {
                museumAudio.click();
                toggleAutoVoice();
              }}
              style={{ padding: '7px 10px', fontSize: 12 }}
            >
              {autoVoiceOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
              {autoVoiceOn ? '语音开' : '语音关'}
            </button>

            <button
              className={`nav-pill hide-on-mobile ${ambientOn ? 'active' : ''}`}
              title={ambientOn ? '关闭四翼环境声景' : '开启四翼文博环境声景（纯离线合成）'}
              onClick={() => {
                const zone: SoundZone =
                  route.view === 'exhibit'
                    ? EXHIBITS[route.id].wing
                    : route.view === 'vault'
                    ? 'vault'
                    : 'atrium';
                const nextState = museumSoundscape.toggle(zone);
                setAmbientOn(nextState);
              }}
              style={{ padding: '7px 10px' }}
            >
              <Music size={14} /> {ambientOn ? '声景开' : ''}
            </button>

            <button
              className="nav-pill hide-on-mobile"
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
              className="nav-pill hide-on-phone"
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
              className="nav-pill hide-on-phone"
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

      {/* Floating Persistent Visitor Nameplate on fullscreen immersive views (guides / prologue / zenMode) */}
      {(route.view === 'guides' || route.view === 'prologue' || (zenMode && route.view !== 'exterior')) && (
        <button
          type="button"
          onClick={() => {
            museumAudio.click();
            setShowAuthModal(true);
          }}
          title="当前访客名牌（点击切换或修改昵称）"
          style={{
            position: 'fixed',
            top: 16,
            right: 20,
            zIndex: 80,
            padding: '6px 13px',
            borderRadius: 999,
            background: 'rgba(28, 19, 14, 0.82)',
            border: '1px solid rgba(242, 213, 126, 0.65)',
            color: '#fff8ee',
            fontSize: 12.2,
            fontWeight: 800,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 6px 18px rgba(0,0,0,0.32)',
          }}
        >
          <span>{activeVisitor.avatar}</span>
          {visitorPerks?.titleLabel && <span style={{ color: '#fde68a', fontSize: 11 }}>{visitorPerks.titleLabel}</span>}
          <span>{activeVisitor.nickname}</span>
        </button>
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

      {/* Main 4-Layer View Router with Suspense Code-Splitting */}
      {route.view !== 'exterior' && (
        <main style={{ position: 'relative', zIndex: 2 }}>
          <Suspense
            fallback={
              <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
                正在步入展厅…
              </div>
            }
          >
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
              onOpenCloudGames={() => setRoute({ view: 'cloudgames' })}
              onOpenExam={() => setRoute({ view: 'exam' })}
              onOpenAuditLab={() => setRoute({ view: 'audit-lab' })}
              onOpenMachine={() => setRoute({ view: 'machine' })}
              onOpenVault={() => setRoute({ view: 'vault' })}
            />
          )}

          {route.view === 'guides' && (
            <GuideSelectorView
              currentGuide={selectedGuide}
              fromExterior={guideFromExterior}
              autoVoice={autoVoiceOn}
              onToggleAutoVoice={toggleAutoVoice}
              onConfirmGuide={handleConfirmGuide}
              onBack={() => setRoute({ view: guideFromExterior ? 'exterior' : 'atrium' })}
            />
          )}

          {route.view === 'prologue' && (
            <PrologueView
              selectedGuide={selectedGuide}
              autoVoice={autoVoiceOn}
              onToggleAutoVoice={toggleAutoVoice}
              onStartGuideRoute={() => startGuideCustomRoute()}
              onEnterAtrium={() => {
                if (selectedGuide !== 'none') {
                  startGuideCustomRoute(selectedGuide);
                } else {
                  setRoute({ view: 'atrium' });
                }
              }}
              onStartJudgeTour={() => startTour('judge')}
              onBackToGuides={() => {
                setGuideFromExterior(true);
                setRoute({ view: 'guides' });
              }}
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

          {route.view === 'cloudgames' && (
            <CloudGamesView
              onBack={() => setRoute({ view: 'atrium' })}
              onLaunchGame={(game) => setRoute({ view: game })}
            />
          )}

          {route.view === 'maze3d' && (
            <Maze3DGameView
              onBackToCloud={() => setRoute({ view: 'cloudgames' })}
              onBackToAtrium={() => setRoute({ view: 'atrium' })}
            />
          )}

          {route.view === 'murder' && (
            <MurderMysteryView
              visitor={visitor ?? ensureVisitorAccount()}
              onBack={() => setRoute({ view: 'cloudgames' })}
              onOpenExam={() => setRoute({ view: 'exam' })}
              onOpenExhibit={(id) => setRoute({ view: 'exhibit', id })}
            />
          )}

          {route.view === 'exam' && (
            <ExamHallView
              visitor={visitor ?? ensureVisitorAccount()}
              onOpenAuth={() => setShowAuthModal(true)}
              onBack={() => setRoute({ view: 'atrium' })}
              onOpenExhibit={(id) => setRoute({ view: 'exhibit', id })}
              onOpenMurder={() => setRoute({ view: 'murder' })}
              onExamCompleted={(paperId, score) => {
                setPerksTick((n) => n + 1);
                if (score >= 60) {
                  lightKgNode(`exam_${paperId}`);
                }
                showToast(`殿试交卷成功！本次得分 ${score} 分，榜单与功名已实时更新！`);
              }}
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

          {route.view === 'vault' && (
            <ResearchVaultView
              onBack={() => setRoute({ view: 'atrium' })}
              onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
              onOpenAuditLab={() => setRoute({ view: 'audit-lab' })}
            />
          )}

          {route.view === 'audit-lab' && <IndustrialAuditLabView onBack={() => setRoute({ view: 'atrium' })} />}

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
              hasGuidedOverlay={guideTour.active && selectedGuide !== 'none'}
            >
              {renderExhibitBody(route.id)}
            </ExhibitShell>
          )}

          {route.view === 'passport' && (
            <PassportView
              stamped={stamped}
              arenaScore={arenaScore}
              selectedGuide={selectedGuide}
              litKgCount={litKgNodes.size + stamped.size}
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
          </Suspense>
        </main>
      )}

      {/* Dunhuang Vermilion Left Drawer */}
      {showDrawer && (
        <MuseumDrawer
          currentView={route.view}
          lang={lang}
          onNavigate={handleDrawerNav}
          onOpenSearch={() => setShowPalette(true)}
          onOpenRag={() => setShowRag(true)}
          onClose={() => setShowDrawer(false)}
        />
      )}

      {/* Offline Visitor Registration / Login Modal */}
      {showAuthModal && (
        <VisitorAuthModal
          currentVisitor={visitor}
          promptReason={authPromptReason}
          onSelectVisitor={(acc) => {
            setVisitor(acc);
            setPerksTick((n) => n + 1);
            setAuthPromptReason(null);
            showToast(`欢迎入馆，${acc.avatar} ${acc.nickname}！你的专属名牌已全程佩戴。`);
            if (pendingExteriorDest) {
              const dest = pendingExteriorDest;
              setPendingExteriorDest(null);
              if (dest === 'guides') setGuideFromExterior(true);
              setRoute({ view: dest });
            }
          }}
          onClose={() => {
            setShowAuthModal(false);
            setPendingExteriorDest(null);
            setAuthPromptReason(null);
          }}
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

      {!zenMode &&
        route.view !== 'exterior' &&
        route.view !== 'guides' &&
        route.view !== 'prologue' &&
        guideTour.active &&
        selectedGuide !== 'none' && (
          <GuideTourOverlay
            guideId={selectedGuide}
            stopIndex={guideTour.stopIndex}
            stageBeat={guideTour.beat}
            autoVoice={autoVoiceOn}
            onGoToStop={goToGuideStop}
            onFinishTour={() => {
              setGuideTour((g) => ({ ...g, active: false }));
              setRoute({ view: 'passport' });
            }}
            onExitGuidedMode={() => setGuideTour((g) => ({ ...g, active: false }))}
          />
        )}

      {!zenMode &&
        route.view !== 'exterior' &&
        route.view !== 'guides' &&
        route.view !== 'prologue' &&
        !guideTour.active && (
        <CuratorWidget
          selectedGuide={selectedGuide}
          autoVoice={autoVoiceOn}
          onToggleAutoVoice={toggleAutoVoice}
          messages={route.view === 'exhibit' ? EXHIBITS[route.id].guides : ATRIUM_GUIDES}
          contextLabel={breadcrumbLabel}
          currentViewKey={route.view === 'exhibit' ? `exhibit:${route.id}` : route.view}
          stamped={stamped}
          cheerMessage={guideCheer}
          onOpenGuideSelector={() => {
            setGuideFromExterior(false);
            setRoute({ view: 'guides' });
          }}
          onJumpExhibit={(id) => setRoute({ view: 'exhibit', id })}
          onNavigateSpecialty={(view) => setRoute({ view })}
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
