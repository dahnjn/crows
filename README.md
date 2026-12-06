# Crows

A classroom farm-defense game. You plant an 8×8 farm beside three rival farms run by the computer, set out scarecrows, robots, robot hawks and chickens, then watch a crow raid hit all four. Five rounds, each raid harder than the last. Whatever survives goes to market.

## Play

Open `index.html` in any modern browser. It is one self-contained file with no server, no accounts and no downloads, so it also works offline.

Once the repo is on GitHub Pages, anyone with the link can run their own game.

## How a round works

1. **Setup:** you plant and protect your farm with no clock, then press **I'm ready**. The three computer farms plant once you're ready, so you can look them over before the raid.
   - **Crops:** corn, berries, apples, pears and peanuts.
   - **Chickens:** paint coop tiles. Every 3 touching coop tiles hold one chicken, which lays an egg on each of its tiles.
   - **Protection:** small, medium and large scarecrows, and robots that walk a route you chart by dragging or tapping across tiles. The **Scare zones** button colours every tile from open to overlap. A single scarecrow is weak and gets weaker every round, while overlapping scarecrows protect far more, and more so every round. By rounds 4 and 5, overlap is essential.
   - **Robot hawks:** each farm can add hawks that guard only its own farm. Each strike clears birds off a wide patch, but wipes out the tile it hits and badly damages the eight around it, so piling on hawks costs you crops.
   - **Rivals:** Zuckerman's Farm plants a bit of everything with a robot on patrol. Manor Farm chases whatever crop paid best last round. Cold Comfort Farm grows fewer crops behind heavy, overlapping protection.
2. **Countdown:** a vintage film-leader countdown from 3 to 1.
3. **Raid:** crows, hooded crows and purple ravens descend on all four farms at once.
   - **Next wave:** before you plant, the side panel shows how many crows, hooded crows and ravens are coming.
   - **No favourites:** birds have no food preference. They go for the weakest, least protected tiles first, and eggs get eaten fastest.
   - **Smart birds:** birds weigh each tile's defences, warn each other when one is scared, and grow bolder as a raid drags on.
   - **Ravens:** never scared off and eat the most, but they hunt for weak spots and slow right down inside heavy, overlapping defences.
   - **King Crow:** joins from round 3. Lands on scarecrows one farm at a time, picking the one guarding the most crops, and takes its head off. A headless scarecrow scares nothing for the rest of the raid.
   - **Queen Crow:** joins from round 4. Lands on robots and pulls out their wiring, which stops them for the rest of the raid. In round 5 both come.
   - **Repairs:** heads and wiring are mended before the next round.
4. **Market:**
   - **Pot:** each crop has a pot of $100 × the round number, so $100 in round 1 up to $500 in round 5.
   - **Price:** the pot is divided by every piece of that crop harvested across all four farms, so crops your rivals didn't grow much of pay more.
   - **Revenue:** a farm earns its harvested pieces × the price of each crop.

| Round | Raid | Birds | Market pot per crop |
|---|---|---|---|
| 1 | Stragglers | 96 | $100 |
| 2 | Flock | 112 | $200 |
| 3 | Murder | 128 | $300 |
| 4 | Storm | 160 | $400 |
| 5 | Plague | 204 | $500 |

## Put it on GitHub Pages

1. Create a new repository and upload everything in this folder, keeping the `src` folder.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**. Pick `main` and `/ (root)`, then save.
4. After a minute the game is live at `https://<your-username>.github.io/<repo-name>/`.

## Change the game

The game is built from the small files in `src/`. Edit those, then rebuild `index.html`:

```
python3 src/build.py
```

| File | What it holds |
|---|---|
| `head.html` | Page layout and styles |
| `main1.js` | Crops, scarecrows, crow types, raid levels, market pot |
| `plotgen.js` | Random farm layouts: rocks, trees, ponds |
| `main1b.js` | Planting, chickens, scarecrow placement, sample plans |
| `cpu.js` | The three computer farms and how each one plans |
| `crowlogic.js` | How crows choose, fly, eat and get scared |
| `royals.js` | The King Crow and Queen Crow |
| `main2.js` | Raid flow, robot hawks, market scoring |
| `paint.js` | Watercolor terrain and the painted sky |
| `drawlib.js` | Crops, pumpkin scarecrows, chickens, crows, hawks, icons |
| `main3.js` | Drawing loop, countdown, side panel and controls |

Most tuning lives at the top of `main1.js`:
- **Crops:** pieces per tile and how much crows want each one (`appeal`).
- **Scarecrows:** reach and fear.
- **Raids:** flock size, crow mix and hunger for each of the five levels.
- **Market:** `MARKET`, the pot per crop each round.

## Later: four human teams

The code still supports four human teams taking turns. In `main1b.js`, set `game.cpu` to `[false,false,false,false]` and change the names in `TEAMNAMES`. Each team then gets its own setup turn and presses **I'm ready** to pass to the next.
