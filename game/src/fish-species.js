// The eighteen species of Lantern Lake. Each carries its own body plan for
// the painter (shape, colours, pattern), its fight temperament (stamina,
// surge power, how it telegraphs), where and when it feeds, which bait it
// favours, and what the dockside buyer pays per kilogram.

export const RARITY_NAMES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLORS = ['#b8c7c9', '#7fd08a', '#5db9e8', '#c792ea', '#ffd166'];

export const FISH_SPECIES = [
  { id: 'perch', name: 'Ember Perch', rarity: 0, shape: 'deep', body: '#e8873a', belly: '#f7d9a8', fin: '#b34a1e', pattern: 'bars', minKg: 0.2, maxKg: 1.4, pricePerKg: 14, stamina: 34, surge: 0.55, spots: ['dock', 'reeds'], baits: ['worm', 'spinner'], hours: [17, 21], depth: 0.35, blurb: 'Stripes like banked coals.' },
  { id: 'bluegill', name: 'Pond Bluegill', rarity: 0, shape: 'round', body: '#4a7fb5', belly: '#cfe3ef', fin: '#2c4f78', pattern: 'spots', minKg: 0.1, maxKg: 0.9, pricePerKg: 11, stamina: 26, surge: 0.45, spots: ['dock', 'reeds'], baits: ['worm'], hours: [17, 20], depth: 0.25, blurb: 'Bold around the dock posts.' },
  { id: 'dace', name: 'Silver Dace', rarity: 0, shape: 'slim', body: '#c9d6d8', belly: '#f2f6f4', fin: '#8fa5a8', pattern: 'stripe', minKg: 0.1, maxKg: 0.7, pricePerKg: 12, stamina: 24, surge: 0.6, spots: ['dock', 'falls'], baits: ['fly', 'worm'], hours: [17, 19], depth: 0.2, blurb: 'A quick flash at dusk.' },
  { id: 'trout', name: 'Rainbow Trout', rarity: 1, shape: 'slim', body: '#7fae8e', belly: '#f3e2c7', fin: '#c96f8a', pattern: 'rainbow', minKg: 0.5, maxKg: 3.2, pricePerKg: 26, stamina: 58, surge: 0.85, spots: ['falls', 'reeds'], baits: ['fly', 'spinner'], hours: [17, 20], depth: 0.4, blurb: 'Leaps twice before it tires.' },
  { id: 'catfish', name: 'Mud Catfish', rarity: 1, shape: 'long', body: '#5d5a6e', belly: '#a49fb2', fin: '#3c3950', pattern: 'whiskers', minKg: 1.0, maxKg: 6.5, pricePerKg: 18, stamina: 86, surge: 0.7, spots: ['reeds', 'deep'], baits: ['worm'], hours: [19, 22], depth: 0.85, blurb: 'Hugs the bottom and sulks.' },
  { id: 'pike', name: 'Reed Pike', rarity: 1, shape: 'long', body: '#5f7d3a', belly: '#d8e0b0', fin: '#3f5a24', pattern: 'spots', minKg: 0.8, maxKg: 5.0, pricePerKg: 24, stamina: 66, surge: 1.05, spots: ['reeds'], baits: ['spinner'], hours: [17, 20], depth: 0.45, blurb: 'Ambushes from the reed shadow.' },
  { id: 'koi', name: 'Festival Koi', rarity: 2, shape: 'deep', body: '#f2ede2', belly: '#ffffff', fin: '#e2543e', pattern: 'koi', minKg: 0.7, maxKg: 4.2, pricePerKg: 55, stamina: 62, surge: 0.75, spots: ['dock', 'deep'], baits: ['worm', 'fly'], hours: [18, 21], depth: 0.5, blurb: 'An escaped garden jewel.' },
  { id: 'carp', name: 'Moon Carp', rarity: 2, shape: 'deep', body: '#c9a24b', belly: '#eed9a0', fin: '#96742a', pattern: 'scales', minKg: 1.5, maxKg: 8.0, pricePerKg: 38, stamina: 104, surge: 0.8, spots: ['deep', 'reeds'], baits: ['worm'], hours: [19, 22], depth: 0.7, blurb: 'Feeds only after moonrise.' },
  { id: 'eel', name: 'Glass Eel', rarity: 2, shape: 'eel', body: '#9fd8d2', belly: '#e2f6f2', fin: '#5ea8a0', pattern: 'glow', minKg: 0.3, maxKg: 1.8, pricePerKg: 64, stamina: 54, surge: 0.95, spots: ['falls', 'deep', 'cove'], baits: ['fly', 'glow'], hours: [20, 22], depth: 0.6, blurb: 'Nearly see-through, faintly lit.' },
  { id: 'sturgeon', name: 'Old Sturgeon', rarity: 3, shape: 'long', body: '#6e7b8a', belly: '#c3ccd4', fin: '#47525f', pattern: 'plates', minKg: 4.0, maxKg: 16.0, pricePerKg: 48, stamina: 150, surge: 0.9, spots: ['deep'], baits: ['worm', 'spinner'], hours: [18, 22], depth: 0.9, blurb: 'Older than the dock itself.' },
  { id: 'salmon', name: 'Falls Salmon', rarity: 3, shape: 'slim', body: '#b56a5e', belly: '#f0d5c2', fin: '#7c3f36', pattern: 'spots', minKg: 2.0, maxKg: 9.0, pricePerKg: 52, stamina: 118, surge: 1.15, spots: ['falls'], baits: ['spinner', 'fly'], hours: [17, 20], depth: 0.5, blurb: 'Runs upstream against the foam.' },
  { id: 'angler', name: 'Lantern Angler', rarity: 3, shape: 'round', body: '#3a3f63', belly: '#7d84b8', fin: '#23264a', pattern: 'lantern', minKg: 0.8, maxKg: 3.6, pricePerKg: 88, stamina: 78, surge: 0.85, spots: ['deep', 'cove'], baits: ['glow', 'spinner'], hours: [20, 22], depth: 0.95, blurb: 'Carries its own little lamp.' },
  { id: 'golden', name: 'Gilded Tench', rarity: 4, shape: 'deep', body: '#f0b429', belly: '#ffe9a8', fin: '#c47f12', pattern: 'scales', minKg: 1.2, maxKg: 5.5, pricePerKg: 140, stamina: 96, surge: 0.9, spots: ['reeds', 'deep', 'cove'], baits: ['worm', 'glow'], hours: [19, 22], depth: 0.65, blurb: 'The buyer pays in smiles first.' },
  { id: 'leviathan', name: 'Dusk Leviathan', rarity: 4, shape: 'long', body: '#2e4a6b', belly: '#8fb6d9', fin: '#16283d', pattern: 'glow', minKg: 8.0, maxKg: 24.0, pricePerKg: 120, stamina: 210, surge: 1.3, spots: ['deep', 'cove'], baits: ['spinner'], hours: [20, 22], depth: 1.0, blurb: 'The lake keeps one secret.' },
  { id: 'chub', name: 'Copper Chub', rarity: 0, shape: 'deep', body: '#b56a3a', belly: '#f0cf9e', fin: '#7c3f1e', pattern: 'scales', minKg: 0.3, maxKg: 2.2, pricePerKg: 13, stamina: 40, surge: 0.6, spots: ['dock', 'falls'], baits: ['worm', 'spinner'], hours: [17, 21], depth: 0.4, blurb: 'Shines like a dropped coin.' },
  { id: 'tetra', name: 'Prism Tetra', rarity: 1, shape: 'slim', body: '#3a9db5', belly: '#d8f2f0', fin: '#e2548a', pattern: 'rainbow', minKg: 0.2, maxKg: 1.1, pricePerKg: 34, stamina: 36, surge: 0.95, spots: ['reeds', 'cove'], baits: ['fly', 'glow'], hours: [18, 21], depth: 0.3, blurb: 'A living shard of sunset.' },
  { id: 'loach', name: 'Obsidian Loach', rarity: 2, shape: 'eel', body: '#2c2c3e', belly: '#6e6e8e', fin: '#171724', pattern: 'glow', minKg: 0.5, maxKg: 2.6, pricePerKg: 72, stamina: 68, surge: 1.05, spots: ['deep', 'cove'], baits: ['glow', 'worm'], hours: [20, 22], depth: 0.9, blurb: 'Black glass with lit seams.' },
  { id: 'aurora', name: 'Aurora Koi', rarity: 3, shape: 'deep', body: '#e8f0e2', belly: '#ffffff', fin: '#3aa88e', pattern: 'aurora', minKg: 1.0, maxKg: 5.0, pricePerKg: 96, stamina: 84, surge: 0.8, spots: ['cove', 'deep'], baits: ['glow', 'fly'], hours: [19, 22], depth: 0.55, blurb: 'Northern lights, pond-sized.' },
];

export function speciesById(id) {
  return FISH_SPECIES.find((fish) => fish.id === id) || FISH_SPECIES[0];
}

// How strongly one species is drawn to a cast: spot, bait, hour, weather and
// the lantern-glow ring all bend the odds, and the HUD shows the top odds.
export function biteWeight(species, cast) {
  let weight = [100, 46, 17, 6, 1.6][species.rarity];
  if (!species.spots.includes(cast.spotId)) weight *= 0.06;
  if (species.baits.includes(cast.baitId)) weight *= 2.6;
  const hour = cast.hour;
  if (hour < species.hours[0] || hour > species.hours[1]) weight *= 0.25;
  if (cast.weatherId === 'rain' && species.depth > 0.6) weight *= 1.8;
  if (cast.weatherId === 'mist' && species.rarity >= 2) weight *= 1.7;
  if (cast.weatherId === 'breeze' && species.depth < 0.45) weight *= 1.5;
  if (cast.inGlowRing && species.rarity >= 2) weight *= 2.2;
  if (cast.duskRush && species.rarity >= 2) weight *= 2.0;
  // Three Leviathan clues light the hunt: legendary fish investigate.
  if (cast.legendaryHunt && species.rarity >= 4) weight *= 9;
  if (cast.depthMatch) weight *= 1.6;
  return weight;
}

export function topBiteOdds(cast, count) {
  const rows = FISH_SPECIES.map((species) => ({ species, weight: biteWeight(species, cast) }));
  const total = rows.reduce((sum, row) => sum + row.weight, 0);
  return rows
    .sort((a, b) => b.weight - a.weight)
    .slice(0, count)
    .map((row) => ({ species: row.species, pct: Math.round((row.weight / total) * 100) }));
}

export function rollCatchSize(rng, species) {
  const t = Math.pow(rng(), 1.6);
  const kg = species.minKg + (species.maxKg - species.minKg) * t;
  const trophy = t > 0.93;
  return { kg: Math.round(kg * 100) / 100, trophy };
}

export function catchPrice(species, kg, trophy, combo) {
  const base = species.pricePerKg * kg;
  const trophyBonus = trophy ? base * 0.8 : 0;
  const comboBonus = base * Math.min(combo, 8) * 0.04;
  return Math.max(3, Math.round(base + trophyBonus + comboBonus));
}
