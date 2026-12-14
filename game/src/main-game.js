// LANTERN TIDE bootstrap and game loop: the evening state machine
// (title -> aim -> charge -> cast -> wait -> bite -> fight -> catch card),
// input for mouse/keyboard/touch, the day clock and quota, market orders,
// the Moonfall Festival ribbons, the Legendary Hunt, shop and log
// overlays, screenshot scenes (?shot=cover|cast|catch|haul), and a
// deterministic self-test (?selftest=1) that proves snap/escape/landing.

import { clamp, makeSeededRandom, pickWeighted, randomRange } from './seeded-random.js';
import { FISH_SPECIES, biteWeight, catchPrice, rollCatchSize, speciesById } from './fish-species.js';
import { BAITS, FISHING_SPOTS, LANTERN_TIERS, REEL_TIERS, ROD_TIERS, nextUpgrade, spotById, weatherForEvening } from './spots-weather-gear.js';
import { castLanding, depthMatchesSpot, judgeHookTiming, makeFight, simulateFight, tickFight } from './cast-bite-fight.js';
import { DUSK_RUSH, RIVAL_PURSE, isDuskRush, makeMarketOrders, progressMarketOrders, rivalTallyAt } from './orders-rival-events.js';
import { festivalStandings, huntIsLit, makeFestival, makeLegendaryHunt, recordFestivalCatch, settleFestival } from './festival-trophy-hunt.js';
import { makeAudioSynth } from './audio-synth.js';
import {
  SURFACE_Y, VIEW_H, VIEW_W, drawAmbientFish, drawCatchCard, drawDayEndPanel,
  drawDockAndAngler, drawHud, drawLineAndBobber, drawLogPanel, drawParticles,
  drawPausePanel, drawShopPanel, drawSkyAndHills, drawSplash, drawTitleScreen,
  drawWaterColumn,
} from './render-lake.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261213);
const shotMode = params.get('shot');
const rng = makeSeededRandom(seed);
const audio = makeAudioSynth();
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export function newEveningState() {
  return {
    phase: 'title',
    overlay: null,
    day: 1,
    hour: 17,
    weather: weatherForEvening(rng, 1),
    spot: FISHING_SPOTS[0],
    unlockedSpots: ['dock'],
    baitIndex: 0,
    rodIndex: 0,
    reelIndex: 0,
    lanternIndex: 0,
    coins: 40,
    earnedToday: 0,
    quota: 320,
    caughtToday: 0,
    perfectToday: 0,
    combo: 0,
    log: [],
    speciesSeen: new Set(),
    bestBySpecies: {},
    bestToday: null,
    bestCatch: null,
    lifetimeCaught: 0,
    lastCatch: null,
    lastSpecies: null,
    orders: makeMarketOrders(rng, 1),
    ordersDoneToday: 0,
    rivalCoins: 0,
    rivalBeaten: false,
    rivalPursePaid: false,
    festival: makeFestival(1),
    hunt: makeLegendaryHunt(),
    festivalSettled: false,
    allSpecies: FISH_SPECIES,
    ambient: [],
    particles: [],
    floaters: [],
    aimAngle: 0,
    castPower: 0.62,
    chargeDir: 1,
    aimLanding: { x: 820, depth: 0.5 },
    aimInGlow: false,
    aimDepthMatch: false,
    glowRing: { x: 820, r: LANTERN_TIERS[0].glowRadius },
    lure: null,
    lureFlight: null,
    approach: null,
    biteTimer: 0,
    biteWindow: 0,
    nibblePulse: 0,
    fight: null,
    fishLeap: 0,
    rodBend: 0,
    holding: false,
    prompt: 'Click or press SPACE to start fishing',
    messageTimer: 0,
    reelTickTimer: 0,
    time: 0,
  };
}

const state = newEveningState();
seedAmbientFish();
updateAimPreview();

export function seedAmbientFish() {
  // A living, colourful school: nine distinct species cruising the column,
  // most of them lit by the lanterns so the water reads full of fish.
  state.ambient = [];
  const pool = [...FISH_SPECIES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  for (let i = 0; i < 9; i++) {
    const species = pool[i];
    state.ambient.push({
      species,
      x: randomRange(rng, 430, 1180),
      depth: clamp(species.depth + randomRange(rng, -0.15, 0.15), 0.08, 0.95),
      size: randomRange(rng, 104, 178),
      speed: randomRange(rng, 0.14, 0.34),
      phase: rng() * Math.PI * 2,
      revealed: rng() < 0.85,
    });
  }
}

export function gearStats() {
  const rod = ROD_TIERS[state.rodIndex];
  const reel = REEL_TIERS[state.reelIndex];
  return {
    castPower: rod.castPower,
    lineStrength: rod.lineStrength,
    reelSpeed: rod.reelSpeed,
    dragControl: reel.dragControl,
    staminaDrain: reel.staminaDrain,
  };
}

export function updateAimPreview() {
  state.aimLanding = castLanding(state.aimAngle, state.castPower, gearStats());
  state.aimInGlow = Math.abs(state.aimLanding.x - state.glowRing.x) <= state.glowRing.r;
  state.aimDepthMatch = depthMatchesSpot(state.aimLanding.depth, state.spot);
}

export function startEvening(day) {
  state.day = day;
  state.hour = 17;
  state.weather = weatherForEvening(rng, day);
  state.earnedToday = 0;
  state.caughtToday = 0;
  state.perfectToday = 0;
  state.bestToday = null;
  state.quota = 320 + (day - 1) * 140;
  state.orders = makeMarketOrders(rng, day);
  state.ordersDoneToday = 0;
  state.rivalCoins = 0;
  state.rivalBeaten = false;
  state.rivalPursePaid = false;
  state.festival = makeFestival(day);
  state.hunt = makeLegendaryHunt();
  state.festivalSettled = false;
  state.phase = 'aim';
  state.overlay = null;
  state.lure = null;
  state.fight = null;
  seedAmbientFish();
  setPrompt(`Day ${day} · ${state.weather.name} — aim with mouse, HOLD to charge your cast`);
}

export function setPrompt(text) {
  state.prompt = text;
}

export function addFloater(text, x, y, color, size) {
  state.floaters.push({ text, x, y, color: color || '#ffd166', size: size || 30, life: 1.6 });
}

export function burstParticles(x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const ang = rng() * Math.PI * 2;
    const v = randomRange(rng, 0.3, 1) * (speed || 130);
    state.particles.push({
      x, y,
      vx: Math.cos(ang) * v,
      vy: Math.sin(ang) * v - 60,
      size: randomRange(rng, 2, 5.5),
      color,
      life: randomRange(rng, 0.5, 1.1),
    });
  }
}

export function beginCharge() {
  if (state.phase !== 'aim') return;
  state.phase = 'charging';
  state.castPower = 0.08;
  state.chargeDir = 1;
  setPrompt('Release to cast — land in the lantern glow for rare fish!');
}

export function releaseCast() {
  if (state.phase !== 'charging') return;
  updateAimPreview();
  const land = state.aimLanding;
  state.phase = 'flying';
  state.lureFlight = { fromX: 356, fromY: 196, toX: land.x, depth: land.depth, t: 0, dur: 0.72 };
  state.lure = { x: 356, y: 196 };
  audio.castWhoosh();
  setPrompt('Cast away…');
}

export function landLure() {
  const flight = state.lureFlight;
  state.lure = { x: flight.toX, y: SURFACE_Y };
  state.lureFlight = null;
  state.phase = 'wait';
  audio.plop();
  burstParticles(flight.toX, SURFACE_Y, '#dff4ff', 16, 110);
  const cast = {
    spotId: state.spot.id,
    baitId: BAITS[state.baitIndex].id,
    hour: state.hour,
    weatherId: state.weather.id,
    inGlowRing: Math.abs(flight.toX - state.glowRing.x) <= state.glowRing.r,
    depthMatch: depthMatchesSpot(flight.depth, state.spot),
    duskRush: isDuskRush(state.hour),
    legendaryHunt: huntIsLit(state.hunt),
  };
  const species = pickWeighted(rng, FISH_SPECIES, (fish) => biteWeight(fish, cast));
  const size = rollCatchSize(rng, species);
  const fromLeft = rng() < 0.5;
  state.approach = {
    species,
    kg: size.kg,
    trophy: size.trophy,
    x: flight.toX + (fromLeft ? -330 : 330),
    y: SURFACE_Y + 60 + species.depth * 190,
    size: 84 + size.kg * 9,
    cast,
  };
  const baseDelay = randomRange(rng, 2.6, 5.2) / state.weather.biteRate;
  state.biteTimer = cast.depthMatch ? baseDelay * 0.75 : baseDelay;
  state.nibbleAt = [state.biteTimer * 0.45, state.biteTimer * 0.75];
  setPrompt(cast.inGlowRing ? 'In the glow! Rare fish are curious… watch the bobber' : 'Watch the bobber — nibbles telegraph the bite');
}

export function startBiteWindow() {
  state.phase = 'bite';
  const rarity = state.approach.species.rarity;
  state.biteWindow = Math.max(0.55, 0.95 - rarity * 0.09);
  state.biteElapsed = 0;
  audio.bite();
  burstParticles(state.lure.x, SURFACE_Y, '#ffd166', 14, 120);
  setPrompt('BITE! Click / SPACE to hook — fast for a PERFECT hook!');
}

export function attemptHook() {
  if (state.phase === 'wait') {
    addFloater('Too early — it spooked!', state.lure.x, SURFACE_Y - 90, '#ff9d5c', 30);
    audio.escape();
    endAttempt('spooked');
    return;
  }
  if (state.phase !== 'bite') return;
  const verdict = judgeHookTiming(state.biteElapsed, state.biteWindow);
  if (verdict === 'late') {
    addFloater('Too late…', state.lure.x, SURFACE_Y - 90, '#ff9d5c', 32);
    endAttempt('missed');
    return;
  }
  const approach = state.approach;
  state.fight = makeFight(approach.species, approach.kg, gearStats());
  state.fight.trophy = approach.trophy;
  state.fight.perfectHook = verdict === 'perfect';
  if (verdict === 'perfect') {
    state.fight.stamina *= 0.72;
    state.perfectToday++;
    addFloater('⭐ PERFECT HOOK!', state.lure.x, SURFACE_Y - 110, '#ffd166', 40);
  }
  state.phase = 'fight';
  state.fishLeap = 0.7;
  audio.hookSet();
  audio.splash(true);
  setPrompt('HOLD to reel · RELEASE when it surges — keep tension in the sweet spot');
}

export function endAttempt(kind) {
  state.combo = 0;
  state.approach = null;
  state.fight = null;
  state.lure = null;
  state.phase = 'aim';
  state.castPower = 0.62;
  updateAimPreview();
  if (kind === 'snapped') setPrompt('💥 Line snapped! Ease off before tension hits red. Cast again');
  else if (kind === 'escaped') setPrompt('It slipped the hook… keep some pressure on. Cast again');
  else setPrompt('Cast again — aim for the lantern glow');
  checkDayEnd();
}

export function landCatch() {
  const fight = state.fight;
  const species = fight.species;
  state.combo++;
  const rush = isDuskRush(state.hour);
  let price = catchPrice(species, fight.kg, fight.trophy, state.combo - 1) + (fight.perfectHook ? 25 : 0);
  if (rush) price = Math.round(price * (1 + DUSK_RUSH.priceBonus));
  const cm = Math.round(18 + Math.cbrt(fight.kg) * 26);
  const paidOrders = progressMarketOrders(state.orders, {
    species, trophy: fight.trophy, perfect: fight.perfectHook,
  });
  const orderBonus = paidOrders.reduce((sum, order) => sum + order.bonus, 0);
  state.ordersDoneToday += paidOrders.length;
  price += orderBonus;
  state.lastCatch = {
    species, kg: fight.kg, cm, price, trophy: fight.trophy,
    perfect: fight.perfectHook, orderBonus, duskRush: rush,
  };
  if (orderBonus > 0) {
    addFloater(`🧾 ORDER COMPLETE +${orderBonus} 🪙`, 640, 150, '#7fd08a', 38);
    audio.buy();
  }
  const festivalNews = recordFestivalCatch(state.festival, state.hunt, {
    species, kg: fight.kg, perfect: fight.perfectHook,
  });
  state.lastCatch.festivalNews = festivalNews;
  state.lastCatch.huntClues = state.hunt.clues;
  if (festivalNews.huntLit) {
    addFloater('🐉 LEVIATHAN HUNT LIT — legendary fish investigate!', 640, 196, '#ffd166', 36);
    audio.fanfare(true);
  } else if (festivalNews.clueGained) {
    addFloater(`🐉 Leviathan clue ${state.hunt.clues}/3`, 640, 196, '#c792ea', 32);
  }
  if (festivalNews.newHeaviest) {
    addFloater('🏆 FESTIVAL HEAVIEST — ribbon yours for now!', 640, 240, '#ffd166', 34);
  }
  state.lastSpecies = species;
  state.coins += price;
  state.earnedToday += price;
  state.caughtToday++;
  state.lifetimeCaught++;
  state.speciesSeen.add(species.id);
  if (!state.bestBySpecies[species.id] || fight.kg > state.bestBySpecies[species.id]) {
    state.bestBySpecies[species.id] = fight.kg;
  }
  const entry = { species, kg: fight.kg, price };
  state.log.unshift(entry);
  if (!state.bestToday || price > state.bestToday.price) state.bestToday = entry;
  if (!state.bestCatch || fight.kg > state.bestCatch.kg) state.bestCatch = entry;
  state.phase = 'catch';
  state.fight = null;
  state.approach = null;
  state.lure = null;
  audio.fanfare(species.rarity >= 2);
  audio.coin();
  burstParticles(360, SURFACE_Y - 60, '#ffd166', 30, 170);
  setPrompt(`${species.name} sold for ${price} 🪙 — click to cast again`);
}

export function checkDayEnd() {
  if (state.hour >= 22 && (state.phase === 'aim' || state.phase === 'wait')) {
    state.rivalCoins = rivalTallyAt(22, state.day, state.quota);
    state.rivalBeaten = state.earnedToday > state.rivalCoins;
    if (state.rivalBeaten && !state.rivalPursePaid) {
      state.rivalPursePaid = true;
      state.coins += RIVAL_PURSE;
      state.earnedToday += RIVAL_PURSE;
    }
    if (!state.festivalSettled) {
      state.festivalSettled = true;
      const settled = settleFestival(state.festival, 22, state.day);
      state.coins += settled.purse;
      state.earnedToday += settled.purse;
    }
    state.phase = 'dayend';
    state.lure = null;
    state.approach = null;
    setPrompt('The lanterns go out — click for tomorrow');
    return true;
  }
  return false;
}

export function buyUpgrade(kind) {
  const table = { rod: [ROD_TIERS, 'rodIndex'], reel: [REEL_TIERS, 'reelIndex'], lantern: [LANTERN_TIERS, 'lanternIndex'] }[kind];
  const [tiers, field] = table;
  const next = nextUpgrade(tiers, state[field]);
  if (!next) { addFloater('Already the best!', 640, 300, '#ffd166', 32); return false; }
  if (state.coins < next.price) {
    addFloater(`Need ${next.price - state.coins} more 🪙`, 640, 300, '#ff9d5c', 32);
    return false;
  }
  state.coins -= next.price;
  state[field]++;
  if (kind === 'lantern') state.glowRing.r = LANTERN_TIERS[state.lanternIndex].glowRadius;
  audio.buy();
  addFloater(`✓ ${next.name}!`, 640, 300, '#7fd08a', 38);
  updateAimPreview();
  return true;
}

export function cycleSpot(dir) {
  const index = FISHING_SPOTS.indexOf(state.spot);
  const next = FISHING_SPOTS[(index + dir + FISHING_SPOTS.length) % FISHING_SPOTS.length];
  if (!state.unlockedSpots.includes(next.id)) {
    if (state.coins >= next.unlockCoins) {
      state.coins -= next.unlockCoins;
      state.unlockedSpots.push(next.id);
      addFloater(`🔓 ${next.name} unlocked!`, 640, 240, '#7fd08a', 38);
      audio.buy();
    } else {
      addFloater(`🔒 ${next.name} needs ${next.unlockCoins} 🪙 (have ${state.coins})`, 640, 240, '#ff9d5c', 30);
      return;
    }
  }
  state.spot = next;
  seedAmbientFish();
  updateAimPreview();
  setPrompt(`📍 ${next.name} — ${next.note}`);
}

export function updateGame(dt) {
  state.time += dt;
  state.glowRing.x = 800 + Math.sin(state.time * 0.13) * 230;
  state.glowRing.r = LANTERN_TIERS[state.lanternIndex].glowRadius;
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) {
    f.y -= 34 * dt;
    f.life -= dt;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  state.nibblePulse = Math.max(0, state.nibblePulse - dt * 2.2);
  state.fishLeap = Math.max(0, state.fishLeap - dt * 1.5);
  if (state.overlay || state.phase === 'title' || state.phase === 'dayend' || state.phase === 'catch') {
    state.rodBend *= 0.92;
    return;
  }
  // one evening hour per real minute: a day lasts about five minutes
  state.hour += dt / 60;
  state.rivalCoins = rivalTallyAt(state.hour, state.day, state.quota);
  if (state.phase === 'aim') {
    state.rodBend = 0.06 + Math.sin(state.time * 1.4) * 0.02;
    updateAimPreview();
    checkDayEnd();
  } else if (state.phase === 'charging') {
    state.castPower += state.chargeDir * dt * 0.95;
    if (state.castPower >= 1) { state.castPower = 1; state.chargeDir = -1; }
    if (state.castPower <= 0.05) { state.castPower = 0.05; state.chargeDir = 1; }
    state.rodBend = 0.15 + state.castPower * 0.55;
    updateAimPreview();
  } else if (state.phase === 'flying') {
    const flight = state.lureFlight;
    flight.t += dt / flight.dur;
    const u = Math.min(1, flight.t);
    state.lure.x = flight.fromX + (flight.toX - flight.fromX) * u;
    state.lure.y = flight.fromY + (SURFACE_Y - flight.fromY) * u - Math.sin(u * Math.PI) * 190;
    state.rodBend = 0.5 * (1 - u) + 0.08;
    if (u >= 1) landLure();
  } else if (state.phase === 'wait') {
    state.rodBend = 0.1;
    state.biteTimer -= dt;
    const approach = state.approach;
    if (approach) {
      const targetX = state.lure.x + (approach.x < state.lure.x ? -46 : 46);
      approach.x += (targetX - approach.x) * Math.min(1, dt * 0.9);
      approach.y += ((SURFACE_Y + 44 + approach.species.depth * 120) - approach.y) * Math.min(1, dt * 0.8);
    }
    if (state.nibbleAt && state.nibbleAt.length && state.biteTimer <= state.nibbleAt[0]) {
      state.nibbleAt.shift();
      state.nibblePulse = 1;
      audio.nibble();
      burstParticles(state.lure.x, SURFACE_Y, '#dff4ff', 5, 60);
    }
    if (state.biteTimer <= 0) startBiteWindow();
    checkDayEnd();
  } else if (state.phase === 'bite') {
    state.biteElapsed += dt;
    if (state.biteElapsed > state.biteWindow) {
      addFloater('It stole the bait…', state.lure.x, SURFACE_Y - 90, '#ff9d5c', 32);
      audio.escape();
      endAttempt('missed');
    }
  } else if (state.phase === 'fight') {
    const events = tickFight(state.fight, dt, state.holding, gearStats(), rng);
    state.rodBend = clamp(0.18 + state.fight.tension / 130, 0, 1);
    audio.setTensionCreak(state.fight.tension);
    if (state.holding) {
      state.reelTickTimer -= dt;
      if (state.reelTickTimer <= 0) {
        state.reelTickTimer = 0.09;
        audio.reelTick();
      }
    }
    for (const event of events) {
      if (event === 'telegraph') addFloater('⚠', state.fightFishPos ? state.fightFishPos.x : 800, 300, '#ff9d5c', 44);
      if (event === 'surge') {
        state.fishLeap = 1;
        audio.splash(false);
        if (state.fightFishPos) burstParticles(state.fightFishPos.x, SURFACE_Y, '#dff4ff', 18, 140);
      }
      if (event === 'snapped') {
        audio.snap();
        audio.setTensionCreak(0);
        addFloater('💥 LINE SNAPPED!', 760, 260, '#ff6b6b', 46);
        endAttempt('snapped');
      }
      if (event === 'escaped') {
        audio.escape();
        audio.setTensionCreak(0);
        addFloater('It escaped…', 760, 260, '#ff9d5c', 40);
        endAttempt('escaped');
      }
      if (event === 'landed') {
        audio.splash(true);
        audio.setTensionCreak(0);
        landCatch();
      }
    }
  }
}

export function drawFrame() {
  const t = state.time;
  drawSkyAndHills(ctx, state, t);
  drawWaterColumn(ctx, state, t);
  drawAmbientFish(ctx, state, t);
  drawDockAndAngler(ctx, state, t);
  drawLineAndBobber(ctx, state, t);
  if (state.phase === 'fight' && state.fishLeap > 0.55 && state.fightFishPos) {
    drawSplash(ctx, state.fightFishPos.x, SURFACE_Y + 6, 1.2, t);
  }
  drawParticles(ctx, state);
  drawHud(ctx, state);
  if (state.phase === 'title') drawTitleScreen(ctx, state, t);
  if (state.phase === 'catch') drawCatchCard(ctx, state, t);
  if (state.phase === 'dayend') drawDayEndPanel(ctx, state);
  if (state.overlay === 'shop') drawShopPanel(ctx, state);
  if (state.overlay === 'log') drawLogPanel(ctx, state);
  if (state.overlay === 'pause') drawPausePanel(ctx, state);
}

function pressAction() {
  audio.unlock();
  if (state.overlay) return;
  if (state.phase === 'title') startEvening(1);
  else if (state.phase === 'aim') beginCharge();
  else if (state.phase === 'wait' || state.phase === 'bite') attemptHook();
  else if (state.phase === 'catch') {
    state.phase = 'aim';
    state.castPower = 0.62;
    updateAimPreview();
    setPrompt('Aim with mouse · HOLD to charge · land in the glow');
    checkDayEnd();
  } else if (state.phase === 'dayend') startEvening(state.day + 1);
}

function releaseAction() {
  if (state.phase === 'charging') releaseCast();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * VIEW_W,
    y: (event.clientY - rect.top) / rect.height * VIEW_H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const point = canvasPoint(event);
  if (state.phase === 'aim' || state.phase === 'charging') {
    state.aimAngle = clamp((point.x - 820) / 620, -0.65, 0.65);
    updateAimPreview();
  }
});
canvas.addEventListener('pointerdown', (event) => {
  state.holding = true;
  if (state.overlay === 'shop') {
    const point = canvasPoint(event);
    const rows = ['rod', 'reel', 'lantern'];
    rows.forEach((kind, i) => {
      const y = 216 + i * 96;
      if (point.x > 240 && point.x < 1040 && point.y > y - 38 && point.y < y + 44) buyUpgrade(kind);
    });
    return;
  }
  pressAction();
});
window.addEventListener('pointerup', () => {
  state.holding = false;
  releaseAction();
});
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (event.repeat) return;
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    state.holding = true;
    pressAction();
  } else if (key === 'arrowleft') { state.aimAngle = clamp(state.aimAngle - 0.09, -0.65, 0.65); updateAimPreview(); }
  else if (key === 'arrowright') { state.aimAngle = clamp(state.aimAngle + 0.09, -0.65, 0.65); updateAimPreview(); }
  else if (key === 'b') state.overlay = state.overlay === 'shop' ? null : 'shop';
  else if (key === 'l') state.overlay = state.overlay === 'log' ? null : 'log';
  else if (key === 'p' || key === 'escape') state.overlay = state.overlay ? null : 'pause';
  else if (key === 'm') addFloater(audio.toggleMute() ? '🔇 muted' : '🔊 sound on', 640, 160, '#ffffff', 28);
  else if (key === 'q' && state.phase === 'aim') cycleSpot(-1);
  else if (key === 'e' && state.phase === 'aim') cycleSpot(1);
  else if (['1', '2', '3', '4'].includes(key)) {
    if (state.overlay === 'shop' && key !== '4') buyUpgrade(['rod', 'reel', 'lantern'][Number(key) - 1]);
    else if (state.phase === 'aim') {
      state.baitIndex = Number(key) - 1;
      setPrompt(`${BAITS[state.baitIndex].icon} ${BAITS[state.baitIndex].name} — ${BAITS[state.baitIndex].note}`);
      updateAimPreview();
    }
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ') {
    state.holding = false;
    releaseAction();
  }
});

// ---- screenshot scenes: real game state, posed for the contact sheet ----
export function poseScreenshotScene(name) {
  state.phase = 'aim';
  state.day = 2;
  state.hour = 20.4;
  state.coins = 920;
  state.earnedToday = 512;
  state.quota = 460;
  state.caughtToday = 6;
  state.combo = 3;
  state.rodIndex = 1;
  state.reelIndex = 1;
  state.baitIndex = 3;
  state.orders = [
    { kind: 'species', speciesId: 'trout', label: '2× Trout', need: 2, got: 1, bonus: 110, done: false },
    { kind: 'rarity', minRarity: 2, label: '2× Rare+', need: 2, got: 2, bonus: 200, done: true },
    { kind: 'trophy', label: '1× Trophy', need: 1, got: 0, bonus: 240, done: false },
  ];
  state.ordersDoneToday = 1;
  state.rivalCoins = rivalTallyAt(state.hour, state.day, state.quota);
  state.speciesSeen = new Set(['perch', 'trout', 'koi', 'carp', 'pike', 'bluegill', 'tetra', 'aurora', 'chub']);
  state.bestBySpecies = { perch: 1.1, trout: 2.4, koi: 3.1, carp: 5.8, pike: 3.9, bluegill: 0.7, tetra: 0.6, aurora: 2.8, chub: 1.4 };
  state.log = [
    { species: speciesById('aurora'), kg: 2.80, price: 269 },
    { species: speciesById('koi'), kg: 3.10, price: 188 },
    { species: speciesById('trout'), kg: 2.40, price: 74 },
  ];
  state.lastSpecies = speciesById('aurora');
  state.bestToday = state.log[0];
  state.lifetimeCaught = 23;
  state.bestCatch = { species: speciesById('carp'), kg: 5.8, price: 220 };
  state.perfectToday = 3;
  state.festival = makeFestival(2);
  state.festival.heaviestKg = 5.8;
  state.festival.speciesToday = new Set(['perch', 'trout', 'koi', 'carp', 'aurora', 'chub']);
  state.festival.perfectHooks = 3;
  state.hunt = { clues: 2 };
  state.ambient.forEach((fish, i) => {
    fish.revealed = true;
    fish.x = 470 + i * 88;
    fish.depth = 0.12 + (i % 4) * 0.18;
    fish.size = 118 + (i % 3) * 26;
  });
  if (name === 'cover') {
    const species = speciesById('carp');
    state.phase = 'fight';
    state.fight = makeFight(species, 5.8, gearStats());
    state.fight.distance = 30;
    state.glowRing.x = 960;
    state.fight.tension = 67;
    state.fight.stamina = state.fight.maxStamina * 0.44;
    state.fight.telegraph = 0.4;
    state.fishLeap = 0.68;
    state.rodBend = 0.82;
    state.holding = true;
    setPrompt('HOLD to reel · RELEASE when it surges — keep tension in the sweet spot');
  } else if (name === 'cast') {
    state.phase = 'charging';
    state.castPower = 0.72;
    state.aimAngle = 0.1;
    state.glowRing.x = 880;
    updateAimPreview();
    state.aimLanding.x = state.glowRing.x;
    state.aimInGlow = true;
    state.rodBend = 0.55;
    setPrompt('Release to cast — land in the lantern glow for rare fish!');
  } else if (name === 'catch') {
    const species = speciesById('golden');
    state.phase = 'catch';
    state.lastCatch = { species, kg: 4.62, cm: 61, price: 1052, trophy: true, perfect: true, orderBonus: 240, duskRush: true, huntClues: 3, festivalNews: { huntLit: true } };
    state.hunt = { clues: 3 };
    state.speciesSeen.add('golden');
    setPrompt('Gilded Tench sold for 1052 🪙 — click to cast again');
  } else if (name === 'shop') {
    state.phase = 'aim';
    state.overlay = 'shop';
    state.unlockedSpots = ['dock', 'reeds'];
    state.spot = spotById('reeds');
    setPrompt('Spend the day’s earnings — gear changes the cast');
  } else if (name === 'title') {
    state.phase = 'title';
  } else if (name === 'log') {
    state.overlay = 'log';
  } else if (name === 'dayend' || name === 'haul') {
    state.phase = 'dayend';
    state.hour = 22;
    state.earnedToday = 512;
    state.perfectToday = 3;
    state.rivalCoins = rivalTallyAt(22, state.day, state.quota);
    state.rivalBeaten = state.earnedToday > state.rivalCoins;
    settleFestival(state.festival, 22, state.day);
    state.unlockedSpots = ['dock', 'reeds'];
    setPrompt('The lanterns go out — click for tomorrow');
  } else if (name === 'bite') {
    state.phase = 'bite';
    state.lure = { x: 860, y: SURFACE_Y };
    state.approach = { species: speciesById('trout'), kg: 2.4, x: 800, y: SURFACE_Y + 90, size: 110 };
    setPrompt('BITE! Click / SPACE to hook — fast for a PERFECT hook!');
  }
}

// ---- deterministic self-test (?selftest=1) ----
export function runSelfTest() {
  const gear = { castPower: 1, lineStrength: 1, reelSpeed: 1, dragControl: 1, staminaDrain: 1 };
  const testRng = makeSeededRandom(42);
  const alwaysReel = simulateFight(speciesById('pike'), 4.5, gear, () => true, testRng);
  const neverReel = simulateFight(speciesById('perch'), 1.0, gear, () => false, testRng);
  const smart = simulateFight(
    speciesById('trout'), 2.2, gear,
    (fight) => fight.tension < 62 && fight.surging <= 0 && fight.telegraph <= 0,
    testRng,
  );
  const smartBig = simulateFight(
    speciesById('carp'), 5.8, { ...gear, lineStrength: 1.3, reelSpeed: 1.15, dragControl: 1.35 },
    (fight) => fight.tension < 66 && fight.surging <= 0 && fight.telegraph <= 0,
    testRng,
  );
  const checks = {
    speciesCount: FISH_SPECIES.length,
    alwaysReelSnaps: alwaysReel.outcome === 'snapped',
    neverReelEscapes: neverReel.outcome === 'escaped',
    smartReelLands: smart.outcome === 'landed',
    smartBigFishLands: smartBig.outcome === 'landed',
    perfectHookWindow: judgeHookTiming(0.1, 0.9) === 'perfect',
    lateHookMisses: judgeHookTiming(1.2, 0.9) === 'late',
    castReachesGlow: castLanding(0, 0.72, gear).x > 700,
    spotsCount: FISHING_SPOTS.length,
    baitsCount: BAITS.length,
    orderCompletes: (() => {
      const orders = makeMarketOrders(makeSeededRandom(7), 2);
      const speciesOrder = orders[0];
      const target = speciesById(speciesOrder.speciesId);
      progressMarketOrders(orders, { species: target, trophy: false, perfect: false });
      const paid = progressMarketOrders(orders, { species: target, trophy: false, perfect: false });
      return paid.length === 1 && speciesOrder.done;
    })(),
    rivalPaceBeatable: rivalTallyAt(22, 2, 460) > 300 && rivalTallyAt(22, 2, 460) < 460 + 220,
    duskRushWindow: isDuskRush(20.5) && !isDuskRush(19.5) && !isDuskRush(21.5),
    festivalRibbonsPay: (() => {
      const festival = makeFestival(2);
      const hunt = makeLegendaryHunt();
      recordFestivalCatch(festival, hunt, { species: speciesById('carp'), kg: 5.8, perfect: true });
      recordFestivalCatch(festival, hunt, { species: speciesById('aurora'), kg: 2.8, perfect: true });
      recordFestivalCatch(festival, hunt, { species: speciesById('koi'), kg: 3.1, perfect: true });
      const settled = settleFestival(festival, 22, 2);
      return settled.ribbonsWon >= 2 && settled.purse === settled.ribbonsWon * 120;
    })(),
    huntCluesLight: (() => {
      const festival = makeFestival(1);
      const hunt = makeLegendaryHunt();
      for (const id of ['koi', 'carp', 'aurora']) {
        recordFestivalCatch(festival, hunt, { species: speciesById(id), kg: 2, perfect: false });
      }
      const lit = huntIsLit(hunt);
      const huntWeight = biteWeight(speciesById('leviathan'), {
        spotId: 'deep', baitId: 'spinner', hour: 21, weatherId: 'clear',
        inGlowRing: true, depthMatch: true, duskRush: true, legendaryHunt: true,
      });
      const plainWeight = biteWeight(speciesById('leviathan'), {
        spotId: 'deep', baitId: 'spinner', hour: 21, weatherId: 'clear',
        inGlowRing: true, depthMatch: true, duskRush: true, legendaryHunt: false,
      });
      return lit && huntWeight > plainWeight * 5;
    })(),
    festivalStandingsReadable: festivalStandings(makeFestival(1), 20, 1).ribbonsHeld === 0,
  };
  checks.pass = Object.values(checks).every((v) => v === true || (typeof v === 'number' && v >= 4));
  window.__selftest = checks;
  const el = document.getElementById('selftest');
  if (el) el.textContent = `SELFTEST ${checks.pass ? 'PASS' : 'FAIL'} ${JSON.stringify(checks)}`;
  console.log('SELFTEST', checks);
  return checks;
}

// Scripted evening (?autopilot=1): casts, hooks, fights smart, sells,
// buys an upgrade and reaches the day-end summary — the full loop proof.
export function runAutopilot() {
  startEvening(1);
  let attempts = 0;
  while (state.caughtToday < 2 && attempts < 8) {
    attempts++;
    beginCharge();
    state.castPower = 0.72;
    releaseCast();
    let guard = 0;
    while (state.phase !== 'bite' && state.phase !== 'aim' && guard++ < 60 * 30) updateGame(1 / 60);
    if (state.phase !== 'bite') continue;
    state.biteElapsed = 0.08;
    attemptHook();
    guard = 0;
    while (state.phase === 'fight' && guard++ < 60 * 60) {
      state.holding = state.fight.tension < 62 && state.fight.surging <= 0 && state.fight.telegraph <= 0;
      updateGame(1 / 60);
    }
    state.holding = false;
    if (state.phase === 'catch') {
      state.phase = 'aim';
      state.castPower = 0.62;
      updateAimPreview();
    }
  }
  state.coins += 400;
  const bought = buyUpgrade('reel');
  state.hour = 21.99;
  state.phase = 'aim';
  updateGame(1);
  const result = {
    attempts,
    caught: state.caughtToday,
    earned: state.earnedToday,
    species: [...state.speciesSeen],
    boughtReel: bought,
    ordersDone: state.ordersDoneToday,
    rivalCoins: state.rivalCoins,
    rivalBeaten: state.rivalBeaten,
    festivalRibbons: state.festival.ribbonsWon,
    festivalPurse: state.festival.pursePaid,
    huntClues: state.hunt.clues,
    reachedDayEnd: state.phase === 'dayend',
  };
  result.pass = result.caught >= 1 && result.boughtReel && result.reachedDayEnd;
  window.__autopilot = result;
  const el = document.getElementById('selftest');
  if (el) el.textContent = `AUTOPILOT ${result.pass ? 'PASS' : 'FAIL'} ${JSON.stringify(result)}`;
  console.log('AUTOPILOT', result);
  return result;
}

if (shotMode) poseScreenshotScene(shotMode);
if (params.get('selftest')) runSelfTest();
if (params.get('autopilot')) runAutopilot();
window.__lantern = { state, startEvening, beginCharge, releaseCast, attemptHook, buyUpgrade, cycleSpot, runSelfTest };

let lastStamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastStamp) / 1000);
  lastStamp = now;
  if (shotMode) {
    state.time += dt;
    for (const f of state.floaters) f.y -= 20 * dt;
  } else {
    updateGame(dt);
  }
  drawFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
