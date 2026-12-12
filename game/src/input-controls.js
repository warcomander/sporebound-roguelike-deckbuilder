// Input: mouse clicks (cards, targets, map nodes, buttons) and
// keyboard (1-9 play card, Space/E end turn, M map, D deck,
// F flask, N mute, Esc close/cancel) routed to the game actions.
export function bindInput(handlers) {
  document.addEventListener('click', (event) => {
    const node = event.target.closest('[data-node-id]');
    if (node) { handlers.onNode(node.dataset.nodeId); return; }
    const card = event.target.closest('[data-card-index]');
    if (card) { handlers.onCard(Number(card.dataset.cardIndex)); return; }
    const enemy = event.target.closest('[data-enemy-index]');
    if (enemy) { handlers.onEnemy(Number(enemy.dataset.enemyIndex)); return; }
    const action = event.target.closest('[data-action]');
    if (action) handlers.onAction(action.dataset.action, action.dataset.arg);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === ' ') event.preventDefault();
    handlers.onKey(event.key);
  });
}
