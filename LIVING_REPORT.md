# Hearth · Living World preview

**An Unseen Interactive game**
Build a world while you build your life.

![Pine ridge and a ship bound for Fern Key](docs/living/ridge.jpg)

[Mac preview](builds/Hearth-Living-Mac.zip?raw=true) · [Test output](docs/living/verification.txt) · [185-item tracker](docs/Backlog.csv) · [Original playtest checks](docs/Playtest_Checks.csv)

## Play a route

Start Willowbend to keep a town with ten residents. For a short visit, use Tours instead. To start from scratch, light the first fire and name the village. Studio replenishes building supplies every 30 ticks. Merchant asks for all four island orders and has no deadline.

1. Open Economy → Fern Key. Study Town charter and build a harbor for 55 wood and 35 stone. A builder must finish it. A market must have completed a sale.
2. Keep four bread and room for fourteen coins. A full storehouse can prevent a departure. Build or upgrade storage if the dock reports a shortage.
3. Send the boat. Cargo swaps on tick 42 and arrives on tick 84. Subsequent orders need planks, books and bricks. Automatic trading retries once per minute of game time.
4. Look in Journal → Historic maps. Replay the founding map and up to 48 recent daily snapshots. Every 12 days the yearbook records population, buildings, deliveries and crossings. It retains twelve annual entries.
5. In Focus → Project landmarks, choose a design, name and goal. Save 45 wood and 20 stone. Builders can finish alone. Auto spark contributes 15 work on completion of a focus session. A share copy strips project notes, tasks, timers and sessions. Town and building names remain visible.

## What changed

| Checkpoint | Result |
| --- | --- |
| e1a2d0f | Seven industries, construction supplies, brick paths, book research, furniture and power |
| 278cc92 | Resident schedules, shared activities, teaching, memories, letters and pets |
| 2c25174 | Animated water, cliff and seasonal details, working buildings and local sound |
| b8c0f63 | Projects, share copies, placement previews, compact modes and camera return |
| f4a7322 | Fern Key, cargo, Garden age trade requirement, map history, regions, museum and play styles |

## Verification

Run ./verify.command from the repository on an Apple silicon Mac with Swift and Python 3. The tests exercise simulation, JavaScriptCore rendering with a mock canvas, and interface actions. Run python3 preview.py and launch HearthQA.app for isolated WebKit captures. QA uses staged town inventory and technologies for visual comparisons. The journey test instead pays for construction from a new camp. The four-recipe fixture supplies materials to isolate exchanges. Its separate ordinary Willowbend run uses starting stock.

- Six seeds ran ten days each with a save and reload every day. The older ten-column ledger also round-tripped after migration.
- One ten-day observation recorded 561 deliveries, zero empty or partial deliveries, and zero illegal moves across 16,464 movements. The resident test saw 24 different visits, 27 letters and six residents with teachers.
- A fresh settlement reached Garden age and 100 people. Willowbend began its harbor at tick 1,307, departed at 1,380 and returned at 1,464.
- The projection checks sampled three towns and 540 selection attempts. The native host recorded pass-through and recovery. Screenshot review caught misaligned history markers, fixed in the [second capture](docs/living/history.jpg).
- The mixer test checks gain values with a simulated audio graph. It does not measure listening quality.

[Studio](docs/living/studio.jpg) · [Menu](docs/living/title.jpg) · [Kile](docs/living/camp.jpg) · [Rain](docs/living/rain.jpg) · [Sunset](docs/living/sunset.jpg) · [Winter](docs/living/winter.jpg) · [Port](docs/living/harbor.jpg) · [Project](docs/living/project.jpg) · [Museum](docs/living/museum.jpg) · [Island](docs/living/island.jpg) · [Strip](docs/living/strip.jpg) · [Tiny](docs/living/tiny.jpg) · [Postcard](docs/living/postcard.jpg)

## Release limits

This is a development preview. The tracker records 20 verified items, 2 implemented awaiting verification, 111 partial and 52 deferred. These counts describe individual requests, not a percentage of engineering effort. Original checklist results remain dated to their original checkpoint.

The biggest remaining simulation issue is the central warehouse. A worker still returns there between most shops. Fern Key runs a bounded inventory with periodic replenishment and consumption, without its own full population. Regions share a grid. Crowd spacing is cosmetic. The museum lists collections and the yearbook is a summary. Family trees, full directional action animation, personalized weekly illustrations, bespoke era monuments, adaptive scoring, and richer building interiors remain open.

Native acceptance still needs real first-time players, longer power and memory runs, monitor and fullscreen transitions, Windows validation and distribution signing. The 267-entry reference index is preserved. Individual links and footage have only been sampled.
