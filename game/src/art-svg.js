// Procedural vector art: every character, card illustration and the
// forest itself is drawn here as layered SVG shapes with gradients —
// no emoji, no external assets, works offline. Silhouettes are built
// big and high-contrast so they read at contact-sheet size.
let uid = 0;
const gid = (p) => `${p}${++uid}`;

export function forestBackdrop(width = 1280, height = 720) {
  const g = gid('sky');
  const spores = Array.from({ length: 90 }, (_, i) => {
    const x = (i * 173) % width, y = (i * 97) % (height * 0.72);
    const r = 1.5 + (i % 4), o = 0.25 + (i % 5) * 0.13;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#b8ffd0" opacity="${o}"/>`;
  }).join('');
  const shroom = (x, y, s, cap, stem, glow) => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-14 0 C-10 -70 -8 -120 0 -170 C8 -120 10 -70 14 0 Z" fill="${stem}"/>
      <path d="M-95 -160 C-70 -235 70 -235 95 -160 C55 -138 -55 -138 -95 -160 Z" fill="${cap}"/>
      <ellipse cx="-38" cy="-188" rx="16" ry="9" fill="#ffffff" opacity="0.35"/>
      <ellipse cx="30" cy="-200" rx="12" ry="7" fill="#ffffff" opacity="0.3"/>
      <ellipse cx="58" cy="-172" rx="9" ry="5" fill="#ffffff" opacity="0.28"/>
      ${glow ? `<ellipse cx="0" cy="-150" rx="70" ry="16" fill="#8fffc0" opacity="0.35"/>` : ''}
    </g>`;
  return `<svg class="backdrop" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#04140d"/><stop offset="0.45" stop-color="#0a2e1c"/>
      <stop offset="0.78" stop-color="#123d26"/><stop offset="1" stop-color="#1a2b16"/>
    </linearGradient></defs>
    <rect width="${width}" height="${height}" fill="url(#${g})"/>
    <circle cx="${width * 0.82}" cy="86" r="46" fill="#eaffd8" opacity="0.9"/>
    <circle cx="${width * 0.82}" cy="86" r="78" fill="#c9ffb0" opacity="0.16"/>
    <path d="M0 470 L180 330 L340 440 L520 300 L720 430 L900 320 L1100 440 L1280 340 L1280 720 L0 720 Z" fill="#07251a" opacity="0.85"/>
    ${shroom(90, 560, 1.5, '#14532d', '#0b3520', false)}
    ${shroom(1180, 580, 1.7, '#14532d', '#0b3520', false)}
    ${shroom(300, 600, 1.05, '#1d6a3d', '#d8c9a3', true)}
    ${shroom(1010, 610, 1.15, '#7a2d4e', '#e3d3ae', true)}
    ${shroom(640, 640, 0.8, '#1d6a3d', '#d8c9a3', true)}
    ${shroom(470, 655, 0.55, '#b3541e', '#e8dcc0', false)}
    ${shroom(830, 660, 0.6, '#2563eb', '#e8dcc0', true)}
    <path d="M0 600 C300 560 700 640 1280 580 L1280 720 L0 720 Z" fill="#241a0e"/>
    <path d="M0 618 C320 582 720 652 1280 600 L1280 720 L0 720 Z" fill="#2e2110"/>
    ${spores}
  </svg>`;
}

export function heroArt() {
  const g = gid('cloak');
  return `<svg viewBox="0 0 240 300" class="fighter-art" aria-label="The Keeper">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2f7d4f"/><stop offset="1" stop-color="#123d26"/>
    </linearGradient></defs>
    <ellipse cx="120" cy="288" rx="72" ry="12" fill="#000" opacity="0.4"/>
    <path d="M120 92 C78 110 62 190 52 286 L188 286 C178 190 162 110 120 92 Z" fill="url(#${g})"/>
    <path d="M120 92 C96 104 84 180 78 286 L104 286 C104 200 108 130 120 92 Z" fill="#3f9d63" opacity="0.55"/>
    <path d="M66 286 C84 258 156 258 174 286 Z" fill="#0d2f1c"/>
    <circle cx="120" cy="78" r="34" fill="#f2c99a"/>
    <path d="M84 74 C90 44 150 44 156 74 C140 62 100 62 84 74 Z" fill="#5b3a1a"/>
    <path d="M28 66 C60 8 180 8 212 66 C160 46 80 46 28 66 Z" fill="#c2432b"/>
    <path d="M28 66 C80 46 160 46 212 66 C170 84 70 84 28 66 Z" fill="#e8dcc0"/>
    <ellipse cx="76" cy="38" rx="17" ry="10" fill="#ffe9d6"/>
    <ellipse cx="140" cy="26" rx="13" ry="8" fill="#ffe9d6"/>
    <ellipse cx="172" cy="48" rx="10" ry="6" fill="#ffe9d6"/>
    <circle cx="108" cy="80" r="4.5" fill="#241a0e"/><circle cx="133" cy="80" r="4.5" fill="#241a0e"/>
    <path d="M108 96 Q120 104 133 96" stroke="#8a5a2b" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="94" cy="92" r="7" fill="#f0a868" opacity="0.7"/><circle cx="147" cy="92" r="7" fill="#f0a868" opacity="0.7"/>
    <path d="M74 150 C44 168 34 200 44 228 L72 220 C66 196 70 172 84 160 Z" fill="#256b42"/>
    <path d="M166 148 C196 132 210 108 206 82 L178 92 C182 116 176 134 158 144 Z" fill="#256b42"/>
    <rect x="196" y="30" width="9" height="220" rx="4" fill="#6b4423" transform="rotate(6 200 140)"/>
    <circle cx="214" cy="26" r="24" fill="#a7ffc4"/>
    <circle cx="214" cy="26" r="38" fill="#7dffb0" opacity="0.28"/>
    <circle cx="206" cy="18" r="6" fill="#ffffff"/>
    <path d="M92 190 L148 190 L142 232 L98 232 Z" fill="#8a5a2b"/>
    <path d="M92 190 L148 190 L146 206 L94 206 Z" fill="#a8743a"/>
    <circle cx="120" cy="168" r="11" fill="#ffd75e" stroke="#8a5a2b" stroke-width="3"/>
  </svg>`;
}

const ENEMY_ART = {
  beetle: (c) => `<ellipse cx="120" cy="288" rx="76" ry="12" fill="#000" opacity="0.4"/>
    <path d="M60 250 L26 286 M84 262 L58 292 M180 250 L214 286 M156 262 L182 292" stroke="#1c2430" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="120" cy="190" rx="82" ry="92" fill="${c}"/>
    <path d="M120 98 L120 282" stroke="#0e141d" stroke-width="7"/>
    <path d="M52 150 C84 128 156 128 188 150 M46 205 C84 184 156 184 194 205" stroke="#0e141d" stroke-width="6" fill="none" opacity="0.55"/>
    <circle cx="120" cy="92" r="40" fill="#2b3a4d"/>
    <path d="M92 62 C70 30 44 22 24 34 M148 62 C170 30 196 22 216 34" stroke="#d8c9a3" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="104" cy="92" r="8" fill="#ffd75e"/><circle cx="137" cy="92" r="8" fill="#ffd75e"/>
    <path d="M96 120 Q120 134 145 120" stroke="#d8c9a3" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M186 150 L228 96 L238 150 L204 196 Z" fill="#c7d2e0" stroke="#7d8ea3" stroke-width="4"/>`,
  moth: (c) => `<ellipse cx="120" cy="288" rx="66" ry="11" fill="#000" opacity="0.4"/>
    <path d="M112 130 C40 60 4 84 18 150 C28 198 78 196 112 168 Z" fill="${c}"/>
    <path d="M128 130 C200 60 236 84 222 150 C212 198 162 196 128 168 Z" fill="${c}"/>
    <circle cx="58" cy="126" r="17" fill="#ffd75e"/><circle cx="182" cy="126" r="17" fill="#ffd75e"/>
    <circle cx="58" cy="126" r="8" fill="#241a0e"/><circle cx="182" cy="126" r="8" fill="#241a0e"/>
    <ellipse cx="120" cy="196" rx="34" ry="78" fill="#e8dcc0"/>
    <path d="M92 168 C108 182 132 182 148 168 M90 208 C108 222 132 222 150 208" stroke="#b39b6b" stroke-width="6" fill="none"/>
    <circle cx="120" cy="106" r="30" fill="#f2e3c2"/>
    <path d="M104 82 C84 44 58 34 40 44 M136 82 C156 44 182 34 200 44" stroke="#8a5a2b" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="109" cy="106" r="6" fill="#241a0e"/><circle cx="132" cy="106" r="6" fill="#241a0e"/>
    <path d="M108 126 Q120 118 133 126" stroke="#8a5a2b" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  snail: (c) => `<ellipse cx="120" cy="288" rx="84" ry="12" fill="#000" opacity="0.4"/>
    <path d="M28 286 C28 238 70 222 120 224 L196 224 C222 224 230 254 226 286 Z" fill="#9db98a"/>
    <circle cx="104" cy="156" r="88" fill="${c}"/>
    <circle cx="104" cy="156" r="62" fill="#a8743a"/><circle cx="104" cy="156" r="40" fill="#c98d4b"/>
    <circle cx="104" cy="156" r="20" fill="#e0aa63"/>
    <path d="M176 226 C186 180 192 140 188 104 M206 226 C218 186 226 150 224 118" stroke="#9db98a" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="188" cy="96" r="15" fill="#cfe3b8"/><circle cx="225" cy="110" r="13" fill="#cfe3b8"/>
    <circle cx="188" cy="96" r="6" fill="#241a0e"/><circle cx="225" cy="110" r="5" fill="#241a0e"/>
    <path d="M196 252 Q214 262 228 250" stroke="#5c7a4a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  aphid: (c) => `<ellipse cx="120" cy="288" rx="70" ry="11" fill="#000" opacity="0.4"/>
    ${[[70, 210, 46], [150, 190, 56], [105, 120, 40]].map(([x, y, r]) => `
      <path d="M${x - r} ${y + r * 0.7} L${x - r - 22} ${y + r + 26} M${x + r} ${y + r * 0.7} L${x + r + 22} ${y + r + 26}" stroke="#2f5c2a" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="${c}"/>
      <circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.16}" fill="#241a0e"/>
      <circle cx="${x + r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.16}" fill="#241a0e"/>
      <path d="M${x - 12} ${y + r * 0.25} Q${x} ${y + r * 0.45} ${x + 12} ${y + r * 0.25}" stroke="#2f5c2a" stroke-width="5" fill="none"/>`).join('')}`,
  slug: (c) => `<ellipse cx="120" cy="288" rx="80" ry="12" fill="#000" opacity="0.4"/>
    <path d="M24 286 C24 210 66 150 120 148 C176 150 216 212 216 286 Z" fill="${c}"/>
    <path d="M52 286 C56 224 84 186 120 184 C156 186 184 224 188 286 Z" fill="#7a5ba6" opacity="0.7"/>
    <path d="M92 150 C86 112 78 88 64 68 M148 150 C154 112 162 88 176 68" stroke="#9b7ed9" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="62" cy="62" r="14" fill="#c9b3f2"/><circle cx="178" cy="62" r="14" fill="#c9b3f2"/>
    <circle cx="62" cy="62" r="6" fill="#241a0e"/><circle cx="178" cy="62" r="6" fill="#241a0e"/>
    <ellipse cx="120" cy="216" rx="26" ry="34" fill="#3d2a5c"/>
    <circle cx="120" cy="150" r="17" fill="#ffd75e"/><circle cx="120" cy="150" r="28" fill="#ffd75e" opacity="0.25"/>`,
  centipede: (c) => `<ellipse cx="120" cy="290" rx="88" ry="11" fill="#000" opacity="0.4"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => {
      const x = 34 + i * 34, y = 236 - Math.sin(i * 0.9) * 44;
      return `<path d="M${x} ${y + 26} L${x - 14} ${y + 66} M${x + 16} ${y + 26} L${x + 30} ${y + 66}" stroke="#5c2a1a" stroke-width="8" stroke-linecap="round"/>
      <circle cx="${x + 8}" cy="${y}" r="27" fill="${i % 2 ? '#a84a2b' : c}"/>`;
    }).join('')}
    <circle cx="222" cy="196" r="30" fill="#7a2d1a"/>
    <circle cx="214" cy="188" r="6" fill="#ffd75e"/><circle cx="234" cy="188" r="6" fill="#ffd75e"/>
    <path d="M206 214 L192 238 M238 214 L252 238" stroke="#d8c9a3" stroke-width="8" stroke-linecap="round"/>`,
  firefly: (c) => `<ellipse cx="120" cy="288" rx="58" ry="10" fill="#000" opacity="0.4"/>
    <path d="M104 120 C40 70 10 96 30 150 C44 188 86 178 108 152 Z" fill="#cfe8ff" opacity="0.75"/>
    <path d="M136 120 C200 70 230 96 210 150 C196 188 154 178 132 152 Z" fill="#cfe8ff" opacity="0.75"/>
    <ellipse cx="120" cy="196" rx="40" ry="80" fill="${c}"/>
    <ellipse cx="120" cy="238" rx="30" ry="40" fill="#ffe97a"/>
    <circle cx="120" cy="238" r="52" fill="#ffd75e" opacity="0.3"/>
    <circle cx="120" cy="104" r="32" fill="#3a2c14"/>
    <circle cx="108" cy="104" r="7" fill="#ffd75e"/><circle cx="133" cy="104" r="7" fill="#ffd75e"/>
    <path d="M84 210 L44 252 M156 210 L196 252" stroke="#3a2c14" stroke-width="10" stroke-linecap="round"/>`,
  toad: (c) => `<ellipse cx="120" cy="288" rx="88" ry="12" fill="#000" opacity="0.4"/>
    <ellipse cx="120" cy="216" rx="94" ry="72" fill="${c}"/>
    <ellipse cx="120" cy="240" rx="60" ry="44" fill="#d8e6b8"/>
    <circle cx="66" cy="140" r="27" fill="${c}"/><circle cx="174" cy="140" r="27" fill="${c}"/>
    <circle cx="66" cy="140" r="15" fill="#ffffff"/><circle cx="174" cy="140" r="15" fill="#ffffff"/>
    <circle cx="66" cy="142" r="7" fill="#241a0e"/><circle cx="174" cy="142" r="7" fill="#241a0e"/>
    <path d="M58 214 Q120 252 182 214" stroke="#2f5c2a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="182" r="10" fill="#3f7d3a"/><circle cx="150" cy="172" r="13" fill="#3f7d3a"/><circle cx="122" cy="196" r="8" fill="#3f7d3a"/>
    <path d="M38 268 L14 288 M202 268 L226 288" stroke="#3f7d3a" stroke-width="16" stroke-linecap="round"/>`,
  spider: (c) => `<ellipse cx="120" cy="290" rx="76" ry="11" fill="#000" opacity="0.4"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M84 ${170 + i * 22} C40 ${140 + i * 34} 18 ${190 + i * 30} 10 ${252 + i * 12} M156 ${170 + i * 22} C200 ${140 + i * 34} 222 ${190 + i * 30} 230 ${252 + i * 12}" stroke="#241a2e" stroke-width="11" fill="none" stroke-linecap="round"/>`).join('')}
    <ellipse cx="120" cy="216" rx="56" ry="66" fill="${c}"/>
    <circle cx="120" cy="216" r="22" fill="#c2432b"/>
    <circle cx="120" cy="132" r="36" fill="#33244a"/>
    <circle cx="104" cy="128" r="7" fill="#ff5c5c"/><circle cx="120" cy="120" r="6" fill="#ff5c5c"/><circle cx="137" cy="128" r="7" fill="#ff5c5c"/>
    <path d="M102 152 L94 176 M138 152 L146 176" stroke="#e8dcc0" stroke-width="7" stroke-linecap="round"/>`,
  mole: (c) => `<ellipse cx="120" cy="288" rx="80" ry="12" fill="#000" opacity="0.4"/>
    <path d="M36 288 C36 190 74 128 120 126 C166 128 204 190 204 288 Z" fill="${c}"/>
    <ellipse cx="120" cy="238" rx="48" ry="46" fill="#8a7360"/>
    <path d="M40 236 C10 226 4 196 22 178 L58 204 Z M200 236 C230 226 236 196 218 178 L182 204 Z" fill="#e8c9c9"/>
    <circle cx="94" cy="168" r="7" fill="#241a0e"/><circle cx="146" cy="168" r="7" fill="#241a0e"/>
    <ellipse cx="120" cy="196" rx="17" ry="12" fill="#e88ca0"/>
    <path d="M104 222 L112 240 L120 222 L128 240 L136 222" fill="#ffffff"/>
    <path d="M120 126 C112 100 96 86 76 82 M120 126 C128 100 144 86 164 82" stroke="#5c4a3a" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  stag: (c) => ENEMY_ART.beetle(c).replace('M92 62 C70 30 44 22 24 34 M148 62 C170 30 196 22 216 34',
    'M92 62 C60 10 30 4 8 22 M92 62 C66 26 40 30 26 52 M148 62 C180 10 210 4 232 22 M148 62 C174 26 200 30 214 52'),
  owl: (c) => `<ellipse cx="120" cy="288" rx="70" ry="11" fill="#000" opacity="0.4"/>
    <path d="M52 150 C20 210 30 262 58 286 L84 240 Z M188 150 C220 210 210 262 182 286 L156 240 Z" fill="#4a3a5c"/>
    <ellipse cx="120" cy="196" rx="72" ry="96" fill="${c}"/>
    <ellipse cx="120" cy="226" rx="44" ry="58" fill="#d8c9e8"/>
    <path d="M62 92 L84 48 L104 84 M178 92 L156 48 L136 84" fill="${c}"/>
    <circle cx="92" cy="126" r="27" fill="#ffffff"/><circle cx="148" cy="126" r="27" fill="#ffffff"/>
    <circle cx="92" cy="128" r="13" fill="#241a0e"/><circle cx="148" cy="128" r="13" fill="#241a0e"/>
    <circle cx="97" cy="122" r="4" fill="#fff"/><circle cx="153" cy="122" r="4" fill="#fff"/>
    <path d="M108 152 L120 172 L132 152 Z" fill="#ffb35c"/>
    <path d="M84 286 L76 298 M156 286 L164 298" stroke="#ffb35c" stroke-width="8" stroke-linecap="round"/>`,
  rotking: (c) => `<ellipse cx="120" cy="290" rx="92" ry="13" fill="#000" opacity="0.5"/>
    <path d="M120 120 C66 140 46 220 40 290 L200 290 C194 220 174 140 120 120 Z" fill="#2a1a3e"/>
    <path d="M120 120 C92 136 78 214 74 290 L102 290 C102 216 108 154 120 120 Z" fill="#3d2a5c"/>
    <circle cx="120" cy="104" r="42" fill="#c9b8a8"/>
    <path d="M14 92 C52 6 188 6 226 92 C164 66 76 66 14 92 Z" fill="#4a2d6b"/>
    <path d="M14 92 C76 66 164 66 226 92 C176 114 64 114 14 92 Z" fill="#6ee7a0"/>
    <ellipse cx="70" cy="48" rx="20" ry="11" fill="#8fffc0"/><ellipse cx="156" cy="34" rx="15" ry="9" fill="#8fffc0"/>
    <circle cx="103" cy="104" r="8" fill="#7dffb0"/><circle cx="138" cy="104" r="8" fill="#7dffb0"/>
    <path d="M96 132 Q120 120 145 132" stroke="#4a2d6b" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M52 190 C22 206 12 238 22 266 L54 254 C48 230 52 208 66 198 Z M188 190 C218 206 228 238 218 266 L186 254 C192 230 188 208 174 198 Z" fill="#33244a"/>
    <circle cx="120" cy="196" r="20" fill="#7dffb0"/><circle cx="120" cy="196" r="34" fill="#7dffb0" opacity="0.25"/>
    <path d="M84 246 L156 246 L150 290 L90 290 Z" fill="#1c1229"/>`,
};
const ENEMY_COLORS = {
  beetle: '#3a5a8c', moth: '#8a5ba6', snail: '#8a5a2b', aphid: '#7db35c',
  slug: '#6b4a9e', centipede: '#c96a3a', firefly: '#5c4a1a', toad: '#5c9e4a',
  spider: '#4a3566', mole: '#6b5546', stag: '#7a2d2d', owl: '#6b5a8c', rotking: '#4a2d6b',
};
export function enemyArt(art) {
  const draw = ENEMY_ART[art] || ENEMY_ART.beetle;
  return `<svg viewBox="0 0 240 300" class="fighter-art" aria-hidden="true">${draw(ENEMY_COLORS[art] || '#3a5a8c')}</svg>`;
}

// Card illustrations: one bold motif per art key, school-tinted ground.
export function cardArt(art, school) {
  const grounds = { spore: '#0d3d24', cap: '#4a2408', glow: '#08304a', basic: '#3d2f14' };
  const accents = { spore: '#7dffb0', cap: '#ffb35c', glow: '#6ee7ff', basic: '#e8dcc0' };
  const a = accents[school] || accents.basic;
  const motifs = {
    root: `<path d="M60 8 C56 34 44 44 26 52 M60 8 C60 38 60 52 60 78 M60 8 C66 34 78 44 96 52" stroke="${a}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="60" cy="10" r="10" fill="#c2432b"/>`,
    bark: `<rect x="30" y="6" width="60" height="76" rx="12" fill="#6b4423"/><path d="M46 10 L42 78 M66 8 L70 80 M84 12 L80 76" stroke="#4a2d14" stroke-width="6"/>`,
    burst: `<circle cx="60" cy="44" r="17" fill="${a}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((d) => `<circle cx="${60 + 34 * Math.cos(d * Math.PI / 180)}" cy="${44 + 30 * Math.sin(d * Math.PI / 180)}" r="6" fill="#ffffff"/>`).join('')}`,
    lash: `<path d="M14 78 C44 20 76 66 106 14" stroke="${a}" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="106" cy="14" r="9" fill="#ffffff"/>`,
    roots: `<path d="M60 4 L60 40 M60 40 C40 52 30 64 22 84 M60 40 C60 58 60 70 60 86 M60 40 C80 52 90 64 98 84" stroke="${a}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    rain: `${[24, 48, 72, 96].map((x, i) => `<path d="M${x} ${8 + (i % 2) * 14} L${x - 8} ${44 + (i % 2) * 14}" stroke="${a}" stroke-width="7" stroke-linecap="round"/><circle cx="${x - 10}" cy="${56 + (i % 2) * 14}" r="6" fill="#ffffff"/>`).join('')}`,
    twin: `<path d="M22 52 C34 22 62 22 72 52 Z" fill="#c2432b"/><path d="M52 60 C64 30 92 30 102 60 Z" fill="#e06a4a"/><rect x="42" y="50" width="12" height="30" fill="#e8dcc0"/><rect x="72" y="58" width="12" height="26" fill="#e8dcc0"/>`,
    web: `<circle cx="60" cy="44" r="9" fill="#ffffff"/>${[0, 60, 120, 180, 240, 300].map((d) => `<path d="M60 44 L${60 + 44 * Math.cos(d * Math.PI / 180)} ${44 + 36 * Math.sin(d * Math.PI / 180)}" stroke="${a}" stroke-width="5"/><circle cx="${60 + 44 * Math.cos(d * Math.PI / 180)}" cy="${44 + 36 * Math.sin(d * Math.PI / 180)}" r="6" fill="${a}"/>`).join('')}`,
    fruit: `<path d="M24 44 C40 8 82 8 98 44 C76 56 46 56 24 44 Z" fill="#c2432b"/><ellipse cx="48" cy="28" rx="10" ry="6" fill="#ffe9d6"/><rect x="52" y="50" width="16" height="34" rx="6" fill="#e8dcc0"/>`,
    cloud: `<ellipse cx="46" cy="52" rx="30" ry="20" fill="${a}"/><ellipse cx="78" cy="42" rx="26" ry="18" fill="#ffffff" opacity="0.85"/><ellipse cx="62" cy="62" rx="34" ry="16" fill="${a}" opacity="0.7"/>`,
    thread: `<path d="M10 70 C40 10 80 84 110 22" stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="10" cy="70" r="8" fill="#fff"/><circle cx="110" cy="22" r="8" fill="#fff"/>`,
    surge: `<path d="M64 4 L30 52 L56 52 L44 86 L92 34 L64 34 Z" fill="#ffd75e" stroke="#b3541e" stroke-width="3"/>`,
    ring: `<circle cx="60" cy="44" r="34" fill="none" stroke="${a}" stroke-width="10"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((d) => `<circle cx="${60 + 34 * Math.cos(d * Math.PI / 180)}" cy="${44 + 34 * Math.sin(d * Math.PI / 180)}" r="7" fill="#c2432b"/>`).join('')}`,
    graft: `<path d="M60 84 L60 40 M60 52 C40 44 30 30 28 12 M60 44 C80 36 90 24 92 8" stroke="${a}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="28" cy="12" r="9" fill="#7dffb0"/><circle cx="92" cy="8" r="9" fill="#ffb35c"/>`,
    rotbloom: `<circle cx="60" cy="44" r="15" fill="#3d2a5c"/>${[0, 60, 120, 180, 240, 300].map((d) => `<ellipse cx="${60 + 28 * Math.cos(d * Math.PI / 180)}" cy="${44 + 26 * Math.sin(d * Math.PI / 180)}" rx="14" ry="9" fill="#7a5ba6" transform="rotate(${d} ${60 + 28 * Math.cos(d * Math.PI / 180)} ${44 + 26 * Math.sin(d * Math.PI / 180)})"/>`).join('')}`,
    sprout: `<path d="M60 86 L60 44" stroke="${a}" stroke-width="8" stroke-linecap="round"/><path d="M60 46 C38 46 26 30 26 12 C46 12 60 26 60 46 Z" fill="#7dffb0"/><path d="M60 40 C82 40 94 24 94 8 C74 8 60 20 60 40 Z" fill="#3f9d63"/>`,
    slam: `<path d="M18 40 C36 4 86 4 104 40 C80 54 42 54 18 40 Z" fill="#c2432b"/><rect x="50" y="48" width="20" height="30" fill="#e8dcc0"/><path d="M14 84 L106 84" stroke="${a}" stroke-width="8" stroke-linecap="round"/>`,
    ironbark: `<path d="M60 6 L98 22 L92 66 L60 86 L28 66 L22 22 Z" fill="#8a5a2b" stroke="#5c3a14" stroke-width="5"/><path d="M60 20 L60 74 M38 30 L82 30" stroke="#5c3a14" stroke-width="6"/>`,
    shelf: `<path d="M12 34 C40 18 82 18 108 34 C84 46 38 46 12 34 Z" fill="#a8743a"/><path d="M20 58 C44 44 78 44 100 58 C78 68 42 68 20 58 Z" fill="#c98d4b"/><rect x="52" y="62" width="16" height="22" fill="#e8dcc0"/>`,
    falling: `<path d="M24 30 C42 2 80 2 98 30 C76 42 46 42 24 30 Z" fill="#7a2d4e"/><path d="M60 44 L60 66 M44 52 L38 70 M76 52 L82 70" stroke="${a}" stroke-width="7" stroke-linecap="round"/>`,
    thorn: `<circle cx="60" cy="46" r="24" fill="#3f7d3a"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((d) => `<path d="M${60 + 22 * Math.cos(d * Math.PI / 180)} ${46 + 22 * Math.sin(d * Math.PI / 180)} L${60 + 40 * Math.cos(d * Math.PI / 180)} ${46 + 38 * Math.sin(d * Math.PI / 180)}" stroke="#d8e6b8" stroke-width="6" stroke-linecap="round"/>`).join('')}`,
    boulder: `<circle cx="60" cy="44" r="36" fill="#6b5546"/><path d="M32 30 L56 48 L44 72 M56 48 L88 38" stroke="#3d2f24" stroke-width="6" fill="none"/><ellipse cx="44" cy="26" rx="13" ry="8" fill="#9b8570"/>`,
    skin: `<path d="M34 10 C60 2 88 14 90 44 C92 72 66 88 44 82 C24 76 16 30 34 10 Z" fill="#c98d4b"/><path d="M44 24 C60 18 76 26 77 46" stroke="#8a5a2b" stroke-width="6" fill="none"/>`,
    moss: `<ellipse cx="60" cy="56" rx="46" ry="28" fill="#3f7d3a"/><circle cx="36" cy="40" r="16" fill="#5ca64a"/><circle cx="66" cy="34" r="19" fill="#4a8c42"/><circle cx="90" cy="46" r="13" fill="#7db35c"/>`,
    counter: `<path d="M60 8 L92 44 L60 84 L28 44 Z" fill="none" stroke="${a}" stroke-width="8"/><circle cx="60" cy="46" r="11" fill="#ffffff"/>`,
    heavy: `<ellipse cx="60" cy="58" rx="48" ry="26" fill="#5c4a26"/><path d="M24 44 C40 14 82 14 98 44 C76 56 46 56 24 44 Z" fill="#8a5a2b"/>`,
    foxfire: `<path d="M60 6 C78 30 88 44 88 60 C88 78 74 88 60 88 C46 88 32 78 32 60 C32 44 44 28 60 6 Z" fill="#6ee7ff"/><path d="M60 40 C70 54 74 62 74 70 C74 80 67 85 60 85 C53 85 46 80 46 70 C46 60 52 50 60 40 Z" fill="#ffffff"/>`,
    moth: `<path d="M56 40 C24 8 4 22 14 48 C22 68 44 64 56 54 Z M64 40 C96 8 116 22 106 48 C98 68 76 64 64 54 Z" fill="${a}"/><ellipse cx="60" cy="56" rx="10" ry="28" fill="#e8dcc0"/>`,
    veins: `<path d="M60 86 L60 30 M60 52 C42 46 32 34 30 16 M60 44 C78 38 88 26 90 10" stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="60" cy="26" r="9" fill="#ffffff"/>`,
    wisp: `${[[34, 30], [66, 18], [88, 48], [48, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${a}"/><circle cx="${x}" cy="${y}" r="22" fill="${a}" opacity="0.25"/><circle cx="${x - 4}" cy="${y - 4}" r="4" fill="#fff"/>`).join('')}`,
    phosphor: `<circle cx="60" cy="44" r="20" fill="#ffffff"/><circle cx="60" cy="44" r="36" fill="${a}" opacity="0.4"/>${[0, 60, 120, 180, 240, 300].map((d) => `<path d="M${60 + 26 * Math.cos(d * Math.PI / 180)} ${44 + 24 * Math.sin(d * Math.PI / 180)} L${60 + 46 * Math.cos(d * Math.PI / 180)} ${44 + 40 * Math.sin(d * Math.PI / 180)}" stroke="${a}" stroke-width="6" stroke-linecap="round"/>`).join('')}`,
    overglow: `<circle cx="60" cy="44" r="26" fill="#ffd75e"/><circle cx="60" cy="44" r="42" fill="#ffd75e" opacity="0.3"/>`,
    burncap: `<path d="M24 46 C40 14 82 14 98 46 C76 58 46 58 24 46 Z" fill="#3a2c14"/><path d="M60 52 C72 66 76 74 76 82 L44 82 C44 72 50 62 60 52 Z" fill="#ffb35c"/>`,
    trail: `${[0, 1, 2, 3, 4].map((i) => `<circle cx="${18 + i * 21}" cy="${74 - i * 14}" r="${6 + i * 2}" fill="${a}"/>`).join('')}`,
    starfall: `${[[30, 16], [66, 8], [96, 26]].map(([x, y]) => `<path d="M${x} ${y} L${x - 16} ${y + 34}" stroke="#ffd75e" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="7" fill="#ffffff"/>`).join('')}<path d="M10 84 C40 70 82 70 110 84" stroke="${a}" stroke-width="7" fill="none"/>`,
    dim: `<circle cx="44" cy="40" r="13" fill="#ffffff"/><circle cx="78" cy="40" r="13" fill="#ffffff"/><path d="M28 26 L60 54 M62 26 L94 54" stroke="#ff5c5c" stroke-width="8" stroke-linecap="round"/>`,
    heartwood: `<path d="M60 82 C20 56 22 18 44 14 C56 12 60 22 60 28 C60 22 64 12 76 14 C98 18 100 56 60 82 Z" fill="#c2432b"/><path d="M60 30 L60 68" stroke="#7a1f14" stroke-width="6"/>`,
    sap: `<path d="M60 6 C78 32 88 46 88 62 C88 79 75 88 60 88 C45 88 32 79 32 62 C32 46 43 30 60 6 Z" fill="#ffb35c"/><ellipse cx="48" cy="58" rx="8" ry="13" fill="#ffe9c9"/>`,
    elder: `<path d="M14 42 C34 2 88 2 106 42 C80 58 40 58 14 42 Z" fill="#7a2d4e"/><ellipse cx="44" cy="24" rx="12" ry="7" fill="#f2c9dd"/><rect x="50" y="50" width="20" height="34" rx="7" fill="#e8dcc0"/>`,
    firstlight: `<path d="M10 78 C30 40 90 40 110 78 Z" fill="#ffd75e"/><path d="M60 12 L60 34 M26 24 L38 42 M94 24 L82 42" stroke="#ffd75e" stroke-width="7" stroke-linecap="round"/>`,
    tangle: `<path d="M14 70 C44 20 76 84 106 30 M14 30 C44 80 76 16 106 66" stroke="${a}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    throw: `<path d="M34 26 C48 6 76 6 88 26 C72 36 50 36 34 26 Z" fill="#c2432b"/><path d="M20 76 C40 58 66 48 94 46" stroke="${a}" stroke-width="6" fill="none" stroke-dasharray="8 7"/>`,
  };
  const motif = motifs[art] || motifs.burst;
  return `<svg viewBox="0 0 120 92" class="card-art" aria-hidden="true">
    <rect width="120" height="92" fill="${grounds[school] || grounds.basic}"/>
    <circle cx="98" cy="14" r="20" fill="#ffffff" opacity="0.08"/>
    ${motif}</svg>`;
}

export function nodeIcon(kind) {
  const icons = {
    swords: `<path d="M14 10 L42 38 M42 10 L14 38" stroke="#e8dcc0" stroke-width="6" stroke-linecap="round"/><path d="M10 34 L18 42 M46 34 L38 42" stroke="#ffb35c" stroke-width="6" stroke-linecap="round"/>`,
    skull: `<circle cx="28" cy="24" r="16" fill="#e8dcc0"/><rect x="18" y="34" width="20" height="12" rx="4" fill="#e8dcc0"/><circle cx="22" cy="24" r="5" fill="#241a0e"/><circle cx="34" cy="24" r="5" fill="#241a0e"/>`,
    question: `<text x="28" y="42" font-size="40" font-weight="900" fill="#ffd75e" text-anchor="middle" font-family="Georgia,serif">?</text>`,
    coin: `<circle cx="28" cy="28" r="19" fill="#ffd75e" stroke="#b3541e" stroke-width="4"/><text x="28" y="38" font-size="24" font-weight="900" fill="#8a5a2b" text-anchor="middle">G</text>`,
    campfire: `<path d="M28 6 C40 22 44 30 44 40 C44 50 37 56 28 56 C19 56 12 50 12 40 C12 30 18 20 28 6 Z" fill="#ffb35c"/><path d="M12 52 L44 44 M12 44 L44 52" stroke="#6b4423" stroke-width="6" stroke-linecap="round"/>`,
    chest: `<rect x="8" y="24" width="40" height="26" rx="5" fill="#8a5a2b"/><path d="M8 28 C14 12 42 12 48 28 Z" fill="#a8743a"/><rect x="24" y="28" width="8" height="12" fill="#ffd75e"/>`,
    rotking: `<path d="M4 30 C14 6 42 6 52 30 C38 22 18 22 4 30 Z" fill="#4a2d6b"/><circle cx="28" cy="38" r="13" fill="#c9b8a8"/><circle cx="23" cy="37" r="3" fill="#7dffb0"/><circle cx="33" cy="37" r="3" fill="#7dffb0"/>`,
  };
  return `<svg viewBox="0 0 56 56" width="36" height="36" x="0" y="0" class="node-icon" aria-hidden="true">${icons[kind] || icons.question}</svg>`;
}
export function relicIcon(icon) {
  return `<svg viewBox="0 0 40 40" class="relic-icon" aria-hidden="true">
    <circle cx="20" cy="20" r="17" fill="#1d3d26" stroke="#ffd75e" stroke-width="2.5"/>
    <path d="M12 28 C16 14 24 14 28 28 C22 23 18 23 12 28 Z" fill="#7dffb0"/>
    <circle cx="20" cy="14" r="4" fill="#ffd75e"/></svg>`;
}
