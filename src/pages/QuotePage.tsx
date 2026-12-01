import { useMounted, useSite } from '../site/context';
import { text } from '../site/model';
import { Faq, PageHead } from '../components/Blocks';
import { telHref } from '../components/Layout';
import { BundledPicture } from '../components/Picture';
import { QuoteForm, QuoteSkeleton } from '../quote/QuoteForm';

export function QuotePage() {
  const { data, env } = useSite();
  const mounted = useMounted();
  const b = data.business;
  return (
    <>
      <PageHead eyebrow={text(data.values, 'home.primaryCta') || 'Ask about a drive'} title="Tell us about the front" intro="What it has to do, roughly how big, the surface you have in mind — about four minutes. Rough answers are fine: we come and measure before any price." />
      <div className="quote-layout">
        <div className="quote-main">
          {mounted && env.engine ? (
            <QuoteForm engine={env.engine} turnstileSiteKey={env.turnstileSiteKey ?? null} />
          ) : (
            <div className="quote-card" aria-busy="true">
              <QuoteSkeleton className="js-only" />
              <p className="js-only visually-hidden" role="status">
                Loading the form…
              </p>
              <div className="nojs-only">
                <p>The request form needs JavaScript, which is switched off in this browser.</p>
                {b.phone || b.email ? (
                  <p>
                    You can ask for a visit and a quotation by {b.phone ? <a href={telHref(b.phone)}>phone ({b.phone})</a> : null}
                    {b.phone && b.email ? ' or ' : null}
                    {b.email ? <a href={`mailto:${b.email}`}>email ({b.email})</a> : null}.
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </div>
        <aside className="quote-aside" aria-label="About asking for a quotation">
          <section>
            <h2 className="aside-title">A request, not a booking</h2>
            <p>Sending this form asks for a visit and a quotation. Nothing is booked, and you are not agreeing to any work or price.</p>
          </section>
          <section>
            <h2 className="aside-title">What happens next</h2>
            <ol className="next-steps">
              <li>We reply to arrange a visit, or ask a question or two first.</li>
              <li>We measure the front, take the levels and look at the kerb and the water.</li>
              <li>You receive a written quotation. Nothing is booked unless you accept it.</li>
            </ol>
          </section>
          <div className="aside-photo">
            <BundledPicture id="setts-fan" sizes="(min-width: 64em) 320px, 100vw" />
          </div>
          <p className="aside-urgent" role="note">
            {text(data.values, 'checks.urgent')}
          </p>
          {b.phone || b.email ? (
            <section>
              <h2 className="aside-title">Rather talk?</h2>
              <ul className="plain-list contact-alt">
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
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
      <Faq headingId="quote-faq-title" />
    </>
  );
}
