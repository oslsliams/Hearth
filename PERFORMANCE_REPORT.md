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
