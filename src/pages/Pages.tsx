import { useState } from 'react';
import { useHref, useMounted, useSite } from '../site/context';
import { flag, image, imagePairs, list, monthLabel, paragraphs, splitDescription, text } from '../site/model';
import { DEFAULT_PLAN, planOf, readout, surfaceOf, type SurfaceId } from '../site/setting-out';
import { BundledPicture, MediaPicture } from '../components/Picture';
import { AreaStencils, BeforeAfter, Checks, ClosingBand, Faq, PageHead, Process, ProjectTile, SERVICE_RAIN, SERVICE_SURFACE, ServiceImage, ServiceKey, Swatch, priceOf } from '../components/Blocks';
import { Hero } from '../components/Hero';
import { PlanDrawing, SettingOut } from '../components/SettingOut';
import { telHref } from '../components/Layout';

// ---- Home -------------------------------------------------------------------

export function HomePage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const featured = data.projects.filter((p) => p.featured);
  const work = (featured.length ? featured : data.projects).slice(0, 3);
  return (
    <>
      <Hero />
      {flag(v, 'setting.show') ? <SettingOut /> : null}
      <section className="section services-section" aria-labelledby="services-title">
        <div className="section-head section-head--split">
          <div>
            <p className="kicker">Services</p>
            <h2 id="services-title" className="section-title">
              {text(v, 'home.servicesTitle') || 'Services'}
            </h2>
          </div>
          {text(v, 'home.servicesIntro') ? <p className="section-intro">{text(v, 'home.servicesIntro')}</p> : null}
        </div>
        <ServiceKey services={data.services} />
      </section>
      <Checks />
      {work.length ? (
        <section className="section work-section" aria-labelledby="work-title">
          <div className="section-head section-head--split">
            <div>
              <p className="kicker">Examples</p>
              <h2 id="work-title" className="section-title">
                {text(v, 'home.workTitle') || 'From the work'}
              </h2>
            </div>
            {text(v, 'home.workIntro') ? <p className="section-intro">{text(v, 'home.workIntro')}</p> : null}
          </div>
          <div className={`work-grid work-grid--${work.length}`}>
            {work.map((p, i) => (
              <ProjectTile key={p.slug} project={p} index={i} large={i === 0} sizes={i === 0 ? '(min-width: 64em) 50vw, 100vw' : '(min-width: 64em) 24vw, 100vw'} />
            ))}
          </div>
          {data.projects.length > work.length ? (
            <p className="section-more">
              <a className="link-arrow" href={href('/projects/')}>
                All examples
              </a>
            </p>
          ) : null}
        </section>
      ) : null}
      <Process />
      {data.areas.length ? (
        <section className="section areas-strip" aria-labelledby="areas-strip-title">
          <div className="areas-strip-head">
            <p className="kicker">Areas</p>
            <h2 id="areas-strip-title" className="section-title">
              {text(v, 'areas.title') || 'Where we work'}
            </h2>
            <a className="link-arrow" href={href('/areas/')}>
              Service areas
            </a>
          </div>
          <AreaStencils headingId="areas-strip-title" />
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

// ---- Services ---------------------------------------------------------------

export function ServicesPage() {
  const { data } = useSite();
  return (
    <>
      <PageHead eyebrow={text(data.values, 'brand.descriptor')} title={text(data.values, 'home.servicesTitle') || 'Surfaces and services'} intro={text(data.values, 'home.servicesIntro')} />
      <section className="section services-section services-section--page" aria-label="Every service">
        <ServiceKey services={data.services} headingLevel={2} />
      </section>
      <Checks />
      <Process />
      <ClosingBand />
    </>
  );
}

/** A drive surface on the Setting-Out's default plan, with a link to try it on the home page. */
function ServicePlan({ slug, name }: { slug: string; name: string }) {
  const { data } = useSite();
  const href = useHref();
  const surface = SERVICE_SURFACE[slug];
  if (!surface) return null;
  const plan = planOf({ ...DEFAULT_PLAN, surface: surface as SurfaceId });
  const r = readout(plan);
  const note = text(data.values, `setting.${surface}`);
  return (
    <section className="section service-plan" aria-labelledby="service-plan-title">
      <figure className="service-plan-figure">
        <PlanDrawing plan={plan} idPrefix="sp" title={`The Setting-Out: ${name.toLowerCase()} on a typical front`} />
        <figcaption>{text(data.values, 'setting.disclaimer')}</figcaption>
      </figure>
      <div className="service-plan-text">
        <p className="kicker kicker--light">On the plan</p>
        <h2 id="service-plan-title" className="section-title">
          {surfaceOf(surface as SurfaceId).label} on a typical front
        </h2>
        {note ? <p>{note}</p> : null}
        <dl className="so-readout">
          <div>
            <dt>The rain</dt>
            <dd>{r.rain}</dd>
          </div>
          <div>
            <dt>Planning (England)</dt>
            <dd>{r.planning}</dd>
          </div>
        </dl>
        <a className="link-arrow link-arrow--light" href={href(`/?surface=${surface}#setting-out`)}>
          Set out your own front
        </a>
      </div>
    </section>
  );
}

export function ServicePage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const service = data.services.find((s) => s.slug === slug);
  if (!service) return <NotFoundPage />;
  const price = priceOf(service, data.business);
  const { prose, included } = splitDescription(service.description);
  const related = data.projects.filter((p) => p.services.some((s) => s.slug === slug)).slice(0, 4);
  const others = data.services.filter((s) => s.slug !== slug);
  const rain = SERVICE_RAIN[slug];
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/services/')}>Surfaces</a>
          </li>
          <li aria-current="page">{service.name}</li>
        </ol>
      </nav>
      <section className="service-hero" aria-labelledby="service-title">
        <div className="service-hero-text">
          <Swatch slug={service.slug} />
          <h1 id="service-title" className="display page-title">
            {service.name}
          </h1>
          {service.summary ? <p className="page-intro">{service.summary}</p> : null}
          <dl className="spec">
            {price ? (
              <div>
                <dt>Price</dt>
                <dd>{price}</dd>
              </div>
            ) : null}
            {service.priceNote ? (
              <div>
                <dt>Quotation</dt>
                <dd>{service.priceNote}</dd>
              </div>
            ) : null}
            {rain ? (
              <div>
                <dt>The rain</dt>
                <dd>{rain}</dd>
              </div>
            ) : null}
          </dl>
          <a className="button button--accent button--large" href={href(`/quote/?service=${encodeURIComponent(service.slug)}`)}>
            Ask about {service.name.toLowerCase()}
          </a>
        </div>
        <div className="service-hero-image">
          <ServiceImage service={service} sizes="(min-width: 82em) 620px, (min-width: 48em) 46vw, 100vw" priority />
        </div>
      </section>
      {prose.length || included.length ? (
        <section className="section service-body" aria-label={`About ${service.name.toLowerCase()}`}>
          <div className="prose">
            {prose.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {included.length ? (
            <div className="included">
              <h2 className="included-title">What it includes</h2>
              <ul>
                {included.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
      <ServicePlan slug={service.slug} name={service.name} />
      {related.length ? (
        <section className="section" aria-labelledby="related-title">
          <div className="section-head">
            <h2 id="related-title" className="section-title">
              {service.name}: examples
            </h2>
          </div>
          <div className="project-grid">
            {related.map((p) => (
              <ProjectTile key={p.slug} project={p} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}
      {others.length ? (
        <section className="section services-section" aria-labelledby="others-title">
          <div className="section-head">
            <h2 id="others-title" className="section-title">
              Other work
            </h2>
          </div>
          <ServiceKey services={others} board={false} />
        </section>
      ) : null}
      <ClosingBand service={service.slug} />
    </>
  );
}

// ---- Projects ---------------------------------------------------------------

export function ProjectsPage() {
  const { data } = useSite();
  const mounted = useMounted();
  const [filter, setFilter] = useState<string | null>(null);
  const used = data.services.filter((s) => data.projects.some((p) => p.services.some((ps) => ps.slug === s.slug)));
  const shown = filter ? data.projects.filter((p) => p.services.some((s) => s.slug === filter)) : data.projects;
  return (
    <>
      <PageHead eyebrow="Examples" title={text(data.values, 'home.workTitle') || 'From the work'} intro={text(data.values, 'home.workIntro')} />
      {mounted && used.length > 1 ? (
        <div className="filters" role="group" aria-label="Show examples by service">
          <button type="button" className="chip" aria-pressed={filter === null} onClick={() => setFilter(null)}>
            All
          </button>
          {used.map((s) => (
            <button key={s.slug} type="button" className="chip" aria-pressed={filter === s.slug} onClick={() => setFilter(s.slug)}>
              {s.name}
            </button>
          ))}
        </div>
      ) : null}
      <p className="visually-hidden" role="status">
        {mounted ? `${shown.length} ${shown.length === 1 ? 'example' : 'examples'} shown` : ''}
      </p>
      {shown.length ? (
        <div className="project-grid project-grid--page">
          {shown.map((p, i) => (
            <ProjectTile key={p.slug} project={p} index={i} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" headingLevel={2} />
          ))}
        </div>
      ) : (
        <p className="empty">Examples will appear here once they are published.</p>
      )}
      <ClosingBand />
    </>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const project = data.project && data.project.slug === slug ? data.project : null;
  const summary = data.projects.find((p) => p.slug === slug);
  if (!project) {
    // Published after the last build and still loading — or not published at all.
    return summary ? <LoadingPage /> : <NotFoundPage />;
  }
  const { pairs, others } = imagePairs(project.images);
  const cover = pairs[0]?.after ?? others[0] ?? null;
  const gallery = pairs.length ? others : others.slice(1);
  const month = monthLabel(project.completedMonth, data.business.locale);
  const more = data.projects.filter((p) => p.slug !== slug).slice(0, 3);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/projects/')}>Work</a>
          </li>
          <li aria-current="page">{project.title}</li>
        </ol>
      </nav>
      <div className="project-layout">
        <PageHead title={project.title} intro={project.summary ?? undefined}>
          {data.mode !== 'live' ? <p className="demo-note">Demonstration example — stock photographs, not this business's own work.</p> : null}
        </PageHead>
        {cover ? <MediaPicture image={cover} sizes="(min-width: 80em) 760px, (min-width: 64em) 58vw, 100vw" priority className="project-cover" /> : null}
      </div>
      <section className="section project-body" aria-label="The work">
        <div className="prose">
          {paragraphs(project.story ?? '').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <dl className="spec spec--column">
          {project.place ? (
            <div>
              <dt>Place</dt>
              <dd>{project.place}</dd>
            </div>
          ) : null}
          {month ? (
            <div>
              <dt>Completed</dt>
              <dd>{month}</dd>
            </div>
          ) : null}
          {project.services.length ? (
            <div>
              <dt>Services</dt>
              <dd>
                <ul className="plain-list">
                  {project.services.map((s) => (
                    <li key={s.slug}>
                      <a href={href(`/services/${s.slug}/`)}>{s.name}</a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
      </section>
      {pairs.length ? (
        <section className="section" aria-labelledby="before-after-title">
          <div className="section-head">
            <h2 id="before-after-title" className="section-title">
              Before and after
            </h2>
          </div>
          {pairs.map((pair, i) => (
            <BeforeAfter key={i} before={pair.before} after={pair.after} sizes="(min-width: 80em) 1200px, 100vw" />
          ))}
        </section>
      ) : null}
      {gallery.length ? (
        <section className="section" aria-label="More photographs">
          <div className="gallery">
            {gallery.map((img, i) => (
              <MediaPicture key={i} image={img} sizes="(min-width: 64em) 44vw, 100vw" className="gallery-image" />
            ))}
          </div>
        </section>
      ) : null}
      {more.length ? (
        <section className="section" aria-labelledby="more-title">
          <div className="section-head">
            <h2 id="more-title" className="section-title">
              More examples
            </h2>
          </div>
          <div className="project-grid">
            {more.map((p) => (
              <ProjectTile key={p.slug} project={p} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

// ---- About, areas, contact, privacy -----------------------------------------

export function AboutPage() {
  const { data } = useSite();
  const v = data.values;
  const own = image(v, 'about.image');
  const principles = list<{ title?: string; body?: string }>(v, 'about.principles').filter((p) => (p.title ?? '').trim());
  return (
    <>
      <PageHead eyebrow="About" title={text(v, 'about.title')} intro={text(v, 'about.intro')} />
      <section className="section about-body" aria-label="About the business">
        <div className="about-photo">
          {own ? <MediaPicture image={own} sizes="(min-width: 64em) 46vw, 100vw" /> : <BundledPicture id="clay" sizes="(min-width: 64em) 46vw, 100vw" />}
        </div>
        <div className="prose">
          {paragraphs(text(v, 'about.body')).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>
      {principles.length ? (
        <section className="section" aria-labelledby="principles-title">
          <div className="section-head">
            <h2 id="principles-title" className="section-title">
              How we work
            </h2>
          </div>
          <ul className="principles">
            {principles.map((p, i) => (
              <li key={i}>
                <span className="principle-pin" aria-hidden="true">
                  {`P${i + 1}`}
                </span>
                <h3>{p.title}</h3>
                {p.body ? <p>{p.body}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Checks compact />
      <ClosingBand />
    </>
  );
}

export function AreasPage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'areas.image');
  return (
    <>
      <PageHead eyebrow="Service areas" title={text(v, 'areas.title') || 'Where we work'} intro={text(v, 'areas.intro')} />
      <figure className="wide-image">
        {own ? <MediaPicture image={own} sizes="(min-width: 80em) 1240px, 100vw" priority /> : <BundledPicture id="cheltenham" sizes="(min-width: 80em) 1240px, 100vw" priority />}
        {!own ? <figcaption>Cheltenham from the hills at dusk (stock photograph)</figcaption> : null}
      </figure>
      <section className="section" aria-labelledby="area-list-title">
        <div className="section-head">
          <h2 id="area-list-title" className="section-title">
            Areas and postcode districts
          </h2>
        </div>
        {data.areas.length ? <AreaStencils headingId="area-list-title" /> : <p className="empty">Ask us whether we work in your area.</p>}
        <p className="section-more">
          <a className="link-arrow" href={href('/quote/')}>
            Not listed? Ask anyway
          </a>
        </p>
      </section>
      <ClosingBand />
    </>
  );
}

export function ContactPage() {
  const { data } = useSite();
  const href = useHref();
  const b = data.business;
  const hours = text(data.values, 'contact.hours');
  return (
    <>
      <PageHead eyebrow="Contact" title="Get in touch" intro={text(data.values, 'contact.intro')} />
      <section className="section contact-grid" aria-label="Ways to reach us">
        <div className="contact-card">
          <h2 className="display contact-card-title">Ask about a drive</h2>
          <p>What the front has to do, roughly how big, the surface you have in mind. It is not a booking — we come and measure, then you decide with a written quotation.</p>
          <a className="button button--accent button--large" href={href('/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Ask about a drive'}
          </a>
        </div>
        <dl className="spec spec--column contact-details">
          {b.phone ? (
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={telHref(b.phone)}>{b.phone}</a>
              </dd>
            </div>
          ) : null}
          {b.email ? (
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </dd>
            </div>
          ) : null}
          {b.messagingUrl ? (
            <div>
              <dt>Message</dt>
              <dd>
                <a href={b.messagingUrl} rel="noopener">
                  Send a message
                </a>
              </dd>
            </div>
          ) : null}
          {b.address ? (
            <div>
              <dt>Address</dt>
              <dd>{b.address}</dd>
            </div>
          ) : null}
          {hours ? (
            <div>
              <dt>Hours</dt>
              <dd>{hours}</dd>
            </div>
          ) : null}
        </dl>
        <div className="contact-photo">
          <BundledPicture id="palisade" sizes="(min-width: 64em) 30vw, 100vw" />
        </div>
      </section>
      <p className="section narrow urgent-note" role="note">
        {text(data.values, 'checks.urgent')}
      </p>
      <Faq />
    </>
  );
}

export function PrivacyPage() {
  const { data } = useSite();
  return (
    <>
      <PageHead eyebrow="Privacy" title="Privacy and your request" />
      <section className="section narrow prose" aria-label="Privacy">
        {data.mode !== 'live' ? <p className="demo-note">This is a demonstration website: requests sent here are not sent to anyone, and nothing leaves your browser.</p> : null}
        {paragraphs(text(data.values, 'privacy.body')).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </>
  );
}

export function NotFoundPage() {
  const { data } = useSite();
  const href = useHref();
  return (
    <>
      <PageHead eyebrow="404 · Off the plan" title="Page not found" intro="This path does not lead anywhere: the page may have moved, or the address may have a typing mistake." />
      <section className="section narrow" aria-label="Where to go next">
        <ul className="plain-list link-list">
          <li>
            <a className="link-arrow" href={href('/')}>
              Home
            </a>
          </li>
          <li>
            <a className="link-arrow" href={href('/services/')}>
              Surfaces
            </a>
          </li>
          {data.projects.length ? (
            <li>
              <a className="link-arrow" href={href('/projects/')}>
                Work
              </a>
            </li>
          ) : null}
          <li>
            <a className="link-arrow" href={href('/contact/')}>
              Contact
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}

export function LoadingPage() {
  return (
    <section className="section narrow loading" aria-busy="true">
      <p role="status">Loading…</p>
    </section>
  );
}
