# 🏮 Lanternwater Ledger

![bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/mietrea519-cyber/best-fishing-game-entry/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/mietrea519-cyber/best-fishing-game-entry/reward.svg)

A dusk fishing game built for the [make.fun best fishing game bounty](https://make.fun/c/best-fishing-game-20261213-1200).

Fish one evening at a time on Lanternwater: hold and release to cast into the
Shallows, Open Water or The Deep; strike when the bobber plunges; then fight
the fish on a tension meter — reel while it rests, ease off when it surges, or
the line snaps. Every catch is written into the ledger with its weight and
worth. Sell the basket at the dockside shop and reinvest in a better rod,
lure and bait before dark, chasing the day's 320-coin goal.

- **10 invented species** from Pebble Minnow to The Lantern King, who only
  rises in deep water at dusk — rarity, weight, trophy catches and value.
- **3 fishing spots** (Lantern Dock, Reed Narrows, Sunken Chapel) and
  **3 depth zones**, each bending the odds differently.
- **Day cycle** 16:30 → 20:30 with sinking sun, stars, fireflies and rain
  that stirs the deep fish.
- **Shop** with rod / lure / bait upgrade tracks, a **catch log** with best
  catch and species collection, and synthesized WebAudio (cast, splash,
  reel clicks, catch jingle) — no assets, no network, plain canvas.
- Keyboard + mouse (or touch): hold/release to cast, click/SPACE to hook,
  hold to reel, `L` logbook, `B` shop, `1–3` spot, `M` mute.

Open `game/index.html` in a desktop browser to play offline. The entry
program is `main.ts` (Node 22): it copies `game/` and `screenshots/` to the
output directory and writes `dossier.json`.

## Screenshots

![Mid-fight with an Aurora Pike](screenshots/1-cover.jpg)
![Waiting on the bobber in The Deep](screenshots/2-cast.jpg)
![The catch log](screenshots/3-log.jpg)
![The dockside shop](screenshots/4-shop.jpg)
