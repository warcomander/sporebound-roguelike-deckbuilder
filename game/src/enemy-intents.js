// Enemies and their intent patterns. Every enemy telegraphs its exact
// next move — attack for a number, defend, buff, debuff, summon, or
// SEVER: cut lit tiles out of your Mycelium Network. Patterns are
// seeded but fixed once rolled, so the intent badge never lies.
export const INTENT_LABEL = {
  attack: (i) => `ATTACK ${i.amount}${i.hits > 1 ? '×' + i.hits : ''}`,
  defend: (i) => `DEFEND ${i.amount}`,
  buff: () => 'GROW STRONGER',
  debuff: () => 'DIM YOUR GLOW',
  sever: (i) => `SEVER −${i.amount} NETWORK`,
  summon: () => 'CALL THE SWARM',
  rot: (i) => `ROT ${i.amount}`,
};
const atk = (amount, hits = 1) => ({ kind: 'attack', amount, hits });
const def = (amount) => ({ kind: 'defend', amount });
const sev = (amount) => ({ kind: 'sever', amount });

export const ENEMIES = [
  { id: 'beetle-knight', name: 'Beetle Knight', art: 'beetle', hp: 42, tier: 'normal',
    pattern: [atk(9), def(8), atk(12), sev(1)] },
  { id: 'moth-matriarch', name: 'Moth Matriarch', art: 'moth', hp: 38, tier: 'normal',
    pattern: [atk(7, 2), { kind: 'debuff' }, atk(11), sev(2)] },
  { id: 'snail-golem', name: 'Snail Golem', art: 'snail', hp: 58, tier: 'normal',
    pattern: [def(12), atk(14), def(10), atk(9, 2)] },
  { id: 'aphid-swarm', name: 'Aphid Swarm', art: 'aphid', hp: 26, tier: 'normal',
    pattern: [atk(5, 3), atk(8), sev(1), atk(6, 2)] },
  { id: 'slug-priest', name: 'Slug Priest', art: 'slug', hp: 44, tier: 'normal',
    pattern: [{ kind: 'rot', amount: 3 }, atk(10), { kind: 'buff' }, atk(13)] },
  { id: 'centipede', name: 'Root Centipede', art: 'centipede', hp: 48, tier: 'normal',
    pattern: [sev(2), atk(8, 2), atk(15), def(9)] },
  { id: 'firefly-thief', name: 'Firefly Thief', art: 'firefly', hp: 32, tier: 'normal',
    pattern: [atk(10), sev(1), atk(6, 2), { kind: 'debuff' }] },
  { id: 'toad-warden', name: 'Toad Warden', art: 'toad', hp: 62, tier: 'normal',
    pattern: [atk(13), def(14), atk(10, 2), sev(1)] },
  { id: 'spider-weaver', name: 'Spider Weaver', art: 'spider', hp: 40, tier: 'normal',
    pattern: [{ kind: 'debuff' }, atk(12), sev(2), atk(9, 2)] },
  { id: 'mole-digger', name: 'Mole Digger', art: 'mole', hp: 52, tier: 'normal',
    pattern: [sev(2), def(10), atk(16), atk(11)] },
  { id: 'stag-elite', name: 'Stag Beetle Warlord', art: 'stag', hp: 96, tier: 'elite',
    pattern: [atk(14), sev(2), atk(9, 3), { kind: 'buff' }, atk(20)] },
  { id: 'owl-elite', name: 'Hollow Owl', art: 'owl', hp: 88, tier: 'elite',
    pattern: [{ kind: 'debuff' }, atk(12, 2), sev(3), atk(18), def(16)] },
  { id: 'rot-king', name: 'THE ROT KING', art: 'rotking', hp: 210, tier: 'boss',
    pattern: [atk(16), sev(2), { kind: 'summon' }, atk(11, 2), { kind: 'buff' }, atk(22)],
    phase2: [atk(13, 2), sev(3), atk(24), { kind: 'rot', amount: 5 }, atk(15, 2)] },
];
export const enemyById = (id) => ENEMIES.find((e) => e.id === id);

export function rollEncounter(rng, floor, kind) {
  const normals = ENEMIES.filter((e) => e.tier === 'normal');
  const scale = 0.72 + floor * 0.033;
  const make = (def) => ({
    defId: def.id, name: def.name, art: def.art, tier: def.tier,
    maxHp: Math.round(def.hp * scale), hp: Math.round(def.hp * scale),
    block: 0, strength: 0, rot: 0, exposed: 0, dim: 0,
    dmgMul: 0.8 + floor * 0.018, pattern: def.pattern, phase2: def.phase2 || null, step: rng.int(0, def.pattern.length - 1),
    intent: null, flash: 0,
  });
  if (kind === 'boss') return [make(enemyById('rot-king'))];
  if (kind === 'elite') {
    const elite = rng.pick(ENEMIES.filter((e) => e.tier === 'elite'));
    return floor > 9 ? [make(elite), make(rng.pick(normals))] : [make(elite)];
  }
  const count = floor < 4 ? rng.int(1, 2) : floor < 10 ? 2 : rng.int(2, 3);
  const picked = [];
  for (let i = 0; i < count; i++) picked.push(make(rng.pick(normals)));
  return picked;
}
export function nextIntent(enemy) {
  const inPhase2 = enemy.phase2 && enemy.hp <= enemy.maxHp / 2;
  const pattern = inPhase2 ? enemy.phase2 : enemy.pattern;
  const base = pattern[enemy.step % pattern.length];
  enemy.step += 1;
  const intent = { ...base };
  if (intent.kind === 'attack') intent.amount = Math.max(1, Math.round(intent.amount * (enemy.dmgMul || 1))) + enemy.strength;
  enemy.intent = intent;
  return intent;
}
