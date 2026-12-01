// The Setting-Out: a plan of a front garden that redraws as the visitor
// chooses the size of the front, the cars, a path, a border, the surface and
// the kerb — and a card that reads the plan out: parking, hard area, where the
// rain goes, what England's planning rule means for it, what the kerb needs.
// "Start a request with this plan" opens the form with those answers. Built
// pages render the default plan (the same as the browser's first render);
// the controls appear with JavaScript. Nothing is stored.
import { useEffect, useId, useState, type ReactNode } from 'react';
import { useHref, useSite } from '../site/context';
import { text } from '../site/model';
import {
  BAY,
  CAR_CHOICES,
  DEFAULT_PLAN,
  DEPTHS,
  FRONTAGES,
  KERBS,
  SURFACES,
  planOf,
  readout,
  requestQuery,
  type Plan,
  type PlanState,
  type SurfaceId,
} from '../site/setting-out';

// ---- The drawing ------------------------------------------------------------

const S = 36; // px per metre
const VW = 504;
const TOP = 46;
const HOUSE = 2.4; // metres of house shown above its front
const PAVEMENT = 2 * S;
const ROAD = 62;

/** The drawing's rows for a plan: the house front, the boundary, the kerb, the road and the height (px). */
function rows(depth: number) {
  const yF = TOP + HOUSE * S;
  const yB = yF + depth * S;
  const kerb = yB + PAVEMENT;
  const road = kerb + ROAD;
  return { yF, yB, kerb, road, height: road + 44 };
}

function Patterns({ p }: { p: string }) {
  return (
    <defs>
      <pattern id={`${p}-house`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="9" className="so-hatch" />
      </pattern>
      <pattern id={`${p}-neighbour`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="14" className="so-hatch so-hatch--faint" />
      </pattern>
      <pattern id={`${p}-block`} width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M0 9 L9 0 L18 9 M0 18 L9 9 L18 18" className="so-tex" />
      </pattern>
      <pattern id={`${p}-permeable`} width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M0 9 L9 0 L18 9 M0 18 L9 9 L18 18" className="so-tex" />
        <circle cx="9" cy="4.5" r="1.2" className="so-dot" />
        <circle cx="9" cy="13.5" r="1.2" className="so-dot" />
      </pattern>
      <pattern id={`${p}-resin`} width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="4" r="1" className="so-dot" />
        <circle cx="11" cy="2" r="0.8" className="so-dot" />
        <circle cx="7" cy="9" r="1.1" className="so-dot" />
        <circle cx="14" cy="11" r="0.9" className="so-dot" />
        <circle cx="2" cy="13" r="0.8" className="so-dot" />
        <circle cx="10" cy="15" r="1" className="so-dot" />
      </pattern>
      <pattern id={`${p}-tarmac`} width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" className="so-tarmac" />
        <circle cx="4" cy="5" r="0.7" className="so-dot so-dot--faint" />
        <circle cx="11" cy="10" r="0.7" className="so-dot so-dot--faint" />
      </pattern>
      <pattern id={`${p}-gravel`} width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M0 0 H18 V18" className="so-grid" />
        <circle cx="5" cy="5" r="2" className="so-stone" />
        <circle cx="13" cy="7" r="1.6" className="so-stone" />
        <circle cx="8" cy="13" r="1.8" className="so-stone" />
        <circle cx="15" cy="15" r="1.3" className="so-stone" />
      </pattern>
      <pattern id={`${p}-setts`} width="12" height="12" patternUnits="userSpaceOnUse">
        <rect x="1" y="1" width="8" height="4" className="so-sett" />
        <rect x="-4" y="7" width="8" height="4" className="so-sett" />
        <rect x="6" y="7" width="8" height="4" className="so-sett" />
      </pattern>
      <pattern id={`${p}-undecided`} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
        <line x1="0" y1="0" x2="0" y2="22" className="so-hatch so-hatch--faint" strokeDasharray="3 5" />
      </pattern>
      <pattern id={`${p}-plants`} width="20" height="20" patternUnits="userSpaceOnUse">
        <circle cx="6" cy="6" r="4" className="so-plant" />
        <circle cx="15" cy="15" r="3.4" className="so-plant" />
      </pattern>
      <pattern id={`${p}-flags`} width="36" height="27" patternUnits="userSpaceOnUse">
        <path d="M0 0 H36 M0 13.5 H36 M18 0 V13.5 M9 13.5 V27 M27 13.5 V27" className="so-joint" />
      </pattern>
      <pattern id={`${p}-slabs`} width="32" height="24" patternUnits="userSpaceOnUse">
        <path d="M0 0 H32 V24" className="so-joint so-joint--faint" />
      </pattern>
      <marker id={`${p}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 Z" className="so-arrowhead" />
      </marker>
    </defs>
  );
}

/** A car seen from above, inside its bay. */
function Car({ x, y }: { x: number; y: number }) {
  const w = 1.8 * S;
  const h = 4.3 * S;
  const cx = x + (BAY.width * S - w) / 2;
  const cy = y + (BAY.length * S - h) / 2;
  return (
    <g className="so-car">
      <rect x={cx} y={cy} width={w} height={h} rx="12" />
      <path d={`M${cx + 6} ${cy + h * 0.3} Q${cx + w / 2} ${cy + h * 0.24} ${cx + w - 6} ${cy + h * 0.3} M${cx + 6} ${cy + h * 0.74} Q${cx + w / 2} ${cy + h * 0.79} ${cx + w - 6} ${cy + h * 0.74}`} />
    </g>
  );
}

const m = (n: number) => `${Number.isInteger(n) ? n.toFixed(1) : n.toFixed(1)} m`;

export function PlanDrawing({ plan, idPrefix, title }: { plan: Plan; idPrefix: string; title: string }) {
  const p = idPrefix;
  const s = plan.state;
  const W = plan.width * S;
  const x0 = (VW - W) / 2;
  const x1 = x0 + W;
  const { yF, yB, kerb: KERB_Y, road: ROAD_Y2, height: VH } = rows(plan.depth);
  const door = x0 + plan.door * S;
  const border = s.border ? S : 0;
  const bays = plan.bays.map((b) => ({ x: x0 + b.x * S, y: yF + b.y * S }));
  const frontBays = bays.filter((b) => Math.abs(b.y + BAY.length * S - yB) < 1);
  const openFrom = frontBays.length ? Math.min(...frontBays.map((b) => b.x)) : null;
  const openTo = frontBays.length ? Math.max(...frontBays.map((b) => b.x)) + BAY.width * S : null;
  const r = readout(plan);
  // The front boundary, with openings for the path and the drive.
  const openings = [...(s.path ? [[door, door + S]] : []), ...(openFrom !== null && openTo !== null ? [[openFrom - 6, openTo + 6]] : [])].sort((a, b) => a[0]! - b[0]!);
  const boundary: string[] = [];
  let cursor = x0;
  for (const [a, b] of openings) {
    if (a! > cursor) boundary.push(`M${cursor} ${yB} H${a}`);
    cursor = Math.max(cursor, b!);
  }
  if (cursor < x1) boundary.push(`M${cursor} ${yB} H${x1}`);
  // Where the rain goes.
  const paveLeft = x0 + border;
  const water = plan.water;
  const arrowsY = [0.3, 0.55, 0.8].map((f) => yF + plan.depth * S * f);
  // The soakaway (underground, drawn dashed): in a clear strip if there is one, else behind the bays, else under one.
  const minBay = plan.bays.length ? Math.min(...plan.bays.map((b) => b.x)) : plan.width;
  const pathEnd = s.path ? plan.door + 1 : 0;
  const backFree = plan.bays.length && plan.bays.every((b) => Math.abs(b.y - (plan.depth - BAY.length)) < 0.01) ? plan.depth - BAY.length : plan.bays.length ? 0 : plan.depth;
  const soak = (() => {
    if (s.path && plan.door >= 1.4) return { x: plan.door / 2, y: plan.depth - 1.3 };
    if (minBay - pathEnd >= 1.4) return { x: (pathEnd + minBay) / 2, y: plan.depth - 1.3 };
    if (backFree >= 2.2) return { x: (Math.max(pathEnd, 0) + plan.width) / 2, y: backFree / 2 };
    return { x: (plan.bays[0]?.x ?? 0) + BAY.width / 2, y: plan.depth - 2.2, under: true };
  })() as { x: number; y: number; under?: boolean };
  const soakX = x0 + soak.x * S;
  const soakY = yF + soak.y * S;
  const soakR = Math.min(22, (Math.min(soak.x, 0.7) * S) - 2);
  const onPath = (x: number) => s.path && x > door - 8 && x < door + S + 8;
  // Soak-through marks on a 1 m grid (every other cell), over clear ground only: not the path, not a bay.
  const soakMarks: Array<[number, number]> = [];
  for (let gy = 0.5; gy < plan.depth; gy += 1)
    for (let gx = (Math.round(gy - 0.5) % 2) * 1 + 0.5; gx < plan.width - (paveLeft - x0) / S; gx += 2) {
      const x = paveLeft + gx * S;
      const y = yF + gy * S;
      if (x > x1 - 10 || onPath(x) || bays.some((b) => x > b.x - 9 && x < b.x + BAY.width * S + 9 && y > b.y - 9 && y < b.y + BAY.length * S + 9)) continue;
      soakMarks.push([x, y]);
    }
  // Underground, so drawn dashed — over a car when it can only go under a bay.
  const soakaway = (
    <g className={`so-soak-group${soak.under ? ' so-soak-group--under' : ''}`}>
      <path d={`M${soakX} ${yB - 12} V${soakY + soakR}`} className="so-pipe" />
      <circle cx={soakX} cy={soakY} r={soakR} className="so-soakaway" />
      <text x={soakX} y={soakY - soakR - 6} className="so-text so-text--small so-text--soak" textAnchor="middle">
        Soakaway
      </text>
    </g>
  );
  const surfaceFill = `url(#${p}-${s.surface})`;
  const titleId = `${p}-title`;
  const descId = `${p}-desc`;
  return (
    <svg className="so-drawing" viewBox={`0 0 ${VW} ${VH}`} role="img" aria-labelledby={`${titleId} ${descId}`}>
      <title id={titleId}>{title}</title>
      <desc id={descId}>{r.description}</desc>
      <Patterns p={p} />
      <rect width={VW} height={VH} className="so-paper" />
      {/* Neighbours either side. */}
      {x0 > 4 ? (
        <>
          <rect x="0" y={TOP} width={x0} height={yF - TOP} fill={`url(#${p}-neighbour)`} />
          <rect x={x1} y={TOP} width={VW - x1} height={yF - TOP} fill={`url(#${p}-neighbour)`} />
          {x0 > 70 ? (
            <>
              <text x={x0 / 2} y={yF + 28} className="so-text so-text--faint so-minor" textAnchor="middle">
                Neighbour
              </text>
              <text x={x1 + (VW - x1) / 2} y={yF + 28} className="so-text so-text--faint so-minor" textAnchor="middle">
                Neighbour
              </text>
            </>
          ) : null}
        </>
      ) : null}
      <path d={`M${x0} ${TOP} V${yB} M${x1} ${TOP} V${yB}`} className="so-line so-line--boundary" />
      {/* The house, the damp-proof course and the door. */}
      <rect x={x0} y={TOP} width={W} height={yF - TOP} fill={`url(#${p}-house)`} className="so-house" />
      <text x={x0 + W / 2} y={TOP + (yF - TOP) / 2 + 6} className="so-text so-text--house" textAnchor="middle">
        House
      </text>
      <path d={`M${x0} ${yF - 5} H${x1}`} className="so-line so-line--dpc" />
      <text x={x1 - 6} y={yF - 11} className="so-text so-text--small so-minor" textAnchor="end">
        DPC · surface 150 mm below
      </text>
      <path d={`M${x0} ${yF} H${door} M${door + S} ${yF} H${x1}`} className="so-line so-line--house" />
      <path d={`M${door} ${yF} V${yF - S} A${S} ${S} 0 0 1 ${door + S} ${yF}`} className="so-line so-line--door" />
      {/* The front garden: the surface, the border, the path. */}
      <rect x={paveLeft} y={yF} width={x1 - paveLeft} height={plan.depth * S} className="so-ground" />
      <rect x={paveLeft} y={yF} width={x1 - paveLeft} height={plan.depth * S} fill={surfaceFill} className="so-surface" />
      {s.border ? (
        <>
          <rect x={x0} y={yF} width={border} height={plan.depth * S} fill={`url(#${p}-plants)`} className="so-border" />
          <text x={x0 + border / 2} y={yF + plan.depth * S * 0.5} className="so-text so-text--small so-minor" textAnchor="middle" transform={`rotate(-90 ${x0 + border / 2} ${yF + plan.depth * S * 0.5})`}>
            Border
          </text>
        </>
      ) : null}
      {s.path ? (
        <>
          <rect x={door} y={yF} width={S} height={plan.depth * S} className="so-path-ground" />
          <rect x={door} y={yF} width={S} height={plan.depth * S} fill={`url(#${p}-flags)`} className="so-path" />
          <text x={door + S / 2} y={yF + plan.depth * S * 0.5} className="so-text so-text--small so-minor" textAnchor="middle" transform={`rotate(-90 ${door + S / 2} ${yF + plan.depth * S * 0.5})`}>
            Path
          </text>
        </>
      ) : null}
      {/* The rain. */}
      {water === 'border'
        ? arrowsY.map((y, i) => <path key={i} d={`M${x1 - 18} ${y} H${paveLeft + 8}`} className="so-fall" markerEnd={`url(#${p}-arrow)`} />)
        : water === 'channel'
          ? [0.25, 0.5, 0.75].map((f, i) => {
              const x = paveLeft + (x1 - paveLeft) * f;
              return <path key={i} d={`M${x} ${yF + 22} V${yB - 22}`} className="so-fall" markerEnd={`url(#${p}-arrow)`} />;
            })
          : water === 'through'
            ? soakMarks.map(([x, y], i) => (
                <g key={i} className="so-soak">
                  <circle cx={x} cy={y} r="7" />
                  <path d={`M${x - 3.5} ${y - 1} L${x} ${y + 3} L${x + 3.5} ${y - 1}`} />
                </g>
              ))
            : null}
      {water === 'channel' ? (
        <>
          <rect x={paveLeft} y={yB - 12} width={x1 - paveLeft} height="9" className="so-channel" />
          <path d={`M${paveLeft + 2} ${yB - 7.5} H${x1 - 2}`} className="so-channel-grate" />
          {soak.under ? null : soakaway}
        </>
      ) : null}
      {/* Bays and cars. */}
      {bays.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width={BAY.width * S} height={BAY.length * S} className="so-bay" />
          <Car x={b.x} y={b.y} />
          {i === 0 ? (
            <text x={b.x + (BAY.width * S) / 2} y={b.y + 16} className="so-text so-text--bay so-minor" textAnchor="middle">
              2.5 × 5.0 m
            </text>
          ) : null}
        </g>
      ))}
      {water === 'channel' && soak.under ? soakaway : null}
      <path d={boundary.join(' ')} className="so-line so-line--front" />
      {/* Pavement, kerb, road. */}
      {s.kerb === 'none' && s.cars > 0 ? (
        <>
          <rect x="0" y={yB} width={VW} height={ROAD_Y2 - yB} className="so-road" />
          <text x={VW / 2} y={yB + 44} className="so-text so-text--road" textAnchor="middle">
            Private road or lane
          </text>
        </>
      ) : (
        <>
          <rect x="0" y={yB} width={VW} height={PAVEMENT} className="so-pavement-ground" />
          <rect x="0" y={yB} width={VW} height={PAVEMENT} fill={`url(#${p}-slabs)`} className="so-pavement" />
          {plan.missing > 0 ? null : (
            <text x="14" y={yB + 40} className="so-text so-text--small so-minor">
              Pavement
            </text>
          )}
          <rect x="0" y={KERB_Y} width={VW} height={ROAD_Y2 - KERB_Y} className="so-road" />
          <path d={`M0 ${KERB_Y + 31} H${VW}`} className="so-centre-line" />
          <path d={`M0 ${KERB_Y} H${VW}`} className="so-kerb" />
          {openFrom !== null && openTo !== null && s.cars > 0 ? (
            <>
              <path d={`M${openFrom - 18} ${KERB_Y} L${openFrom} ${KERB_Y + 5} H${openTo} L${openTo + 18} ${KERB_Y}`} className={`so-crossing so-crossing--${s.kerb}`} />
              {s.kerb === 'wider' ? <path d={`M${openTo - BAY.width * S * 0.9} ${KERB_Y + 5} H${openTo}`} className="so-crossing so-crossing--existing-part" /> : null}
              <text x={(openFrom + openTo) / 2} y={KERB_Y - 10} className="so-text so-text--kerb" textAnchor="middle">
                {s.kerb === 'existing' ? 'Dropped kerb' : s.kerb === 'new' ? 'New dropped kerb · council' : 'Wider crossing · council'}
              </text>
            </>
          ) : null}
        </>
      )}
      {plan.missing > 0 ? (
        <g className="so-warning">
          <rect x={VW / 2 - 130} y={yB + 8} width="260" height="34" rx="2" />
          <text x={VW / 2} y={yB + 31} className="so-text so-text--warning" textAnchor="middle">
            {plan.missing === 1 ? '1 car does not fit' : `${plan.missing} cars do not fit`}
          </text>
        </g>
      ) : null}
      {/* Dimension strings. */}
      <g className="so-dim">
        <path d={`M${x0} ${TOP - 18} H${x1} M${x0} ${TOP - 25} V${TOP - 11} M${x1} ${TOP - 25} V${TOP - 11}`} />
        <text x={x0 + W / 2} y={TOP - 25} className="so-text so-text--dim" textAnchor="middle">
          {m(plan.width)}
        </text>
        <path d={`M${x1 + 16} ${yF} V${yB} M${x1 + 9} ${yF} H${x1 + 23} M${x1 + 9} ${yB} H${x1 + 23}`} />
        <text x={x1 + 30} y={yF + (yB - yF) / 2} className="so-text so-text--dim" textAnchor="middle" transform={`rotate(90 ${x1 + 30} ${yF + (yB - yF) / 2})`}>
          {m(plan.depth)}
        </text>
      </g>
      {/* Scale bar and title block. */}
      <g className="so-scale so-minor" transform={`translate(14 ${VH - 22})`}>
        <rect width={S} height="6" className="so-scale-a" />
        <rect x={S} width={S} height="6" className="so-scale-b" />
        <rect x={2 * S} width={3 * S} height="6" className="so-scale-a" />
        <text x="0" y="-5" className="so-text so-text--tiny">
          0
        </text>
        <text x={2 * S} y="-5" className="so-text so-text--tiny" textAnchor="middle">
          2
        </text>
        <text x={5 * S} y="-5" className="so-text so-text--tiny" textAnchor="middle">
          5 m
        </text>
      </g>
      <text x={VW - 14} y={VH - 16} className="so-text so-text--tiny so-minor" textAnchor="end">
        Setting-out · a drawing of the idea · not for construction
      </text>
    </svg>
  );
}

// ---- The controls -----------------------------------------------------------

function Choices<T extends string | number>({ label, value, options, onChange, hint }: { label: string; value: T; options: ReadonlyArray<{ value: T; label: ReactNode }>; onChange: (v: T) => void; hint?: string }) {
  const id = useId();
  return (
    <div className="so-group" role="group" aria-labelledby={`${id}-label`}>
      <p className="so-group-label" id={`${id}-label`}>
        {label}
        {hint ? <span className="so-group-hint"> {hint}</span> : null}
      </p>
      <div className="so-options">
        {options.map((o) => (
          <button key={String(o.value)} type="button" className="so-button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" className="so-button so-toggle" aria-pressed={on} onClick={() => onChange(!on)}>
      <span className="so-toggle-box" aria-hidden="true" />
      {label}
    </button>
  );
}

// ---- The section ------------------------------------------------------------

const SURFACE_IDS = new Set<string>(SURFACES.map((s) => s.id));

export function SettingOut() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const [state, setState] = useState<PlanState>(DEFAULT_PLAN);
  const set = <K extends keyof PlanState>(key: K, value: PlanState[K]) => setState((s) => ({ ...s, [key]: value }));
  // A service page can open the Setting-Out with its surface chosen (/?surface=resin#setting-out). Applied once.
  useEffect(() => {
    const surface = new URLSearchParams(location.search).get('surface');
    if (surface && SURFACE_IDS.has(surface)) setState((s) => ({ ...s, surface: surface as SurfaceId }));
  }, []);
  const plan = planOf(state);
  const r = readout(plan);
  const note = text(v, `setting.${state.surface}`);
  // Each button's name starts with its visible words (WCAG 2.5.3) and says the rest to screen readers only.
  const frontageOptions = FRONTAGES.map((f) => ({ value: f.id, label: <><strong>{f.label}</strong> <span>{f.width} m</span><span className="visually-hidden"> wide, {f.house}</span></> }));
  const depthOptions = DEPTHS.map((d) => ({ value: d.id, label: <><strong>{d.label}</strong> <span>{d.depth} m</span><span className="visually-hidden"> from the house to the pavement</span></> }));
  const carOptions = CAR_CHOICES.map((c) => ({ value: c.value, label: c.value === 0 ? c.label : <>{c.label}<span className="visually-hidden"> {c.value === 1 ? 'car' : 'cars'}</span></> }));
  return (
    <section className="setting-out" id="setting-out" aria-labelledby="setting-out-title">
      <div className="so-inner">
        <header className="so-head">
          <p className="kicker kicker--light">The Setting-Out</p>
          <h2 id="setting-out-title" className="display so-title">
            {text(v, 'setting.title') || 'Set out your front'}
          </h2>
          {text(v, 'setting.intro') ? <p className="so-intro">{text(v, 'setting.intro')}</p> : null}
        </header>
        <div className="so-stage">
        <div className="so-controls" aria-label="Choose the front, the cars and the surface">
          <Choices label="How wide is the front?" value={state.frontage} options={frontageOptions} onChange={(x) => set('frontage', x)} />
          <Choices label="How deep, house to pavement?" value={state.depth} options={depthOptions} onChange={(x) => set('depth', x)} />
          <Choices label="How many cars?" value={state.cars} options={carOptions} onChange={(x) => set('cars', x)} />
          <div className="so-group" role="group" aria-labelledby="so-also-label">
            <p className="so-group-label" id="so-also-label">
              And also
            </p>
            <div className="so-options">
              <Toggle label="A path to the door" on={state.path} onChange={(x) => set('path', x)} />
              <Toggle label="Keep a border" on={state.border} onChange={(x) => set('border', x)} />
            </div>
          </div>
          <Choices label="The surface" value={state.surface} options={SURFACES.map((s) => ({ value: s.id, label: s.label }))} onChange={(x) => set('surface', x)} />
          {state.cars > 0 ? <Choices label="The kerb" hint="where the drive meets the pavement" value={state.kerb} options={KERBS.map((k) => ({ value: k.id, label: k.label }))} onChange={(x) => set('kerb', x)} /> : null}
        </div>
        <figure className="so-figure">
          <PlanDrawing plan={plan} idPrefix="so" title="The Setting-Out: your front, drawn from above" />
          <figcaption>{text(v, 'setting.disclaimer')}</figcaption>
        </figure>
        </div>
        <div className="so-card">
          <p className="kicker kicker--light">Your setting-out</p>
          <h3 className="so-card-title">{r.title}</h3>
          <p className="visually-hidden" aria-live="polite">
            {r.description}
          </p>
          <dl className="so-readout">
            <div>
              <dt>Parking</dt>
              <dd className={plan.missing ? 'so-readout-warning' : undefined}>{r.parking}</dd>
            </div>
            <div>
              <dt>Area</dt>
              <dd>{r.area}</dd>
            </div>
            <div>
              <dt>{plan.surface.label}</dt>
              <dd>{note}</dd>
            </div>
            <div>
              <dt>The rain</dt>
              <dd>{r.rain}</dd>
            </div>
            <div>
              <dt>Planning (England)</dt>
              <dd>{r.planning}</dd>
            </div>
            <div>
              <dt>The kerb</dt>
              <dd>{r.kerb}</dd>
            </div>
          </dl>
          <p className="so-visit">
            <strong>On the visit:</strong> the levels against the damp-proof course, the covers and meters, and what runs underneath.
          </p>
          <a className="button button--chalk button--large so-cta" href={href(requestQuery(state))}>
            Start a request with this plan
          </a>
          <p className="so-small">Flats, listed buildings and Article 4 areas follow other rules, and Wales has its own. Nothing here is a design, a price or a permission.</p>
        </div>
        <p className="nojs-only so-nojs">The plan shows a typical semi with two cars. With JavaScript on, you can change the front, the cars and the surface.</p>
      </div>
    </section>
  );
}
