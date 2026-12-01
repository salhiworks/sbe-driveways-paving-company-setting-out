import { useHref, useSite } from '../site/context';
import { image, text } from '../site/model';
import { BundledPicture, MediaPicture } from './Picture';

/** "Set out on paper *before anything is dug.*" → the asterisked words drawn on a string line between two pins. */
export function Headline({ text: value }: { text: string }) {
  const parts = value.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
          <em key={i} className="line-em">
            {part.slice(1, -1)}
          </em>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

/**
 * A 90° herringbone of 2:1 blocks as one repeating 4 × 4 tile (the lattice
 * (1,1), (2,−2) has the rectangular period 4 × 4), in units of `u` px; the
 * plan turns it 45°. Joint lines only — the colour is the fill under them.
 */
function herringbone(u: number): string {
  const out: string[] = [];
  for (let a = -6; a <= 10; a++)
    for (let b = -4; b <= 4; b++) {
      const x = a + 2 * b;
      const y = a - 2 * b;
      for (const [rx, ry, w, h] of [
        [x, y, 2, 1],
        [x + 2, y - 1, 1, 2],
      ] as const)
        if (rx < 4 && rx + w > 0 && ry < 4 && ry + h > 0) out.push(`M${rx * u} ${ry * u}h${w * u}v${h * u}h${-w * u}Z`);
    }
  return out.join('');
}
const HERRINGBONE = herringbone(11);

/** A car seen from above (in a bay of the hero's plan). */
function CarTop() {
  return (
    <svg className="hp-car" viewBox="0 0 100 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <rect x="15" y="12" width="70" height="176" rx="16" />
      <path d="M21 62 Q50 50 79 62 M21 150 Q50 160 79 150" />
    </svg>
  );
}

/**
 * The hero's plan: a front garden seen from above — the house along the top,
 * a planted border and a flagstone path to the door on the left, a
 * herringbone drive with two parking bays, the pavement, a dropped kerb and
 * the road — drawn at plan scale, with the paving photographed in a detail
 * callout (the owner's photo, or the demonstration one).
 */
function HeroPlan() {
  const { data } = useSite();
  const own = image(data.values, 'home.heroImage');
  return (
    <figure className="hero-plan">
      <div className="hp-sheet" role="img" aria-label="A plan of a front garden, seen from above: the house along the top, a planted border and a stone path to the door on the left, a herringbone drive with two parking bays, then the pavement, a dropped kerb and the road. A circle shows the paving close up.">
        <svg className="hp-drive" aria-hidden="true" focusable="false">
          <defs>
            <pattern id="hp-herringbone" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="44" height="44" className="hp-herringbone-fill" />
              <path d={HERRINGBONE} className="hp-herringbone-joints" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hp-herringbone)" />
        </svg>
        <div className="hp-house" aria-hidden="true">
          <span className="plan-label hp-house-label">House</span>
          <span className="hp-door" />
        </div>
        <span className="hp-dpc" aria-hidden="true">
          <span className="plan-label">DPC · surface 150 mm below</span>
        </span>
        <div className="hp-border" aria-hidden="true">
          <span className="plan-label">Border</span>
        </div>
        <div className="hp-path" aria-hidden="true">
          <span className="plan-label">Path</span>
        </div>
        <span className="hp-bay hp-bay--a" aria-hidden="true">
          <CarTop />
          <span className="plan-label">Bay 2.5 × 5 m</span>
        </span>
        <span className="hp-bay hp-bay--b" aria-hidden="true">
          <CarTop />
        </span>
        <span className="hp-fall" aria-hidden="true">
          <span className="plan-label">Fall 1:80 → border</span>
        </span>
        <div className="hp-pavement" aria-hidden="true" />
        <span className="hp-kerb" aria-hidden="true">
          <span className="hp-crossing">
            <span className="plan-label">Dropped kerb</span>
          </span>
        </span>
        <div className="hp-road" aria-hidden="true" />
        <span className="hp-target" aria-hidden="true" />
      </div>
      <svg className="hp-leader" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <line className="hp-leader--wide" x1="76.5" y1="48" x2="66" y2="62" />
        <line className="hp-leader--narrow" x1="80.5" y1="28" x2="82" y2="61.5" />
      </svg>
      <div className="hp-detail">
        <div className="hp-detail-photo">
          {own ? <MediaPicture image={own} sizes="(min-width: 64em) 340px, 45vw" priority /> : <BundledPicture id="hero" sizes="(min-width: 64em) 340px, 45vw" priority />}
        </div>
        <span className="plan-label hp-detail-label">Detail A · the paving, close up</span>
      </div>
      <figcaption>{own ? 'A plan of the idea — not to scale' : 'A plan of the idea, not to scale · detail: demonstration photograph'}</figcaption>
    </figure>
  );
}

export function Hero() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const secondary = text(v, 'home.secondaryLabel');
  const secondaryLink = text(v, 'home.secondaryLink');
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-head">
        <div className="hero-titles">
          {text(v, 'home.eyebrow') ? <p className="kicker hero-kicker">{text(v, 'home.eyebrow')}</p> : null}
          <h1 id="hero-title" className="display hero-title">
            <Headline text={text(v, 'home.headline')} />
          </h1>
        </div>
        <div className="hero-side">
          {text(v, 'home.intro') ? <p className="hero-intro">{text(v, 'home.intro')}</p> : null}
          <div className="hero-actions">
            <a className="button button--accent button--large" href={href('/quote/')}>
              {text(v, 'home.primaryCta') || 'Ask about a drive'}
            </a>
            {secondary && secondaryLink ? (
              <a className="link-arrow" href={secondaryLink.startsWith('#') ? secondaryLink : href(secondaryLink)}>
                {secondary}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <HeroPlan />
    </section>
  );
}
