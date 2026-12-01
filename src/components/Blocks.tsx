import { useState, type ReactNode } from 'react';
import { currencyExponent, formatMoney, type Business, type ProjectImage, type ProjectSummary, type Service } from '@profitstudio/service-business-engine';
import { useHref, useMounted, useSite } from '../site/context';
import { chainage, coverImage, imagePairs, list, monthLabel, paragraphs, text } from '../site/model';
import type { PhotoId } from '../site/photos.generated';
import { BundledPicture, MediaPicture } from './Picture';

/** The bundled photograph for each of the ten default services (used until the owner uploads one). */
export const SERVICE_PHOTOS: Record<string, PhotoId> = {
  'block-paving': 'block',
  'resin-bound': 'resin',
  tarmac: 'tarmac',
  gravel: 'gravel',
  'stone-and-setts': 'setts-rows',
  patios: 'side-path',
  'paths-and-steps': 'buff-path',
  drainage: 'drain',
  repairs: 'moss',
  'drive-planning': 'planning',
};

/** The surface a service lays, as the Setting-Out knows it (for "try it on the plan" links). */
export const SERVICE_SURFACE: Record<string, string> = {
  'block-paving': 'block',
  'resin-bound': 'resin',
  tarmac: 'tarmac',
  gravel: 'gravel',
  'stone-and-setts': 'setts',
  'drive-planning': 'undecided',
};

/** Where the rain goes on each default surface — general and true, never a performance claim. */
export const SERVICE_RAIN: Record<string, string> = {
  'block-paving': 'Sheds the rain — unless permeable blocks',
  'resin-bound': 'Porous, where its base drains',
  tarmac: 'Sheds the rain: the water is planned',
  gravel: 'The rain drains through',
  'stone-and-setts': 'Sheds the rain, unless laid open-jointed',
};

export function ServiceImage({ service, sizes, priority, className }: { service: Service; sizes: string; priority?: boolean; className?: string }) {
  if (service.image) return <MediaPicture image={service.image} sizes={sizes} priority={priority} className={className} />;
  const bundled = SERVICE_PHOTOS[service.slug];
  return bundled ? <BundledPicture id={bundled} sizes={sizes} priority={priority} className={className} /> : <div className={`${className ?? ''} picture-blank`} aria-hidden="true" />;
}

/** "From £450", or null without a price or a currency. */
export function priceOf(service: Service, business: Business): string | null {
  if (service.startingPriceMinor === null || !business.currency) return null;
  const major = service.startingPriceMinor / 10 ** currencyExponent(business.currency);
  const label = Number.isInteger(major)
    ? new Intl.NumberFormat(business.locale || 'en-GB', { style: 'currency', currency: business.currency, maximumFractionDigits: 0 }).format(major)
    : formatMoney(service.startingPriceMinor, business.currency, business.locale);
  return `From ${label}`;
}

/** A legend swatch, as on a drawing's key: the hatch the plan uses for this kind of work. */
export function Swatch({ slug }: { slug: string }) {
  const kind = slug in SERVICE_PHOTOS ? slug : 'other';
  const shapes: Record<string, ReactNode> = {
    'block-paving': <path d="M0 12 L12 0 L24 12 L36 0 L48 12 M0 24 L12 12 L24 24 L36 12 L48 24 M0 36 L12 24 L24 36 L36 24 L48 36 M0 48 L12 36 L24 48 L36 36 L48 48" />,
    'resin-bound': (
      <g className="swatch-fill">
        {[
          [6, 7], [17, 4], [29, 9], [41, 5], [11, 17], [23, 20], [37, 16], [5, 29], [18, 31], [31, 27], [43, 30], [10, 41], [25, 42], [38, 40],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 1.6 : 2.2} />
        ))}
      </g>
    ),
    tarmac: (
      <g>
        <rect width="48" height="48" className="swatch-dark" />
        <path d="M0 40 H48" className="swatch-light" strokeDasharray="6 5" />
      </g>
    ),
    gravel: (
      <g>
        <path d="M0 16 H48 M0 32 H48 M16 0 V48 M32 0 V48" className="swatch-faint" />
        {[
          [7, 7, 3], [24, 9, 2.5], [40, 6, 2.8], [9, 24, 2.6], [25, 25, 3.2], [41, 23, 2.4], [8, 40, 3], [24, 41, 2.4], [39, 40, 2.9],
        ].map(([x, y, rr], i) => (
          <circle key={i} cx={x} cy={y} r={rr} />
        ))}
      </g>
    ),
    'stone-and-setts': <path d="M2 2 H14 V10 H2 Z M18 2 H30 V10 H18 Z M34 2 H46 V10 H34 Z M-6 14 H6 V22 H-6 Z M10 14 H22 V22 H10 Z M26 14 H38 V22 H26 Z M42 14 H54 V22 H42 Z M2 26 H14 V34 H2 Z M18 26 H30 V34 H18 Z M34 26 H46 V34 H34 Z M-6 38 H6 V46 H-6 Z M10 38 H22 V46 H10 Z M26 38 H38 V46 H26 Z M42 38 H54 V46 H42 Z" />,
    patios: <path d="M0 0 H48 V48 M0 16 H48 M0 32 H48 M24 0 V16 M12 16 V32 M36 16 V32 M24 32 V48" />,
    'paths-and-steps': <path d="M0 8 H48 M0 18 H48 M0 28 H48 M0 38 H48 M14 0 V48 M34 0 V48" />,
    drainage: (
      <g>
        <rect x="0" y="18" width="48" height="12" />
        <path d="M6 20 V28 M12 20 V28 M18 20 V28 M24 20 V28 M30 20 V28 M36 20 V28 M42 20 V28" />
        <path d="M24 2 V14 M18 8 L24 14 L30 8 M24 46 V34" />
      </g>
    ),
    repairs: <path d="M0 0 H48 V48 H0 Z M0 16 H48 M0 32 H48 M16 0 V16 M32 16 V32 M16 32 V48 M20 21 L26 26 L23 31 M30 6 L34 10" />,
    'drive-planning': (
      <g>
        <path d="M6 6 H42 V42 H6 Z" strokeDasharray="4 3" />
        <circle cx="6" cy="6" r="3" className="swatch-pin" />
        <circle cx="42" cy="6" r="3" className="swatch-pin" />
        <circle cx="42" cy="42" r="3" className="swatch-pin" />
        <circle cx="6" cy="42" r="3" className="swatch-pin" />
      </g>
    ),
    other: <path d="M0 48 L48 0 M-12 36 L36 -12 M12 60 L60 12" />,
  };
  return (
    <svg className={`swatch swatch--${kind}`} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {shapes[kind]}
    </svg>
  );
}

function ServiceRow({ service }: { service: Service }) {
  const { data } = useSite();
  const href = useHref();
  const price = priceOf(service, data.business);
  const rain = SERVICE_RAIN[service.slug];
  return (
    <li className="service-row">
      <a href={href(`/services/${service.slug}/`)} className="service-row-link">
        <Swatch slug={service.slug} />
        <span className="service-row-text">
          <span className="service-row-name">{service.name}</span>
          {service.summary ? <span className="service-row-summary">{service.summary}</span> : null}
          {rain ? <span className="service-row-rain">{rain}</span> : null}
        </span>
        <span className="service-row-image">
          <ServiceImage service={service} sizes="(min-width: 64em) 200px, (min-width: 40em) 24vw, 30vw" />
        </span>
        <span className="service-row-price">{price ?? service.priceNote ?? 'Ask for a quotation'}</span>
      </a>
    </li>
  );
}

/** A drive surface as a card on the materials board: the photograph first, its swatch, its rain. */
function ServiceCard({ service }: { service: Service }) {
  const { data } = useSite();
  const href = useHref();
  const price = priceOf(service, data.business);
  const rain = SERVICE_RAIN[service.slug];
  return (
    <li className="service-card">
      <a href={href(`/services/${service.slug}/`)} className="service-card-link">
        <span className="service-card-image">
          <ServiceImage service={service} sizes="(min-width: 80em) 240px, (min-width: 64em) 19vw, (min-width: 40em) 30vw, 92vw" />
          <Swatch slug={service.slug} />
        </span>
        <span className="service-card-name">{service.name}</span>
        {service.summary ? <span className="service-card-summary">{service.summary}</span> : null}
        {rain ? <span className="service-row-rain">{rain}</span> : null}
        <span className="service-card-price">{price ?? service.priceNote ?? 'Ask for a quotation'}</span>
      </a>
    </li>
  );
}

const GROUPS: ReadonlyArray<{ id: string; label: string; slugs: readonly string[] }> = [
  { id: 'drive', label: 'Surfaces for a drive', slugs: ['block-paving', 'resin-bound', 'tarmac', 'gravel', 'stone-and-setts'] },
  { id: 'around', label: 'Around the house', slugs: ['patios', 'paths-and-steps'] },
  { id: 'under', label: 'Underneath and after', slugs: ['drainage', 'repairs'] },
  { id: 'plan', label: 'Not decided yet', slugs: ['drive-planning'] },
];
const groupOf = (slug: string) => GROUPS.find((g) => g.slugs.includes(slug))?.id ?? 'other';

/**
 * The services as a drawing's key: grouped (surfaces for a drive, around the
 * house, underneath and after, not decided yet), each with the swatch the plan
 * uses. A service the key does not know (an owner's own) goes under "Other work".
 */
export function ServiceKey({ services, headingLevel = 3, board = true }: { services: Service[]; headingLevel?: 2 | 3; board?: boolean }) {
  if (!services.length) return <p className="empty">Services will appear here once they are published.</p>;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const groups = [...GROUPS.map((g) => ({ id: g.id, label: g.label })), { id: 'other', label: 'Other work' }];
  return (
    <div className="service-key">
      {groups.map((g) => {
        const inGroup = services.filter((s) => groupOf(s.slug) === g.id);
        if (!inGroup.length) return null;
        return (
          <section key={g.id} className={`service-group service-group--${g.id}`} aria-label={g.label}>
            <Heading className="service-group-title">{g.label}</Heading>
            {board && g.id === 'drive' && inGroup.length >= 3 ? (
              <ul className={`service-board service-board--${inGroup.length}`}>
                {inGroup.map((s) => (
                  <ServiceCard key={s.slug} service={s} />
                ))}
              </ul>
            ) : (
              <ul className="service-rows">
                {inGroup.map((s) => (
                  <ServiceRow key={s.slug} service={s} />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function ProjectMeta({ project }: { project: ProjectSummary }) {
  const { data } = useSite();
  const month = monthLabel(project.completedMonth, data.business.locale);
  const parts = [project.place, month].filter(Boolean);
  return parts.length ? <p className="meta">{parts.join(' · ')}</p> : null;
}

export function ProjectTile({ project, sizes, large = false, headingLevel = 3, index }: { project: ProjectSummary; sizes: string; large?: boolean; headingLevel?: 2 | 3; index?: number }) {
  const { data } = useSite();
  const href = useHref();
  const cover = coverImage(project);
  const hasPair = imagePairs(project.images).pairs.length > 0;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`project-tile${large ? ' project-tile--large' : ''}`}>
      <a href={href(`/projects/${project.slug}/`)} className="project-tile-link">
        <div className="project-tile-image">
          {cover ? <MediaPicture image={cover} sizes={sizes} alt="" /> : <div className="picture-blank" aria-hidden="true" />}
          <span className="project-tile-tags" aria-hidden="true">
            {hasPair ? <span className="tag">Before / after</span> : null}
            {data.mode !== 'live' ? <span className="tag">Demonstration</span> : null}
          </span>
        </div>
        <span className="project-tile-caption">
          {index !== undefined ? <span className="project-tile-ref" aria-hidden="true">{`Detail ${String(index + 1).padStart(2, '0')}`}</span> : null}
          <Heading className="project-tile-title">{project.title}</Heading>
        </span>
      </a>
      <ProjectMeta project={project} />
      {project.services.length ? <p className="project-tile-services">{project.services.map((s) => s.name).join(' · ')}</p> : null}
    </article>
  );
}

/**
 * Before and after, side by side as built. Once the page is interactive it
 * becomes one frame with a slider (a native range input: keyboard and
 * screen reader friendly).
 */
export function BeforeAfter({ before, after, sizes }: { before: ProjectImage; after: ProjectImage; sizes: string }) {
  const mounted = useMounted();
  const [split, setSplit] = useState(50);
  if (!mounted) {
    return (
      <div className="before-after before-after--static">
        <figure>
          <MediaPicture image={before} sizes={sizes} />
          <figcaption>Before</figcaption>
        </figure>
        <figure>
          <MediaPicture image={after} sizes={sizes} />
          <figcaption>After</figcaption>
        </figure>
      </div>
    );
  }
  return (
    <figure className="before-after before-after--slider" style={{ ['--split' as string]: `${split}%` }}>
      <div className="before-after-frame">
        <MediaPicture image={after} sizes={sizes} className="before-after-after" />
        <MediaPicture image={before} sizes={sizes} className="before-after-before" />
        <span className="before-after-label before-after-label--before" aria-hidden="true">
          Before
        </span>
        <span className="before-after-label before-after-label--after" aria-hidden="true">
          After
        </span>
        <span className="before-after-handle" aria-hidden="true" />
      </div>
      <label className="before-after-control">
        <span className="visually-hidden">Compare before and after: percentage of the before photo shown</span>
        <input type="range" min={0} max={100} step={1} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-valuetext={`${split}% before, ${100 - split}% after`} />
      </label>
      <figcaption className="visually-hidden">
        Before: {before.alt}. After: {after.alt}.
      </figcaption>
    </figure>
  );
}

/** The process along a chainage line — 0+000, 0+010… — the way road and drive drawings measure distance. */
export function Process() {
  const { data } = useSite();
  const steps = list<{ title?: string; body?: string }>(data.values, 'process.steps').filter((s) => (s.title ?? '').trim());
  if (!steps.length) return null;
  return (
    <section className="section process" aria-labelledby="process-title">
      <div className="section-head">
        <p className="kicker">How it works</p>
        <h2 id="process-title" className="section-title">
          {text(data.values, 'process.title') || 'From a request to a finished drive'}
        </h2>
      </div>
      <ol className={`chainage chainage--${steps.length}`}>
        {steps.map((s, i) => (
          <li key={i} className="chainage-step">
            <span className="chainage-mark" aria-hidden="true">
              {chainage(i)}
            </span>
            <h3>{s.title}</h3>
            {s.body ? <p>{s.body}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

export type CheckId = 'planning' | 'kerb' | 'dpc' | 'underneath' | 'protected' | 'roots';
export const CHECK_IDS: readonly CheckId[] = ['planning', 'kerb', 'dpc', 'underneath', 'protected', 'roots'];

/** A line drawing for each check. */
function CheckIcon({ id }: { id: CheckId }) {
  const paths: Record<CheckId, string> = {
    planning: 'M8 6h22l10 10v26H8Z M30 6v10h10 M14 26h20 M14 32h20 M14 38h12',
    kerb: 'M4 18h12l6 10h4l6-10h12 M4 38h8 M18 38h12 M36 38h8',
    dpc: 'M6 8h36v18H6Z M6 22h36 M6 34h36 M24 26v8 M20 30l4 4 4-4',
    underneath: 'M4 14h40 M10 24h28 M8 34c6 0 6 6 12 6s6-6 12-6 6 6 12 6 M24 14v10',
    protected: 'M24 6 6 18v24h36V18Z M18 42V28h12v14 M24 6v-1',
    roots: 'M24 4c-8 0-12 6-12 12 0 5 4 9 12 9s12-4 12-9c0-6-4-12-12-12Z M24 25v9 M4 34h40 M24 34c-2 4-6 6-10 8 M24 34c2 4 6 6 10 8 M24 34v10',
  };
  return (
    <svg className="check-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d={paths[id]} />
    </svg>
  );
}

/** "Before anything is dug": the checks behind a drive, and that the form is not an emergency line. */
export function Checks({ compact = false }: { compact?: boolean }) {
  const { data } = useSite();
  const v = data.values;
  const ids = compact ? CHECK_IDS.slice(0, 4) : CHECK_IDS;
  return (
    <section className="checks" aria-labelledby="checks-title">
      <div className="checks-inner">
        <div className="checks-head">
          <p className="kicker">Before a quotation</p>
          <h2 id="checks-title" className="display checks-title">
            {text(v, 'checks.title') || 'Before anything is dug'}
          </h2>
          {text(v, 'checks.intro') ? <p>{text(v, 'checks.intro')}</p> : null}
          <figure className="checks-photo">
            <BundledPicture id="subbase" sizes="(min-width: 64em) 30vw, 90vw" />
            <figcaption>What a drive stands on: crushed stone, compacted in layers.</figcaption>
          </figure>
        </div>
        <ol className="checks-list">
          {ids.map((id, i) => (
            <li key={id}>
              <span className="checks-pin" aria-hidden="true">
                {`P${i + 1}`}
              </span>
              <CheckIcon id={id} />
              <h3>{text(v, `check.${id}.title`)}</h3>
              <p>{text(v, `check.${id}.body`)}</p>
            </li>
          ))}
        </ol>
        <p className="checks-urgent" role="note">
          <strong>Not an emergency line.</strong> {text(v, 'checks.urgent').replace(/^This website is not an emergency line\.\s*/, '')}
        </p>
      </div>
    </section>
  );
}

export function Faq({ headingId = 'faq-title' }: { headingId?: string }) {
  const { data } = useSite();
  const items = list<{ question?: string; answer?: string }>(data.values, 'faq.items').filter((q) => (q.question ?? '').trim());
  if (!items.length) return null;
  return (
    <section className="section faq" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId} className="section-title">
          {text(data.values, 'faq.title') || 'Questions'}
        </h2>
      </div>
      <div className="faq-list">
        {items.map((q, i) => (
          <details key={i} className="faq-item">
            <summary>{q.question}</summary>
            {paragraphs(q.answer ?? '').map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </details>
        ))}
      </div>
    </section>
  );
}

export function ClosingBand({ title, body, service }: { title?: string; body?: string; service?: string }) {
  const { data } = useSite();
  const href = useHref();
  const heading = title ?? text(data.values, 'home.closingTitle');
  const words = body ?? text(data.values, 'home.closingBody');
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="closing-inner">
        <h2 id="closing-title" className="display closing-title">
          {heading || 'Tell us about the front'}
        </h2>
        <div className="closing-side">
          {words ? <p>{words}</p> : null}
          <a className="button button--accent button--large" href={href(service ? `/quote/?service=${encodeURIComponent(service)}` : '/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Ask about a drive'}
          </a>
        </div>
      </div>
    </section>
  );
}

export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: ReactNode; title: ReactNode; intro?: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      {eyebrow ? <div className="kicker">{eyebrow}</div> : null}
      <h1 className="display page-title">{title}</h1>
      {intro ? <p className="page-intro">{intro}</p> : null}
      {children}
    </header>
  );
}

/** Service areas as kerb stencils: the postcode district large, the place under it. */
export function AreaStencils({ headingId }: { headingId?: string }) {
  const { data } = useSite();
  if (!data.areas.length) return null;
  return (
    <ul className="area-stencils" aria-labelledby={headingId}>
      {data.areas.map((a) => (
        <li key={a.name} className="area-stencil">
          {a.postcodePrefixes.length ? <span className="area-stencil-code">{a.postcodePrefixes.join(' · ')}</span> : null}
          <span className="area-stencil-name">{a.name}</span>
        </li>
      ))}
    </ul>
  );
}
