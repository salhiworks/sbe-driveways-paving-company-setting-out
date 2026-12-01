#!/usr/bin/env node
// Measures the `size-adjust` of each metric-matched fallback face in
// src/styles/index.css: the width of sample text in the web font divided by
// its width in the local fallback at the same size. Run against a served
// build (it loads the site's own fonts):
//
//   npm run build:demo && node scripts/serve.mjs dist --port 4200 &
//   node scripts/measure-fonts.mjs [http://127.0.0.1:4200/]
//
// Needs Playwright's Chromium. Copy the percentages into the @font-face rules.
import { chromium } from '@playwright/test';

const url = process.argv[2] ?? 'http://127.0.0.1:4200/';
const HEADLINES = ['Set out on paper before anything is dug.', 'Set out your front', 'Key to the surfaces', 'Before anything is dug', 'Tell us about the front'];
const TEXT = [
  'How many cars, a path to the door, where the rain goes, what happens at the kerb — planned with you, measured on site, then laid on a proper base.',
  'Ask about a drive Set out your front Surfaces Work About Areas Contact',
];
const CASES = [
  { use: 'display (Anybody 440 at 125% width)', family: "'Anybody Variable'", weight: 440, stretch: '125%', fallback: 'Verdana', fallbackWeight: 400, samples: HEADLINES, size: 90 },
  { use: 'text (Host Grotesk 400)', family: "'Host Grotesk Variable'", weight: 400, stretch: '100%', fallback: 'Arial', fallbackWeight: 400, samples: TEXT, size: 100 },
  { use: 'text bold (Host Grotesk 600)', family: "'Host Grotesk Variable'", weight: 600, stretch: '100%', fallback: 'Arial', fallbackWeight: 700, samples: TEXT, size: 100 },
];

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const results = await page.evaluate(async (CASES) => {
  const measure = (family, weight, stretch, text, size) => {
    const span = document.createElement('span');
    span.textContent = text;
    Object.assign(span.style, { position: 'absolute', whiteSpace: 'nowrap', fontFamily: family, fontWeight: String(weight), fontStretch: stretch, fontSize: size + 'px', fontOpticalSizing: 'auto' });
    document.body.append(span);
    const w = span.getBoundingClientRect().width;
    span.remove();
    return w;
  };
  const out = [];
  for (const c of CASES) {
    await document.fonts.load(`${c.weight} ${c.size}px ${c.family}`);
    let web = 0;
    let local = 0;
    for (const t of c.samples) {
      web += measure(c.family, c.weight, c.stretch, t, c.size);
      local += measure(c.fallback, c.fallbackWeight, '100%', t, c.size);
    }
    out.push({ use: c.use, fallback: c.fallback, sizeAdjust: `${((web / local) * 100).toFixed(1)}%` });
  }
  return out;
}, CASES);
console.table(results);
await browser.close();
