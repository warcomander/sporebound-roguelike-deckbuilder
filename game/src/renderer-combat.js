// Combat renderer: hero vs enemies over the glowing Mycelium Network
// soil strip. Intent banners are huge and verbal (ATTACK 12 /
// SEVER −2 NETWORK) so a shrunk contact sheet still reads the plan.
import { heroArt, enemyArt, relicIcon } from './art-svg.js';
import { INTENT_LABEL } from './enemy-intents.js';
import { relicById } from './relic-catalog.js';
import { cardHtml } from './card-view.js';

export function topBarHtml(run, seed) {
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  return `<header class="topbar">
    <div class="logo">SPOREBOUND</div>
    <div class="hpbar"><span class="hp-fill" style="width:${hpPct}%"></span><b>♥ ${run.hp} / ${run.maxHp}</b></div>
    <div class="top-stat gold">● ${run.gold} gold</div>
    <div class="top-stat">Floor ${run.floor + 1} / 15</div>
    <button class="top-btn" data-action="deck">Deck ${run.deck.length}</button>
    <button class="top-btn" data-action="map">Map</button>
    <div class="relic-row">${run.relics.map((id) => `<span class="relic" title="${relicById(id).name}: ${relicById(id).text}">${relicIcon(id)}</span>`).join('')}</div>
    <div class="top-stat flask">Flasks ${run.flasks}</div>
    <div class="top-stat seed">Seed ${seed}</div>
    <button class="top-btn" data-action="help">?</button>
  </header>`;
}

function statusChips(e) {
  const chips = [];
  if (e.block > 0) chips.push(`<span class="chip block-chip">🛡 ${e.block}</span>`);
  if (e.rot > 0) chips.push(`<span class="chip rot-chip">Rot ${e.rot}</span>`);
  if (e.exposed > 0) chips.push(`<span class="chip exposed-chip">Exposed ${e.exposed}</span>`);
  if (e.dim > 0) chips.push(`<span class="chip dim-chip">Dim ${e.dim}</span>`);
  if (e.strength > 0) chips.push(`<span class="chip str-chip">Str +${e.strength}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}
function intentBanner(enemy) {
  const i = enemy.intent;
  const label = INTENT_LABEL[i.kind](i);
  const icon = { attack: '⚔', defend: '🛡', buff: '▲', debuff: '▼', sever: '✂', summon: '✦', rot: '☣' }[i.kind];
  return `<div class="intent intent-${i.kind}"><span class="intent-icon">${icon}</span>${label}</div>`;
}
export function networkStripHtml(combat) {
  const tiles = [];
  for (let t = 0; t < combat.networkMax; t++) {
    const lit = t < combat.network;
    tiles.push(`<div class="soil-tile ${lit ? 'lit' : ''}">
      <span class="hypha-node"></span>
      ${lit ? '<span class="tile-shroom"></span>' : ''}
    </div>${t < combat.networkMax - 1 ? `<span class="hypha-link ${t < combat.network - 1 ? 'lit' : ''}"></span>` : ''}`);
  }
  const full = combat.network >= combat.networkMax;
  return `<div class="network-strip ${full ? 'full' : ''}">
    <div class="network-label">MYCELIUM NETWORK <b>×${combat.network}</b>${full ? ' — FULL!' : ''}<small>every card feeds it · scaling cards grow · SEVER cuts it</small></div>
    <div class="soil-row">${tiles.join('')}</div>
  </div>`;
}

export function combatHtml(run, combat, selectedCard) {
  const p = combat.player;
  const enemies = combat.enemies.map((e, idx) => {
    if (e.dead) return `<div class="fighter enemy dead"><div class="grave">✦<br>${e.name}<br>returned to soil</div></div>`;
    const hpPct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
    return `<div class="fighter enemy ${e.tier === 'boss' ? 'boss' : '' } ${selectedCard !== null ? 'targetable' : ''}" data-enemy-index="${idx}">
      ${intentBanner(e)}
      ${enemyArt(e.art)}
      <div class="fighter-name">${e.name}</div>
      <div class="fighter-hp"><span class="hp-fill enemy-fill" style="width:${hpPct}%"></span><b>♥ ${e.hp} / ${e.maxHp}</b></div>
      ${statusChips(e)}
    </div>`;
  }).join('');
  const hand = combat.hand.map((card, i) =>
    cardHtml(card, combat, { index: i, selected: selectedCard === i })).join('');
  const banner = combat.log[combat.log.length - 1] || '';
  return `<section class="combat">
    <div class="combat-banner">${banner}</div>
    <div class="arena">
      <div class="fighter hero">
        ${p.block > 0 ? `<div class="intent intent-defend"><span class="intent-icon">🛡</span>BLOCK ${p.block}</div>` : '<div class="intent intent-spacer"></div>'}
        ${heroArt()}
        <div class="fighter-name">THE KEEPER · Turn ${combat.turn}</div>
        <div class="fighter-hp"><span class="hp-fill" style="width:${Math.max(0, Math.round(p.hp / p.maxHp * 100))}%"></span><b>♥ ${p.hp} / ${p.maxHp}</b></div>
        ${statusChips({ block: 0, rot: p.rot, exposed: 0, dim: p.dim, strength: p.strength })}
        ${p.powers.length ? `<div class="chips">${p.powers.map((pw) => `<span class="chip power-chip">✦ ${pw}</span>`).join('')}</div>` : ''}
      </div>
      <div class="enemies" id="enemies">${enemies}</div>
    </div>
    ${networkStripHtml(combat)}
    <div class="hand-row">
      <div class="pile draw-pile"><b>${combat.drawPile.length}</b><small>DRAW<br>DECK</small></div>
      <div class="sap-orb"><b>${p.sap}/${p.sapMax}</b><small>SAP<br>ENERGY</small></div>
      <div class="hand">${hand || '<div class="empty-hand">Hand empty — end your turn.</div>'}</div>
      <div class="turn-col">
        <button class="end-turn" data-action="end-turn">END TURN ⏭</button>
        <div class="pile-row">
          <div class="pile discard-pile"><b>${combat.discardPile.length}</b><small>DISCARD</small></div>
          <div class="pile exhaust-pile"><b>${combat.exhaustPile.length}</b><small>EXHAUST</small></div>
        </div>
      </div>
    </div>
    ${selectedCard !== null ? '<div class="target-hint">Choose a target — click an enemy (Esc to cancel)</div>' : ''}
  </section>`;
}
