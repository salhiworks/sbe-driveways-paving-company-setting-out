// Cartway's services and the questions the request form asks for each — what a
// driveway and paving contractor needs before arranging a visit and a written
// quotation (DESIGN.md, "The business"): the kind of house and which part of
// it, roughly how big (optional, never measured), what the surface must do
// (how many cars, a path to the door, turning, steps, the bins, a duct for a
// future charger), the material and pattern the visitor has in mind, what is
// there now, the pavement crossing (a dropped kerb is the council's to
// approve), where the rain goes, anything in the way (covers, meters, air
// bricks, roots), the stage and the timing. An AREA and a postcode DISTRICT
// only — never a street address before the business replies.
//
// Never: a price, a performance promise for a material ("lasts 25 years",
// "frost-proof", "never stains", "maintenance-free"), a promise about planning
// permission or a kerb, or a booking. The form is not an emergency line
// (urgentNotice below: a hole that has opened up, a smell of gas).
//
// `service-business-engine setup` installs these in a new Supabase project;
// after that the owner changes them in the dashboard (Services, Request form)
// and this file is only used for the development preview and the demo.
// Option ids and question keys are permanent: change a label freely, never
// reuse an id for a different meaning. The Setting-Out (src/site/setting-out.ts)
// opens the request with `cars`, `size`, `uses`, `kerb` and `where` answered,
// using these option ids.
import { defineServiceNiche } from '@profitstudio/service-business-engine';

const options = (...pairs: Array<[string, string]>) => pairs.map(([id, label]) => ({ id, label }));

export const niche = defineServiceNiche({
  id: 'driveways-paving',
  label: 'Driveways & Paving Company',
  contact: { mode: 'email_or_phone', preferred: ['email', 'phone', 'text'] },
  location: { area: 'required', postcode: 'optional', address: 'hidden' },
  description: 'optional',
  urgentNotice:
    'This form is not an emergency line. If a hole has opened up in a drive or path, keep people and cars away from it and call the water company (a drain or sewer) or the council (the pavement or road). If you smell gas, call 0800 111 999.',
  questions: {
    // ---- The work -----------------------------------------------------------
    path_parts: {
      kind: 'multiSelect',
      label: 'Which parts?',
      help: 'Choose all that apply.',
      required: true,
      options: options(['path', 'A path to the front door'], ['steps', 'Steps'], ['ramp', 'A gentle ramp instead of steps'], ['edging', 'Edging or kerbs along a drive or lawn'], ['wall', 'A low wall or a raised bed']),
    },
    patio_use: {
      kind: 'multiSelect',
      label: 'What is the patio for?',
      help: 'Choose all that apply.',
      options: options(['table', 'A table and chairs'], ['doors', 'Outside the back doors'], ['path', 'A path down the garden'], ['levels', 'Joining two levels of the garden'], ['evening', 'A spot that catches the evening sun']),
    },
    drain_issue: {
      kind: 'multiSelect',
      label: 'What is happening with the water?',
      help: 'Choose all that apply.',
      required: true,
      options: options(
        ['puddles', 'Water stands on the drive after rain'],
        ['house', 'It runs towards the house or the garage'],
        ['road', 'It runs out onto the pavement'],
        ['gully', 'A drain or gully blocks or overflows'],
        ['new', 'A new drive needs its drainage planned'],
      ),
    },
    repair_issue: {
      kind: 'multiSelect',
      label: 'What needs putting right?',
      help: 'Choose all that apply.',
      required: true,
      options: options(
        ['sunken', 'Sunken or rocking blocks or slabs'],
        ['weeds', 'Weeds or moss in the joints'],
        ['cracks', 'Cracks or broken pieces'],
        ['edges', 'Loose edging or kerbs'],
        ['spreading', 'Gravel spreading or rutting'],
        ['pooling', 'Water pooling after rain'],
      ),
    },
    // ---- The space ----------------------------------------------------------
    property: {
      kind: 'select',
      label: 'What kind of house?',
      required: true,
      options: options(
        ['terrace', 'A terraced house'],
        ['semi', 'A semi-detached house'],
        ['detached', 'A detached house'],
        ['bungalow', 'A bungalow'],
        ['period', 'A cottage or a period house'],
        ['flats', 'Flats, or a shared drive'],
        ['business', 'A business or a commercial site'],
      ),
    },
    where: {
      kind: 'multiSelect',
      label: 'Which part of the property?',
      help: 'Choose all that apply.',
      required: true,
      options: options(['front', 'The front — the drive or front garden'], ['back', 'The back garden'], ['side', 'A side passage, or the way round']),
    },
    size: {
      kind: 'select',
      label: 'Roughly how big?',
      help: 'A guess is fine — nobody needs to measure. One car’s space is about 2.5 by 5 metres, about 12 m².',
      options: options(
        ['up-to-20', 'Up to about 20 m² — room for one car'],
        ['20-40', 'About 20 to 40 m² — about two cars'],
        ['40-80', 'About 40 to 80 m²'],
        ['over-80', 'More than 80 m²'],
        ['unsure', 'Not sure — please measure it'],
      ),
    },
    repair_size: {
      kind: 'select',
      label: 'How much of it?',
      options: options(['patch', 'A patch — a square metre or two'], ['part', 'Part of the drive or patio'], ['most', 'Most or all of it'], ['unsure', 'Not sure']),
    },
    cars: {
      kind: 'select',
      label: 'How many cars should it take?',
      help: 'Side by side, two cars need about 5.5 metres of width; one behind the other, about 10 metres of depth.',
      required: true,
      options: options(['none', 'None — it is a path or a garden'], ['one', 'One'], ['two', 'Two'], ['three', 'Three or more']),
    },
    uses: {
      kind: 'multiSelect',
      label: 'What else must it do?',
      help: 'Choose all that apply.',
      options: options(
        ['path', 'A path to the front door'],
        ['turning', 'Room to turn round'],
        ['steps', 'Steps or a ramp up to the door'],
        ['bins', 'A place for the bins'],
        ['ev', 'A duct for a future car charger'],
        ['planting', 'Keep a border or some planting'],
      ),
    },
    level: {
      kind: 'select',
      label: 'Is it flat?',
      required: true,
      options: options(['flat', 'Flat, or nearly'], ['gentle', 'A gentle slope'], ['steep', 'A steep slope — up or down to the road'], ['steps', 'A change of level near the house'], ['unsure', 'Not sure']),
    },
    // ---- The surface --------------------------------------------------------
    block_type: {
      kind: 'select',
      label: 'Which kind of block?',
      options: options(['concrete', 'Concrete blocks'], ['clay', 'Clay pavers — brick-like'], ['permeable', 'Permeable blocks — the rain drains through the joints'], ['unsure', 'Not sure — show me some']),
    },
    block_pattern: {
      kind: 'select',
      label: 'Which pattern?',
      help: 'Herringbone is the usual choice where cars turn; rows and mixed sizes look calmer. Nothing is final until you have seen samples.',
      options: options(['herringbone', 'Herringbone'], ['stretcher', 'Stretcher bond — in rows'], ['basketweave', 'Basketweave'], ['mixed', 'Mixed sizes'], ['unsure', 'Not sure yet']),
    },
    resin_colour: {
      kind: 'select',
      label: 'What sort of colour?',
      help: 'Samples come to the visit: the same stones look different wet and dry.',
      options: options(['light', 'Light — buff, golden or cream'], ['grey', 'Silver or grey'], ['dark', 'Dark — charcoal'], ['warm', 'Warm — brown or red tones'], ['unsure', 'Not sure yet']),
    },
    resin_over: {
      kind: 'select',
      label: 'Over the old drive, or on a new base?',
      help: 'Resin can go over sound tarmac or concrete — but the rain then still needs somewhere to go. We look first.',
      options: options(['over', 'Over the old drive, if it is sound'], ['new', 'On a new base'], ['unsure', 'Not sure — please look']),
    },
    tarmac_colour: {
      kind: 'select',
      label: 'Black, or a colour?',
      options: options(['black', 'Black'], ['red', 'Red'], ['unsure', 'Not sure yet']),
    },
    gravel_grid: {
      kind: 'select',
      label: 'Held in a grid?',
      help: 'A grid under the gravel keeps it from rutting and spreading where cars turn. Some people like it loose on a path.',
      options: options(['grid', 'Yes — in a grid'], ['loose', 'Loose, on a firm base'], ['unsure', 'Not sure']),
    },
    edging: {
      kind: 'select',
      label: 'And the edges?',
      help: 'Every surface needs something holding its edge.',
      options: options(['kerb', 'A kerb'], ['blocks', 'A border of blocks or setts'], ['metal', 'A slim steel or aluminium edge'], ['unsure', 'Not sure']),
    },
    stone_type: {
      kind: 'select',
      label: 'Which stone?',
      options: options(
        ['sandstone', 'Sandstone flags'],
        ['limestone', 'Limestone'],
        ['granite', 'Granite setts'],
        ['reclaimed', 'Reclaimed stone or setts'],
        ['porcelain', 'Porcelain'],
        ['slate', 'Slate'],
        ['unsure', 'Not sure yet'],
      ),
    },
    repair_surface: {
      kind: 'select',
      label: 'Which surface is it?',
      required: true,
      options: options(
        ['blocks', 'Block paving'],
        ['tarmac', 'Tarmac'],
        ['resin', 'Resin'],
        ['gravel', 'Gravel'],
        ['flags', 'Slabs or stone flags'],
        ['setts', 'Setts or cobbles'],
        ['concrete', 'Concrete or printed concrete'],
      ),
    },
    // ---- Ground, water and timing ------------------------------------------
    existing: {
      kind: 'select',
      label: 'What is there now?',
      options: options(
        ['lawn', 'Lawn or garden'],
        ['concrete', 'Old concrete'],
        ['tarmac', 'Old tarmac'],
        ['blocks', 'Blocks or slabs to lift'],
        ['gravel', 'Gravel'],
        ['bare', 'Bare ground — a new build'],
        ['mixed', 'A bit of everything'],
      ),
    },
    kerb: {
      kind: 'select',
      label: 'Can a car cross the pavement now?',
      help: 'A new or wider dropped kerb needs the council’s approval before anything is built — we explain how it works where you are.',
      required: true,
      options: options(
        ['yes', 'Yes — there is a dropped kerb already'],
        ['new', 'No — it would need a new one'],
        ['wider', 'Yes, but it needs to be wider'],
        ['private', 'There is no pavement — a private road or lane'],
        ['unsure', 'Not sure'],
      ),
    },
    water: {
      kind: 'multiSelect',
      label: 'Where does the rain go now?',
      help: 'Choose all that apply. In England a new front-garden surface has to drain on the property, or it needs planning permission — so we plan the water first.',
      options: options(
        ['puddles', 'It puddles on the surface'],
        ['house', 'It runs towards the house'],
        ['road', 'It runs out onto the pavement'],
        ['drain', 'There is a drain or gully already'],
        ['border', 'It runs off into a lawn or border'],
        ['unsure', 'Not sure'],
      ),
    },
    ground: {
      kind: 'select',
      label: 'Has the ground sunk suddenly?',
      options: options(['no', 'No — it has happened slowly'], ['hollow', 'A hollow has appeared quickly'], ['hole', 'A hole has opened up']),
      urgentOptions: ['hole'],
    },
    in_area: {
      kind: 'multiSelect',
      label: 'Is any of these in the area?',
      help: 'Covers, meters and air bricks stay reachable and clear. Choose all that apply.',
      options: options(
        ['cover', 'A manhole or inspection cover'],
        ['meter', 'A meter box or a stop tap'],
        ['airbrick', 'Air bricks low on the house wall'],
        ['tree', 'A tree, or roots near the surface'],
        ['wall', 'A wall, fence or gate to move'],
        ['none', 'None of these'],
      ),
    },
    protected: {
      kind: 'select',
      label: 'Is the house listed, or in a conservation area?',
      help: 'Either can change what needs permission. If you are not sure, say so: we check with the council.',
      options: options(['listed', 'It is listed'], ['conservation', 'It is in a conservation area'], ['neither', 'Neither, as far as I know'], ['unsure', 'Not sure — please check']),
    },
    access: {
      kind: 'multiSelect',
      label: 'How would the materials get in?',
      help: 'Sand, stone and a small digger come in and the old surface goes out. Choose all that apply.',
      required: true,
      options: options(
        ['open', 'Straight from the road or the drive'],
        ['side', 'Through a side gate or passage'],
        ['narrow', 'A narrow way in — under a metre'],
        ['house', 'Only through the house'],
        ['parking', 'Parking is restricted, or the road is narrow'],
      ),
    },
    stage: {
      kind: 'select',
      label: 'Where are you up to?',
      required: true,
      options: options(['ideas', 'Ideas — I would like some advice'], ['decided', 'I know roughly what I want'], ['quote', 'Ready for a quotation'], ['building', 'It is part of other building work']),
    },
    timing: {
      kind: 'select',
      label: 'When would you like it done?',
      required: true,
      options: options(['soon', 'As soon as it can be arranged'], ['months', 'In the next two or three months'], ['season', 'In the spring or summer'], ['planning', 'No hurry — planning ahead'], ['around', 'To fit around other building work']),
    },
  },
  services: [
    {
      slug: 'block-paving',
      name: 'Block paving',
      summary: 'Concrete blocks or clay pavers laid on sand over a compacted base, held by a firm edge — herringbone, bonds or mixed sizes, and permeable blocks where the rain must drain through.',
      description:
        'Block paving is laid on a bed of sand over a compacted stone base, with an edge restraint all the way round so the blocks cannot creep. Herringbone is the usual pattern where cars turn; rows and mixed sizes give a calmer look. The joints are filled with sand and the whole surface is vibrated in.\n\nOrdinary blocks shed the rain, so a front drive needs a fall to a border, a channel drain to a soakaway — or permeable blocks, whose wider joints let the water through to a base built to hold it. That is planned before anything is dug.\n\n- A visit, levels taken and a written quotation first\n- The surface kept at least 150 mm below the damp-proof course\n- A compacted base and a firm edge all the way round\n- Covers and meters kept reachable\n- Samples of blocks and patterns to see at home',
      priceNote: 'Quoted after a visit',
      questions: ['property', 'where', 'size', 'cars', 'uses', 'block_type', 'block_pattern', 'existing', 'kerb', 'water', 'stage', 'timing'],
    },
    {
      slug: 'resin-bound',
      name: 'Resin-bound surfaces',
      summary: 'Small stones mixed with clear resin and trowelled smooth. The surface is porous — the rain drains away only where the base underneath lets it.',
      description:
        'A resin-bound surface is natural aggregate mixed with a clear resin and trowelled level. The finished surface is porous, so it can drain like a gravel drive without the loose stones.\n\nThat only works if the water has somewhere to go underneath. Laid over old tarmac or concrete, the base does not drain: the rain needs a fall and a channel or a border to run to. On a new, open base it can soak away. We say which on the visit, because it decides whether a front drive needs planning permission.\n\n- A visit and a written quotation first\n- The base checked, or a new one built\n- A firm edge, or a border of blocks or setts\n- Samples of the stones, wet and dry\n- Kept off for the time the resin needs to set — we say how long on the day',
      priceNote: 'Quoted after a visit',
      questions: ['property', 'where', 'size', 'cars', 'uses', 'resin_colour', 'resin_over', 'edging', 'kerb', 'water', 'stage', 'timing'],
    },
    {
      slug: 'tarmac',
      name: 'Tarmac and asphalt',
      summary: 'A black asphalt surface laid hot and rolled, held by a kerb or a border of blocks — the familiar drive, with its water planned.',
      description:
        'Asphalt — what most people call tarmac — is laid hot over a compacted stone base and rolled. It needs a firm edge (a kerb, or a border of blocks) and a fall so the rain runs off the right way: ordinary asphalt does not let water through.\n\nOn a front drive that water has to stay on the property: a fall to a border, or a channel drain to a soakaway. That is part of the quotation, not an afterthought.\n\n- A visit and a written quotation first\n- The old surface lifted and taken away\n- A compacted base, then the asphalt laid hot and rolled\n- A kerb or a border of blocks\n- The water planned to a border or a soakaway',
      priceNote: 'Quoted after a visit',
      questions: ['property', 'where', 'size', 'cars', 'uses', 'tarmac_colour', 'edging', 'existing', 'kerb', 'water', 'stage', 'timing'],
    },
    {
      slug: 'gravel',
      name: 'Gravel drives',
      summary: 'Gravel over a stabilising grid with a proper edge, so it drains through, stays put and does not rut where cars turn.',
      description:
        'A gravel drive lets the rain straight through to the ground, which is why it rarely raises a planning question. Loose gravel on its own ruts and spreads; laid into a grid on a compacted base, with an edge to hold it, it stays where it is.\n\nGravel is not for every drive: on a slope it creeps downhill, and it comes into the house on shoes. We will say if a bound surface or blocks would serve you better.\n\n- A visit and a written quotation first\n- A compacted base and a stabilising grid\n- An edge of kerbs, blocks, setts or steel\n- A choice of stones, seen before you decide',
      priceNote: 'Quoted after a visit',
      questions: ['property', 'where', 'size', 'cars', 'uses', 'gravel_grid', 'edging', 'level', 'kerb', 'in_area', 'stage', 'timing'],
    },
    {
      slug: 'stone-and-setts',
      name: 'Natural stone and setts',
      summary: 'Granite or sandstone setts, stone flags and cobbles — slow to lay, and the most traditional finish for an older house.',
      description:
        'Setts are small blocks of natural stone, laid in rows, fans or circles; flags are larger slabs. Both are laid by hand on a mortar bed or, for a drive, on a base built to take the weight, and pointed or brushed in.\n\nStone looks right in front of a period house — and in a conservation area or on a listed building the council may have a view on it. Each stone varies, so we bring samples from the actual batch.\n\n- A visit and a written quotation first\n- Laid by hand, in rows, fans or circles\n- The base built for cars where cars will go\n- Conservation-area and listed-building questions checked\n- Samples from the stone that will be laid',
      priceNote: 'Quoted after a visit',
      questions: ['property', 'where', 'size', 'cars', 'uses', 'stone_type', 'existing', 'protected', 'kerb', 'water', 'stage', 'timing'],
    },
    {
      slug: 'patios',
      name: 'Patios',
      summary: 'Sandstone, limestone or porcelain in the back garden, laid with a fall away from the house and a way for the rain to go.',
      description:
        'A patio is laid on a full mortar bed over a compacted base, with a slight fall away from the house so the rain runs off, and kept below the damp-proof course. Porcelain needs a different bed and joints from sandstone, and both need to be cut cleanly round steps and drains.\n\nIn the back garden, getting in is half the job: sand, stone and a small digger come in and the old surface goes out. Tell us how — through a side gate, a narrow passage or only through the house.\n\n- A visit and a written quotation first\n- A fall away from the house, below the damp-proof course\n- A full mortar bed, pointed or grouted\n- Cut cleanly round steps, drains and covers\n- Samples to see in your own garden',
      priceNote: 'Quoted after a visit',
      questions: ['property', 'size', 'patio_use', 'stone_type', 'level', 'existing', 'access', 'water', 'in_area', 'stage', 'timing'],
    },
    {
      slug: 'paths-and-steps',
      name: 'Paths, steps and edging',
      summary: 'A path to the door, steps up from the pavement, kerbs and edging — the smaller pieces that make the front work.',
      description:
        'A path to the front door, two or three steps up from the pavement, a ramp where steps are hard work, kerbs to hold a lawn or a gravel bed: smaller jobs, laid on the same kind of base as a drive.\n\nSteps are built so each one is the same height, and a path falls gently so the rain runs off it, not towards the door.\n\n- A visit and a written quotation first\n- Steps of equal height, with a fall on every tread\n- A path laid on a proper base\n- Edging set in concrete so it stays put',
      priceNote: 'Quoted after a visit',
      questions: ['property', 'where', 'path_parts', 'stone_type', 'level', 'existing', 'protected', 'stage', 'timing'],
    },
    {
      slug: 'drainage',
      name: 'Drainage for drives',
      summary: 'Channel drains, soakaways and a fall to a border — so the rain stays on the property and away from the house.',
      description:
        'Most drive problems are water problems: a puddle in the same place, water running towards the garage, rain pouring off the drive onto the pavement. The answer is usually a fall that sends it the right way, a channel drain across the bottom of the drive, and a soakaway or a border where it can sink in.\n\nWe look at where the water goes now and where it could go, before suggesting anything. Existing drains are found and kept reachable.\n\n- A visit after rain, if we can\n- The falls checked and corrected\n- Channel drains and soakaways\n- Water kept off the pavement and away from the house',
      priceNote: 'Quoted after a visit',
      questions: ['property', 'where', 'drain_issue', 'repair_surface', 'size', 'level', 'in_area', 'stage', 'timing'],
    },
    {
      slug: 'repairs',
      name: 'Repairs and re-laying',
      summary: 'Sunken or rocking blocks lifted and re-laid, joints refilled, broken edges and slabs replaced.',
      description:
        'Blocks that have sunk, a slab that rocks, an edge that has let go, joints full of weeds: most can be put right without a new drive. Sunken blocks are lifted, the bed made good underneath and the same blocks laid back.\n\nIf the cause is underneath — a failed base, a leaking drain — we will say so, because re-laying over it only buys a little time.\n\n- A visit to find the cause\n- Blocks lifted, the bed made good and re-laid\n- Joints refilled and vibrated in\n- Broken pieces matched as closely as we can',
      priceNote: 'Quoted from your answers or a visit',
      questions: ['property', 'where', 'repair_issue', 'repair_surface', 'repair_size', 'ground', 'timing'],
    },
    {
      slug: 'drive-planning',
      name: 'A drive, planned with you',
      summary: 'Not sure what the front needs yet? We come, measure, take the levels, look at the kerb and the water, and put the options in writing.',
      description:
        'Sometimes the honest first step is a plan. On a planning visit we measure the front, take the levels against the damp-proof course, look at the pavement crossing and where the rain goes, find the covers and meters, and talk through how many cars, a path, steps, planting and the surfaces that suit the house.\n\nYou get it in writing, with the options side by side — and the setting-out drawn so you can see it before anything is dug.\n\n- Measured and levelled on site\n- The kerb, the water and the planning rules explained\n- Surfaces compared for your house\n- A written plan with the options',
      priceNote: 'Quoted for the visit',
      questions: ['property', 'where', 'size', 'cars', 'uses', 'level', 'existing', 'kerb', 'water', 'in_area', 'protected', 'timing'],
    },
  ],
});

export default niche;
