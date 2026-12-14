## Living World · Build 35

The [recorded run](docs/living/verification.txt) took 30, 108, 197 and 548 ms for 1,800 ticks at 10, 30, 50 and 100 people respectively. A separate 21,600-tick run at 30 people took 1,405 ms. Real frame pacing, energy impact and idle memory need separate measurement.

## Build 31 · Apple silicon

JavaScriptCore simulation only, single run from docs/verification.txt. Advancing 1,800 ticks took 23 ms at 10 residents, 89 ms at 30, 166 ms at 50 and 451 ms at 100. A separate 21,600-tick run at 30 residents took 1,104 ms. These are accelerated CPU timings. They exclude drawing, display refresh, storage and actual idle power. The worst offline advance remains synchronous. Test responsiveness before raising the catch-up cap.

# JavaScriptCore benchmark

Apple silicon • wall time in milliseconds • one representative run per entry

| Scenario | Alpha | Hearth 2 alpha |
|---|---:|---:|
| 21,600 ticks with 30 residents | 4310 | 1158 |
| 1,800 ticks with 10 residents | — | 24 |
| 1,800 ticks with 30 residents | — | 72 |
| 1,800 ticks with 50 residents | — | 140 |
| 1,800 ticks with 100 residents | — | 341 |

tests.js uses a filled map. journey.js holds the census steady for each timed interval and restores the progression checkpoint afterward. Different town layouts and history make the two 30-resident timings noninterchangeable. Route reuse reduces repeated grid searches. These are simulation timings only. Image decoding, rendering, battery life, memory, frame pacing and real-day operation require separate profiling. Frame presets are requested limits, not measured rates.

## Hearth 3 development sample

Mac JavaScriptCore, one run. For 1,800 simulation ticks, 10 residents took 17 ms, 30 took 102 ms, 50 took 171 ms and 100 took 404 ms. The separate 30-person 21,600-tick regression took 1,298 ms compared with 1,210 ms at baseline. Rendering and battery consumption are outside these measurements.
