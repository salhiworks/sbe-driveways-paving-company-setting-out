// The request form: the engine's headless form controller (…/form) through its
// React bindings (…/react), laid out as six short steps — the work, the space,
// the surface, ground and timing, you, check — under a chainage ruler (0+000,
// 0+010…) that fills as the steps are done. Answers from the Setting-Out
// (?cars, ?size, ?uses, ?kerb, ?where, ?block, ?grid, ?stone) are filled in
// once, only into empty answers and only with options the chosen service
// offers. Where a visitor types a full postcode, the form offers to keep only
// the district: the business needs no street address before it replies. The
// controller owns every rule — validation, the request key, retries, a changed
// form, a paused business, the urgent notice, the receipt; this file only
// arranges the fields and the copy.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DEMO_NOTICE } from '@profitstudio/service-business-engine/demo';
import { fieldDomId } from '@profitstudio/service-business-engine/form';
import type { InquiryFormController, InquiryFormState } from '@profitstudio/service-business-engine/form';
import { bindField, InquiryAnnouncer, Turnstile, useInquiryForm, useTurnstile } from '@profitstudio/service-business-engine/react';
import type { ContactMethod, FormQuestion, ServiceEngine } from '@profitstudio/service-business-engine';
import { useSite } from '../site/context';
import { chainage } from '../site/model';
import { PREFILL } from '../site/setting-out';
import { telHref } from '../components/Layout';

export const STEPS = ['The work', 'The space', 'The surface', 'Ground and timing', 'Your details', 'Check and send'] as const;
/** Which step asks each question; any question not named here (an owner's own) goes with “Ground and timing”. */
const WORK_KEYS = new Set(['path_parts', 'patio_use', 'drain_issue', 'repair_issue']);
const SPACE_KEYS = new Set(['property', 'where', 'size', 'repair_size', 'cars', 'uses', 'level']);
const SURFACE_KEYS = new Set(['block_type', 'block_pattern', 'resin_colour', 'resin_over', 'tarmac_colour', 'gravel_grid', 'edging', 'stone_type', 'repair_surface']);
const stepOfKey = (key: string) => (WORK_KEYS.has(key) ? 0 : SPACE_KEYS.has(key) ? 1 : SURFACE_KEYS.has(key) ? 2 : 3);
const LAST = STEPS.length - 1;
/** Names for the fields a changed form can name that are not questions (questions carry their own label). */
const FIELD_NAMES: Record<string, string> = {
  service: 'The work',
  'location.area': 'Where is the property?',
  'location.postcode': 'Postcode district',
  'location.address': 'Address',
  description: 'Anything else we should know?',
  budget: 'Budget',
  consent: 'Your consent',
  'contact.preferred': 'How should we reply?',
  'contact.email': 'Email',
  'contact.phone': 'Phone',
};
const METHOD_LABEL: Record<ContactMethod, string> = { email: 'Email', phone: 'Phone call', text: 'Text message', whatsapp: 'WhatsApp' };
/**
 * The optional security check (Cloudflare Turnstile, README → "A security
 * check on the form"): what the form says when it is missing, refused or
 * unavailable. The same words are shown and announced.
 */
const CHECK_SAYS = {
  challengeRequired: 'Please complete the security check above, then send your request again.',
  challengeFailed: 'The security check did not go through, so nothing was sent. Please complete it again, then send your request.',
  challengeUnavailable: 'The security check is not available at the moment, so nothing was sent. Please try again in a few minutes, or call or email us.',
} as const;

type Bound = ReturnType<typeof bindField>;

/** "GL52 3AB" → "GL52": the outward code of a full UK postcode, or null for anything else. */
export function districtOf(value: string): string | null {
  const m = /^\s*([A-Za-z]{1,2}\d[A-Za-z\d]?)\s*\d[A-Za-z]{2}\s*$/.exec(value);
  return m ? m[1]!.toUpperCase() : null;
}

/** A gentle offer when a full postcode was typed: keep only the district. Never an error. */
function DistrictHint({ value, onUse }: { value: string; onUse: (district: string) => void }) {
  const district = districtOf(value);
  if (!district) return null;
  return (
    <p className="district-hint">
      The first half is all we need for now.{' '}
      <button type="button" className="link-button" onClick={() => onUse(district)}>
        Keep only {district}
      </button>
    </p>
  );
}

/** The step ruler: a chainage mark per step, filled once the step is done. */
function StepMark({ index, state }: { index: number; state: 'done' | 'current' | 'todo' }) {
  return (
    <span className={`steps-mark steps-mark--${state}`} aria-hidden="true">
      <span className="steps-tick" />
      <span className="steps-chainage">{chainage(index)}</span>
    </span>
  );
}

/**
 * The form's first step, inert, in the same layout: shown while the form
 * loads (and in the built page) so nothing moves when the real form arrives.
 */
export function QuoteSkeleton({ className = '' }: { className?: string }) {
  const { data } = useSite();
  return (
    <div className={`quote-skeleton ${className}`.trim()} aria-hidden="true">
      <ol className="steps">
        {STEPS.map((label, i) => (
          <li key={label} className={i === 0 ? 'current' : ''}>
            <span>
              <StepMark index={i} state={i === 0 ? 'current' : 'todo'} />
              <span className="steps-label">{label}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="quote-step-title">{STEPS[0]}</p>
      <div className="field">
        <p className="field-label">What is the work?</p>
        <div className="choices choices--cards">
          {data.services.map((s) => (
            <div key={s.slug} className="choice choice--card">
              <span className="choice-radio" />
              <span>
                <span className="choice-title">{s.name}</span>
                {s.summary ? <span className="choice-help">{s.summary}</span> : null}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="quote-nav">
        <span />
        <span className="button button--accent button--large">Continue</span>
      </div>
    </div>
  );
}

function Field({ b, label, optional, help, children }: { b: Bound; label: string; optional?: boolean; help?: string | null; children: ReactNode }) {
  return (
    <div className={`field${b.error ? ' field--error' : ''}`}>
      <label className="field-label" htmlFor={b.id}>
        {label}
        {optional ? <span className="optional"> (optional)</span> : null}
      </label>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      {b.error ? (
        <p className="field-error" id={b.errorId}>
          <span className="visually-hidden">Error: </span>
          {b.error}
        </p>
      ) : null}
      {children}
    </div>
  );
}

function Group({ b, legend, optional, help, children, columns = false }: { b: Bound; legend: string; optional?: boolean; help?: string | null; children: ReactNode; columns?: boolean }) {
  const describedBy = [help ? `${b.id}-help` : null, b.error ? b.errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className={`field${b.error ? ' field--error' : ''}`} aria-describedby={describedBy}>
      <legend className="field-label">
        {legend}
        {optional ? <span className="optional"> (optional)</span> : null}
      </legend>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      {b.error ? (
        <p className="field-error" id={b.errorId}>
          <span className="visually-hidden">Error: </span>
          {b.error}
        </p>
      ) : null}
      <div className={`choices${columns ? ' choices--columns' : ''}`}>{children}</div>
    </fieldset>
  );
}

function Choice({ id, type, name, checked, onChange, children }: { id?: string; type: 'radio' | 'checkbox'; name: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="choice">
      <input id={id} type={type} name={name} checked={checked} onChange={onChange} />
      <span>{children}</span>
    </label>
  );
}

function Question({ q, state, form, units }: { q: FormQuestion; state: InquiryFormState; form: InquiryFormController; units: 'metric' | 'imperial' }) {
  const field = `answers.${q.key}`;
  const b = bindField(form, state, field, { helpId: q.help ? `${fieldDomId(field)}-help` : undefined });
  const draft = state.values.answers[q.key];
  const optional = !q.required;
  const set = (value: Parameters<InquiryFormController['setAnswer']>[1]) => form.setAnswer(q.key, value);
  switch (q.kind) {
    case 'select':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help} columns={q.options.length > 4}>
          {q.options.map((o, i) => (
            <Choice key={o.id} id={i === 0 ? b.id : undefined} type="radio" name={b.id} checked={draft === o.id} onChange={() => set(o.id)}>
              {o.label}
            </Choice>
          ))}
        </Group>
      );
    case 'multiSelect': {
      const chosen = Array.isArray(draft) ? draft : [];
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help ?? 'Choose all that apply.'} columns={q.options.length > 4}>
          {q.options.map((o, i) => (
            <Choice key={o.id} id={i === 0 ? b.id : undefined} type="checkbox" name={b.id} checked={chosen.includes(o.id)} onChange={() => set(chosen.includes(o.id) ? chosen.filter((x) => x !== o.id) : [...chosen, o.id])}>
              {o.label}
            </Choice>
          ))}
        </Group>
      );
    }
    case 'yesNo':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          <Choice id={b.id} type="radio" name={b.id} checked={draft === true} onChange={() => set(true)}>
            Yes
          </Choice>
          <Choice type="radio" name={b.id} checked={draft === false} onChange={() => set(false)}>
            No
          </Choice>
        </Group>
      );
    case 'number': {
      const unit = q.config.unit === 'area' ? (units === 'imperial' ? 'sq ft' : 'm²') : q.config.unit === 'length' ? (units === 'imperial' ? 'ft' : 'm') : null;
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <span className="input-unit">
            <input {...b.inputProps} className="input input--short" type="text" inputMode={q.config.integer ? 'numeric' : 'decimal'} autoComplete="off" value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
            {unit ? <span className="unit">{unit}</span> : null}
          </span>
        </Field>
      );
    }
    case 'longText':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <textarea {...b.inputProps} className="input" rows={5} maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'date':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input input--short" type="date" value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'place': {
      const place = draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : { area: '', postcode: '' };
      const area = bindField(form, state, `${field}.area`);
      const postcode = bindField(form, state, `${field}.postcode`);
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          <div className="place-pair">
            <Field b={area} label="Area or town">
              <input {...area.inputProps} className="input" type="text" autoComplete="off" value={place.area} onChange={(e) => set({ ...place, area: e.target.value })} />
            </Field>
            {q.config.postcode !== 'hidden' ? (
              <Field b={postcode} label="Postcode district" optional={q.config.postcode !== 'required'}>
                <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="off" placeholder="e.g. GL52" value={place.postcode} onChange={(e) => set({ ...place, postcode: e.target.value })} />
                <DistrictHint value={place.postcode} onUse={(d) => set({ ...place, postcode: d })} />
              </Field>
            ) : null}
          </div>
        </Group>
      );
    }
    default:
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input" type="text" maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
  }
}

function display(q: FormQuestion, draft: unknown, units: 'metric' | 'imperial', locale: string): string {
  if (draft === null || draft === undefined || draft === '') return '—';
  if (q.kind === 'select') return q.options.find((o) => o.id === draft)?.label ?? '—';
  if (q.kind === 'multiSelect') return Array.isArray(draft) && draft.length ? q.options.filter((o) => draft.includes(o.id)).map((o) => o.label).join(', ') : '—';
  if (q.kind === 'yesNo') return draft === true ? 'Yes' : draft === false ? 'No' : '—';
  if (q.kind === 'place' && typeof draft === 'object') {
    const p = draft as { area: string; postcode: string };
    return [p.area, p.postcode].filter((x) => x.trim()).join(', ') || '—';
  }
  if (q.kind === 'date' && typeof draft === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(draft)) {
    const [y, m, d] = draft.split('-').map(Number) as [number, number, number];
    return new Intl.DateTimeFormat(locale || 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
  }
  if (q.kind === 'number' && q.config.unit === 'area') return `${String(draft)} ${units === 'imperial' ? 'sq ft' : 'm²'}`;
  return String(draft).trim() || '—';
}

/** An empty answer: nothing chosen or typed yet. */
const isEmpty = (v: unknown) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

export function QuoteForm({ engine, turnstileSiteKey = null }: { engine: ServiceEngine; turnstileSiteKey?: string | null }) {
  const { data } = useSite();
  const query = useRef(new URLSearchParams(location.search)).current;
  const initialService = query.get('service');
  const prefilled = useRef(false);
  const [fromPlan, setFromPlan] = useState(false);
  // Off (no site key): no challenge, no markup, no script. Demo and preview: the engine's simulated check.
  const turnstile = useTurnstile({ siteKey: turnstileSiteKey, engine });
  const [state, form] = useInquiryForm({ engine, initialService, sourcePage: location.pathname, challenge: turnstile.challenge, announcements: CHECK_SAYS });
  const [step, setStep] = useState(0);
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const handled = useRef<InquiryFormState | null>(null);
  const moved = useRef(false);

  const f = state.form;
  const service = f?.services.find((s) => s.slug === state.service) ?? null;
  const units = f?.units ?? 'metric';
  const demo = engine.mode === 'demo';
  const b = data.business;
  const questionsOn = (n: number) => (service?.questions ?? []).filter((q) => stepOfKey(q.key) === n);

  const stepFields = (n: number): string[] => {
    if (!f) return [];
    const keys = questionsOn(n).map((q) => `answers.${q.key}`);
    if (n === 0) return ['service', ...keys];
    if (n === 1) return [...(['area', 'postcode', 'address'] as const).filter((p) => f.location[p] !== 'hidden').map((p) => `location.${p}`), ...keys];
    if (n === 2) return keys;
    if (n === 3) return [...keys, ...(f.description !== 'hidden' ? ['description'] : [])];
    if (n === 4) return ['contact.name', 'contact.email', 'contact.phone', 'contact.emailOrPhone', 'contact.preferred', ...(f.consent ? ['consent'] : [])];
    return [];
  };
  const stepOf = (field: string): number | null => {
    for (let n = 0; n < LAST; n++) if (stepFields(n).some((s) => field === s || field.startsWith(`${s}.`))) return n;
    return null;
  };
  // Steps scroll instantly: a smooth scroll still running under the next tap can move a choice away (WebKit).
  const focusField = (field: string) => {
    const el = document.getElementById(fieldDomId(field)) ?? document.getElementById(fieldDomId(field.replace(/\.(area|postcode)$/, '')));
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', behavior: 'auto' });
  };

  // The controller asks for focus after a submission (an invalid field, the receipt…): go to its step first.
  useEffect(() => {
    if (!state.focus || handled.current === state) return;
    handled.current = state;
    const target = state.focus;
    const n = stepOf(target);
    if (n !== null && n !== step) {
      pendingFocus.current = target;
      setStep(n);
      return;
    }
    requestAnimationFrame(() => focusField(target));
  });
  useEffect(() => {
    if (pendingFocus.current) {
      const target = pendingFocus.current;
      pendingFocus.current = null;
      requestAnimationFrame(() => focusField(target));
    } else if (moved.current) {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
    }
    moved.current = false;
  }, [step]);

  // From the Setting-Out: filled in once, once the form has loaded with the service it named — only into
  // empty answers, only where that service asks the question, and only with options it offers.
  useEffect(() => {
    if (prefilled.current || state.status !== 'ready' || !f || !service) return;
    if (initialService && service.slug !== initialService) return;
    prefilled.current = true;
    let any = false;
    for (const { param, question, multi } of PREFILL) {
      const raw = query.get(param);
      const q = service.questions.find((x) => x.key === question);
      if (!raw || !q || !isEmpty(state.values.answers[question])) continue;
      if (q.kind === 'select' && !multi && q.options.some((o) => o.id === raw)) {
        form.setAnswer(question, raw);
        any = true;
      } else if (q.kind === 'multiSelect' && multi) {
        const ids = raw.split(',').filter((id) => q.options.some((o) => o.id === id));
        if (ids.length) {
          form.setAnswer(question, ids);
          any = true;
        }
      }
    }
    if (any) setFromPlan(true);
  }, [state, f, service, form, query, initialService]);

  // The summary of a step's problems goes once they are all fixed.
  useEffect(() => {
    if (stepErrors.length && !stepErrors.some((k) => state.errors[k])) setStepErrors([]);
  }, [state, stepErrors]);

  const go = (n: number) => {
    setStepErrors([]);
    moved.current = true;
    setStep(n);
  };
  const next = () => {
    const fields = stepFields(step);
    for (const field of fields) form.touch(field);
    const errors = Object.keys(form.getState().errors).filter((k) => fields.some((s) => k === s || k.startsWith(`${s}.`)));
    if (errors.length) {
      setStepErrors(errors);
      requestAnimationFrame(() => focusField(errors[0]!));
      return;
    }
    go(step + 1);
  };

  const contactBlock = (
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
  );

  if (state.status === 'idle' || state.status === 'loading') {
    return (
      <div className="quote-card" aria-busy="true">
        <InquiryAnnouncer state={state} />
        <QuoteSkeleton />
      </div>
    );
  }
  if (state.status === 'unavailable') {
    return (
      <div className="quote-card">
        <InquiryAnnouncer state={state} />
        <h2 className="quote-card-title">The form could not be loaded</h2>
        <p>{state.loadError?.code === 'NETWORK' ? 'Check your connection and try again.' : 'Please try again in a moment.'} You can also call or email us:</p>
        {contactBlock}
        <button type="button" className="button button--accent" onClick={() => void form.load()}>
          Try again
        </button>
      </div>
    );
  }
  if (state.status === 'paused' || (f && !f.accepting && state.status !== 'submitted')) {
    return (
      <div className="quote-card">
        <InquiryAnnouncer state={state} />
        <h2 className="quote-card-title">Online requests are paused</h2>
        <p>We are not taking requests through the website right now. Please call or email instead:</p>
        {contactBlock}
      </div>
    );
  }
  if (state.status === 'submitted' && state.receipt) {
    const received = new Intl.DateTimeFormat(b.locale || 'en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: b.timezone || undefined }).format(new Date(state.receipt.receivedAt));
    const preferred = state.values.contact.preferred;
    return (
      <div className="quote-card receipt" id={fieldDomId('receipt')} tabIndex={-1}>
        <InquiryAnnouncer state={state} />
        <div className="receipt-label">
          <p className="kicker receipt-kicker">{demo ? 'Demo request recorded' : 'Request received'}</p>
          <h2 className="quote-card-title">{demo ? 'Recorded in this demo — not sent to anyone.' : 'Thank you — we have your request.'}</h2>
          {demo ? <p className="demo-note">{DEMO_NOTICE.receipt}</p> : null}
          <dl className="spec spec--column">
            <div>
              <dt>Reference</dt>
              <dd className="receipt-reference">{state.receipt.reference}</dd>
            </div>
            <div>
              <dt>Received</dt>
              <dd>{received}</dd>
            </div>
          </dl>
        </div>
        <h3>What happens next</h3>
        <ol className="next-steps">
          <li>We read your request and reply{preferred ? ` by ${METHOD_LABEL[preferred].toLowerCase()}` : ''}, usually to arrange a visit to measure the front.</li>
          <li>You receive a written quotation: the layout, the surface, the base, the edges and the drainage, anything the council needs, and the price.</li>
          <li>Nothing is booked unless you accept the quotation.</li>
        </ol>
        <button type="button" className="button button--quiet" onClick={() => { form.reset(); go(0); }}>
          Start another request
        </button>
      </div>
    );
  }
  if (!f) return null;

  const values = state.values;
  const bf = (field: string, help = false) => bindField(form, state, field, help ? { helpId: `${fieldDomId(field)}-help` } : {});
  const area = bf('location.area', true);
  const postcode = bf('location.postcode');
  const address = bf('location.address');
  const notes = bf('description', true);
  const name = bf('contact.name');
  const email = bf('contact.email');
  const phone = bf('contact.phone', f.contact.mode === 'email_or_phone');
  /** What a field is called in the error summary: "Where is the property?, area or town: This is required." */
  const nameOf = (field: string): string | null => {
    if (field === 'service') return null;
    const part = /\.(area|postcode)$/.exec(field)?.[1];
    const partName = part === 'area' ? 'area or town' : part === 'postcode' ? 'postcode district' : null;
    if (field.startsWith('location.')) return `Where is the property, ${partName ?? 'address'}`;
    if (field.startsWith('answers.')) {
      const key = field.slice(8).replace(/\.(area|postcode)$/, '');
      const label = service?.questions.find((q) => q.key === key)?.label;
      return label ? (partName ? `${label}, ${partName}` : label) : null;
    }
    return FIELD_NAMES[field] ?? (field === 'contact.name' ? 'Your name' : null);
  };
  const errorSummary = stepErrors.length ? (
    <div className="error-summary" role="alert">
      <p>
        <strong>Check {stepErrors.length === 1 ? 'this answer' : `these ${stepErrors.length} answers`}:</strong>
      </p>
      <ul>
        {stepErrors.map((k) => (
          <li key={k}>
            <a href={`#${fieldDomId(k)}`} onClick={(e) => { e.preventDefault(); focusField(k); }}>
              {nameOf(k) ? `${nameOf(k)}${nameOf(k)!.endsWith('?') ? ' ' : ': '}` : ''}
              {state.errors[k] ?? 'Check this answer.'}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null;

  const progress = (
    <ol className="steps" aria-label="Steps">
      {STEPS.map((label, i) => (
        <li key={label} className={i < step ? 'done' : i === step ? 'current' : ''} aria-current={i === step ? 'step' : undefined}>
          {i < step ? (
            <button type="button" className="steps-back" onClick={() => go(i)}>
              <StepMark index={i} state="done" />
              <span className="steps-label">{label}</span>
              <span className="visually-hidden"> (done — change)</span>
            </button>
          ) : (
            <span>
              <StepMark index={i} state={i === step ? 'current' : 'todo'} />
              <span className="steps-label">{label}</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );

  const services = data.services;
  const reviewRow = (q: FormQuestion) => (
    <div key={q.key}>
      <dt>{q.label}</dt>
      <dd>{display(q, values.answers[q.key], units, b.locale)}</dd>
    </div>
  );
  const change = (n: number, what: string) => (
    <dd className="review-change">
      <button type="button" className="link-button" onClick={() => go(n)}>
        Change<span className="visually-hidden"> {what}</span>
      </button>
    </dd>
  );
  const questions = (n: number) => questionsOn(n).map((q) => <Question key={q.key} q={q} state={state} form={form} units={units} />);
  return (
    <form
      className="quote-card quote-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (step < LAST) next();
        else void form.submit();
      }}
    >
      <InquiryAnnouncer state={state} />
      {progress}
      <h2 className="quote-step-title" ref={headingRef} tabIndex={-1}>
        <span className="visually-hidden">Step {step + 1} of {STEPS.length}: </span>
        {STEPS[step]}
      </h2>
      {fromPlan && step < LAST ? (
        <p className="prefill-note">
          <span className="prefill-pin" aria-hidden="true" />
          Some answers come from your setting-out — check them as you go.
        </p>
      ) : null}
      {state.urgent && f.urgentNotice ? (
        <div className="notice notice--urgent" role="note">
          <p>{f.urgentNotice}</p>
          {b.phone ? (
            <p>
              <a href={telHref(b.phone)}>Call {b.phone}</a>
            </p>
          ) : null}
        </div>
      ) : null}
      {state.status === 'review' ? (
        <div className="notice" id={fieldDomId('changes')} tabIndex={-1}>
          <p>
            <strong>The form changed while you were filling it in.</strong> Check these answers, then send again:
          </p>
          <ul>
            {state.changes.map((c, i) => (
              <li key={i}>
                <button type="button" className="link-button" onClick={() => { const n = stepOf(c.field); if (n !== null) go(n); }}>
                  {c.label ?? FIELD_NAMES[c.field] ?? 'An answer'}
                </button>{' '}
                — {c.kind === 'service_unavailable' ? 'this service is no longer offered online' : c.kind === 'answer_removed' ? 'an option you chose was removed' : c.kind === 'newly_required' ? 'now needs an answer' : c.kind === 'field_hidden' ? 'no longer asked' : 'the consent text changed'}
              </li>
            ))}
          </ul>
          <button type="button" className="button button--quiet" onClick={() => form.confirmReview()}>
            I’ve checked them
          </button>
        </div>
      ) : null}
      {errorSummary}

      <div className="quote-step" hidden={step !== 0}>
        <Group b={bindField(form, state, 'service')} legend="What is the work?">
          {f.services.map((s, i) => {
            const summary = services.find((x) => x.slug === s.slug)?.summary;
            return (
              <label key={s.slug} className="choice choice--card">
                <input id={i === 0 ? fieldDomId('service') : undefined} type="radio" name="service" checked={state.service === s.slug} onChange={() => form.selectService(s.slug)} />
                <span>
                  <span className="choice-title">{s.name}</span>
                  {summary ? <span className="choice-help">{summary}</span> : null}
                </span>
              </label>
            );
          })}
        </Group>
        {questions(0)}
      </div>

      <div className="quote-step" hidden={step !== 1}>
        <p className="step-note">An area and a postcode district only — no street address until you decide to go ahead.</p>
        {f.location.area !== 'hidden' ? (
          <fieldset className="field place-from">
            <legend className="field-label">Where is the property?</legend>
            <div className="place-pair">
              <Field b={area} label="Area or town" optional={f.location.area !== 'required'} help={data.areas.length ? `For example ${data.areas.slice(0, 2).map((a) => a.name).join(', or ')}.` : 'The area or town.'}>
                <input {...area.inputProps} className="input" type="text" autoComplete="off" list={data.areas.length ? 'area-suggestions' : undefined} value={values.location.area} onChange={(e) => form.setLocation('area', e.target.value)} />
                {data.areas.length ? (
                  <datalist id="area-suggestions">
                    {data.areas.map((a) => (
                      <option key={a.name} value={a.name} />
                    ))}
                  </datalist>
                ) : null}
              </Field>
              {f.location.postcode !== 'hidden' ? (
                <Field b={postcode} label="Postcode district" optional={f.location.postcode !== 'required'}>
                  <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="off" placeholder="e.g. GL52" value={values.location.postcode} onChange={(e) => form.setLocation('postcode', e.target.value)} />
                  <DistrictHint value={values.location.postcode} onUse={(d) => form.setLocation('postcode', d)} />
                </Field>
              ) : null}
            </div>
          </fieldset>
        ) : null}
        {f.location.address !== 'hidden' ? (
          <Field b={address} label="Address" optional={f.location.address !== 'required'}>
            <input {...address.inputProps} className="input" type="text" autoComplete="street-address" value={values.location.address} onChange={(e) => form.setLocation('address', e.target.value)} />
          </Field>
        ) : null}
        {questions(1)}
      </div>

      <div className="quote-step" hidden={step !== 2}>
        {questionsOn(2).length ? (
          <>
            <p className="step-note">Rough preferences are fine — samples come to the visit, and nothing is final until you have seen them.</p>
            {questions(2)}
          </>
        ) : (
          <p className="quote-step-empty">Nothing to choose about the surface for {service ? service.name.toLowerCase() : 'this service'} — we talk it through on the visit. Continue.</p>
        )}
      </div>

      <div className="quote-step" hidden={step !== 3}>
        <p className="step-note">Rough answers are fine. Levels, drains, covers and anything the council needs are all checked before a quotation.</p>
        {questions(3)}
        {f.description !== 'hidden' ? (
          <Field b={notes} label="Anything else we should know?" optional={f.description !== 'required'} help="A shared drive, a tree near the house, a skip that would have to go on the road. Please don’t include your full address or bank details.">
            <textarea {...notes.inputProps} className="input" rows={5} value={values.description} onChange={(e) => form.setDescription(e.target.value)} />
          </Field>
        ) : null}
      </div>

      <div className="quote-step" hidden={step !== 4}>
        <Field b={name} label="Your name">
          <input {...name.inputProps} className="input" type="text" autoComplete="name" value={values.contact.name} onChange={(e) => form.setContact('name', e.target.value)} />
        </Field>
        {state.errors['contact.emailOrPhone'] ? (
          <p className="field-error field-error--block" id={fieldDomId('contact.emailOrPhone')} tabIndex={-1}>
            {state.errors['contact.emailOrPhone']}
          </p>
        ) : null}
        <Field b={email} label="Email" optional={f.contact.mode === 'phone_required' || f.contact.mode === 'email_or_phone'}>
          <input {...email.inputProps} className="input" type="email" autoComplete="email" spellCheck={false} value={values.contact.email} onChange={(e) => form.setContact('email', e.target.value)} />
        </Field>
        <Field b={phone} label="Phone" optional={f.contact.mode === 'email_required' || f.contact.mode === 'email_or_phone'} help={f.contact.mode === 'email_or_phone' ? 'An email address or a phone number is enough.' : null}>
          <input {...phone.inputProps} className="input" type="tel" autoComplete="tel" value={values.contact.phone} onChange={(e) => form.setContact('phone', e.target.value)} />
        </Field>
        {f.contact.preferred.length > 1 ? (
          <Group b={bindField(form, state, 'contact.preferred')} legend="How should we reply?" optional>
            {f.contact.preferred.map((m, i) => (
              <Choice key={m} id={i === 0 ? fieldDomId('contact.preferred') : undefined} type="radio" name="preferred" checked={values.contact.preferred === m} onChange={() => form.setContact('preferred', m)}>
                {METHOD_LABEL[m]}
              </Choice>
            ))}
          </Group>
        ) : null}
        {f.consent ? (
          <div className={`field${state.errors.consent ? ' field--error' : ''}`}>
            {state.errors.consent ? (
              <p className="field-error" id={`${fieldDomId('consent')}-error`}>
                {state.errors.consent}
              </p>
            ) : null}
            <label className="choice">
              <input id={fieldDomId('consent')} type="checkbox" checked={values.consent} onChange={(e) => form.setConsent(e.target.checked)} aria-describedby={state.errors.consent ? `${fieldDomId('consent')}-error` : undefined} />
              <span>
                {f.consent.text}
                {f.consent.privacyPolicyUrl ? (
                  <>
                    {' '}
                    <a href={f.consent.privacyPolicyUrl}>Privacy</a>
                  </>
                ) : null}
              </span>
            </label>
          </div>
        ) : null}
        <div className="hp" aria-hidden="true">
          <label>
            Leave this empty
            <input tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => form.setHoneypot(e.target.value)} />
          </label>
        </div>
      </div>

      <div className="quote-step" hidden={step !== LAST}>
        <dl className="review">
          <div className="review-group">
            <dt>The work</dt>
            <dd>{service?.name ?? '—'}</dd>
            {change(0, 'the work')}
          </div>
          {questionsOn(0).map(reviewRow)}
          <div className="review-group">
            <dt>Where is the property?</dt>
            <dd>{[values.location.area, values.location.postcode, values.location.address].filter((x) => x.trim()).join(', ') || '—'}</dd>
            {change(1, 'the space')}
          </div>
          {questionsOn(1).map(reviewRow)}
          {questionsOn(2).length ? (
            <div className="review-group">
              <dt>The surface</dt>
              <dd />
              {change(2, 'the surface')}
            </div>
          ) : null}
          {questionsOn(2).map(reviewRow)}
          <div className="review-group">
            <dt>Ground and timing</dt>
            <dd />
            {change(3, 'ground and timing')}
          </div>
          {questionsOn(3).map(reviewRow)}
          {f.description !== 'hidden' ? (
            <div>
              <dt>Notes</dt>
              <dd className="review-long">{values.description.trim() || '—'}</dd>
            </div>
          ) : null}
          <div className="review-group">
            <dt>Your details</dt>
            <dd>{[values.contact.name, values.contact.email, values.contact.phone].filter((x) => x.trim()).join(' · ') || '—'}</dd>
            {values.contact.preferred ? <dd>Reply by {METHOD_LABEL[values.contact.preferred].toLowerCase()}</dd> : null}
            {change(4, 'your details')}
          </div>
        </dl>
        <div className="quote-terms">
          <p>
            <strong>This asks for a visit and a quotation — it is not a booking.</strong> You are not agreeing to any work or price. We reply with questions or to arrange a visit, then send a written quotation; nothing is booked unless you accept it.
          </p>
          {f.acknowledgment && !demo ? <p>If you give an email address, a confirmation is normally sent to it.</p> : null}
          {demo ? <p className="demo-note">{DEMO_NOTICE.website}</p> : null}
        </div>
        {step === LAST ? <Turnstile turnstile={turnstile} className="quote-check" unavailableText="The security check could not load. Please reload the page, or call or email us." /> : null}
        {state.submitError && (state.submitError.code === 'PREVIEW_MODE' || state.submitError.code === 'NOT_CONFIGURED') ? (
          <div className="notice" id={fieldDomId('submit-error')} tabIndex={-1} role="status">
            <p>
              <strong>Preview — nothing was sent or saved.</strong> The form works once the website is connected to its Supabase project (README, steps 5–7).
            </p>
          </div>
        ) : state.submitError ? (
          <div className="notice notice--error" id={fieldDomId('submit-error')} tabIndex={-1} role="alert">
            {state.retrySafe ? (
              <p>We could not confirm that your request arrived. Check your connection and send again — it will not be sent twice.</p>
            ) : state.submitError.code === 'RATE_LIMITED' ? (
              <p>Too many requests have been sent from this connection. Please wait a few minutes, or call or email us.</p>
            ) : state.submitError.code === 'VERIFICATION_REQUIRED' ? (
              <p>{CHECK_SAYS.challengeRequired}</p>
            ) : state.submitError.code === 'VERIFICATION_FAILED' ? (
              <p>{CHECK_SAYS.challengeFailed}</p>
            ) : state.submitError.code === 'VERIFICATION_UNAVAILABLE' ? (
              <p>{CHECK_SAYS.challengeUnavailable}</p>
            ) : (
              <p>Your request could not be sent. Please try again, or call or email us.</p>
            )}
          </div>
        ) : null}
      </div>

      <div className="quote-nav">
        {step > 0 ? (
          <button type="button" className="button button--quiet" onClick={() => go(step - 1)}>
            Back
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="button button--accent button--large" disabled={state.status === 'submitting'}>
          {step < LAST ? 'Continue' : state.status === 'submitting' ? 'Sending…' : state.submitError && state.retrySafe ? 'Send again' : 'Send request'}
        </button>
      </div>
    </form>
  );
}
