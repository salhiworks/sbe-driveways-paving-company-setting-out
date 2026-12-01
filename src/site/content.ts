// The words, photos and choices the owner edits in the dashboard
// (/admin/ → Website). Every field has a default, so the website is complete
// before anything is edited — and every default is true of any careful
// driveway and paving contractor in England: no business name, no town, no
// qualification, no claim (the demo's Cartway-and-Cheltenham words are in
// demo.ts). Bounded on purpose: the owner changes content, never the layout.
// Field ids are permanent — rename a label, never an id. See CUSTOMIZE.md.
import { defineSiteContent } from '@profitstudio/service-business-engine';
import { ACCENTS, DEFAULT_ACCENT } from './palette';

const surfaceNote = (id: string, label: string, text: string) => ({
  id: `setting.${id}`,
  type: 'longText' as const,
  label,
  default: text,
  maxLength: 280,
  help: 'Shown on the Setting-Out card when this surface is chosen. General and true — never a promise about how long it lasts.',
});
const check = (id: string, label: string, title: string, body: string) => [
  { id: `check.${id}.title`, type: 'text' as const, label: `${label}: title`, default: title, maxLength: 70, required: true },
  { id: `check.${id}.body`, type: 'longText' as const, label: `${label}: text`, default: body, maxLength: 400, help: 'Keep it general and true. Shown on the home page and the services page.' },
];

export const siteContent = defineSiteContent({
  sections: [
    {
      id: 'brand',
      label: 'Brand',
      description: 'Your logo and the accent colour of buttons and links. The business name, phone and email are in Settings.',
      fields: [
        { id: 'brand.logo', type: 'image', label: 'Logo', default: null, aspect: 'wide, transparent background', help: 'Optional. A wide PNG or WebP on a transparent background, at least 400 px wide. Without one, the business name is set as the wordmark beside the kerb mark.' },
        { id: 'brand.accent', type: 'color', label: 'Accent colour', default: DEFAULT_ACCENT, options: [...ACCENTS], help: 'Buttons and links. Every choice keeps text readable.' },
        { id: 'brand.descriptor', type: 'text', label: 'What you do, in a few words', default: 'Drives, paths & patios', maxLength: 40, required: true, help: 'Shown beside your name in the header.' },
      ],
    },
    {
      id: 'home',
      label: 'Home page — top',
      fields: [
        { id: 'home.eyebrow', type: 'text', label: 'Line above the headline', default: 'Drives, paths and patios · planned, then laid', maxLength: 70, help: 'For example what you do and where.' },
        { id: 'home.headline', type: 'text', label: 'Headline', default: 'Set out on paper *before anything is dug.*', maxLength: 70, required: true, help: 'Put a few words between *asterisks* to draw the string line under them.' },
        { id: 'home.intro', type: 'longText', label: 'Introduction', default: 'How many cars, a path to the door, where the rain goes, what happens at the kerb — planned with you, measured on site, then laid on a proper base.', maxLength: 300 },
        { id: 'home.heroImage', type: 'image', label: 'Photo inside the plan', default: null, aspect: 'square, seen from above', help: 'Fills the drive in the plan at the top of the home page: a photograph of one of your surfaces taken from directly above works best. Without one, the bundled demonstration photograph is shown.' },
        { id: 'home.primaryCta', type: 'text', label: 'Main button', default: 'Ask about a drive', maxLength: 30, required: true, help: 'Opens the request form.' },
        { id: 'home.secondaryLabel', type: 'text', label: 'Second link', default: 'Set out your front', maxLength: 30 },
        { id: 'home.secondaryLink', type: 'link', label: 'Second link goes to', default: '#setting-out', allow: ['path', 'anchor'] },
      ],
    },
    {
      id: 'setting',
      label: 'The Setting-Out',
      description: 'The plan on the home page: visitors choose the size of the front, cars, a path, a border, the surface and the kerb, and see where the bays go and where the rain runs. The drawing and the rules it follows are fixed; the words are yours.',
      fields: [
        { id: 'setting.show', type: 'toggle', label: 'Show the Setting-Out', default: true },
        { id: 'setting.title', type: 'text', label: 'Title', default: 'Set out your front', maxLength: 60 },
        { id: 'setting.intro', type: 'longText', label: 'Introduction', default: 'Will two cars fit? Where does the path go, and the rain? Choose the size of the front and what it has to do: the plan redraws, and the card says what it means — then send it with your request.', maxLength: 320 },
        { id: 'setting.disclaimer', type: 'text', label: 'Small print under the plan', default: 'A drawing of the idea with typical sizes — not a design for your drive. Everything is measured on the visit.', maxLength: 160 },
        surfaceNote('block', 'Note: block paving', 'Blocks on sand over a compacted base, with a firm edge all round. Ordinary blocks shed the rain, so the plan gives it somewhere to go.'),
        surfaceNote('permeable', 'Note: permeable blocks', 'The rain runs through wider joints into an open stone base built to hold it, and soaks away from there.'),
        surfaceNote('resin', 'Note: resin-bound', 'Small stones in clear resin, trowelled smooth. Porous — but only as permeable as the base underneath it.'),
        surfaceNote('tarmac', 'Note: tarmac', 'Laid hot and rolled over a compacted base, with a kerb or a border of blocks. The rain runs off it, so the falls are planned.'),
        surfaceNote('gravel', 'Note: gravel in a grid', 'Gravel held in a grid on a compacted base, so it drains through and does not rut. Not for a steep slope.'),
        surfaceNote('setts', 'Note: setts', 'Natural stone laid by hand, pointed between. Slow to lay, and the most traditional finish for an older house.'),
        surfaceNote('undecided', 'Note: not decided', 'Not sure yet? That is what the visit is for: we bring samples and talk through what suits the house and the water.'),
      ],
    },
    {
      id: 'checks',
      label: 'Before anything is dug',
      description: 'What is checked before a drive is agreed: shown on the home page and the services page. General, honest notes — not legal advice.',
      fields: [
        { id: 'checks.title', type: 'text', label: 'Title', default: 'Before anything is dug', maxLength: 60 },
        { id: 'checks.intro', type: 'longText', label: 'Introduction', default: 'A drive is mostly what you cannot see: the base, the levels, the water, the pipes. These are checked before a quotation is written, not on the morning.', maxLength: 300 },
        ...check('planning', 'Planning', 'Front gardens and the 5 m² rule', 'In England, a new or replacement surface in a front garden needs no planning permission if it is permeable or drains to a lawn or border on the property. Over 5 m² of a surface that sheds the rain onto the road, it does. Flats, listed buildings and Article 4 areas are different, and Wales has its own rules.'),
        ...check('kerb', 'Dropped kerb', 'The kerb is the council’s', 'Driving across a pavement needs a dropped kerb, and a new or wider one needs the council’s approval first — as highway authority it decides, and in some areas builds it itself. We explain the steps where you live.'),
        ...check('dpc', 'Levels', 'Below the damp-proof course', 'The new surface stays at least 150 mm below the damp-proof course of the house and clear of air bricks, with a gentle fall away from the walls.'),
        ...check('underneath', 'Underneath', 'What runs underneath', 'Inspection covers, stop taps and meter boxes stay reachable, and pipes and cables are located before anything is dug.'),
        ...check('protected', 'Protected places', 'Listed houses and conservation areas', 'A listed building, a conservation area or an Article 4 direction can change what needs permission — and what looks right. We check with the council before anything is agreed.'),
        ...check('roots', 'Trees', 'Trees and their roots', 'Digging near a tree can harm its roots, and a protected tree needs care and sometimes consent. We look before we plan levels around one.'),
        { id: 'checks.urgent', type: 'longText', label: 'Not an emergency line', default: 'This website is not an emergency line. If a hole has opened up in a drive or path, keep people and cars away and call the water company (a drain or sewer) or the council (the pavement or road). If you smell gas, call 0800 111 999.', maxLength: 300, required: true },
      ],
    },
    {
      id: 'homeSections',
      label: 'Home page — sections',
      fields: [
        { id: 'home.servicesTitle', type: 'text', label: 'Services: title', default: 'Key to the surfaces', maxLength: 60 },
        { id: 'home.servicesIntro', type: 'longText', label: 'Services: introduction', default: 'Drives, paths, patios and what goes under them — and a planning visit, when the honest first step is a plan.', maxLength: 300 },
        { id: 'home.workTitle', type: 'text', label: 'Projects: title', default: 'Laid flat', maxLength: 60 },
        { id: 'home.workIntro', type: 'longText', label: 'Projects: introduction', default: 'Herringbone and setts, sand beds and string lines — how the work looks close up.', maxLength: 300 },
        { id: 'process.title', type: 'text', label: 'How it works: title', default: 'From a request to a finished drive', maxLength: 60 },
        {
          id: 'process.steps',
          type: 'list',
          label: 'How it works: steps',
          itemLabel: 'Step',
          maxItems: 5,
          fields: [
            { id: 'title', type: 'text', label: 'Step', default: '', maxLength: 60, required: true },
            { id: 'body', type: 'longText', label: 'Explanation', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'Your request', body: 'What the front has to do, roughly how big, the surface you have in mind. A few minutes, and it commits you to nothing.' },
            { title: 'A visit with a tape and a level', body: 'We measure, take the levels against the damp-proof course, look at the kerb and where the rain goes, and find the covers and meters.' },
            { title: 'A written quotation', body: 'The layout, the surface, the base, the edges and the drainage — and what the council needs, if anything.' },
            { title: 'Set out on site', body: 'Pins and string lines mark the drive on the ground, so you see it before anything is dug.' },
            { title: 'Laid, and cleared', body: 'Only once you have accepted. Dug, based, laid and swept — the old surface taken away.' },
          ],
        },
        { id: 'home.closingTitle', type: 'text', label: 'Closing: title', default: 'Tell us about the front', maxLength: 60 },
        { id: 'home.closingBody', type: 'longText', label: 'Closing: text', default: 'A request is not a booking. It starts the conversation: we come and measure, then you decide with a written quotation in hand.', maxLength: 300 },
      ],
    },
    {
      id: 'about',
      label: 'About page',
      fields: [
        { id: 'about.title', type: 'text', label: 'Title', default: 'We draw it first.', maxLength: 80, required: true },
        { id: 'about.intro', type: 'longText', label: 'Introduction', default: 'We lay drives, paths, patios and steps, and sort out the water that runs off them — for houses, cottages and the odd shared drive.', maxLength: 400 },
        {
          id: 'about.body',
          type: 'longText',
          label: 'Text',
          default:
            'Most of a good drive is decided before the first block arrives: how many cars, where the door is, which way the ground falls, where the rain can go, what is under the surface and what the council needs. We work that out with you on paper, then mark it out on the ground with pins and string lines so you can see it before anything is dug.\n\nThen it is laid on a base made for the job, with a firm edge, the falls checked as we go and the surface kept below the damp-proof course. We say plainly what each surface is good at, and where it is not the right choice.',
          maxLength: 2000,
        },
        { id: 'about.image', type: 'image', label: 'Photo', default: null, aspect: '4:3', help: 'Without one, the bundled demonstration photograph is shown.' },
        {
          id: 'about.principles',
          type: 'list',
          label: 'How we work',
          itemLabel: 'Principle',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 50, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'Measured before it is priced', body: 'Every drive is quoted after a visit, and the quotation says what it is based on.' },
            { title: 'The water planned first', body: 'Where the rain goes decides the falls, the drainage and sometimes whether permission is needed.' },
            { title: 'Set out where you can see it', body: 'Pins and string lines on the ground before any digging, so the layout is agreed, not guessed.' },
          ],
        },
      ],
    },
    {
      id: 'areas',
      label: 'Service areas page',
      description: 'The list of areas itself is in Settings → Service areas.',
      fields: [
        { id: 'areas.title', type: 'text', label: 'Title', default: 'Where we work', maxLength: 60, required: true },
        { id: 'areas.intro', type: 'longText', label: 'Introduction', default: 'These are the areas we work in most. Somewhere not listed? Ask anyway — we will tell you straight away whether we can help.', maxLength: 400 },
        { id: 'areas.image', type: 'image', label: 'Photo', default: null, aspect: '16:9', help: 'Without one, the bundled demonstration photograph is shown.' },
      ],
    },
    {
      id: 'contact',
      label: 'Contact page',
      description: 'Your phone number, email and address are in Settings → Business details.',
      fields: [
        { id: 'contact.intro', type: 'longText', label: 'Introduction', default: 'The quickest way to a visit is the request form. For anything else — a question about a kerb, a date — call or email.', maxLength: 300 },
        { id: 'contact.hours', type: 'text', label: 'When you answer', default: '', maxLength: 80, help: 'Optional, e.g. “Monday to Friday, 8 am to 5 pm”. Leave empty to hide it.' },
      ],
    },
    {
      id: 'faq',
      label: 'Questions and answers',
      fields: [
        { id: 'faq.title', type: 'text', label: 'Title', default: 'Questions', maxLength: 60 },
        {
          id: 'faq.items',
          type: 'list',
          label: 'Questions',
          itemLabel: 'Question',
          maxItems: 8,
          fields: [
            { id: 'question', type: 'text', label: 'Question', default: '', maxLength: 120, required: true },
            { id: 'answer', type: 'longText', label: 'Answer', default: '', maxLength: 600 },
          ],
          default: [
            { question: 'Is sending a request the same as booking?', answer: 'No. The form asks for a visit and a quotation. Nothing is booked until you have read the written quotation and accepted it.' },
            { question: 'Do I need planning permission for a new drive?', answer: 'In England, not for a front-garden surface that is permeable or drains to a lawn or border on the property. More than 5 m² of a surface that sends the rain onto the road needs it. Flats, listed buildings and Article 4 areas are different, and Wales has its own rules — we check for your house.' },
            { question: 'Can you put in a dropped kerb?', answer: 'A new or wider dropped kerb needs the council’s approval first, and some councils build it themselves. We explain the steps where you live and plan the drive to meet it.' },
            { question: 'Which surface lasts longest?', answer: 'That depends far more on the base underneath, the edges and the water than on the surface itself. We will tell you what each one needs and where it is not the right choice — not a number of years.' },
            { question: 'How long does a drive take?', answer: 'It depends on the size, the digging and the surface: we give a realistic plan with the quotation, and say how long to keep off it afterwards.' },
            { question: 'Someone at the door offered to do my drive today. Should I agree?', answer: 'Take your time: nothing about a good drive needs deciding on the doorstep. Ask for a written quotation, a full business address and a way to contact the business, and compare it with others.' },
            { question: 'Are you insured?', answer: 'Ask us for the details of our insurance in writing with your quotation.' },
          ],
        },
      ],
    },
    {
      id: 'privacy',
      label: 'Privacy page',
      description: 'Check this text against how you actually handle requests before you publish.',
      fields: [
        {
          id: 'privacy.body',
          type: 'longText',
          label: 'Text',
          maxLength: 5000,
          default:
            'When you send a request through this website, we receive what you enter: your name, your email address and/or phone number, the area and postcode district of the property (if you give them), your answers about the drive or the work, and any notes. We use them only to reply to you, to arrange a visit and to prepare a quotation.\n\nWe do not ask for your full address until you decide to go ahead, and we never ask for bank details before you have accepted a quotation. Please do not put them in the notes.\n\nYour request is stored in this website’s own database, which only the owners of the business can open after signing in. It is never sold or used for advertising.\n\nThis website does not use advertising or tracking cookies, and neither the request form nor the Setting-Out saves what you choose in your browser.\n\nWe keep requests for as long as we need them to reply, to quote and to keep basic business records, then delete them. To see, correct or delete what we hold about you, contact us using the details on the Contact page.',
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      fields: [
        { id: 'footer.note', type: 'text', label: 'Short line', default: 'Drives drawn first, then laid.', maxLength: 80 },
        { id: 'footer.legal', type: 'text', label: 'Legal line', default: '', maxLength: 160, help: 'Optional, e.g. your company name and registration number. Leave empty to hide it.' },
        { id: 'footer.instagram', type: 'link', label: 'Instagram address', default: '', allow: ['https'], help: 'Optional: https://www.instagram.com/…' },
        { id: 'footer.ownerLink', type: 'toggle', label: 'Show “Owner sign-in” in the footer', default: true },
      ],
    },
    {
      id: 'seo',
      label: 'Search engines',
      fields: [
        { id: 'seo.description', type: 'longText', label: 'Home page description', default: 'Driveways and paving: block paving, resin-bound, tarmac, gravel, natural stone and setts, patios, paths and steps, drainage and repairs — planned with you and quoted after a visit.', maxLength: 300, help: 'What search results show under your name: one or two plain sentences.' },
      ],
    },
  ],
});

export default siteContent;
