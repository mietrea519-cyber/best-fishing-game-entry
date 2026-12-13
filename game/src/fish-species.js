// The fish of Lanternwater: ten invented species. Depth zone, spot, weather
// and time of day all bend the odds; the Lantern King only rises at dusk.
'use strict';

LW.SPECIES = [
  { id: 'pebble',  name: 'Pebble Minnow',  rarity: 'common',    weight: [0.1, 0.5],  coinsPerKg: 6,   strength: 0.25, body: '#b8c4c9', fin: '#7e939c', zones: [0, 1],    blurb: 'Mostly enthusiasm.' },
  { id: 'ember',   name: 'Ember Perch',    rarity: 'common',    weight: [0.3, 1.2],  coinsPerKg: 14,  strength: 0.4,  body: '#e8833a', fin: '#b34a1d', zones: [0, 1, 2], blurb: 'Warm to the touch, allegedly.' },
  { id: 'velvet',  name: 'Velvet Dace',    rarity: 'common',    weight: [0.2, 0.9],  coinsPerKg: 16,  strength: 0.35, body: '#8a6bb8', fin: '#5d4390', zones: [0, 1],    blurb: 'Wears the lake like a coat.' },
  { id: 'saffron', name: 'Saffron Bream',  rarity: 'uncommon',  weight: [0.8, 2.6],  coinsPerKg: 22,  strength: 0.55, body: '#e9b93c', fin: '#c07f1a', zones: [1, 2],    blurb: 'The colour of late afternoon.' },
  { id: 'inkspot', name: 'Inkspot Chub',   rarity: 'uncommon',  weight: [0.7, 2.2],  coinsPerKg: 24,  strength: 0.6,  body: '#4d6b7a', fin: '#2c4250', zones: [0, 1, 2], spots: true, blurb: 'Signed its own portrait.' },
  { id: 'moonveil',name: 'Moonveil Trout', rarity: 'rare',      weight: [1.2, 4.0],  coinsPerKg: 38,  strength: 0.75, body: '#c9d6e8', fin: '#7f9cc4', zones: [1, 2],    blurb: 'Only fully visible in moonlight.' },
  { id: 'copper',  name: 'Copperback',     rarity: 'rare',      weight: [2.0, 6.5],  coinsPerKg: 34,  strength: 0.85, body: '#b87333', fin: '#7d4a1e', zones: [2],       blurb: 'Rings faintly when landed.' },
  { id: 'aurora',  name: 'Aurora Pike',    rarity: 'rare',      weight: [1.8, 5.5],  coinsPerKg: 46,  strength: 0.95, body: '#3fae8a', fin: '#1f7a5c', zones: [1, 2],    stripes: true, blurb: 'Fights like weather.' },
  { id: 'gloam',   name: 'Gloam Eel',      rarity: 'epic',      weight: [1.5, 4.5],  coinsPerKg: 62,  strength: 1.05, body: '#3b3f66', fin: '#23264a', zones: [2],       eel: true, blurb: 'Arrives with the dark.' },
  { id: 'king',    name: 'The Lantern King', rarity: 'legendary', weight: [6.0, 12.0], coinsPerKg: 90, strength: 1.3, body: '#f2c14e', fin: '#d98a1f', zones: [2],    glow: true, crown: true, blurb: 'The lake keeps one secret.' },
];

LW.RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };
LW.RARITY_COLOUR = { common: '#c8d4e0', uncommon: '#8fe3a8', rare: '#7fc4ff', epic: '#d39bff', legendary: '#ffd34d' };

// Roll which fish takes the bait. context: {zone, spot, dusk, lureLevel, weather}
LW.rollFish = function rollFish(rng, context) {
  const weights = LW.SPECIES.map(function (sp) {
    if (sp.zones.indexOf(context.zone) === -1) return 0;
    let w = [100, 55, 22, 8, 1.6][LW.RARITY_ORDER[sp.rarity]];
    w *= 1 + context.lureLevel * 0.35 * LW.RARITY_ORDER[sp.rarity];
    if (sp.id === 'king' && !context.dusk) return 0;
    if (sp.id === 'gloam' && !context.dusk) w *= 0.25;
    if (context.weather === 'rain' && (sp.id === 'gloam' || sp.id === 'inkspot')) w *= 2.2;
    if (context.spot === 1 && sp.id === 'aurora') w *= 2.4;      // Reed Narrows
    if (context.spot === 2 && (sp.id === 'copper' || sp.id === 'king')) w *= 2.6; // Sunken Chapel
    if (context.spot === 0 && sp.rarity === 'common') w *= 1.5; // Lantern Dock
    return w;
  });
  let total = 0;
  for (const w of weights) total += w;
  let roll = rng.float() * total;
  let chosen = LW.SPECIES[0];
  for (let i = 0; i < LW.SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) { chosen = LW.SPECIES[i]; break; }
  }
  // Weight skews small; a trophy roll pushes toward the top of the range.
  const t = Math.pow(rng.float(), 1.6);
  const kg = chosen.weight[0] + t * (chosen.weight[1] - chosen.weight[0]);
  const trophy = t > 0.92;
  const value = Math.max(1, Math.round(kg * chosen.coinsPerKg * (trophy ? 1.8 : 1)));
  return { species: chosen, kg: Math.round(kg * 100) / 100, value: value, trophy: trophy };
};
