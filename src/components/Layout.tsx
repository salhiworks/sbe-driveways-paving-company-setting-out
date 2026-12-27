import type { ReactNode } from 'react';
import { DEMO_NOTICE } from '@profitstudio/service-business-engine/demo';
import { useHref, useSite } from '../site/context';
import { flag, image, text } from '../site/model';
import { MediaPicture } from './Picture';

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;

/**
 * The mark: a dropped kerb in section — the kerb line dipping where a drive
 * meets the road — over the road's centre line.
 */
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path className="mark-kerb" d="M2 13 H11 L16.5 24 H23.5 L29 13 H38" />
      <path className="mark-road" d="M2 31 H8 M14 31 H26 M32 31 H38" />
    </svg>
  );
}

export function Wordmark({ name }: { name: string }) {
  return (
    <span className="wordmark">
      <Mark />
      <span className={`wordmark-name${name.length > 14 ? ' is-long' : ''}${/\S{13,}/.test(name) ? ' long-word' : ''}`}>{name}</span>
    </span>
  );
}

function Brand() {
  const { data } = useSite();
  const href = useHref();
  const logo = image(data.values, 'brand.logo');
  const descriptor = text(data.values, 'brand.descriptor');
  return (
    <a className="brand" href={href('/')}>
      {logo ? <MediaPicture image={logo} sizes="200px" className="brand-logo" alt={data.business.name} priority /> : <Wordmark name={data.business.name} />}
      {descriptor ? <span className="brand-descriptor">{descriptor}</span> : null}
    </a>
  );
}

function NavLinks({ withQuote = false }: { withQuote?: boolean }) {
  const { data, route } = useSite();
  const href = useHref();
  const links: Array<{ path: string; label: string; current: boolean }> = [
    { path: '/services/', label: 'Surfaces', current: route.kind === 'services' || route.kind === 'service' },
    ...(data.projects.length ? [{ path: '/projects/', label: 'Work', current: route.kind === 'projects' || route.kind === 'project' }] : []),
    { path: '/about/', label: 'About', current: route.kind === 'about' },
    { path: '/areas/', label: 'Areas', current: route.kind === 'areas' },
    { path: '/contact/', label: 'Contact', current: route.kind === 'contact' },
  ];
  return (
    <ul>
      {links.map((l) => (
        <li key={l.path}>
          <a href={href(l.path)} aria-current={l.current ? 'page' : undefined}>
            {l.label}
          </a>
        </li>
      ))}
      {withQuote ? (
        <li>
          <a href={href('/quote/')} aria-current={route.kind === 'quote' ? 'page' : undefined}>
            {text(data.values, 'home.primaryCta') || 'Ask about a drive'}
          </a>
        </li>
      ) : null}
    </ul>
  );
}

function ModeBanner() {
  const { data } = useSite();
  const href = useHref();
  if (data.preview) {
    return (
      <div className="mode-banner mode-banner--preview" role="note">
        <p>
          {data.preview === 'draft' ? (
            <>
              <strong>Draft preview.</strong> Only you see these changes until you publish them in the dashboard.
            </>
          ) : (
            <>
              <strong>The draft could not be shown</strong> — {data.preview === 'mfa_required' ? 'finish the two-step sign-in in the dashboard first' : 'sign in to the dashboard in this browser first'}. This is the published website.
            </>
          )}{' '}
          <a href={href('/admin/')}>Open the dashboard</a>
        </p>
      </div>
    );
  }
  if (data.mode === 'demo') {
    return (
      <div className="mode-banner" role="note">
        <p>
          <strong>Demo website.</strong> {DEMO_NOTICE.website.replace(/^This is a demo website\.\s*/, '')}{' '}
          <a href={href('/admin/')}>Open the demo dashboard</a>
        </p>
      </div>
    );
  }
  if (data.mode === 'preview') {
    return (
      <div className="mode-banner" role="note">
        <p>
          <strong>Preview.</strong> Sample content from the starter — nothing you send here is recorded. Connect Supabase to go live.
        </p>
      </div>
    );
  }
  return null;
}

export function Layout({ children }: { children: ReactNode }) {
  const { data, route } = useSite();
  const href = useHref();
  const cta = text(data.values, 'home.primaryCta') || 'Ask about a drive';
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ModeBanner />
      <header className="masthead">
        <div className="masthead-inner">
          <Brand />
          <nav className="nav-wide" aria-label="Main">
            <NavLinks />
          </nav>
          {data.business.phone ? (
            <a className="masthead-phone" href={telHref(data.business.phone)}>
              <span className="visually-hidden">Call </span>
              {data.business.phone}
            </a>
          ) : null}
          {route.kind !== 'quote' ? (
            <a className="button button--accent masthead-cta" href={href('/quote/')}>
              {cta}
            </a>
          ) : null}
          <details className="nav-narrow">
            <summary>
              <span className="nav-narrow-label">Menu</span>
              <span className="nav-narrow-icon" aria-hidden="true" />
            </summary>
            <nav aria-label="Main">
              <NavLinks withQuote />
            </nav>
          </details>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}

/**
 * The footer is the street: a strip of pavement slabs, the kerb (dropped where
 * a drive crosses it) and the road, with its centre line between the rows.
 */
function Street() {
  return (
    <div className="street" aria-hidden="true">
      <div className="street-pavement" />
      <div className="street-kerb">
        <span className="street-crossing" />
      </div>
    </div>
  );
}

function Footer() {
  const { data } = useSite();
  const href = useHref();
  const b = data.business;
  const note = text(data.values, 'footer.note');
  const legal = text(data.values, 'footer.legal');
  const instagram = text(data.values, 'footer.instagram');
  const hours = text(data.values, 'contact.hours');
  return (
    <footer className="footer">
      <Street />
      <div className="footer-road">
        <div className="footer-grid">
          <div className="footer-brand">
            <Wordmark name={b.name} />
            {note ? <p>{note}</p> : null}
          </div>
          <div>
            <h2 className="footer-heading">Contact</h2>
            <ul className="footer-list">
              {b.phone ? (
                <li>
                  <a href={telHref(b.phone)}>{b.phone}</a>
                </li>
              ) : null}
              {b.email ? (
                <li>
                  <a href={`mailto:${b.email}`}>{b.email}</a>
                </li>
              ) : null}
              {b.address ? <li>{b.address}</li> : null}
              {hours ? <li>{hours}</li> : null}
              <li>
                <a href={href('/quote/')}>{text(data.values, 'home.primaryCta') || 'Ask about a drive'}</a>
              </li>
            </ul>
          </div>
          {data.areas.length ? (
            <div>
              <h2 className="footer-heading">Where we work</h2>
              <ul className="footer-list footer-list--areas">
                {data.areas.map((a) => (
                  <li key={a.name}>
                    {a.postcodePrefixes.length ? <span className="footer-code">{a.postcodePrefixes.join(' · ')}</span> : null}
                    {a.name}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div>
            <h2 className="footer-heading">Pages</h2>
            <ul className="footer-list">
              <li>
                <a href={href('/services/')}>Surfaces and services</a>
              </li>
              {data.projects.length ? (
                <li>
                  <a href={href('/projects/')}>Work</a>
                </li>
              ) : null}
              <li>
                <a href={href('/about/')}>About</a>
              </li>
              <li>
                <a href={href('/areas/')}>Areas</a>
              </li>
              <li>
                <a href={href('/contact/')}>Contact</a>
              </li>
              <li>
                <a href={href('/privacy/')}>Privacy and your request</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="road-line" aria-hidden="true" />
        <p className="footer-urgent">{text(data.values, 'checks.urgent')}</p>
        <div className="footer-base">
          <p>© {b.name}</p>
          {legal ? <p>{legal}</p> : null}
          {instagram ? (
            <p>
              <a href={instagram} rel="me noopener">
                Instagram
              </a>
            </p>
          ) : null}
          {flag(data.values, 'footer.ownerLink') ? (
            <p>
              <a href={href('/admin/')} rel="nofollow">
                Owner sign-in
              </a>
            </p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
