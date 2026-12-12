// SPOREBOUND — grow the network, read their intent.
// A complete roguelike deckbuilder: 15-floor branching map, card
// combat where every card feeds a glowing Mycelium Network that
// scaling cards grow from and enemies SEVER, drafts, shops, rests,
// events, relics, flasks, a two-phase boss, seeded runs.
// Keyboard + mouse, offline, procedural art and audio.
import { makeRng, seedFromString } from './seeded-rng.js';
import { STARTER_DECK, cardById } from './card-catalog.js';
import { newRunState, startCombat, playCard, endTurn, needsTarget, makeDeckCard, upgradeDeckCard, severNetwork } from './combat-engine.js';
import { generateMap, reachableFrom, nodeById } from './run-map.js';
import { rollDraft, rollRelic, goldReward, rollShop, EVENTS } from './rewards-shop-rest.js';
import { forestBackdrop, heroArt } from './art-svg.js';
import { topBarHtml, combatHtml } from './renderer-combat.js';
import { mapHtml } from './renderer-map.js';
import { cardHtml, deckListHtml } from './card-view.js';
import { sfx, toggleMute } from './audio-synth.js';
import { bindInput } from './input-controls.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || seedFromString(new Date().toDateString()) % 100000;
const rng = makeRng(seed);
const app = document.getElementById('app');

const game = {
  screen: 'title', run: null, map: null, currentNode: null,
  combat: null, selectedCard: null, overlay: null,
  draft: null, shop: null, event: null, message: '', pendingKind: 'battle',
};
window.__sporebound = game;

function newRun() {
  game.run = newRunState(seed);
  game.run.deck = STARTER_DECK.map(makeDeckCard);
  game.map = generateMap(rng);
  game.currentNode = null;
  game.screen = 'map';
  game.message = '';
}
function render(floaters = []) {
  const run = game.run;
  let body = '';
  if (game.screen === 'title') body = titleHtml();
  else if (game.screen === 'map') body = topBarHtml(run, seed) + mapHtml(game.map, game.currentNode, reachableFrom(game.map, game.currentNode));
  else if (game.screen === 'combat') body = topBarHtml(run, seed) + combatHtml(run, game.combat, game.selectedCard);
  else if (game.screen === 'draft') body = topBarHtml(run, seed) + draftHtml();
  else if (game.screen === 'shop') body = topBarHtml(run, seed) + shopHtml();
  else if (game.screen === 'rest') body = topBarHtml(run, seed) + restHtml();
  else if (game.screen === 'event') body = topBarHtml(run, seed) + eventHtml();
  else if (game.screen === 'end') body = endHtml();
  let overlay = '';
  if (game.overlay === 'deck' && run) {
    overlay = `<div class="overlay" data-action="close-overlay"><div class="deck-panel">
      <h3>YOUR DECK (${run.deck.length} cards)</h3>${deckListHtml(run.deck)}
      <p style="margin-top:10px;font-style:italic">Click anywhere or press Esc to close.</p></div></div>`;
  } else if (game.overlay === 'help') {
    overlay = `<div class="overlay" data-action="close-overlay"><div class="deck-panel" style="max-width:560px">
      <h3>HOW TO PLAY</h3>
      <p style="line-height:1.55;font-size:17px">You are the Keeper of the Mycelium Network.
      Each turn: draw 5, spend <b>3 Sap</b>. <b>Every card you play feeds the Network</b> —
      lit soil tiles that make scaling cards hit harder (watch numbers grow: 5 → 13).
      Enemies telegraph exact intents: <b>ATTACK 12</b> means block or bleed,
      <b>SEVER</b> means they will cut your Network down. Cross 15 floors of battles,
      elites, shops and rests; draft cards, thin your deck, and face the Rot King.<br><br>
      Mouse: click a card, then a target. Keys: 1–9 play, Space end turn, M map, D deck, F flask, Esc close.</p></div></div>`;
  }
  app.innerHTML = `${forestBackdrop()}<div class="screen">${body}</div>${overlay}`;
  for (const f of floaters) spawnFloater(f);
}
function spawnFloater({ text, x, y, color }) {
  const el = document.createElement('div');
  el.className = 'float-num';
  el.textContent = text;
  el.style.left = `${x}%`; el.style.top = `${y}%`;
  if (color) el.style.color = color;
  app.appendChild(el);
  setTimeout(() => el.remove(), 1050);
}
function titleHtml() {
  return `<section class="title-screen">
    <div class="game-title">SPOREBOUND</div>
    <div class="game-tag">grow the network · read their intent · fell the Rot King</div>
    <div class="howto">
      <div><b>THE NETWORK</b><br>Every card feeds glowing soil tiles. Scaling cards grow with each lit tile — 5 → 13 → 21.</div>
      <div><b>THEIR INTENT</b><br>Enemies show exact plans: ATTACK 12, DEFEND, or SEVER your network. Plan around them.</div>
      <div><b>THE RUN</b><br>15 branching floors, 42 cards, 12 relics, elites, shops, rests — one two-phase boss.</div>
    </div>
    <button class="big-btn" data-action="start">▶ BEGIN THE RUN (seed ${seed})</button>
    <button class="ghost-btn" data-action="help">How to play</button>
  </section>`;
}
function draftHtml() {
  const cards = game.draft.map((card, i) =>
    `<div class="shop-item">${cardHtml(card, null, { action: 'draft-pick', arg: i })}</div>`).join('');
  return `<section class="panel-screen">
    <div class="panel-title">VICTORY — CHOOSE A CARD</div>
    <div class="panel-sub">${game.message} Add one card to your deck, or skip to keep it lean.</div>
    <div style="display:flex;gap:26px;align-items:flex-start">
      <div class="draft-row">${cards}</div>
      <div class="deck-panel"><h3>YOUR DECK (${game.run.deck.length})</h3>${deckListHtml(game.run.deck)}</div>
    </div>
    <button class="ghost-btn" data-action="draft-skip">Skip — keep the deck lean</button>
  </section>`;
}
function shopHtml() {
  const s = game.shop;
  const items = s.cards.map((item, i) => item.sold
    ? '<div class="shop-item"><div class="deck-panel">SOLD</div></div>'
    : `<div class="shop-item">${cardHtml(item.card, null, { action: 'shop-card', arg: i })}
       <div class="price">● ${item.price} gold</div></div>`).join('');
  return `<section class="panel-screen">
    <div class="panel-title">THE MOLE'S MARKET</div>
    <div class="panel-sub">You have ● ${game.run.gold} gold. ${game.message}</div>
    <div class="shop-grid">${items}</div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center">
      ${s.relic && !s.relic.sold ? `<button class="choice-btn" data-action="shop-relic">Relic: ${s.relic.relic.name} — ${s.relic.relic.text} (● ${s.relic.price})</button>` : ''}
      <button class="choice-btn" data-action="shop-remove">Remove a card from your deck (● ${s.removePrice})</button>
      <button class="choice-btn" data-action="shop-flask">Buy a healing flask (● ${s.flaskPrice})</button>
      <button class="big-btn" data-action="leave">Leave →</button>
    </div></section>`;
}
function restHtml() {
  const heal = Math.round(game.run.maxHp * 0.3);
  return `<section class="panel-screen">
    <div class="panel-title">A QUIET HOLLOW</div>
    <div class="panel-sub">The network hums softly here. HP ${game.run.hp} / ${game.run.maxHp}. ${game.message}</div>
    <div class="choice-col">
      <button class="choice-btn" data-action="rest-heal">Rest — heal ${heal} HP</button>
      <button class="choice-btn" data-action="rest-upgrade">Cultivate — upgrade a random card (+3 / +1 network)</button>
      <button class="choice-btn" data-action="rest-network">Commune — gain a relic, lose 6 HP</button>
    </div></section>`;
}
function eventHtml() {
  const ev = game.event;
  return `<section class="panel-screen">
    <div class="panel-title">${ev.title.toUpperCase()}</div>
    <div class="panel-sub" style="max-width:760px">${ev.body}</div>
    <div class="choice-col">
      ${ev.choices.map((c, i) => `<button class="choice-btn" data-action="event-choice" data-arg="${i}">${c.label}</button>`).join('')}
    </div></section>`;
}
function endHtml() {
  const run = game.run;
  const won = game.endWon;
  return `<section class="title-screen">
    <div class="game-title" style="font-size:76px">${won ? 'THE FOREST REMEMBERS YOU' : 'RETURNED TO SOIL'}</div>
    <div class="game-tag">${won
      ? 'The Rot King crumbles. Your network lights the whole hollow.'
      : `You fell on floor ${run.floor + 1}. The spores carry your story onward.`}</div>
    <div class="howto">
      <div><b>RUN RECAP</b><br>Floors crossed: ${run.floor + 1} / 15<br>Fights won: ${run.wins} · Foes felled: ${run.kills}</div>
      <div><b>THE NETWORK</b><br>Peak tiles lit: ×${run.networkPeak}<br>Cards played: ${run.cardsPlayed} · Deck: ${run.deck.length} cards</div>
      <div><b>SPOILS</b><br>Gold: ● ${run.gold}<br>Relics: ${run.relics.length} · Seed ${seed}</div>
    </div>
    <button class="big-btn" data-action="start">▶ NEW RUN</button>
  </section>`;
}

function enterNode(nodeId) {
  const node = nodeById(game.map, nodeId);
  if (!node || !reachableFrom(game.map, game.currentNode).includes(nodeId)) return;
  node.visited = true;
  game.currentNode = nodeId;
  game.run.floor = node.floor;
  game.message = '';
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    game.pendingKind = node.kind;
    game.combat = startCombat(game.run, rng, node.kind);
    game.selectedCard = null;
    game.screen = 'combat';
  } else if (node.kind === 'shop') {
    game.shop = rollShop(rng, game.run);
    game.screen = 'shop';
  } else if (node.kind === 'rest') game.screen = 'rest';
  else if (node.kind === 'treasure') {
    const relic = rollRelic(rng, game.run.relics);
    if (relic) { game.run.relics.push(relic.id); game.message = `Treasure! Relic gained: ${relic.name} — ${relic.text}`; }
    game.run.gold += 60;
    game.draft = rollDraft(rng, 'elite');
    game.screen = 'draft';
  } else {
    game.event = rng.pick(EVENTS);
    game.screen = 'event';
  }
  render();
}
function combatWon() {
  const run = game.run;
  const kind = game.pendingKind;
  if (kind === 'boss') { game.endWon = true; game.screen = 'end'; sfx.win(); render(); return; }
  const gold = goldReward(rng, kind, run);
  run.gold += gold;
  run.hp = Math.min(run.maxHp, run.hp + 4);
  game.message = `+${gold} gold. The network mends you (+4 HP).`;
  if (kind === 'elite') {
    const relic = rollRelic(rng, run.relics);
    if (relic) { run.relics.push(relic.id); game.message += ` Relic: ${relic.name}!`; }
    if (run.relics.includes('dew-flask')) run.hp = Math.min(run.maxHp, run.hp + 6);
  }
  game.draft = rollDraft(rng, kind);
  game.screen = 'draft';
  sfx.win();
  render();
}
function afterCombatAction() {
  const combat = game.combat;
  const floaters = [];
  for (const ev of combat.events.splice(0)) {
    if (ev.type === 'hit') floaters.push({ text: `-${ev.amount}`, x: 66 + Math.random() * 18, y: 30, color: '#ffd75e' });
    if (ev.type === 'playerHit' && ev.amount > 0) floaters.push({ text: `-${ev.amount}`, x: 16, y: 30, color: '#ff8a7a' });
    if (ev.type === 'network') { floaters.push({ text: `NETWORK ×${ev.to}`, x: 44, y: 52, color: '#7dffb0' }); sfx.network(); }
    if (ev.type === 'sever') { floaters.push({ text: 'SEVERED!', x: 44, y: 52, color: '#ff8a7a' }); sfx.sever(); }
    if (ev.type === 'kill') sfx.hit();
  }
  game.selectedCard = null;
  if (combat.over) {
    if (combat.won) { render(floaters); setTimeout(combatWon, 650); return; }
    game.endWon = false; game.screen = 'end'; sfx.lose(); render(floaters); return;
  }
  render(floaters);
}
function tryPlayCard(index, targetIndex = 0) {
  const combat = game.combat;
  if (!combat || game.screen !== 'combat') return;
  const card = combat.hand[index];
  if (!card) return;
  if (card.cost > combat.player.sap) { game.combat.log.push('Not enough Sap!'); render(); return; }
  if (needsTarget(card) && targetIndex === null) { game.selectedCard = index; render(); return; }
  const result = playCard(combat, game.run, rng, index, targetIndex ?? 0);
  if (result.ok) sfx.card();
  afterCombatAction();
}
function useFlask() {
  const run = game.run;
  if (!run || run.flasks <= 0) return;
  run.flasks -= 1;
  run.hp = Math.min(run.maxHp, run.hp + 20);
  if (game.combat && game.screen === 'combat') {
    game.combat.player.hp = Math.min(game.combat.player.maxHp, game.combat.player.hp + 20);
    game.combat.log.push('You drink deep from the flask. +20 HP.');
  }
  sfx.coin();
  render();
}
function applyEventFx(fx) {
  const run = game.run;
  if (fx.hp) run.hp = Math.max(1, Math.min(run.maxHp, run.hp + fx.hp));
  if (fx.gold) run.gold += fx.gold;
  if (fx.flask) run.flasks += fx.flask;
  if (fx.relic) { const r = rollRelic(rng, run.relics); if (r) run.relics.push(r.id); }
  if (fx.remove && run.deck.length > 5) run.deck.splice(rng.int(0, run.deck.length - 1), 1);
  if (fx.upgrade) for (let i = 0; i < fx.upgrade; i++) {
    const idx = rng.int(0, run.deck.length - 1);
    run.deck[idx] = upgradeDeckCard(run.deck[idx]);
  }
  if (fx.maxSap) run.maxSapBonus = (run.maxSapBonus || 0) + fx.maxSap;
  if (fx.fightElite) {
    game.pendingKind = 'elite';
    game.combat = startCombat(run, rng, 'elite');
    game.screen = 'combat'; render(); return;
  }
  if (fx.draft || fx.draftRare) {
    game.draft = rollDraft(rng, 'elite');
    game.message = 'The forest offers:';
    game.screen = 'draft'; render(); return;
  }
  game.screen = 'map'; render();
}

const actions = {
  start: () => { newRun(); sfx.turn(); render(); },
  help: () => { game.overlay = 'help'; render(); },
  deck: () => { game.overlay = 'deck'; render(); },
  map: () => { if (game.screen !== 'combat') { game.screen = 'map'; render(); } },
  'close-overlay': () => { game.overlay = null; render(); },
  'end-turn': () => { if (game.combat) { endTurn(game.combat, game.run, rng); sfx.turn(); afterCombatAction(); } },
  'draft-pick': (arg) => {
    game.run.deck.push({ ...game.draft[Number(arg)], fx: { ...game.draft[Number(arg)].fx } });
    game.screen = 'map'; sfx.coin(); render();
  },
  'draft-skip': () => { game.screen = 'map'; render(); },
  'shop-card': (arg) => {
    const item = game.shop.cards[Number(arg)];
    if (game.run.gold >= item.price && !item.sold) {
      game.run.gold -= item.price; item.sold = true;
      game.run.deck.push({ ...item.card, fx: { ...item.card.fx } });
      game.message = `${item.card.name} joins your deck.`; sfx.coin();
    } else game.message = 'Not enough gold.';
    render();
  },
  'shop-relic': () => {
    const s = game.shop;
    if (s.relic && game.run.gold >= s.relic.price) {
      game.run.gold -= s.relic.price; s.relic.sold = true;
      game.run.relics.push(s.relic.relic.id); sfx.coin();
    } else game.message = 'Not enough gold.';
    render();
  },
  'shop-remove': () => {
    if (game.run.gold >= game.shop.removePrice && game.run.deck.length > 5) {
      game.run.gold -= game.shop.removePrice;
      game.run.removals = (game.run.removals || 0) + 1;
      const [gone] = game.run.deck.splice(rng.int(0, game.run.deck.length - 1), 1);
      game.message = `${gone.name} composted. The deck grows leaner.`;
      game.shop.removePrice += 25; sfx.coin();
    } else game.message = 'Not enough gold (or deck too lean).';
    render();
  },
  'shop-flask': () => {
    if (game.run.gold >= game.shop.flaskPrice) {
      game.run.gold -= game.shop.flaskPrice; game.run.flasks += 1; sfx.coin();
    } else game.message = 'Not enough gold.';
    render();
  },
  leave: () => { game.screen = 'map'; render(); },
  'rest-heal': () => {
    game.run.hp = Math.min(game.run.maxHp, game.run.hp + Math.round(game.run.maxHp * 0.3));
    game.screen = 'map'; sfx.coin(); render();
  },
  'rest-upgrade': () => {
    const idx = rng.int(0, game.run.deck.length - 1);
    game.run.deck[idx] = upgradeDeckCard(game.run.deck[idx]);
    game.message = `${game.run.deck[idx].name} cultivated!`;
    game.screen = 'map'; render();
  },
  'rest-network': () => {
    game.run.hp = Math.max(1, game.run.hp - 6);
    const r = rollRelic(rng, game.run.relics);
    if (r) game.run.relics.push(r.id);
    game.screen = 'map'; render();
  },
  'event-choice': (arg) => applyEventFx(game.event.choices[Number(arg)].fx),
};
bindInput({
  onAction: (action, arg) => actions[action] && actions[action](arg),
  onCard: (index) => {
    const card = game.combat?.hand[index];
    if (card && needsTarget(card) && game.combat.enemies.filter((e) => !e.dead).length > 1) {
      if (card.cost > game.combat.player.sap) { tryPlayCard(index, 0); return; }
      game.selectedCard = game.selectedCard === index ? null : index;
      render();
    } else tryPlayCard(index, game.combat?.enemies.findIndex((e) => !e.dead) ?? 0);
  },
  onEnemy: (index) => {
    if (game.selectedCard !== null) tryPlayCard(game.selectedCard, index);
  },
  onNode: (nodeId) => enterNode(nodeId),
  onKey: (key) => {
    if (key === 'Escape') { game.overlay = null; game.selectedCard = null; render(); }
    else if (key === ' ' || key === 'e') actions['end-turn']();
    else if (key === 'd' || key === 'D') actions.deck();
    else if (key === 'm' || key === 'M') actions.map();
    else if (key === 'f' || key === 'F') useFlask();
    else if (key === 'n' || key === 'N') toggleMute();
    else if (/^[1-9]$/.test(key)) {
      const index = Number(key) - 1;
      const card = game.combat?.hand[index];
      if (card && needsTarget(card) && game.combat.enemies.filter((e) => !e.dead).length > 1
        && card.cost <= game.combat.player.sap) { game.selectedCard = index; render(); }
      else tryPlayCard(index, game.combat?.enemies.findIndex((e) => !e.dead) ?? 0);
    }
  },
});

// Deterministic screenshot states: real renders of the game's own code,
// composed to show a complete run at its best.
function shotState(kind) {
  newRun();
  const run = game.run;
  run.floor = 5; run.hp = 58; run.gold = 164;
  run.relics = ['first-thread', 'mooncap', 'spore-pouch'];
  run.deck = ['root-strike', 'bark-guard', 'hypha-lash', 'deep-roots', 'twin-caps',
    'mycelium-web', 'cap-slam', 'foxfire', 'spore-cloud', 'shelf-shield',
    'glow-moth-x', 'network-surge', 'seed-rain', 'ironbark', 'rot-bloom', 'quiet-growth']
    .filter((id) => cardById(id)).map(makeDeckCard);
  run.deck.push(makeDeckCard('lantern-moth'));
  if (kind === 'map') {
    // Walk a plausible path so the visited trail lights up.
    let reachable = reachableFrom(game.map, null);
    for (let f = 0; f < 6 && reachable.length; f++) {
      const id = reachable[Math.min(1, reachable.length - 1)];
      const node = nodeById(game.map, id);
      node.visited = true; game.currentNode = id; run.floor = node.floor;
      reachable = reachableFrom(game.map, id);
    }
    game.screen = 'map';
  } else if (kind === 'draft') {
    game.draft = [cardById('network-surge'), cardById('fruiting-body'), cardById('phosphor-bloom')];
    game.message = '+24 gold. Relic: Mooncap!';
    game.screen = 'draft';
  } else {
    const boss = kind === 'boss';
    game.pendingKind = boss ? 'boss' : 'battle';
    game.combat = startCombat(run, makeRng(4242), boss ? 'boss' : 'battle');
    const combat = game.combat;
    if (!boss) {
      combat.enemies = combat.enemies.slice(0, 2);
      combat.enemies[0].name = 'Beetle Knight'; combat.enemies[0].art = 'beetle';
      combat.enemies[0].hp = 31; combat.enemies[0].maxHp = 46;
      combat.enemies[0].rot = 3; combat.enemies[0].exposed = 1;
      combat.enemies[0].intent = { kind: 'sever', amount: 2 };
      if (combat.enemies[1]) {
        combat.enemies[1].name = 'Moth Matriarch'; combat.enemies[1].art = 'moth';
        combat.enemies[1].hp = 33; combat.enemies[1].maxHp = 41;
        combat.enemies[1].intent = { kind: 'attack', amount: 12, hits: 1 };
      }
      combat.network = 4; combat.turn = 3;
      combat.player.hp = 58; combat.player.block = 8; combat.player.sap = 2;
      combat.hand = ['hypha-lash', 'deep-roots', 'network-surge', 'twin-caps', 'seed-rain'].map(makeDeckCard);
      combat.drawPile = run.deck.slice(0, 6); combat.discardPile = run.deck.slice(6, 9);
      combat.exhaustPile = run.deck.slice(9, 10);
      combat.log = ['Network ×4 — Hypha Lash now hits for 13. The Beetle Knight will SEVER it!'];
    } else {
      run.floor = 14; run.hp = 34;
      const king = combat.enemies[0];
      king.hp = 96; king.maxHp = 210; king.rot = 5; king.exposed = 2; king.strength = 2;
      king.intent = { kind: 'attack', amount: 13, hits: 2 };
      combat.network = 5; combat.turn = 6;
      combat.player.hp = 34; combat.player.block = 11; combat.player.sap = 3;
      combat.player.powers = ['fruiting', 'moss'];
      combat.hand = ['starfall-spores', 'shelf-shield', 'hypha-lash', 'boulder-cap', 'quiet-growth'].map(makeDeckCard);
      combat.drawPile = run.deck.slice(0, 5); combat.discardPile = run.deck.slice(5, 10);
      combat.exhaustPile = run.deck.slice(10, 12);
      combat.log = ['THE ROT KING, phase two — Network FULL at ×5. Starfall Spores hits ALL for 24!'];
    }
    game.screen = 'combat';
  }
  render();
}
const shot = params.get('shot');
if (shot) shotState(shot);
else render();
