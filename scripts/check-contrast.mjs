#!/usr/bin/env node
// The colour pairs the design relies on, measured (WCAG 2 contrast ratio).
//   node scripts/check-contrast.mjs
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const CONCRETE = '#e7e5df', SLAB = '#f3f2ee', FLAG = '#d9d6ce', WHITE = '#ffffff', INK = '#1c1d20', MUTED = '#50525a';
const TARMAC = '#1d1f22', TARMAC2 = '#2a2d32', CHALK = '#f1efe9', CHALKMUTED = '#b4b2ab', HONEY = '#c99a3e', ERROR = '#9b1c1c', ERRORBG = '#f7e9e6';
const accents = { 'Pennant slate': '#3d4b58', Tarmac: '#232528', Brindle: '#6e3a2c', 'Heather slate': '#5b3d5e', Lichen: '#46543a' };
const rows = [];
for (const [name, v] of Object.entries(accents))
  rows.push({ pair: `${name} ${v}: text on concrete / slab / flag, white on it`, ratio: `${ratio(v, CONCRETE).toFixed(2)} / ${ratio(v, SLAB).toFixed(2)} / ${ratio(v, FLAG).toFixed(2)} / ${ratio(WHITE, v).toFixed(2)}`, ok: Math.min(ratio(v, CONCRETE), ratio(v, SLAB), ratio(v, FLAG), ratio(WHITE, v)) >= 4.5 });
const pairs = [
  ['ink on concrete', INK, CONCRETE], ['ink on flag', INK, FLAG], ['muted on concrete', MUTED, CONCRETE], ['muted on slab', MUTED, SLAB], ['muted on flag', MUTED, FLAG],
  ['chalk on tarmac', CHALK, TARMAC], ['chalk on the card', CHALK, TARMAC2], ['chalk-muted on tarmac', CHALKMUTED, TARMAC], ['chalk-muted on the card', CHALKMUTED, TARMAC2],
  ['honey labels on tarmac', HONEY, TARMAC], ['honey labels on the card', HONEY, TARMAC2], ['tarmac on a chalk button', TARMAC, CHALK],
  ['error text on white', ERROR, WHITE], ['error text on its band', ERROR, ERRORBG],
];
for (const [name, a, b] of pairs) rows.push({ pair: `${name} (${a} on ${b})`, ratio: ratio(a, b).toFixed(2), ok: ratio(a, b) >= 4.5 });
console.table(rows);
process.exit(rows.every((r) => r.ok) ? 0 : 1);
