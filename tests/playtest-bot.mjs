// Headless playtest bot: simulates full runs (map -> nodes -> combat ->
// draft/shop/rest/event -> boss) across many seeds with a greedy
// policy, asserting engine invariants every step: Sap never negative,
// hand cap, pile conservation, network bounds, intent honesty (the
// telegraphed attack is the attack that lands), no softlocks.
import { makeRng } from '../game/src/seeded-rng.js';
import { STARTER_DECK } from '../game/src/card-catalog.js';
import {
  newRunState, startCombat, playCard, endTurn, makeDeckCard,
  cardDamagePreview, cardBlockPreview, upgradeDeckCard, HAND_CAP,
} from '../game/src/combat-engine.js';
import { generateMap, reachableFrom, nodeById } from '../game/src/run-map.js';
import { rollDraft, rollRelic, goldReward, rollShop, EVENTS } from '../game/src/rewards-shop-rest.js';

let checks = 0, failures = 0;
const check = (cond, msg) => { checks++; if (!cond) { failures++; console.error('FAIL:', msg); } };

function greedyCombat(run, rng, kind) {
  const combat = startCombat(run, rng, kind);
  let guard = 0;
  while (!combat.over && guard++ < 200) {
    // Play cards greedily: feed network early, then biggest damage,
    // block when incoming intent damage is high.
    let acted = true;
    while (acted && !combat.over) {
      acted = false;
      const incoming = combat.enemies.filter((e) => !e.dead && e.intent.kind === 'attack')
        .reduce((s, e) => s + e.intent.amount * (e.intent.hits || 1), 0);
      let best = -1, bestScore = -1;
      combat.hand.forEach((card, i) => {
        if (card.cost > combat.player.sap) return;
        let score = cardDamagePreview(combat, card) * 2
          + cardBlockPreview(combat, card) * (incoming > combat.player.block ? 1.6 : 0.5)
          + (card.fx.net || 0) * 7 + (card.fx.draw || 0) * 5
          + (card.fx.power ? 14 : 0) + (card.fx.heal || 0);
        if (score > bestScore) { bestScore = score; best = i; }
      });
      if (best >= 0 && bestScore > 0) {
        const alive = combat.enemies.map((e, i) => [e, i]).filter(([e]) => !e.dead);
        const target = alive.sort((a, b) => a[0].hp - b[0].hp)[0][1];
        const before = combat.player.sap;
        const res = playCard(combat, run, rng, best, target);
        check(res.ok, `playCard ok (${res.why})`);
        check(combat.player.sap >= 0 && combat.player.sap <= before + 3, 'sap sane');
        check(combat.hand.length <= HAND_CAP, 'hand cap');
        check(combat.network >= 0 && combat.network <= combat.networkMax, 'network bounds');
        const total = combat.hand.length + combat.drawPile.length
          + combat.discardPile.length + combat.exhaustPile.length
          + combat.player.powers.length;
        check(total >= run.deck.length - 1, `pile conservation ${total} vs deck ${run.deck.length}`);
        acted = true;
      }
    }
    if (combat.over) break;
    // Intent honesty: snapshot telegraphed attacks before end turn.
    const hpBefore = combat.player.hp;
    const telegraphed = combat.enemies.filter((e) => !e.dead && e.intent.kind === 'attack')
      .reduce((s, e) => s + Math.floor(e.intent.amount * (e.dim > 0 ? 0.75 : 1)) * (e.intent.hits || 1), 0);
    endTurn(combat, run, rng);
    if (!combat.over) {
      const lost = hpBefore - (combat.player.hp + 0);
      check(lost <= telegraphed + combat.player.rot + 6, `intent honesty lost ${lost} <= ${telegraphed}+rot`);
      check(combat.hand.length <= HAND_CAP, 'hand cap after draw');
    }
  }
  check(guard < 200, 'combat terminates (no softlock)');
  return combat;
}

let wins = 0, bossReached = 0, floorSum = 0;
const RUNS = 300;
for (let s = 0; s < RUNS; s++) {
  const rng = makeRng(1000 + s * 7919);
  const run = newRunState(1000 + s);
  run.deck = STARTER_DECK.map(makeDeckCard);
  const map = generateMap(rng);
  // Map invariants: boss reachable, every node has a path upward.
  check(map.length === 15 && map[14][0].kind === 'boss', 'map shape');
  let current = null;
  let alive = true;
  for (let step = 0; step < 20 && alive; step++) {
    const reachable = reachableFrom(map, current);
    check(reachable.length > 0, 'always a next room');
    if (!reachable.length) break;
    // Prefer elites when healthy, rest when hurt — like a player.
    const nodes = reachable.map((id) => nodeById(map, id));
    let node = nodes.find((n) => n.kind === 'boss')
      || (run.hp < 30 && nodes.find((n) => n.kind === 'rest'))
      || (run.hp > 55 && nodes.find((n) => n.kind === 'elite'))
      || rng.pick(nodes);
    node.visited = true; current = node.id; run.floor = node.floor;
    if (node.kind === 'boss') bossReached++;
    if (['battle', 'elite', 'boss'].includes(node.kind)) {
      const combat = greedyCombat(run, rng, node.kind);
      if (!combat.won) { alive = false; break; }
      if (node.kind === 'boss') { wins++; break; }
      run.gold += goldReward(rng, node.kind, run);
      if (node.kind === 'elite') {
        const relic = rollRelic(rng, run.relics);
        if (relic) run.relics.push(relic.id);
      }
      const draft = rollDraft(rng, node.kind);
      check(draft.length === 3, 'draft of 3');
      const bestCard = draft.slice().sort((a,b)=>({rare:3,uncommon:2,common:1}[b.rarity]-{rare:3,uncommon:2,common:1}[a.rarity]))[0];
      if (run.deck.length < 24) run.deck.push({ ...bestCard, fx: { ...bestCard.fx } });
      run.hp = Math.min(run.maxHp, run.hp + 4); // network mends after a fight
    } else if (node.kind === 'shop') {
      const shop = rollShop(rng, run);
      const affordable = shop.cards.find((i) => i.price <= run.gold);
      if (affordable) { run.gold -= affordable.price; run.deck.push({ ...affordable.card, fx: { ...affordable.card.fx } }); }
      check(run.gold >= 0, 'gold never negative');
    } else if (node.kind === 'rest') {
      if (run.hp < run.maxHp * 0.6) run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
      else { const i = rng.int(0, run.deck.length - 1); run.deck[i] = upgradeDeckCard(run.deck[i]); }
    } else if (node.kind === 'treasure') {
      const relic = rollRelic(rng, run.relics);
      if (relic) run.relics.push(relic.id);
      run.gold += 60;
    } else {
      const ev = rng.pick(EVENTS);
      const fx = ev.choices[0].fx;
      if (fx.hp) run.hp = Math.max(1, Math.min(run.maxHp, run.hp + fx.hp));
      if (fx.gold) run.gold += fx.gold;
    }
    check(run.hp > 0 && run.hp <= run.maxHp, 'hp bounds');
  }
  floorSum += run.floor;
}
console.log(`playtest: ${RUNS} full runs, ${checks} checks, ${failures} failures`);
console.log(`greedy bot: boss reached ${bossReached}/${RUNS}, runs won ${wins}/${RUNS}, avg floor ${(floorSum / RUNS + 1).toFixed(1)}`);
if (failures) process.exit(1);
console.log('PLAYTEST PASS');
