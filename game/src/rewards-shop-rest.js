// Between fights: card drafts (pick 1 of 3 or skip — deck thinning is
// a real choice), shops (buy cards/relics, pay to remove a card),
// rests (heal 30% or upgrade), events with clear consequences, treasure.
import { CARDS, draftPool } from './card-catalog.js';
import { RELICS } from './relic-catalog.js';

export function rollDraft(rng, kind) {
  const picks = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    const roll = rng.next();
    const rarity = kind === 'elite' || kind === 'boss'
      ? (roll < 0.35 ? 'rare' : 'uncommon')
      : roll < 0.12 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
    let pool = draftPool(rarity).filter((c) => !used.has(c.id));
    if (!pool.length) pool = CARDS.filter((c) => c.rarity !== 'starter' && !used.has(c.id));
    const card = rng.pick(pool);
    used.add(card.id);
    picks.push(card);
  }
  return picks;
}
export function rollRelic(rng, owned) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  return pool.length ? rng.pick(pool) : null;
}
export function goldReward(rng, kind, run) {
  let gold = kind === 'boss' ? 120 : kind === 'elite' ? rng.int(35, 55) : rng.int(14, 26);
  if (run.relics.includes('golden-cap')) gold = Math.round(gold * 1.25);
  return gold;
}
export function rollShop(rng, run) {
  const cards = rollDraft(rng, 'elite').concat(rollDraft(rng, 'battle')).slice(0, 5)
    .map((card) => ({ card, price: card.rarity === 'rare' ? 150 : card.rarity === 'uncommon' ? 90 : 55 }));
  const relic = rollRelic(rng, run.relics);
  return {
    cards,
    relic: relic ? { relic, price: 160 } : null,
    removePrice: 75 + (run.removals || 0) * 25,
    flaskPrice: 50,
  };
}
export const EVENTS = [
  {
    id: 'elder-ring', title: 'The Elder Ring',
    body: 'A ring of pale caps hums with old spores. Kneel, and the network will remember you — for a price in blood.',
    choices: [
      { label: 'Kneel (−8 HP, gain a relic)', fx: { hp: -8, relic: true } },
      { label: 'Take the spores (gain 2 draft cards)', fx: { draft: 2 } },
      { label: 'Walk on (heal 6)', fx: { hp: 6 } },
    ],
  },
  {
    id: 'glowworm-pool', title: 'Glowworm Pool',
    body: 'The water glows from within. Something golden glints at the bottom, guarded by sleepy snails.',
    choices: [
      { label: 'Dive for it (+90 gold, −6 HP)', fx: { gold: 90, hp: -6 } },
      { label: 'Drink deep (heal 14)', fx: { hp: 14 } },
      { label: 'Bottle the glow (+1 flask, +30 gold)', fx: { flask: 1, gold: 30 } },
    ],
  },
  {
    id: 'fallen-keeper', title: 'A Fallen Keeper',
    body: 'Another keeper of the network lies still, staff planted, deck scattered in the loam.',
    choices: [
      { label: 'Take their best card (draft a rare)', fx: { draftRare: true } },
      { label: 'Bury them properly (heal 10, +40 gold)', fx: { hp: 10, gold: 40 } },
      { label: 'Take the staff (+1 max Sap this run… it hums)', fx: { maxSap: 1 } },
    ],
  },
  {
    id: 'rot-shrine', title: 'Shrine of Rot',
    body: 'The Rot King was worshipped here once. The altar still accepts offerings of memory.',
    choices: [
      { label: 'Offer a memory (remove a card, +60 gold)', fx: { remove: true, gold: 60 } },
      { label: 'Offer blood (−10 HP, upgrade 2 cards)', fx: { hp: -10, upgrade: 2 } },
      { label: 'Smash the altar (fight an elite!)', fx: { fightElite: true } },
    ],
  },
];
