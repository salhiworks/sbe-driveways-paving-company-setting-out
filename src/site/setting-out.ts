// The Setting-Out: a plan of a front garden, worked out from a few choices —
// how wide and deep the front is, how many cars, a path to the door, a border
// kept, the surface and the pavement crossing. Pure functions only: the
// drawing (components/SettingOut.tsx) and the tests read the same answers.
//
// What it is honest about (DESIGN.md, "The Setting-Out"):
//  - sizes are typical, not the visitor's: a car's bay is 2.5 × 5 m; two side
//    by side need about 5.5 m of width, one behind the other about 10 m of
//    depth. When cars do not fit, the drawing says so instead of squeezing them.
//  - the rain: permeable surfaces drain through (resin-bound only where its
//    base drains); others fall to a border or to a channel and a soakaway.
//  - the planning rule is England's for front gardens (Planning Portal:
//    permeable, or draining to a permeable area, or permission for more than
//    5 m²), with flats, listed buildings, Article 4 directions and Wales named
//    as different. Nothing here is a design, a price or a permission.
//  - a new or wider dropped kerb is the council's to approve.

export type FrontageId = 'narrow' | 'medium' | 'wide';
export type DepthId = 'shallow' | 'deep';
export type SurfaceId = 'block' | 'permeable' | 'resin' | 'tarmac' | 'gravel' | 'setts' | 'undecided';
export type KerbId = 'existing' | 'new' | 'wider' | 'none';
export type Cars = 0 | 1 | 2 | 3;

export interface PlanState {
  frontage: FrontageId;
  depth: DepthId;
  cars: Cars;
  path: boolean;
  border: boolean;
  surface: SurfaceId;
  kerb: KerbId;
}

export const FRONTAGES: ReadonlyArray<{ id: FrontageId; label: string; width: number; door: number; house: string }> = [
  { id: 'narrow', label: 'Narrow', width: 5, door: 1.0, house: 'a terrace' },
  { id: 'medium', label: 'Medium', width: 8, door: 1.5, house: 'a semi' },
  { id: 'wide', label: 'Wide', width: 12, door: 2.0, house: 'a detached house' },
];
export const DEPTHS: ReadonlyArray<{ id: DepthId; label: string; depth: number }> = [
  { id: 'shallow', label: 'Shallow', depth: 6 },
  { id: 'deep', label: 'Deep', depth: 11 },
];
export const CAR_CHOICES: ReadonlyArray<{ value: Cars; label: string; word: string }> = [
  { value: 0, label: 'None', word: 'no cars' },
  { value: 1, label: '1', word: 'one car' },
  { value: 2, label: '2', word: 'two cars' },
  { value: 3, label: '3', word: 'three cars' },
];

export interface SurfaceInfo {
  id: SurfaceId;
  label: string;
  /** The service the request opens with (niche.ts). */
  service: string;
  /** Does the rain go through it? 'base': only where the base underneath drains. */
  permeable: boolean | 'base' | null;
  /** Extra answers for that service's own questions (niche.ts option ids). */
  answers?: Record<string, string>;
}
export const SURFACES: readonly SurfaceInfo[] = [
  { id: 'block', label: 'Block paving', service: 'block-paving', permeable: false },
  { id: 'permeable', label: 'Permeable blocks', service: 'block-paving', permeable: true, answers: { block: 'permeable' } },
  { id: 'resin', label: 'Resin-bound', service: 'resin-bound', permeable: 'base' },
  { id: 'tarmac', label: 'Tarmac', service: 'tarmac', permeable: false },
  { id: 'gravel', label: 'Gravel in a grid', service: 'gravel', permeable: true, answers: { grid: 'grid' } },
  { id: 'setts', label: 'Setts', service: 'stone-and-setts', permeable: false, answers: { stone: 'granite' } },
  { id: 'undecided', label: 'Not decided', service: 'drive-planning', permeable: null },
];
export const KERBS: ReadonlyArray<{ id: KerbId; label: string; answer: string }> = [
  { id: 'existing', label: 'Already there', answer: 'yes' },
  { id: 'new', label: 'A new one', answer: 'new' },
  { id: 'wider', label: 'Wider', answer: 'wider' },
  { id: 'none', label: 'No pavement', answer: 'private' },
];

export const DEFAULT_PLAN: PlanState = { frontage: 'medium', depth: 'shallow', cars: 2, path: true, border: true, surface: 'block', kerb: 'new' };

/** A car's bay, in metres, and the gaps the drawing keeps. */
export const BAY = { width: 2.5, length: 5 };
const GAP = 0.3;
const EDGE = 0.2;
const BORDER = 1;
const PATH = 1;

export interface Bay {
  x: number;
  y: number;
}

export interface Plan {
  state: PlanState;
  width: number;
  depth: number;
  door: number;
  /** Bays placed (x from the left boundary, y from the house), front row first. */
  bays: Bay[];
  /** How many cars were asked for and could not be placed. */
  missing: number;
  arrangement: 'none' | 'side' | 'tandem' | 'mixed';
  /** Hard surface and border, in m² (rounded). */
  hardArea: number;
  borderArea: number;
  /** The rain: through the surface, to the border, to a channel and a soakaway — or no surface chosen. */
  water: 'through' | 'border' | 'channel' | 'undecided';
  /** Width of the dropped kerb the bays need (m), 0 without cars. */
  crossing: number;
  surface: SurfaceInfo;
}

export const frontageOf = (id: FrontageId) => FRONTAGES.find((f) => f.id === id) ?? FRONTAGES[1]!;
export const depthOf = (id: DepthId) => DEPTHS.find((d) => d.id === id) ?? DEPTHS[0]!;
export const surfaceOf = (id: SurfaceId) => SURFACES.find((s) => s.id === id) ?? SURFACES[0]!;
export const kerbOf = (id: KerbId) => KERBS.find((k) => k.id === id) ?? KERBS[1]!;

/** Work the plan out: where the bays go, the areas, where the rain goes. */
export function planOf(state: PlanState): Plan {
  const f = frontageOf(state.frontage);
  const width = f.width;
  const depth = depthOf(state.depth).depth;
  const left = state.path ? f.door + PATH + GAP : state.border ? BORDER + GAP : EDGE;
  const perRow = Math.max(0, Math.floor((width - EDGE - left) / BAY.width + 1e-9));
  const rows = depth >= 2 * BAY.length + 0.5 ? 2 : 1;
  const placed = Math.min(state.cars, perRow * rows);
  const bays: Bay[] = [];
  const frontY = depth - BAY.length;
  for (let i = 0; i < placed; i++) {
    const row = i < perRow ? 0 : 1;
    const col = row === 0 ? i : i - perRow;
    bays.push({ x: width - EDGE - BAY.width * (col + 1), y: frontY - row * BAY.length });
  }
  const frontRow = bays.filter((b) => b.y === frontY).length;
  const backRow = bays.length - frontRow;
  const arrangement = bays.length === 0 ? 'none' : backRow === 0 ? 'side' : frontRow === backRow ? 'tandem' : 'mixed';
  const borderArea = state.border ? Math.round(BORDER * depth) : 0;
  const hardArea = Math.round(width * depth - borderArea);
  const surface = surfaceOf(state.surface);
  const water = surface.permeable === null ? 'undecided' : surface.permeable ? 'through' : state.border ? 'border' : 'channel';
  return {
    state,
    width,
    depth,
    door: f.door,
    bays,
    missing: state.cars - placed,
    arrangement,
    hardArea,
    borderArea,
    water,
    crossing: frontRow ? frontRow * BAY.width + 1 : 0,
    surface,
  };
}

/** The size band of the request form (niche.ts `size`) for an area in m². */
export function sizeBand(area: number): string {
  if (area <= 20) return 'up-to-20';
  if (area <= 40) return '20-40';
  if (area <= 80) return '40-80';
  return 'over-80';
}

const CARS_ANSWER: Record<Cars, string> = { 0: 'none', 1: 'one', 2: 'two', 3: 'three' };

/** "/quote/?service=…" — the request, opened with the plan's answers (applied once, only where the service asks). */
export function requestQuery(state: PlanState): string {
  const plan = planOf(state);
  const q = new URLSearchParams();
  q.set('service', plan.surface.service);
  q.set('where', 'front');
  q.set('cars', CARS_ANSWER[state.cars]);
  q.set('size', sizeBand(plan.hardArea));
  const uses = [state.path ? 'path' : null, state.border ? 'planting' : null].filter(Boolean) as string[];
  if (uses.length) q.set('uses', uses.join(','));
  if (state.cars > 0) q.set('kerb', kerbOf(state.kerb).answer);
  for (const [k, v] of Object.entries(plan.surface.answers ?? {})) q.set(k, v);
  return `quote/?${q.toString()}`;
}

/**
 * The query parameters the form understands, and the question each fills
 * (niche.ts keys). Multi-answer questions take a comma-separated list.
 */
export const PREFILL: ReadonlyArray<{ param: string; question: string; multi?: boolean }> = [
  { param: 'where', question: 'where', multi: true },
  { param: 'cars', question: 'cars' },
  { param: 'size', question: 'size' },
  { param: 'uses', question: 'uses', multi: true },
  { param: 'kerb', question: 'kerb' },
  { param: 'block', question: 'block_type' },
  { param: 'grid', question: 'gravel_grid' },
  { param: 'stone', question: 'stone_type' },
];

const NUMBER = ['no', 'one', 'two', 'three'];
const metres = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)} m`;

/** The plan in words: the drawing's description and the card's lines. */
export function readout(plan: Plan) {
  const s = plan.state;
  const f = frontageOf(s.frontage);
  const title = `A front about ${metres(plan.width)} wide and ${metres(plan.depth)} deep`;
  const parking =
    s.cars === 0
      ? 'No parking — a garden, a path or a forecourt.'
      : plan.missing === 0
        ? `${capital(NUMBER[s.cars]!)} car${s.cars > 1 ? 's' : ''}${s.cars > 1 ? (plan.arrangement === 'side' ? ', side by side' : plan.arrangement === 'tandem' ? ', one behind the other' : ', two side by side and one behind') : ''} — each bay about 2.5 × 5 m.`
        : `${plan.bays.length ? `Only ${NUMBER[plan.bays.length]} of the ${NUMBER[s.cars]} cars fit` : 'No car fits'} on a front this size${s.path ? ' with the path where it is' : ''}. ${plan.depth < 10.5 ? 'One behind the other needs about 10 m of depth.' : 'Side by side, each car needs about 2.5 m of width.'}`;
  const area = `About ${plan.hardArea} m² of hard surface${plan.borderArea ? `, and a border of about ${plan.borderArea} m²` : ''}.`;
  const rain =
    plan.water === 'through'
      ? plan.surface.permeable === 'base'
        ? 'Soaks through the surface — on an open base that drains. Over old tarmac or concrete it would need a fall and a channel instead.'
        : 'Soaks through the surface and the open base under it.'
      : plan.water === 'border'
        ? `Falls gently (about 1 in 60 to 1 in 80) towards the border, and soaks away there.`
        : plan.water === 'channel'
          ? 'Falls to a channel drain across the front, piped to a soakaway on the property.'
          : 'Depends on the surface: choose one to see where the rain goes.';
  const planning =
    plan.water === 'through'
      ? `A permeable surface of any size needs no planning permission under England’s rule for front gardens${plan.surface.permeable === 'base' ? ' — as long as the base drains too' : ''}.`
      : plan.water === 'border'
        ? 'The rain drains to a permeable area on the property, so the surface needs no planning permission under England’s rule.'
        : plan.water === 'channel'
          ? `Taken to a soakaway, the rain stays on the property and within England’s rule. Without one, a surface like this — over 5 m² and not permeable — would need planning permission.`
          : 'In England, a front-garden surface over 5 m² needs planning permission unless it is permeable or drains to a permeable area.';
  const kerb =
    s.cars === 0
      ? 'No car crossing needed.'
      : s.kerb === 'existing'
        ? `Uses the dropped kerb already there. This layout needs a crossing about ${metres(plan.crossing)} wide; widening one needs the council’s approval.`
        : s.kerb === 'new'
          ? `A new dropped kerb, about ${metres(plan.crossing)} wide, needs the council’s approval before anything is built — some councils build it themselves. On a main road, planning permission can be needed too.`
          : s.kerb === 'wider'
            ? `Widening the crossing to about ${metres(plan.crossing)} needs the council’s approval first, as a new one does.`
            : 'No public pavement to cross — a private road or lane.';
  const words = [
    `${title}${s.border ? ', with a border along one side' : ''}${s.path ? ' and a path to the front door' : ''}.`,
    s.cars === 0 ? 'No parking bays.' : plan.missing === 0 ? `${capital(NUMBER[s.cars]!)} parking bay${s.cars > 1 ? 's' : ''}.` : `${capital(NUMBER[plan.bays.length]!)} of ${NUMBER[s.cars]} parking bays fit.`,
    `Surface: ${plan.surface.label.toLowerCase()}.`,
    `Rain: ${rain}`,
    s.cars ? `Kerb: ${kerbOf(s.kerb).label.toLowerCase()}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return { title, house: f.house, parking, area, rain, planning, kerb, description: words };
}

const capital = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
