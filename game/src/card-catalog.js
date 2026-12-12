// Card catalog: 42 cards in three schools that cross-feed the Mycelium
// Network. SPORE grows and scales with the network, CAP turns block into
// damage, GLOW burns bright and exhausts. Effects are data; the combat
// engine interprets them. `net` = network tiles this card feeds when
// played; `scale` = extra damage/block per lit network tile.
export const SCHOOLS = {
  spore: { name: 'SPORE', color: '#7dffb0', deep: '#0d5c34' },
  cap: { name: 'CAP', color: '#ffb35c', deep: '#7a3c08' },
  glow: { name: 'GLOW', color: '#6ee7ff', deep: '#0b4a63' },
  basic: { name: 'ROOT', color: '#e8dcc0', deep: '#5c4a26' },
};

// fx keys: dmg, hits, aoe, block, draw, sap (energy), rot (poison),
// exposed (vulnerable), dim (weak), strength, heal, net, scaleDmg,
// scaleBlock, exhaust, retain, copyToHand, blockToDmg, sapNext, weakSelf
export const CARDS = [
  // starter
  { id: 'root-strike', name: 'Root Strike', school: 'basic', type: 'Attack', rarity: 'starter', cost: 1, art: 'root', fx: { dmg: 6, net: 1 }, text: 'Deal 6. Feed the Network +1.' },
  { id: 'bark-guard', name: 'Bark Guard', school: 'basic', type: 'Skill', rarity: 'starter', cost: 1, art: 'bark', fx: { block: 5, net: 1 }, text: 'Gain 5 Block. Feed the Network +1.' },
  { id: 'spore-burst', name: 'Spore Burst', school: 'basic', type: 'Attack', rarity: 'starter', cost: 1, art: 'burst', fx: { dmg: 4, rot: 2, net: 1 }, text: 'Deal 4. Apply 2 Rot. Feed +1.' },
  // spore school — network scaling
  { id: 'hypha-lash', name: 'Hypha Lash', school: 'spore', type: 'Attack', rarity: 'common', cost: 1, art: 'lash', fx: { dmg: 5, scaleDmg: 2 }, text: 'Deal 5 +2 per lit tile.' },
  { id: 'deep-roots', name: 'Deep Roots', school: 'spore', type: 'Skill', rarity: 'common', cost: 1, art: 'roots', fx: { block: 4, scaleBlock: 2, net: 1 }, text: 'Gain 4 Block +2 per lit tile. Feed +1.' },
  { id: 'seed-rain', name: 'Seed Rain', school: 'spore', type: 'Skill', rarity: 'common', cost: 0, art: 'rain', fx: { net: 2, draw: 1, exhaust: true }, text: 'Feed the Network +2. Draw 1. Exhaust.' },
  { id: 'twin-caps', name: 'Twin Caps', school: 'spore', type: 'Attack', rarity: 'common', cost: 1, art: 'twin', fx: { dmg: 4, hits: 2, net: 1 }, text: 'Deal 4 twice. Feed +1.' },
  { id: 'mycelium-web', name: 'Mycelium Web', school: 'spore', type: 'Skill', rarity: 'uncommon', cost: 1, art: 'web', fx: { net: 3 }, text: 'Feed the Network +3. It remembers.' },
  { id: 'fruiting-body', name: 'Fruiting Body', school: 'spore', type: 'Power', rarity: 'uncommon', cost: 2, art: 'fruit', fx: { power: 'fruiting' }, text: 'Power: at turn start, feed +1 and draw 1 if Network is full.' },
  { id: 'spore-cloud', name: 'Spore Cloud', school: 'spore', type: 'Attack', rarity: 'uncommon', cost: 2, art: 'cloud', fx: { aoe: 7, rot: 3, net: 1 }, text: 'Deal 7 to ALL. Apply 3 Rot to all. Feed +1.' },
  { id: 'mother-thread', name: 'Mother Thread', school: 'spore', type: 'Skill', rarity: 'uncommon', cost: 1, art: 'thread', fx: { draw: 2, net: 1 }, text: 'Draw 2. Feed +1.' },
  { id: 'network-surge', name: 'Network Surge', school: 'spore', type: 'Attack', rarity: 'rare', cost: 2, art: 'surge', fx: { dmg: 8, scaleDmg: 4 }, text: 'Deal 8 +4 per lit tile. The forest strikes as one.' },
  { id: 'ancient-ring', name: 'Ancient Ring', school: 'spore', type: 'Power', rarity: 'rare', cost: 3, art: 'ring', fx: { power: 'ring' }, text: 'Power: your Network can never be severed below 3.' },
  { id: 'graft', name: 'Graft', school: 'spore', type: 'Skill', rarity: 'uncommon', cost: 1, art: 'graft', fx: { copyToHand: true, net: 1, exhaust: true }, text: 'Copy a random card in hand. Feed +1. Exhaust.' },
  { id: 'rot-bloom', name: 'Rot Bloom', school: 'spore', type: 'Attack', rarity: 'common', cost: 1, art: 'rotbloom', fx: { dmg: 3, rot: 4 }, text: 'Deal 3. Apply 4 Rot.' },
  { id: 'quiet-growth', name: 'Quiet Growth', school: 'spore', type: 'Skill', rarity: 'common', cost: 0, art: 'sprout', fx: { net: 1, sap: 1, exhaust: true }, text: 'Gain 1 Sap. Feed +1. Exhaust.' },
  // cap school — block is a weapon
  { id: 'cap-slam', name: 'Cap Slam', school: 'cap', type: 'Attack', rarity: 'common', cost: 1, art: 'slam', fx: { dmg: 7, block: 3 }, text: 'Deal 7. Gain 3 Block.' },
  { id: 'ironbark', name: 'Ironbark', school: 'cap', type: 'Skill', rarity: 'common', cost: 1, art: 'ironbark', fx: { block: 9 }, text: 'Gain 9 Block.' },
  { id: 'shelf-shield', name: 'Shelf Shield', school: 'cap', type: 'Skill', rarity: 'uncommon', cost: 2, art: 'shelf', fx: { block: 8, scaleBlock: 3 }, text: 'Gain 8 Block +3 per lit tile.' },
  { id: 'body-slam-cap', name: 'Falling Cap', school: 'cap', type: 'Attack', rarity: 'uncommon', cost: 1, art: 'falling', fx: { blockToDmg: true }, text: 'Deal damage equal to your Block.' },
  { id: 'thorns-of-cap', name: 'Thorncap', school: 'cap', type: 'Power', rarity: 'uncommon', cost: 1, art: 'thorn', fx: { power: 'thorncap' }, text: 'Power: whenever you gain Block, deal 2 to a random enemy.' },
  { id: 'boulder-cap', name: 'Boulder Cap', school: 'cap', type: 'Attack', rarity: 'rare', cost: 3, art: 'boulder', fx: { dmg: 22, block: 10 }, text: 'Deal 22. Gain 10 Block.' },
  { id: 'second-skin', name: 'Second Skin', school: 'cap', type: 'Skill', rarity: 'common', cost: 1, art: 'skin', fx: { block: 6, retain: true }, text: 'Gain 6 Block. Retain this card.' },
  { id: 'moss-armor', name: 'Moss Armor', school: 'cap', type: 'Power', rarity: 'rare', cost: 2, art: 'moss', fx: { power: 'moss' }, text: 'Power: gain 4 Block at the start of each turn.' },
  { id: 'counter-spore', name: 'Counter-Spore', school: 'cap', type: 'Skill', rarity: 'uncommon', cost: 0, art: 'counter', fx: { block: 4, exposed: 1 }, text: 'Gain 4 Block. Apply 1 Exposed.' },
  { id: 'heavy-mycelium', name: 'Heavy Mycelium', school: 'cap', type: 'Attack', rarity: 'uncommon', cost: 2, art: 'heavy', fx: { dmg: 12, dim: 2 }, text: 'Deal 12. Apply 2 Dim.' },
  // glow school — burn bright, exhaust
  { id: 'foxfire', name: 'Foxfire', school: 'glow', type: 'Attack', rarity: 'common', cost: 0, art: 'foxfire', fx: { dmg: 4, exhaust: true }, text: 'Deal 4. Exhaust.' },
  { id: 'lantern-moth', name: 'Glow Moth', school: 'glow', type: 'Attack', rarity: 'common', cost: 1, art: 'moth', fx: { dmg: 6, draw: 1 }, text: 'Deal 6. Draw 1.' },
  { id: 'bright-veins', name: 'Bright Veins', school: 'glow', type: 'Skill', rarity: 'common', cost: 0, art: 'veins', fx: { sap: 2, exhaust: true }, text: 'Gain 2 Sap. Exhaust.' },
  { id: 'will-o-wisp', name: 'Wisp Swarm', school: 'glow', type: 'Attack', rarity: 'uncommon', cost: 1, art: 'wisp', fx: { dmg: 3, hits: 3 }, text: 'Deal 3 three times.' },
  { id: 'phosphor-bloom', name: 'Phosphor Bloom', school: 'glow', type: 'Attack', rarity: 'uncommon', cost: 2, art: 'phosphor', fx: { aoe: 10, exposed: 2 }, text: 'Deal 10 to ALL. Apply 2 Exposed to all.' },
  { id: 'overglow', name: 'Overglow', school: 'glow', type: 'Power', rarity: 'rare', cost: 2, art: 'overglow', fx: { power: 'overglow' }, text: 'Power: +1 Sap each turn. Your cards glow hotter: +2 damage.' },
  { id: 'burn-the-cap', name: 'Burn the Cap', school: 'glow', type: 'Attack', rarity: 'uncommon', cost: 1, art: 'burncap', fx: { dmg: 14, weakSelf: 1, exhaust: true }, text: 'Deal 14. Gain 1 Dim. Exhaust.' },
  { id: 'glowworm-trail', name: 'Glowworm Trail', school: 'glow', type: 'Skill', rarity: 'common', cost: 1, art: 'trail', fx: { draw: 2, discardRandom: 1 }, text: 'Draw 2. Discard 1 at random.' },
  { id: 'starfall-spores', name: 'Starfall Spores', school: 'glow', type: 'Attack', rarity: 'rare', cost: 3, art: 'starfall', fx: { aoe: 9, scaleDmg: 3, net: 2 }, text: 'Deal 9 to ALL +3 per lit tile. Feed +2.' },
  { id: 'dim-their-eyes', name: 'Dim Their Eyes', school: 'glow', type: 'Skill', rarity: 'common', cost: 1, art: 'dim', fx: { dim: 3, block: 4 }, text: 'Apply 3 Dim. Gain 4 Block.' },
  // cross-school rares / utility
  { id: 'heartwood', name: 'Heartwood', school: 'cap', type: 'Skill', rarity: 'rare', cost: 2, art: 'heartwood', fx: { heal: 8, block: 8, exhaust: true }, text: 'Heal 8. Gain 8 Block. Exhaust.' },
  { id: 'spore-sap', name: 'Spore Sap', school: 'spore', type: 'Skill', rarity: 'uncommon', cost: 1, art: 'sap', fx: { sapNext: 2, net: 2 }, text: 'Next turn gain 2 Sap. Feed +2.' },
  { id: 'elder-cap', name: 'Elder Cap', school: 'cap', type: 'Attack', rarity: 'rare', cost: 2, art: 'elder', fx: { dmg: 10, strength: 2 }, text: 'Deal 10. Gain 2 Strength.' },
  { id: 'first-light', name: 'First Light', school: 'glow', type: 'Skill', rarity: 'uncommon', cost: 1, art: 'firstlight', fx: { draw: 3, exhaust: true }, text: 'Draw 3. Exhaust.' },
  { id: 'tanglefoot', name: 'Tanglefoot', school: 'spore', type: 'Skill', rarity: 'common', cost: 1, art: 'tangle', fx: { dim: 2, exposed: 1, net: 1 }, text: 'Apply 2 Dim and 1 Exposed. Feed +1.' },
  { id: 'cap-throw', name: 'Cap Throw', school: 'cap', type: 'Attack', rarity: 'common', cost: 0, art: 'throw', fx: { dmg: 3, net: 1 }, text: 'Deal 3. Feed +1.' },
];
export const cardById = (id) => CARDS.find((c) => c.id === id);
export const STARTER_DECK = [
  'root-strike', 'root-strike', 'root-strike', 'root-strike',
  'bark-guard', 'bark-guard', 'bark-guard', 'bark-guard',
  'spore-burst', 'seed-rain',
];
export function draftPool(rarity) {
  return CARDS.filter((c) => c.rarity === rarity);
}
export function upgraded(card) {
  // Rest-site upgrade: +3 damage / +3 block / +1 network, name gains +.
  const fx = { ...card.fx };
  if (fx.dmg) fx.dmg += 3;
  if (fx.aoe) fx.aoe += 3;
  if (fx.block) fx.block += 3;
  if (fx.net) fx.net += 1;
  if (!fx.dmg && !fx.aoe && !fx.block && !fx.net) fx.draw = (fx.draw || 0) + 1;
  return { ...card, fx, upgraded: true, name: card.name.replace(/\+$/, '') + '+' };
}
