# Crows

A classroom farm-defense game. You plant an 8×8 farm beside three rival farms run by the computer, set out scarecrows, robots, robot hawks and chickens, then watch a crow raid hit all four. Five rounds, each raid harder than the last. Whatever survives goes to market.

## Play

Open `index.html` in any modern browser. It is one self-contained file with no server, no accounts and no downloads, so it also works offline.

Once the repo is on GitHub Pages, anyone with the link can run their own game.

## Play online with teams

`live.html` is the class version: up to four teams, each planting its own farm on its own device, all at the same time and against the clock.

1. **Gamemaster:** open `live.html` on the screen the class can see, usually the projector. This screen runs the game, so keep it open until the end.
2. **Teams:** each team scans its QR code or opens its link. Several devices can join the same team, and they all see the same farm.
3. **Names and seats:** teams type their farm's name. Switch any seat to **Computer plays** to fill it with a computer farm. A seat nobody joins is planted by the computer when planning ends.
4. **Planning:** press **Start game**. Every team plans at once while the clock runs, 3 minutes by default (1, 2, 3 or 5 minutes, or no clock). Planning ends when time runs out, when every team presses **We're ready**, or when you press **End planning**.
5. **Raid:** once you press **Release crows**, the countdown and the raid play on the big screen and on every team's device.
6. **Raid map:** after each raid, every screen shows where birds ate (red) and where they were scared off (blue). The gamemaster presses **See the scores**.
7. **Market:** a pop-up bounces through each crop in turn, cheapest first, moving on every few seconds (press back to step through by hand): the round's pot, how many pieces were harvested, the price each, and how much of it every farm had. The gamemaster presses **See the scores** again to move on.
8. **Scores:** results show on every screen. The gamemaster starts the next round.

Good to know:
- **No accounts:** the screens connect straight to each other. The free PeerJS service only introduces them.
- **School networks:** some networks block that kind of connection. The team screens then say they lost the connection and keep trying. A phone hotspot is the quickest way round it.
- **Reloading:** a team device can reload and rejoin. If the gamemaster's screen reloads, the room and the team links stay the same, but the game starts again from the lobby.
- **New room:** gives every team a fresh link and QR code, which stops old links from working.
- **Testing on one computer:** add `?local=1` to the address, then open the team links in other tabs of the same browser.

## How a round works

1. **Setup:** you plant and protect your farm with no clock, then press **I'm ready**. The three computer farms plant once you're ready, so you can look them over before the raid.
   - **Crops:** corn, berries, apples, pears and peanuts.
   - **Chickens:** paint coop tiles. Every 3 touching coop tiles hold one chicken, which lays an egg on each of its tiles.
   - **Protection:** small, medium and large scarecrows, and robots that walk a route you chart by dragging or tapping across tiles. A medium scarecrow can stand sideways or upright: pick one under **Protect** (or press R), and tap a placed one to turn it. Drag any placed scarecrow or robot to move it, and drag the round handle at the end of a robot's walk to add or cut tiles. Each scarecrow's pumpkin head swivels to watch the nearest crow on the crops, and it only scares birds inside its cone of vision, so birds behind it are safe until the head comes round. Heads turn slowly, small ones fastest and large ones slowest. Robots sense all the way round. The **Scare zones** button colours every tile a scarecrow can turn to see, from open to overlap. A single scarecrow is weak and gets weaker every round, while overlapping scarecrows protect far more, and more so every round. By rounds 4 and 5, overlap is essential.
   - **Robot hawks:** each farm can add hawks that guard only its own farm. Each strike clears birds off a wide patch, but wipes out the tile it hits and badly damages the eight around it, so piling on hawks costs you crops.
   - **Rivals:** Zuckerman's Farm plants a bit of everything with a robot on patrol. Manor Farm chases whatever crop paid best last round. Cold Comfort Farm grows fewer crops behind heavy, overlapping protection.
2. **Countdown:** a vintage film-leader countdown from 3 to 1.
3. **Raid:** crows, hooded crows and purple ravens descend on all four farms at once.
   - **Next wave:** before you plant, the side panel shows how many crows, hooded crows and ravens are coming.
   - **No favourites:** birds have no food preference. They go for the weakest, least protected tiles first, and eggs get eaten fastest.
   - **Smart birds:** birds weigh each tile's defences, warn each other when one is scared, and grow bolder as a raid drags on.
   - **Ravens:** never scared off and eat the most, but they hunt for weak spots and slow right down inside heavy, overlapping defences.
   - **King Crow:** joins from round 3. Lands on scarecrows one farm at a time, picking the one guarding the most crops, and takes its head off. A headless scarecrow scares nothing for the rest of the raid.
   - **Queen Crow:** joins from round 4. Lands on robots and pulls out their wiring, which stops them for the rest of the raid. On a farm with no working robots, she eats the eggs first, then the best crop left. In round 5 both come.
   - **Repairs:** heads and wiring are mended before the next round.
4. **Market:**
   - **Pot:** each crop has a pot of $100 × the round number, so $100 in round 1 up to $500 in round 5.
   - **Price:** the pot is divided by every piece of that crop harvested across all four farms, so crops your rivals didn't grow much of pay more.
   - **Revenue:** a farm earns its harvested pieces × the price of each crop.
   - **Leaderboard:** the side panel ranks farms by total money. After round 5, the final standings also show the most valuable crop in each round (the highest price per piece) and over the whole game (everything paid for a crop divided by every piece of it sold).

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

The game is built from the small files in `src/`. Edit those, then rebuild `index.html` and `live.html`:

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
| `live.js` | The online class version: room, team links, shared clock, syncing farms and raids |
| `vendor/` | PeerJS and qrcode-generator, both MIT licensed |
| `assets/` | Countdown film clips, one per round (optional) |

Most tuning lives at the top of `main1.js`:
- **Crops:** pieces per tile and how much crows want each one (`appeal`).
- **Scarecrows:** reach and fear.
- **Raids:** flock size, crow mix and hunger for each of the five levels.
- **Market:** `MARKET`, the pot per crop each round.
