// map.js — seeded RNG and the branching room map for each act.
// 12 floors per act, 2 acts; every path ends at the boss, and the run ends there.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const NODE_META = {
  battle:   { glyph: '⚔', label: 'Battle' },
  elite:    { glyph: '☠', label: 'Elite — relic reward' },
  rest:     { glyph: '🕯', label: 'Rest — heal or upgrade' },
  shop:     { glyph: '🪙', label: 'Shop' },
  event:    { glyph: '?', label: 'Event' },
  treasure: { glyph: '💎', label: 'Treasure — a relic' },
  boss:     { glyph: '👁', label: 'BOSS — ends the act' },
};
export const FLOORS = 12;
export function generateMap(rng, act) {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    if (f === FLOORS - 1) { floors.push([{ type: 'boss', col: 2, next: [] }]); continue; }
    const count = f === 0 ? 3 : 2 + Math.floor(rng() * 3); // 2-4 rooms
    const cols = [...new Set(Array.from({ length: count }, () => Math.floor(rng() * 5)))].sort((a, b) => a - b);
    const nodes = cols.map(col => ({ type: pickType(rng, f, act), col, next: [] }));
    floors.push(nodes);
  }
  // Guarantee the shape of a run: early fights, a mid treasure, a pre-boss rest.
  floors[0].forEach(n => n.type = 'battle');
  floors[5][0].type = 'treasure';
  floors[FLOORS - 2].forEach(n => n.type = 'rest');
  if (!floors.flat().some(n => n.type === 'elite')) floors[7][0].type = 'elite';
  if (!floors.flat().some(n => n.type === 'shop')) floors[4][floors[4].length - 1].type = 'shop';
  // Edges: each node links to the nearest 1-2 nodes on the floor above.
  for (let f = 0; f < FLOORS - 1; f++) {
    const above = floors[f + 1];
    floors[f].forEach(n => {
      const sorted = above.map((m, i) => [Math.abs(m.col - n.col), i]).sort((a, b) => a[0] - b[0]);
      n.next = [sorted[0][1]];
      if (sorted[1] && rng() < 0.55) n.next.push(sorted[1][1]);
    });
    // No orphan rooms above: give every upper node at least one incoming path.
    above.forEach((m, i) => {
      if (!floors[f].some(n => n.next.includes(i))) {
        const nearest = floors[f].map((n, j) => [Math.abs(n.col - m.col), j]).sort((a, b) => a[0] - b[0])[0][1];
        floors[f][nearest].next.push(i);
      }
    });
  }
  return floors;
}
function pickType(rng, floor, act) {
  const r = rng();
  if (floor < 2) return r < 0.8 ? 'battle' : 'event';
  if (r < 0.46) return 'battle';
  if (r < 0.58) return 'elite';
  if (r < 0.70) return 'event';
  if (r < 0.80) return 'rest';
  if (r < 0.90) return 'shop';
  return 'treasure';
}
