# best-fishing-game-20261213-1200

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/lrsx163/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/lrsx163/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

🏮 **LANTERN TIDE** — fish the aurora dusk on Lantern Lake during the
Moonfall Festival. Cast into the drifting lantern-glow ring where rare
fish gather, watch a shadow cruise to your bobber, hook on the BITE,
then read the fish: hold to reel, ease off when it surges, and keep line
tension in the sweet spot — too much snaps the line, too slack and it
escapes. Eighteen species across five spots (Lantern Dock, Reed Hollow,
Foam Falls, The Deep Bowl, Moonfall Cove), four baits, weather/depth/hour
that bend the bite odds, daily market orders, a rival angler (Mako)
tallying coins on the far shore, a 20:00 Dusk Rush (rare fish ×2, prices
+25%), festival ribbons for heaviest fish / most species / perfect hooks
against Mako and Wren, Leviathan clues from rare catches that light a
legendary hunt, a dockside shop (rods, reels, bigger lanterns), a
collection log and trophy wall, perfect-hook combos, trophy fish, and a
day goal to beat before the lanterns go out at 22:00.

## How to play

- **Aim** with the mouse (or ←/→), **hold + release** to cast — the dotted
  arc previews the landing; the glow ring boosts rare-fish odds.
- **Wait** for the approaching shadow; nibbles telegraph the bite.
- **Hook** with click / SPACE the instant it bites (fast = PERFECT HOOK).
- **Fight**: HOLD to reel, RELEASE on the surge warning. Tension meter
  zones: SLACK → SOFT → SWEET SPOT → SNAP.
- **Bait** 1/2/3/4 (worm / moth fly / copper spinner / glow grub),
  **spots** Q/E, **shop** B, **collection log** L, **pause** P, **mute** M.
- Each evening runs 17:00–22:00 (about five minutes). Beat the day goal,
  fill the three market orders, out-earn Mako for his purse, hold the
  festival ribbons (heaviest / most species / perfect hooks, 120 🪙 each),
  collect three Leviathan clues to light the legendary hunt, spend
  earnings on gear, unlock deeper spots, chase the Dusk Leviathan.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network: plain ES modules under `game/`, all art drawn on
canvas, all sound synthesised with WebAudio. `?seed=7` replays an evening,
`?selftest=1` runs the deterministic fight/festival tests, `?autopilot=1`
plays a scripted evening to the haul summary, `?shot=cover|cast|catch|haul`
poses the screenshot scenes. Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Source layout

- `game/src/fish-species.js` — 18 species, bite-odds model, size/price rolls
- `game/src/spots-weather-gear.js` — 5 spots, weather, 4 baits, shop tiers
- `game/src/cast-bite-fight.js` — pure cast/bite/tension-fight rules
- `game/src/orders-rival-events.js` — market orders, rival race, Dusk Rush
- `game/src/festival-trophy-hunt.js` — Moonfall Festival ribbons, Leviathan hunt
- `game/src/render-lake.js` — aurora lake, fish, angler, HUD, trophy-wall haul
- `game/src/main-game.js` — evening state machine, input, screenshot scenes
- `game/src/audio-synth.js` — WebAudio plops, reel ratchet, tension creak
- `game/src/seeded-random.js` — seeded RNG for reproducible evenings

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
