// Cartway's colours.
//  - ACCENTS colour buttons and links on the concrete ground (#e7e5df), on the
//    slab cards (#f3f2ee) and on the flagstone band (#d9d6ce). Each keeps white
//    text readable on it and stays readable as text on all three (WCAG AA,
//    4.5:1 or more; measured ratios beside each: as text on concrete / slab /
//    flag, white text on the accent — scripts/check-contrast.mjs). The owner
//    picks one in the dashboard and nothing else.
//  - On the tarmac bands (the Setting-Out, the footer) buttons are chalk with
//    tarmac text whatever the accent, so no accent ever stands on a dark ground.
//  - Honey (#c99a3e) is the drawing colour of the plans on tarmac: dimensions,
//    parking bays, the dropped kerb. It is never used on the light ground
//    (2.0:1 there); on tarmac it reaches 6.4:1, enough for its small labels.
//
// The default is Pennant: the blue-grey sandstone of the Forest of Dean, a
// paving stone of the Cheltenham side of Gloucestershire.

export const ACCENTS = [
  { value: '#3d4b58', label: 'Pennant slate' }, // 7.11 / 7.99 / 6.16 / 8.95
  { value: '#232528', label: 'Tarmac' }, // 12.20 / 13.72 / 10.58 / 15.37
  { value: '#6e3a2c', label: 'Brindle' }, // 7.23 / 8.13 / 6.27 / 9.11
  { value: '#5b3d5e', label: 'Heather slate' }, // 7.33 / 8.24 / 6.36 / 9.24
  { value: '#46543a', label: 'Lichen' }, // 6.44 / 7.24 / 5.58 / 8.11
] as const;

export const DEFAULT_ACCENT = ACCENTS[0].value;

/** A darker shade of an approved accent for hover and pressed states. */
export function accentHover(value: string): string {
  const n = parseInt(value.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * 0.78);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}
