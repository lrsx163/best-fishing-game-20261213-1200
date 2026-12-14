// The Moonfall Festival and the Legendary Hunt: tonight's contest layer.
// Three ribbons are judged at lanterns-out — heaviest fish, most species,
// most perfect hooks — against Mako and Wren, who fish the far shore at a
// readable pace all evening. Each ribbon you hold pays a festival purse.
// Rare catches also drop Leviathan clues; three clues light the hunt and
// legendary fish come to investigate your next casts. Pure rules, no
// drawing, so the self-test can prove ribbons pay and clues accumulate.

export const FESTIVAL_NAME = 'Moonfall Festival';
export const RIBBON_PURSE = 120;
export const HUNT_CLUES_NEEDED = 3;

export const FESTIVAL_RIBBONS = [
  { id: 'heaviest', icon: '⚖️', label: 'Heaviest', unit: 'kg' },
  { id: 'species', icon: '🐟', label: 'Most species', unit: 'spp' },
  { id: 'perfect', icon: '⭐', label: 'Perfect hooks', unit: 'hooks' },
];

// The two festival rivals. Mako is the coin rival from the market race;
// Wren is a patient species collector who is hard to beat on variety.
export const FESTIVAL_RIVALS = [
  { id: 'mako', name: 'Mako', heaviestPerHour: 0.92, speciesPerHour: 1.0, perfectPerHour: 0.55 },
  { id: 'wren', name: 'Wren', heaviestPerHour: 0.72, speciesPerHour: 1.25, perfectPerHour: 0.4 },
];

export function makeFestival(day) {
  return {
    day,
    heaviestKg: 0,
    speciesToday: new Set(),
    perfectHooks: 0,
    ribbonsWon: 0,
    pursePaid: 0,
  };
}

// A rival's festival numbers at a given hour: steady, legible, beatable by
// a good evening (a 4 kg fish, six species, or three perfect hooks leads).
export function rivalFestivalAt(rival, hour, day) {
  const fished = Math.max(0, Math.min(5, hour - 17));
  const dayLift = 1 + (day - 1) * 0.12;
  return {
    name: rival.name,
    heaviest: Math.round(rival.heaviestPerHour * fished * dayLift * 10) / 10,
    species: Math.floor(rival.speciesPerHour * fished * dayLift),
    perfect: Math.floor(rival.perfectPerHour * fished * dayLift),
  };
}

export function festivalStandings(festival, hour, day) {
  const you = {
    name: 'YOU',
    heaviest: festival.heaviestKg,
    species: festival.speciesToday.size,
    perfect: festival.perfectHooks,
  };
  const rivals = FESTIVAL_RIVALS.map((rival) => rivalFestivalAt(rival, hour, day));
  const leaders = {};
  for (const ribbon of FESTIVAL_RIBBONS) {
    const key = ribbon.id === 'heaviest' ? 'heaviest' : ribbon.id;
    let best = you;
    for (const rival of rivals) if (rival[key] > best[key]) best = rival;
    leaders[ribbon.id] = { holder: best.name, value: best[key], yours: best === you && best[key] > 0 };
  }
  return { you, rivals, leaders, ribbonsHeld: Object.values(leaders).filter((l) => l.yours).length };
}

// Feed one landed catch into the festival book and the hunt. Returns what
// changed so the game can float the news over the water.
export function recordFestivalCatch(festival, hunt, catchInfo) {
  const news = { newHeaviest: false, newSpecies: false, clueGained: false, huntLit: false, legendaryLanded: false };
  if (catchInfo.kg > festival.heaviestKg) {
    festival.heaviestKg = catchInfo.kg;
    news.newHeaviest = catchInfo.kg >= 3;
  }
  if (!festival.speciesToday.has(catchInfo.species.id)) {
    festival.speciesToday.add(catchInfo.species.id);
    news.newSpecies = true;
  }
  if (catchInfo.perfect) festival.perfectHooks++;
  if (catchInfo.species.rarity >= 4) {
    news.legendaryLanded = true;
    hunt.clues = 0;
  } else if (catchInfo.species.rarity >= 2 && hunt.clues < HUNT_CLUES_NEEDED) {
    hunt.clues++;
    news.clueGained = true;
    news.huntLit = hunt.clues >= HUNT_CLUES_NEEDED;
  }
  return news;
}

export function makeLegendaryHunt() {
  return { clues: 0 };
}

export function huntIsLit(hunt) {
  return hunt.clues >= HUNT_CLUES_NEEDED;
}

// At lanterns-out each ribbon you still hold pays RIBBON_PURSE coins.
export function settleFestival(festival, hour, day) {
  const standings = festivalStandings(festival, hour, day);
  festival.ribbonsWon = standings.ribbonsHeld;
  festival.pursePaid = standings.ribbonsHeld * RIBBON_PURSE;
  return { ribbonsWon: festival.ribbonsWon, purse: festival.pursePaid, leaders: standings.leaders };
}

export function ribbonValueText(ribbonId, value) {
  if (ribbonId === 'heaviest') return `${value.toFixed(1)} kg`;
  if (ribbonId === 'species') return `${value} spp`;
  return `${value} ⭐`;
}
