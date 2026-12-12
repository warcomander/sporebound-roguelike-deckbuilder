// Relics: passive rule-benders. Each hooks one named moment in the
// combat engine, so the outline reads as a system, not a stat list.
export const RELICS = [
  { id: 'first-thread', name: 'First Thread', icon: 'thread', text: 'Start each fight with Network 2 already lit.' },
  { id: 'deep-loam', name: 'Deep Loam', icon: 'loam', text: 'Your Network holds 7 tiles instead of 5.' },
  { id: 'sap-heart', name: 'Sap Heart', icon: 'heart', text: '+1 Sap on the first turn of each fight.' },
  { id: 'rot-ledger-cap', name: 'Rotcap Crown', icon: 'crown', text: 'Rot ticks for +2.' },
  { id: 'moss-cloak', name: 'Moss Cloak', icon: 'cloak', text: 'Start each fight with 8 Block.' },
  { id: 'spore-pouch', name: 'Spore Pouch', icon: 'pouch', text: 'Draw 1 extra card on turn 1.' },
  { id: 'glow-stone', name: 'Glowstone', icon: 'stone', text: 'Exhausting a card gains 1 Sap (once per turn).' },
  { id: 'elder-bark', name: 'Elder Bark', icon: 'bark', text: 'Sever intents cut 1 less tile.' },
  { id: 'dew-flask', name: 'Dew Flask', icon: 'flask', text: 'Heal 6 after each elite or boss fight.' },
  { id: 'golden-cap', name: 'Golden Cap', icon: 'goldcap', text: 'Gain 25% more gold.' },
  { id: 'twin-stem', name: 'Twin Stem', icon: 'stem', text: 'The first card you play each fight feeds +2 extra.' },
  { id: 'mooncap', name: 'Mooncap', icon: 'moon', text: 'At full Network, your attacks deal +3.' },
];
export const relicById = (id) => RELICS.find((r) => r.id === id);
