# Sundial Hollow

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/skyleradi/sundial-hollow/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/skyleradi/sundial-hollow/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An entry for [make.fun's best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200), made by [@skyleradi](https://make.fun/u/skyleradi).


A small gardening life for the browser: four beds, six tools, four seasons, a paddock
with two hens and a cow, a pond that refills overnight, and a neighbour who walks the
path. Everything you see is drawn at run time from paths and gradients, so the whole
game is text — there is not one image file in it.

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

## The paddock and the pond

The garden is only half the income. In the paddock, **Pip** and **Clover** the hens and
**Buttercup** the cow each give one thing a day — but only if you **fed** them the night
before, and only if you remember to **collect** it. Feed costs three energy and leaves
an egg or a pail of milk in the straw by morning; a second visit to the same animal in
one day does nothing but warm it to you. Hearts go up when you feed, collect or simply
**pet** an animal, and an animal at eight hearts or more starts leaving a second egg.

The **pond** holds four to six fish a day and empties as you cast, then fills again
overnight. Fishing costs five energy and the day decides what bites — mostly carp,
sometimes a trout, rarely a silver eel. **Maren** walks the path by the pond: a word at
the fence once a day, or a gift out of the crate, and she remembers it in hearts.

| Good | From | Sells for |
| --- | --- | --- |
| Egg | hens, when fed | 34 |
| Milk | the cow, when fed | 88 |
| Mud carp | the pond | 38 |
| Speckled trout | the pond | 64 |
| Silver eel | the pond | 120 |

Eggs, milk and fish go in the same crate as the crops and the stall buys them at the
same fair-day bonus, so a paddock run and a pond run are real alternatives to another
bed of Ambergourd.

## Grades: what a good night is worth

Every harvest carries a grade, and the crate keeps each grade in its own bin, so a
prize root is never averaged away by a handful of plain ones.

| Grade | Worth | Earned by |
| --- | --- | --- |
| plain | ×1.00 | a crop that missed a night and never saw compost, or anything fished |
| fine | ×1.35 | a square that drank on every night it grew |
| prime | ×1.80 | a composted square that missed a night |
| prize | ×2.40 | every night watered **and** compost in the square |

The stall and the board both pay the grade, so watering a square you mean to sell is
not a chore — it is the difference between 52 and 70 marks on every Glowmoss. Eggs,
milk and fish are graded by the animal instead: three hearts is fine, six is prime,
nine is prize. Compost is what buys the top of the table: one sack (45 marks) turns a
square's harvest from fine to prize, which is the whole reason the sack exists.

With the **sickle** in hand a small bead hangs over every ripe plant — clay, leaf,
amber, rose — so the grade is read off the bed before the cut, not after it.

## The kitchen

Click **Kitchen** in the purse, or press `K`. Each dish pays for the grades that went
into it and the pane quotes today's crate, so the meal's worth is on the row before
you spend the roots.

| Dish | Needs | Pays | Heat |
| --- | --- | --- | --- |
| Hollow broth | 2 crops + 1 egg | 1.7× the ingredients | 6 |
| Marrow pie | 3 Marrowwort + 1 milk | 1.75× | 6 |
| Market feast | 1 **prize** crop (composted, every night watered) + 1 fish + 1 milk | 2.6× | 8 |

Cooking is all or nothing: a short crate changes nothing at all. Meals sit in the
pantry at the worth they were made at, and dish notes on the board want them by name.

## Market days, standing, and going down

Every seventh day is a **market day**: one good is shouted for at 2.2× and one is
glutted at 0.75×, and the line under the calendar names both from the morning. Sell
into the shout, not against it.

**Standing** (0–20) is what the hollow thinks of you. It starts at 4, rises one for a
night with every planted square watered and one for every note you fill, and falls one
for every note you let pass. At 6 the kitchen starts taking dish notes, at 10 the board
asks for fine grades, and at 14 the smith will sell you the third tier of tools —
before that he keeps his good steel for folk he knows.

Run out of energy mid-day and it is not a refusal: you **go down on the path**, lose up
to 60 marks, wake with half a day, and the night that follows counts for nothing — no
growth, no grade. Sleep before the bar empties.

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

## The board, the smith, and the compost

The card by your left elbow is the hollow's **board**. Three notes stand on it at any
time: somebody wants a number of a named crop or good — Marrowwort, Sunbell, eggs, milk,
a trout — before a day that is printed on the note, and pays half as much again as the
stall would. Click a note to deliver from the crate; the note is torn off and a fresh one
takes its place the same morning. A note left past its day is struck out and costs you
standing, so read the board before you plant, not after. Once your standing is worth
something the notes get harder and pay better: a **fine** note wants grade-one goods or
better, and a **dish** note wants a meal out of the pantry, not the crate.

Under the notes sit the **smith's few improvements**, bought with marks:

| What | Level 2 | Level 3 |
| --- | --- | --- |
| Watering can | two squares per pour | the whole row |
| Hoe | two squares broken | the whole row |
| Sickle | two squares cut | the whole row |

The third tier is not for sale until your standing is 14.

A row-wide sickle is how a four-square bed gets cut for three energy instead of twelve,
and a row-wide can is how a dry morning stops eating the whole day. The **compost** is
the other half of that economy: 45 marks a sack, worked into a tilled square with the
sack tool (`7`), and the crop on that square grows twice as fast and yields one more at
harvest. Compost is spent when the square is cut, so put it where the crop is expensive.

The almanac prints the next three skies under the date. The forecast is not decoration:
it is the same roll the night will use, so a stretch of rain is three days you need not
carry the can for, and a clear run is three days the beds will be thirsty.

## Controls

`1`–`7` pick a tool (`1` hoe, `2` can, `3` seed, `4` sickle, `5` crate, `6` rod, `7`
compost sack), `K` opens the kitchen, click a
square to use it, click the **well** to fill the can, the **stall** to sell the crate,
the **paddock** to feed, collect from or pet an animal, the **pond** to cast, and
**Maren** to talk. `N` sleeps, `F` fishes without moving the mouse, `T` talks, `R`
refills, `Esc` closes a panel. The pointer hovers a square and the gardener steps up to
it with the chosen tool in hand.

## Screenshots

`screenshots/cover.jpg`, `grade.jpg`, `kitchen.jpg` and `paddock.jpg` are real renders of
this build, taken from the staged mornings in `game/js/shots.js` (`?shot=cover`,
`?shot=grade`, `?shot=kitchen`, `?shot=paddock`) — the scenes are built by playing the
game's own verbs, not posed by hand. One shot per system, and no two share a camera: the
whole hollow on a spring morning, a winter close-up of the beds with the grade beads, the
kitchen sheet open on an autumn evening, and the paddock with the herd at ten hearts.

## Handing in

`main.ts` copies `game/` and `screenshots/` beside itself into the output directory
and writes `dossier.json` with the vendored `make.fun` library. Run it with Node 22:

```
node main.ts
```
