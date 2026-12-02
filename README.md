# Sundial Hollow

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/skyleradi/sundial-hollow/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/skyleradi/sundial-hollow/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An entry for [make.fun's best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200), made by [@skyleradi](https://make.fun/u/skyleradi).


A small gardening life for the browser: four beds, five tools, four seasons and a
calendar that never stops turning. Everything you see is drawn at run time from
paths and gradients, so the whole game is text — there is not one image file in it.

Open `game/index.html` from a local server (the modules are ES modules, so `file://`
will not do):

```
node serve.ts --port 8477     # then open http://127.0.0.1:8477/
```

## How a season goes

- **Till** a square with the hoe, **sow** a seed from the pouch, **water** it, and
  **sleep** to let the night pass. A crop only advances on a day it drank.
- **Rain** waters every bed for you. **Clear** days dry the soil, so a bed left
  thirsty for two days stalls the plant inside it.
- **Harvest** a ripe plant with the sickle; the crate fills, and the stall by the
  fence buys the lot at the season's price.
- Seeds cost marks; marks come from harvests. The purses closes the loop, so the
  only way to grow the garden is to sell what it gives you.

## The catalogue

| Season | Crop | Days | Seed | Sells for |
| --- | --- | --- | --- | --- |
| Spring | Dewpea | 3 | 12 | 34 |
| Spring | Sunbell | 4 | 20 | 56 |
| Spring | Marrowwort | 5 | 30 | 84 |
| Summer | Emberroot | 4 | 26 | 78 |
| Summer | Brazzleberry | 6 | 44 | 132 |
| Summer | Thistlecorn | 7 | 58 | 186 |
| Autumn | Glowmoss | 3 | 18 | 52 |
| Autumn | Rimewheat | 5 | 34 | 104 |
| Autumn | Ambergourd | 8 | 70 | 240 |
| Winter | Ironkale | 6 | 52 | 160 |
| Winter | Frostbell | 9 | 92 | 300 |
| Winter | Hearthberry | 11 | 110 | 360 |

Slow crops pay more per square, but they hold a bed for a whole season; quick ones
keep the crate moving. That trade is the game.

## Controls

`1`–`5` pick a tool, click a square to use it, click the **well** to fill the can,
click the **stall** to sell the crate, `N` to sleep, `R` to refill, `Esc` to close a
panel. The pointer hovers a square and the gardener steps up to it with the chosen
tool in hand.

## Screenshots

`shots/` in the kit's terms — `screenshots/cover.jpg`, `water.jpg`, `harvest.jpg`,
`dusk.jpg` — are real renders of this build, taken from the four staged mornings in
`game/js/shots.js` (`?shot=cover`, `?shot=water`, `?shot=harvest`, `?shot=dusk`).

## Handing in

`main.ts` copies `game/` and `screenshots/` beside itself into the output directory
and writes `dossier.json` with the vendored `make.fun` library. Run it with Node 22:

```
node main.ts
```
