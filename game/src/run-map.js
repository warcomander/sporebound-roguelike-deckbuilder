// Run map: a branching DAG of 15 floors ending at the Rot King.
// Node kinds are visible before you choose — picking your own risk
// (elite for a relic, rest to heal, shop to thin the deck) is the game.
export const NODE_KINDS = {
  battle: { icon: 'swords', label: 'Battle' },
  elite: { icon: 'skull', label: 'Elite (relic!)' },
  event: { icon: 'question', label: 'Event' },
  shop: { icon: 'coin', label: 'Shop' },
  rest: { icon: 'campfire', label: 'Rest (heal / upgrade)' },
  treasure: { icon: 'chest', label: 'Treasure' },
  boss: { icon: 'rotking', label: 'THE ROT KING — ends the run' },
};
export const MAP_FLOORS = 15;

export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < MAP_FLOORS; f++) {
    const width = f === 0 ? 3 : f === MAP_FLOORS - 1 ? 1 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < width; i++) {
      let kind;
      if (f === MAP_FLOORS - 1) kind = 'boss';
      else if (f === 0) kind = 'battle';
      else if (f === 7) kind = 'treasure';
      else if (f === MAP_FLOORS - 2) kind = rng.pick(['rest', 'shop', 'rest']);
      else {
        const roll = rng.next();
        kind = roll < 0.42 ? 'battle' : roll < 0.55 ? 'elite' : roll < 0.68 ? 'event'
          : roll < 0.79 ? 'shop' : roll < 0.92 ? 'rest' : 'treasure';
      }
      row.push({ id: `${f}-${i}`, floor: f, col: i, kind, next: [], visited: false });
    }
    floors.push(row);
  }
  for (let f = 0; f < MAP_FLOORS - 1; f++) {
    const row = floors[f], above = floors[f + 1];
    for (const node of row) {
      // Connect to the 1-2 nearest nodes above (by relative position).
      const pos = row.length === 1 ? 0.5 : node.col / (row.length - 1);
      const sorted = above.slice().sort((a, b) => {
        const pa = above.length === 1 ? 0.5 : a.col / (above.length - 1);
        const pb = above.length === 1 ? 0.5 : b.col / (above.length - 1);
        return Math.abs(pa - pos) - Math.abs(pb - pos);
      });
      node.next = sorted.slice(0, above.length > 1 && rng.chance(0.65) ? 2 : 1).map((n) => n.id);
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const up of above) {
      if (!row.some((n) => n.next.includes(up.id))) {
        rng.pick(row).next.push(up.id);
      }
    }
  }
  return floors;
}
export function nodeById(floors, id) {
  for (const row of floors) for (const n of row) if (n.id === id) return n;
  return null;
}
export function reachableFrom(floors, currentId) {
  if (!currentId) return floors[0].map((n) => n.id);
  const node = nodeById(floors, currentId);
  return node ? node.next.slice() : [];
}
