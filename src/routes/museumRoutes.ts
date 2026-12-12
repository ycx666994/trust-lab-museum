import { EXHIBITS, ExhibitId, PersonaId } from '../data/museumData';
import type { BlueprintTarget } from '../components/SpatialBlueprintModal';

export type Route =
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

export type SimpleView = Exclude<Route['view'], 'exhibit'>;

export const ROUTE_LABELS: Record<SimpleView, string> = {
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

export function routeToHash(r: Route): string {
  if (r.view === 'exterior') return '#/';
  if (r.view === 'exhibit') return `#/exhibit/${r.id}`;
  return `#/${r.view}`;
}

export function hashToRoute(hash: string): Route {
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

export const ATRIUM_GUIDES: Record<PersonaId, string> = {
  wu: '欢迎来到 Trust Lab 实体感线上博物馆！在三维室内全景图里直接点击任意金色地标就能进馆，不懂的概念随时点右上角「AI 智能问答」！',
  ce: '点击左上角「≡」打开敦煌风格馆藏总目，内含 24 篇顶会《文献知见录》、识词释义翻翻卡与地下自主科研双子星实验室。',
  pi: '强推「红笔排雷室」和「AI 审讯法庭」，还可以去「审计护照」导出你的实体烫金入馆纪念票根！',
  dang: '按 Ctrl+K 全馆检索，按 Z 禅模式隐去界面，按 T 随时切换温润白昼文博厅与夜间暗厅。',
};
