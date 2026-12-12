// Combat engine: pure state transitions, no DOM. The browser renders
// this state; the playtest bot drives it headlessly for thousands of
// runs. Signature system: the MYCELIUM NETWORK — lit soil tiles (0..5,
// or 7 with Deep Loam) that cards feed and scale from, and that enemy
// SEVER intents cut back down. It persists for the whole fight.
import { cardById, upgraded } from './card-catalog.js';
import { rollEncounter, nextIntent } from './enemy-intents.js';

export const NETWORK_MAX = 5;
export const HAND_CAP = 10;

export function newRunState(seed) {
  return {
    seed, floor: 0, hp: 86, maxHp: 86, gold: 99,
    deck: [], relics: [], flasks: 2, potionsUsed: 0,
    wins: 0, kills: 0, cardsPlayed: 0, networkPeak: 0,
  };
}

export function startCombat(run, rng, kind) {
  const has = (id) => run.relics.includes(id);
  const combat = {
    kind, turn: 1, over: false, won: false,
    player: {
      hp: run.hp, maxHp: run.maxHp, block: has('moss-cloak') ? 8 : 0,
      sap: 3 + (has('sap-heart') ? 1 : 0), sapMax: 3,
      strength: 0, dim: 0, rot: 0, powers: [],
    },
    enemies: rollEncounter(rng, run.floor, kind),
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    network: has('first-thread') ? 2 : 0,
    networkMax: has('deep-loam') ? 7 : NETWORK_MAX,
    sapNext: 0, glowStoneUsed: false, firstCardPlayed: false,
    log: [], events: [],
  };
  for (const e of combat.enemies) nextIntent(e);
  drawCards(combat, 5 + (has('spore-pouch') ? 1 : 0), rng);
  combat.log.push(kind === 'boss' ? 'The Rot King rises from the loam.' :
    kind === 'elite' ? 'An elite guards this hollow!' : 'The forest stirs…');
  return combat;
}

export function drawCards(combat, n, rng) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= HAND_CAP) break;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      combat.events.push({ type: 'reshuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function feedNetwork(combat, amount, run) {
  if (!amount) return;
  const before = combat.network;
  combat.network = Math.min(combat.networkMax, combat.network + amount);
  if (combat.network > before) {
    combat.events.push({ type: 'network', from: before, to: combat.network });
    if (run) run.networkPeak = Math.max(run.networkPeak, combat.network);
  }
}
export function severNetwork(combat, amount, run) {
  let cut = amount;
  if (run && run.relics.includes('elder-bark')) cut = Math.max(0, cut - 1);
  const floor = combat.player.powers.includes('ring') ? 3 : 0;
  const before = combat.network;
  combat.network = Math.max(Math.min(floor, before), before - cut);
  if (combat.network < before) combat.events.push({ type: 'sever', from: before, to: combat.network });
  return before - combat.network;
}

function damageEnemy(combat, enemy, raw, run) {
  let dmg = raw;
  if (combat.player.dim > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.exposed > 0) dmg = Math.floor(dmg * 1.5);
  if (combat.player.powers.includes('overglow')) dmg += 2;
  if (run && run.relics.includes('mooncap') && combat.network >= combat.networkMax) dmg += 3;
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = 1;
  combat.events.push({ type: 'hit', target: enemy.name, amount: dealt, blocked });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    if (run) run.kills += 1;
    combat.events.push({ type: 'kill', target: enemy.name });
    combat.log.push(`${enemy.name} returns to the soil.`);
  }
  return dealt;
}
function gainBlock(combat, amount, rng) {
  if (amount <= 0) return;
  combat.player.block += amount;
  combat.events.push({ type: 'block', amount });
  if (combat.player.powers.includes('thorncap')) {
    const alive = combat.enemies.filter((e) => !e.dead);
    if (alive.length) damageEnemy(combat, rng.pick(alive), 2, null);
  }
}
export function cardDamagePreview(combat, card) {
  const fx = card.fx;
  if (fx.blockToDmg) return combat.player.block;
  const base = fx.dmg ?? fx.aoe ?? 0;
  if (!base) return 0;
  return base + (fx.scaleDmg ? fx.scaleDmg * combat.network : 0) + combat.player.strength;
}
export function cardBlockPreview(combat, card) {
  const fx = card.fx;
  return (fx.block || 0) + (fx.scaleBlock ? fx.scaleBlock * combat.network : 0);
}
export function needsTarget(card) {
  const fx = card.fx;
  return Boolean(fx.dmg || fx.rot || fx.exposed || fx.dim) && !fx.aoe;
}

export function playCard(combat, run, rng, handIndex, targetIndex) {
  const card = combat.hand[handIndex];
  if (!card || combat.over) return { ok: false, why: 'no card' };
  if (card.cost > combat.player.sap) return { ok: false, why: 'not enough Sap' };
  const alive = combat.enemies.filter((e) => !e.dead);
  let target = combat.enemies[targetIndex];
  if (needsTarget(card) && (!target || target.dead)) target = alive[0];
  combat.hand.splice(handIndex, 1);
  combat.player.sap -= card.cost;
  if (run) run.cardsPlayed += 1;
  const fx = card.fx;
  // Feed first: a card that grows the network scales with its own growth.
  feedNetwork(combat, fx.net || 0, run);
  if (!combat.firstCardPlayed && run && run.relics.includes('twin-stem')) feedNetwork(combat, 2, run);
  combat.firstCardPlayed = true;
  const scaleDmg = (fx.scaleDmg || 0) * combat.network;
  if (fx.power) {
    combat.player.powers.push(fx.power);
    combat.log.push(`${card.name} takes root.`);
    combat.events.push({ type: 'power', name: card.name });
  }
  if (fx.blockToDmg && target) damageEnemy(combat, target, combat.player.block, run);
  if (fx.dmg && target) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits && !target.dead; h++) {
      damageEnemy(combat, target, fx.dmg + scaleDmg + combat.player.strength, run);
    }
  }
  if (fx.aoe) {
    for (const e of alive) if (!e.dead) damageEnemy(combat, e, fx.aoe + scaleDmg + combat.player.strength, run);
  }
  const applyTo = fx.aoe ? alive : target ? [target] : [];
  for (const e of applyTo) {
    if (fx.rot) e.rot += fx.rot;
    if (fx.exposed) e.exposed += fx.exposed;
    if (fx.dim) e.dim += fx.dim;
  }
  gainBlock(combat, cardBlockPreview(combat, card), rng);
  if (fx.draw) drawCards(combat, fx.draw, rng);
  if (fx.sap) combat.player.sap += fx.sap;
  if (fx.sapNext) combat.sapNext += fx.sapNext;
  if (fx.strength) combat.player.strength += fx.strength;
  if (fx.heal) combat.player.hp = Math.min(combat.player.maxHp, combat.player.hp + fx.heal);
  if (fx.weakSelf) combat.player.dim += fx.weakSelf;
  if (fx.copyToHand && combat.hand.length && combat.hand.length < HAND_CAP) {
    combat.hand.push({ ...rng.pick(combat.hand) });
  }
  if (fx.discardRandom && combat.hand.length) {
    const [gone] = combat.hand.splice(rng.int(0, combat.hand.length - 1), 1);
    combat.discardPile.push(gone);
  }
  if (fx.exhaust) {
    combat.exhaustPile.push(card);
    if (run && run.relics.includes('glow-stone') && !combat.glowStoneUsed) {
      combat.player.sap += 1; combat.glowStoneUsed = true;
    }
  } else if (!fx.power) combat.discardPile.push(card);
  checkCombatEnd(combat, run);
  return { ok: true };
}

function hurtPlayer(combat, raw) {
  const blocked = Math.min(combat.player.block, raw);
  combat.player.block -= blocked;
  const dealt = raw - blocked;
  combat.player.hp -= dealt;
  combat.events.push({ type: 'playerHit', amount: dealt, blocked });
  return dealt;
}

export function endTurn(combat, run, rng) {
  if (combat.over) return;
  // Discard hand except retained cards.
  const kept = [];
  for (const c of combat.hand) (c.fx.retain ? kept : combat.discardPile).push(c);
  combat.hand = kept;
  // Enemies act on their telegraphed intents — exactly as shown.
  for (const e of combat.enemies.slice()) {
    if (e.dead) continue;
    if (e.rot > 0) {
      const tick = e.rot + (run && run.relics.includes('rot-ledger-cap') ? 2 : 0);
      e.hp -= tick; e.rot -= 1;
      combat.events.push({ type: 'rotTick', target: e.name, amount: tick });
      if (e.hp <= 0) { e.dead = true; if (run) run.kills += 1; combat.log.push(`${e.name} rots away.`); continue; }
    }
    const intent = e.intent;
    if (intent.kind === 'attack') {
      let amount = intent.amount;
      if (e.dim > 0) amount = Math.floor(amount * 0.75);
      for (let h = 0; h < (intent.hits || 1); h++) hurtPlayer(combat, amount);
    } else if (intent.kind === 'defend') e.block += intent.amount;
    else if (intent.kind === 'buff') e.strength += 2;
    else if (intent.kind === 'debuff') combat.player.dim += 1;
    else if (intent.kind === 'rot') combat.player.rot += intent.amount;
    else if (intent.kind === 'sever') {
      const cut = severNetwork(combat, intent.amount, run);
      combat.log.push(`${e.name} severs the network! −${cut} tiles.`);
    } else if (intent.kind === 'summon') {
      const adds = rollEncounter(rng, run ? run.floor : 10, 'normal').slice(0, 2);
      for (const a of adds) { nextIntent(a); combat.enemies.push(a); }
      combat.log.push(`${e.name} calls the swarm!`);
    }
    if (e.exposed > 0) e.exposed -= 1;
    if (e.dim > 0) e.dim -= 1;
    e.block = intent.kind === 'defend' ? e.block : e.block;
    nextIntent(e);
  }
  if (combat.player.rot > 0) {
    combat.player.hp -= combat.player.rot;
    combat.player.rot -= 1;
  }
  checkCombatEnd(combat, run);
  if (combat.over) return;
  // New turn.
  combat.turn += 1;
  combat.player.block = 0;
  combat.player.sap = combat.player.sapMax + combat.sapNext +
    (combat.player.powers.includes('overglow') ? 1 : 0);
  combat.sapNext = 0;
  combat.glowStoneUsed = false;
  if (combat.player.dim > 0) combat.player.dim -= 1;
  if (combat.player.powers.includes('moss')) gainBlock(combat, 4, rng);
  if (combat.player.powers.includes('fruiting')) {
    feedNetwork(combat, 1, run);
    if (combat.network >= combat.networkMax) drawCards(combat, 1, rng);
  }
  drawCards(combat, 5, rng);
}

export function checkCombatEnd(combat, run) {
  if (combat.player.hp <= 0) { combat.over = true; combat.won = false; }
  else if (combat.enemies.every((e) => e.dead)) { combat.over = true; combat.won = true; }
  if (combat.over && run) {
    run.hp = Math.max(0, combat.player.hp);
    if (combat.won) run.wins += 1;
  }
}
export function makeDeckCard(id) { return { ...cardById(id), fx: { ...cardById(id).fx } }; }
export function upgradeDeckCard(card) { return upgraded(card); }
