// Map renderer: the full branching road to the Rot King, visited path
// lit, reachable rooms glowing, legend always visible.
import { NODE_KINDS, MAP_FLOORS, nodeById } from './run-map.js';
import { nodeIcon } from './art-svg.js';

export function mapHtml(floors, currentId, reachable, interactive = true) {
  const W = 760, H = 560;
  const pos = (node) => {
    const row = floors[node.floor];
    const x = W / 2 + (node.col - (row.length - 1) / 2) * 205;
    const y = H - 34 - (node.floor / (MAP_FLOORS - 1)) * (H - 78);
    return { x, y };
  };
  let edges = '';
  for (const row of floors) for (const node of row) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(nodeById(floors, nextId));
      const walked = node.visited && nodeById(floors, nextId).visited;
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-edge ${walked ? 'walked' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const row of floors) for (const node of row) {
    const { x, y } = pos(node);
    const isNext = reachable.includes(node.id);
    const isHere = node.id === currentId;
    nodes += `<g class="mapnode ${node.visited ? 'visited' : ''} ${isNext ? 'next' : ''} ${isHere ? 'here' : ''} kind-${node.kind}"
        transform="translate(${x - 18} ${y - 18})" ${interactive && isNext ? `data-node-id="${node.id}"` : ''}>
      <circle cx="18" cy="18" r="17" class="node-ring"/>
      ${node.visited && !isHere ? '<text x="18" y="25" class="node-check">✓</text>' : nodeIcon(NODE_KINDS[node.kind].icon)}
      ${isHere ? '<circle cx="18" cy="18" r="22" class="here-ring"/>' : ''}
    </g>`;
  }
  const legend = Object.entries(NODE_KINDS)
    .map(([kind, def]) => `<div class="legend-row">${nodeIcon(def.icon)}<span>${def.label}</span></div>`).join('');
  return `<section class="map-screen">
    <div class="map-intro">
      <h2>Chart your road through the hollow.</h2>
      <p>Glowing rooms are reachable — pick your risk. Elites guard relics,
      rests heal or upgrade, shops thin your deck. The <b>Rot King</b> waits
      at the peak: reaching him ends the run, one way or another.</p>
    </div>
    <svg class="map-svg" viewBox="0 0 ${W} ${H}">${edges}${nodes}
      <text x="${W / 2}" y="22" class="boss-label">☠ THE ROT KING — END OF RUN</text>
    </svg>
    <aside class="map-legend"><h3>LEGEND</h3>${legend}</aside>
  </section>`;
}
