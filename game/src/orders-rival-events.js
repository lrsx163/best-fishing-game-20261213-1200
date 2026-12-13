// Market orders, the rival angler, and the Dusk Rush: three reasons to
// fish with a plan instead of mashing casts. Orders pay bonuses for the
// right species, a trophy, or perfect hooks; Mako the rival tallies coins
// on the far shore all evening and beating him pays a purse; and from
// 20:00 to 21:00 the Dusk Rush doubles rare-fish curiosity and lifts
// every price by a quarter. Pure rules, no drawing, so the self-test can
// prove an order completes and the rival pace is beatable.

import { FISH_SPECIES, speciesById } from './fish-species.js';

export const RIVAL_NAME = 'Mako the Rival';
export const RIVAL_PURSE = 150;
export const DUSK_RUSH = { startHour: 20, endHour: 21, priceBonus: 0.25 };

export function isDuskRush(hour) {
  return hour >= DUSK_RUSH.startHour && hour < DUSK_RUSH.endHour;
}

// Three orders a day, rolled from the evening seed: one named species the
// buyer wants twice, one rarity hunt, and one showpiece (trophy or a run
// of perfect hooks). Labels are short enough for the HUD panel.
export function makeMarketOrders(rng, day) {
  const commons = FISH_SPECIES.filter((fish) => fish.rarity <= 1);
  const wanted = commons[Math.floor(rng() * commons.length)];
  const orders = [
    {
      kind: 'species',
      speciesId: wanted.id,
      label: `2× ${wanted.name.split(' ').slice(-1)[0]}`,
      need: 2,
      got: 0,
      bonus: 90 + day * 20,
      done: false,
    },
    {
      kind: 'rarity',
      minRarity: 2,
      label: '2× Rare+',
      need: 2,
      got: 0,
      bonus: 140 + day * 30,
      done: false,
    },
    rng() < 0.5
      ? { kind: 'trophy', label: '1× Trophy', need: 1, got: 0, bonus: 180 + day * 30, done: false }
      : { kind: 'perfect', label: '2× Perfect', need: 2, got: 0, bonus: 120 + day * 25, done: false },
  ];
  return orders;
}

export function orderMatchesCatch(order, catchInfo) {
  if (order.kind === 'species') return catchInfo.species.id === order.speciesId;
  if (order.kind === 'rarity') return catchInfo.species.rarity >= order.minRarity;
  if (order.kind === 'trophy') return Boolean(catchInfo.trophy);
  if (order.kind === 'perfect') return Boolean(catchInfo.perfect);
  return false;
}

// Feed one landed catch into the order book; returns the bonuses paid by
// orders this catch completed (usually zero, sometimes a payday).
export function progressMarketOrders(orders, catchInfo) {
  const paid = [];
  for (const order of orders) {
    if (order.done || !orderMatchesCatch(order, catchInfo)) continue;
    order.got = Math.min(order.need, order.got + 1);
    if (order.got >= order.need) {
      order.done = true;
      paid.push(order);
    }
  }
  return paid;
}

export function orderSpeciesIcon(order) {
  return order.kind === 'species' ? speciesById(order.speciesId) : null;
}

// Mako fishes the far shore at a steady, readable pace: his tally is a
// pure function of the clock, so the race is always legible in the HUD
// and a good evening (goal pace plus an order) beats him.
export function rivalPacePerHour(day, quota) {
  return Math.round((quota * 0.92) / 5) + (day - 1) * 6;
}

export function rivalTallyAt(hour, day, quota) {
  const fished = Math.max(0, Math.min(5, hour - 17));
  // Mako surges in the last hour, like everyone else at dusk.
  const surge = fished > 4 ? (fished - 4) * 0.35 : 0;
  return Math.round(rivalPacePerHour(day, quota) * (fished + surge));
}

export function rivalVerdict(earnedToday, hour, day, quota) {
  const rival = rivalTallyAt(hour, day, quota);
  if (earnedToday > rival) return { rival, ahead: true, margin: earnedToday - rival };
  return { rival, ahead: false, margin: rival - earnedToday };
}
