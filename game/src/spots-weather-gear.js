// Fishing spots, evening weather, baits and the dockside shop. A spot is a
// different slice of the lake (palette, depth band, unlock price); weather
// bends bite odds and is painted into the sky; gear changes the cast itself.

export const FISHING_SPOTS = [
  { id: 'dock', name: 'Lantern Dock', unlockCoins: 0, depthBand: [0.15, 0.55], skyTop: '#2b3a67', skyLow: '#e88ca0', waterTop: '#3d6e8f', waterDeep: '#173a52', hill: '#2e4460', note: 'Shallow, friendly, lantern-lit.' },
  { id: 'reeds', name: 'Reed Hollow', unlockCoins: 180, depthBand: [0.35, 0.8], skyTop: '#274156', skyLow: '#d9a05b', waterTop: '#3a7d74', waterDeep: '#143c3a', hill: '#23473c', note: 'Pike and tench hide in the reeds.' },
  { id: 'falls', name: 'Foam Falls', unlockCoins: 420, depthBand: [0.3, 0.7], skyTop: '#3a3266', skyLow: '#f2b880', waterTop: '#4a86a8', waterDeep: '#1d4258', hill: '#38355e', note: 'Trout and salmon run the foam.' },
  { id: 'deep', name: 'The Deep Bowl', unlockCoins: 900, depthBand: [0.65, 1.0], skyTop: '#1b2347', skyLow: '#8a6bb8', waterTop: '#2c4a72', waterDeep: '#0d2038', hill: '#1e2a4a', note: 'Where the leviathan sleeps.' },
  { id: 'cove', name: 'Moonfall Cove', unlockCoins: 1500, depthBand: [0.45, 0.95], skyTop: '#14204a', skyLow: '#5db9a8', waterTop: '#2a5e6e', waterDeep: '#0c2c38', hill: '#16283e', note: 'Aurora koi under a fallen moon.' },
];

export const EVENING_WEATHER = [
  { id: 'clear', name: 'Clear dusk', icon: '☾', biteNote: 'Even odds everywhere', biteRate: 1.0 },
  { id: 'breeze', name: 'Warm breeze', icon: '≋', biteNote: 'Shallow fish feed +50%', biteRate: 1.15 },
  { id: 'rain', name: 'Soft rain', icon: '☂', biteNote: 'Deep fish rise +80%', biteRate: 1.3 },
  { id: 'mist', name: 'Lake mist', icon: '≀', biteNote: 'Rare fish stir +70%', biteRate: 0.9 },
];

export const BAITS = [
  { id: 'worm', name: 'Night Worm', icon: '🪱', note: 'Bottom feeders love it' },
  { id: 'fly', name: 'Moth Fly', icon: '🦋', note: 'Surface hunters rise' },
  { id: 'spinner', name: 'Copper Spinner', icon: '✦', note: 'Predators strike it' },
  { id: 'glow', name: 'Glow Grub', icon: '✧', note: 'Deep rarities follow the light' },
];

export const ROD_TIERS = [
  { name: 'Bamboo Rod', price: 0, castPower: 1.0, lineStrength: 1.0, reelSpeed: 1.0 },
  { name: 'Willow Rod', price: 220, castPower: 1.18, lineStrength: 1.3, reelSpeed: 1.15 },
  { name: 'Carbon Rod', price: 650, castPower: 1.38, lineStrength: 1.65, reelSpeed: 1.35 },
  { name: 'Moonlit Rod', price: 1500, castPower: 1.6, lineStrength: 2.1, reelSpeed: 1.6 },
];

export const REEL_TIERS = [
  { name: 'Wooden Reel', price: 0, dragControl: 1.0, staminaDrain: 1.0 },
  { name: 'Brass Reel', price: 260, dragControl: 1.35, staminaDrain: 1.2 },
  { name: 'Tide Reel', price: 800, dragControl: 1.75, staminaDrain: 1.45 },
  { name: 'Leviathan Reel', price: 1800, dragControl: 2.2, staminaDrain: 1.7 },
];

export const LANTERN_TIERS = [
  { name: 'Paper Lantern', price: 0, glowRadius: 90 },
  { name: 'Oil Lantern', price: 300, glowRadius: 140 },
  { name: 'Star Lantern', price: 900, glowRadius: 200 },
  { name: 'Moonfall Lantern', price: 2000, glowRadius: 270 },
];

export function spotById(id) {
  return FISHING_SPOTS.find((spot) => spot.id === id) || FISHING_SPOTS[0];
}

export function weatherForEvening(rng, day) {
  if (day === 1) return EVENING_WEATHER[0];
  return EVENING_WEATHER[Math.floor(rng() * EVENING_WEATHER.length)];
}

export function nextUpgrade(tiers, ownedIndex) {
  return ownedIndex + 1 < tiers.length ? tiers[ownedIndex + 1] : null;
}
