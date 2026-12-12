// Card rendering: big readable cards whose numbers UPDATE with the
// network — a scaling card shows "5 → 13" so the signature mechanic is
// legible in a single frame, with glowing roots when it is fed.
import { SCHOOLS } from './card-catalog.js';
import { cardArt } from './art-svg.js';
import { cardDamagePreview, cardBlockPreview } from './combat-engine.js';

export function cardHtml(card, combat, opts = {}) {
  const school = SCHOOLS[card.school];
  const dmg = combat ? cardDamagePreview(combat, card) : (card.fx.dmg ?? card.fx.aoe ?? 0);
  const baseDmg = (card.fx.dmg ?? card.fx.aoe ?? 0) + (combat ? combat.player.strength : 0);
  const block = combat ? cardBlockPreview(combat, card) : (card.fx.block || 0);
  const baseBlock = card.fx.block || 0;
  const fed = combat && combat.network > 0 && (card.fx.scaleDmg || card.fx.scaleBlock);
  const affordable = !combat || card.cost <= combat.player.sap;
  const bigNumber = dmg
    ? `<div class="card-big">${fed && dmg !== baseDmg ? `<span class="was">${baseDmg}</span>→${dmg}` : dmg}<small>${card.fx.aoe ? 'TO ALL' : 'DAMAGE'}${card.fx.hits > 1 ? ' ×' + card.fx.hits : ''}</small></div>`
    : block
      ? `<div class="card-big">${fed && block !== baseBlock ? `<span class="was">${baseBlock}</span>→${block}` : block}<small>BLOCK</small></div>`
      : `<div class="card-big glow-num">${card.fx.net ? '+' + card.fx.net : '✦'}<small>${card.fx.net ? 'NETWORK' : card.type.toUpperCase()}</small></div>`;
  return `<button class="card rarity-${card.rarity} ${fed ? 'fed' : ''} ${affordable ? '' : 'unaffordable'} ${opts.selected ? 'selected' : ''}"
      style="--school:${school.color};--deep:${school.deep}"
      ${opts.index !== undefined ? `data-card-index="${opts.index}"` : ''}
      ${opts.action ? `data-action="${opts.action}" data-arg="${opts.arg ?? ''}"` : ''}>
    ${fed ? '<span class="card-roots" aria-hidden="true"></span>' : ''}
    <span class="card-cost">${card.cost}</span>
    <span class="card-name">${card.name}</span>
    ${cardArt(card.art, card.school)}
    <span class="card-school">${school.name} · ${card.type.toUpperCase()}${card.rarity === 'rare' ? ' · RARE' : ''}</span>
    ${bigNumber}
    <span class="card-text">${card.text}</span>
    ${opts.index !== undefined ? `<span class="card-key">${opts.index + 1}</span>` : ''}
  </button>`;
}
export function deckListHtml(deck) {
  const counts = new Map();
  for (const c of deck) counts.set(c.name, (counts.get(c.name) || 0) + 1);
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, n]) => `<div class="deck-row"><span>${name}</span><b>×${n}</b></div>`).join('');
}
