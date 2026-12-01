// The demo: a complete fictional Cartway, run entirely in the browser by the
// engine's Demo Engine (`npm run dev:demo`, `npm run build:demo`). It makes no
// Supabase or Resend request and is never indexed. Everything here is
// invented: the business, its contact details (a reserved .example domain and
// an Ofcom drama-range number) and the requests. The projects are EXAMPLES of
// how Cartway presents its work, illustrated with real stock photographs
// (Pexels, PHOTOS.md): they describe only what each photograph shows — no
// client, address, date, drive or outcome is claimed, and no photograph is
// said to be in Cheltenham. No prices are set: a starting price is the
// owner's to choose (CUSTOMIZE.md).
import type { DemoOptions } from '@profitstudio/service-business-engine/demo';
import { niche } from './niche';
import { PHOTOS, type PhotoId } from './photos.generated';

const base = typeof import.meta.env === 'object' && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/';
/** A bundled photo at its largest processed width (the website itself picks the right size). */
const photo = (id: PhotoId) => ({
  src: `${base}photos/${id}-${Math.max(...PHOTOS[id].widths)}.webp`,
  alt: PHOTOS[id].alt,
  width: PHOTOS[id].width,
  height: PHOTOS[id].height,
  role: 'detail' as const,
});
const EXAMPLE =
  'An example of how a job is presented here, illustrated with a stock photograph (credited in the starter). The notes describe what the photograph shows and how this kind of work is usually done — not a particular drive, place or customer.';

export const demo: DemoOptions = {
  niche,
  storageKey: 'cartway-demo',
  // The demo business's own words (the schema's defaults name no business or town).
  content: {
    'home.eyebrow': 'Drives, paths & patios · Cheltenham and around',
    'about.intro': 'Cartway lays drives, paths, patios and steps across Cheltenham and the villages around it — Regency terraces in Montpellier, semis in Up Hatherley, cottages out towards Winchcombe — and sorts out the water that runs off them.',
    'areas.intro': 'Most of our work is in Cheltenham and the villages around it. A lot of the town is in a conservation area, so we check what the council needs before a drive is agreed. Somewhere not listed? Ask anyway.',
    'check.kerb.body': 'Driving across a pavement needs a dropped kerb, and a new or wider one needs the highway authority’s approval first. Around Cheltenham that is Gloucestershire County Council, which approves the crossing and arranges its construction; we plan the drive to meet it.',
    'footer.note': 'Drives in Cheltenham, drawn first, then laid.',
    'seo.description': 'Cartway, Cheltenham: block paving, resin-bound, tarmac, gravel, natural stone and setts, patios, paths and steps, drainage and repairs — planned with you and quoted after a visit.',
  },
  business: {
    name: 'Cartway',
    locale: 'en-GB',
    timezone: 'Europe/London',
    currency: 'GBP',
    units: 'metric',
    countryCode: 'GB',
    email: 'hello@cartway-drives.example',
    phone: '07700 900142',
  },
  prices: Object.fromEntries(niche.services.map((s) => [s.slug, { startingPriceMinor: null }])),
  areas: [
    { name: 'Town centre, Montpellier and the Park', postcodePrefixes: ['GL50'] },
    { name: 'Up Hatherley, Benhall and Hesters Way', postcodePrefixes: ['GL51'] },
    { name: 'Prestbury, Pittville and Bishop’s Cleeve', postcodePrefixes: ['GL52'] },
    { name: 'Leckhampton and Charlton Kings', postcodePrefixes: ['GL53'] },
    { name: 'Winchcombe and the villages', postcodePrefixes: ['GL54'] },
    { name: 'Churchdown and Innsworth', postcodePrefixes: ['GL3'] },
    { name: 'Tewkesbury', postcodePrefixes: ['GL20'] },
  ],
  projects: [
    {
      slug: 'red-herringbone-at-forty-five-degrees',
      title: 'Red herringbone at forty-five degrees',
      summary: 'Example: weathered red clay pavers in a herringbone, seen from above.',
      story: `${EXAMPLE}\n\nHerringbone locks the blocks against each other, which is why it is the usual pattern where cars turn. Laid at forty-five degrees to the edge, it needs a cut at every block along the border. The photograph shows weathered red clay pavers in a herringbone at forty-five degrees, seen from directly above.`,
      services: ['block-paving'],
      featured: true,
      images: [photo('herringbone')],
    },
    {
      slug: 'setts-laid-in-fans',
      title: 'Setts laid in fans',
      summary: 'Example: dark grey stone setts in sweeping arcs.',
      story: `${EXAMPLE}\n\nSetts laid in fans are set by hand, one arc at a time, each stone chosen to keep the curve true. It is slow work and the most traditional finish there is. The photograph shows dark grey stone setts laid in fan-shaped arcs, seen from above.`,
      services: ['stone-and-setts'],
      featured: true,
      images: [photo('setts-fan')],
    },
    {
      slug: 'a-sandstone-side-path',
      title: 'A sandstone side path',
      summary: 'Example: buff stone slabs along a timber fence to a gate.',
      story: `${EXAMPLE}\n\nA side path is often where the bins, the bikes and the water all go. Laid with a fall away from the house and a strip of pebbles at the fence, it stays dry underfoot. The photograph shows a path of buff stone slabs running along a timber fence to a gate, with pebbles along the fence and a hedge on the other side.`,
      services: ['paths-and-steps', 'patios'],
      featured: true,
      images: [photo('side-path')],
    },
    {
      slug: 'clay-pavers-on-a-sand-bed',
      title: 'Clay pavers on a sand bed',
      summary: 'Example: red clay pavers laid by hand onto smooth sand.',
      story: `${EXAMPLE}\n\nBlocks are laid onto a bed of sand that has been screeded flat over a compacted base, working forward from the blocks already down so the bed is never walked on. The photograph shows a hand laying a red clay paver onto a smooth sand bed, beside the pavers already laid.`,
      services: ['block-paving'],
      images: [photo('clay')],
    },
    {
      slug: 'blocks-set-to-a-string-line',
      title: 'Blocks set to a string line',
      summary: 'Example: grey blocks laid along a yellow string line on a sand bed.',
      story: `${EXAMPLE}\n\nString lines stretched between steel pins mark the edges and the levels before the first block goes down — the setting-out, made real on the ground. The photograph shows a paver in green rain gear setting grey blocks onto a sand bed along a yellow string line.`,
      services: ['block-paving', 'drive-planning'],
      images: [photo('planning')],
    },
    {
      slug: 'a-path-with-a-palisade-edge',
      title: 'A path with a palisade edge',
      summary: 'Example: a curving grey block path beside a raised bed held by round posts.',
      story: `${EXAMPLE}\n\nA curve needs every block cut to follow it, and a raised bed beside a path needs an edge that holds the soil. The photograph shows a grey block path curving between planted borders, beside a raised bed held by a row of round concrete posts.`,
      services: ['paths-and-steps'],
      images: [photo('palisade')],
    },
    {
      slug: 'setts-in-rows',
      title: 'Setts in rows',
      summary: 'Example: grey stone setts in straight courses with pale mortar joints.',
      story: `${EXAMPLE}\n\nLaid in straight courses and pointed, setts make a quiet, hard-wearing surface that suits an older house. The photograph shows grey stone setts in straight rows with pale mortar joints.`,
      services: ['stone-and-setts'],
      images: [photo('setts-rows')],
    },
    {
      slug: 'grates-in-wet-paving',
      title: 'Grates in wet paving',
      summary: 'Example: two drain grates catching the rain on wet paving at night.',
      story: `${EXAMPLE}\n\nWhere a surface sheds the rain, it has to fall to somewhere that takes it — a gully, a channel drain, a soakaway. The photograph shows two metal drain grates in wet paving at night, the surface shining under street light.`,
      services: ['drainage'],
      images: [photo('drain')],
    },
  ],
  leads: [
    { name: 'Imogen Thackeray', service: 'resin-bound', ageHours: 3, status: 'new', area: 'Leckhampton and Charlton Kings', seen: false, note: 'Two cars side by side and a path to the door; thinks the road is in a conservation area.' },
    { name: 'Devan Ramasubramanian', service: 'repairs', ageHours: 27, status: 'contacted', area: 'Up Hatherley, Benhall and Hesters Way' },
    { name: 'Harriet Lowe-Okonjo', service: 'block-paving', ageHours: 76, status: 'quote_sent', estimatedValueMinor: 685000, area: 'Prestbury, Pittville and Bishop’s Cleeve' },
    { name: 'Callum Ashworth-Reid', service: 'patios', ageHours: 190, status: 'won', estimatedValueMinor: 412000, area: 'Winchcombe and the villages' },
  ],
  owner: { email: 'owner@cartway-drives.example', password: 'cartway-demo' },
};

export default demo;
