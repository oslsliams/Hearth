## Living World · Build 35

[Build 35 results](docs/living/verification.txt) include reserve checks, six world seeds, save migration, mid-trip reloads, a real trade gate and project privacy. The original checklist remains historical.

# Foundations regression ledger

Baseline bc16f72 and runtime c548ef6 on the same Mac. See [raw output](docs/verification.txt). One simulation day is 600 ticks. At normal speed a tick is one second. Tests advance the engine directly.

| Check | 3.0 | 3.1 |
|---|---|---|
| Willowbend seed 1792, days 3 through 10 | 909 empty, 307 partial, 383 full loaded returns | 0 empty, 0 partial, 526 full returns carrying 1,509 units |
| Favorite company | Nine others preferred Rowan | Seven distinct favorite IDs in the ten-person fixture. Reversing the supper pool preserves its per-ID graph |
| Repeated friendship announcements | 60 messages for 39 pairs | 44 distinct pairs in 44 messages |
| Stair use | 69 of 110 elevation changes away from stairs in initial 180 ticks | 0 illegal out of 1,468 crossings in 6,000 ticks with three declared connectors |
| Strip | 558 / 860 wrong directions in Willowbend. Only 11 / 26 Highgarden buildings | 0 / 907 Willowbend, 0 / 617 Orchard, 0 / 1,784 Highgarden. All 26 across pages |
| Selection | Sleeping Rowan selected | Sleepers absent. All 540 sampled visible centers selected correctly |
| Progress | Seven people, no trade or planks, Garden age at tick 2,170 | Same shortcut stalls at Humanism. Paid journey reaches 100 residents and 32 connected lots |

The two day-3-to-10 baseline runs combined yielded 3,198 returns and 1,818 empty credits. The new simulation has different routes, workloads, productivity and leisure. Gross trip counts are not equivalent throughput. The occupancy and direction tests inspect JavaScript drawing inputs. They do not certify every pixel or animation frame.

- foundations.test.js instruments credits, checks conservation after every tick, tests cancellation, capacity, era shells, locks and permutation, then applies twelve seeded sequences of 1,500 ticks with demolition, construction, job changes, cancellation and serialization.
- living.test.js follows flour and bread, checks sleep and deterministic mid-haul restore. journey.js pays for progression and verifies loaded routes across the expanded layout.
- tests.js replaces the old trip-every-minute check with route bounds and expiration of every sampled order within 60 ticks. Idle people and sleepers may legitimately complete no deliveries. journey.js still checks participation or leisure.
- draw.js and interface.test.js exercise mock DOM and storage. projection.test.js loads both historical samples and rotates streets. Native captures are separate evidence. No human study or overnight wall-clock run was performed.
