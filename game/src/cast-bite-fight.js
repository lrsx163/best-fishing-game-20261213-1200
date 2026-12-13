// The cast, the bite and the fight: pure rules with no drawing, so the
// headless self-test can prove a snap, an escape and a landing all happen.
// The heart of the game is reading the fish: hold to reel and tension
// climbs, ease off and the fish recovers — surge telegraphs say when.

import { clamp } from './seeded-random.js';

export const FIGHT_TUNING = {
  tensionRisePerSecond: 36,
  tensionFallPerSecond: 62,
  snapAt: 100,
  dangerAt: 78,
  slackEscapeSeconds: 2.6,
  reelInPerSecond: 15,
  fishPullPerSecond: 6.5,
  startDistance: 62,
  landDistance: 4,
};

export function castLanding(aimAngle, power, rod) {
  const reach = (0.25 + power * 0.75) * rod.castPower;
  const x = 300 + reach * 760 * Math.cos(aimAngle * 0.55);
  const depth = clamp(0.12 + power * 0.8 + aimAngle * 0.25, 0.08, 1);
  return { x: clamp(x, 360, 1180), depth };
}

export function depthMatchesSpot(depth, spot) {
  return depth >= spot.depthBand[0] && depth <= spot.depthBand[1];
}

export function makeFight(species, kg, gear) {
  return {
    species,
    kg,
    distance: FIGHT_TUNING.startDistance + Math.min(24, kg * 1.8),
    tension: 34,
    stamina: species.stamina * (0.7 + kg / species.maxKg),
    maxStamina: species.stamina * (0.7 + kg / species.maxKg),
    slackTime: 0,
    surgeTimer: 1.6,
    surging: 0,
    telegraph: 0,
    outcome: null,
    perfectHook: false,
  };
}

// One tick of the fight. reeling=true while the player holds; the fish
// cycles rest -> telegraph (fins flare, "!" ) -> surge, and reeling into a
// surge is how lines snap. Returns events for sound and splashes.
export function tickFight(fight, dt, reeling, gear, rng) {
  const events = [];
  if (fight.outcome) return events;
  fight.surgeTimer -= dt;
  if (fight.telegraph > 0) {
    fight.telegraph -= dt;
    if (fight.telegraph <= 0) {
      fight.surging = 0.85 + rng() * 0.5;
      events.push('surge');
    }
  } else if (fight.surging > 0) {
    fight.surging -= dt;
    if (fight.surging <= 0) fight.surgeTimer = 1.4 + rng() * 1.8;
  } else if (fight.surgeTimer <= 0) {
    fight.telegraph = 0.55;
    events.push('telegraph');
  }
  const surgeForce = fight.surging > 0 ? fight.species.surge : 0.35;
  const tired = fight.stamina <= 0 ? 0.45 : 1;
  if (reeling) {
    const rise = FIGHT_TUNING.tensionRisePerSecond * (0.55 + surgeForce) * tired;
    fight.tension += (rise / gear.lineStrength) * dt;
    const gain = FIGHT_TUNING.reelInPerSecond * gear.reelSpeed * (fight.surging > 0 ? 0.35 : 1);
    fight.distance -= gain * dt;
    fight.stamina -= 13 * gear.staminaDrain * (fight.tension > 45 ? 1.5 : 1) * dt;
    fight.slackTime = 0;
  } else {
    fight.tension -= FIGHT_TUNING.tensionFallPerSecond * gear.dragControl * dt;
    fight.distance += FIGHT_TUNING.fishPullPerSecond * surgeForce * tired * dt;
    fight.stamina += 4.5 * dt;
    if (fight.tension < 12) fight.slackTime += dt;
    else fight.slackTime = Math.max(0, fight.slackTime - dt * 2);
  }
  fight.tension = clamp(fight.tension, 0, 130);
  fight.stamina = clamp(fight.stamina, 0, fight.maxStamina);
  fight.distance = clamp(fight.distance, 0, 96);
  if (fight.tension >= FIGHT_TUNING.snapAt) {
    fight.outcome = 'snapped';
    events.push('snapped');
  } else if (fight.slackTime >= FIGHT_TUNING.slackEscapeSeconds || fight.distance >= 96) {
    fight.outcome = 'escaped';
    events.push('escaped');
  } else if (fight.distance <= FIGHT_TUNING.landDistance) {
    fight.outcome = 'landed';
    events.push('landed');
  }
  return events;
}

export function tensionZone(tension) {
  if (tension >= FIGHT_TUNING.dangerAt) return 'danger';
  if (tension >= 42) return 'sweet';
  if (tension >= 14) return 'soft';
  return 'slack';
}

// Bite timing: nibbles telegraph, then a short strike window. Hooking in
// the first third is a PERFECT hook (combo + stamina cut); late is a miss.
export function judgeHookTiming(secondsIntoWindow, windowSeconds) {
  if (secondsIntoWindow < 0) return 'early';
  if (secondsIntoWindow > windowSeconds) return 'late';
  if (secondsIntoWindow <= windowSeconds * 0.38) return 'perfect';
  return 'hooked';
}

export function simulateFight(species, kg, gear, strategy, rng) {
  const fight = makeFight(species, kg, gear);
  let ticks = 0;
  while (!fight.outcome && ticks < 60 * 90) {
    const reeling = strategy(fight, ticks / 60);
    tickFight(fight, 1 / 60, reeling, gear, rng);
    ticks++;
  }
  return { outcome: fight.outcome, seconds: ticks / 60, tension: Math.round(fight.tension) };
}
