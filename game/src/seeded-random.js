// Seeded randomness for LANTERN TIDE: one mulberry32 stream drives weather,
// which fish shadow drifts to the bobber, bite timing and every size roll,
// so a seed in the URL (?seed=7) replays the same evening cast for cast.

export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomRange(rng, low, high) {
  return low + rng() * (high - low);
}

export function randomInt(rng, low, high) {
  return Math.floor(randomRange(rng, low, high + 1));
}

export function pickWeighted(rng, items, weightOf) {
  let total = 0;
  for (const item of items) total += Math.max(0, weightOf(item));
  if (total <= 0) return items[0];
  let roll = rng() * total;
  for (const item of items) {
    roll -= Math.max(0, weightOf(item));
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
