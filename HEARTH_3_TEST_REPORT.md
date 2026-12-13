# Mac developer verification

From the project directory compile the JavaScriptCore runner with swiftc runner.swift -o runner and run the following commands.

| Command | Result |
|---|---|
| ./runner web/world.js tests.js | Passed 813 assertions |
| ./runner web/world.js journey.js | Passed progression and 32 plots through 100 people |
| ./runner web/world.js living.test.js | Passed 1,200 ticks including home, meals, pets, stock accounting and deterministic reload |
| ./runner mock.js web/world.js web/art.js web/ui.js draw.js | Passed simulated UI, v1 recovery, focus, tour isolation, canvas sizes and stock drawer |
| python3 preview.py | Compiled both Mac bundles. Open HearthQA.app to repeat the isolated captures. |

The Mac QA host advanced a single Willowbend simulation between stills. Evening and night used lighting overrides. The short [gameplay recording](comparison3/walk.gif) is a separate running sample at close zoom. The host verified the native click-through flag and restored interaction. Reviewed captures visually and revised market placement, bird paths, sky treatment and panel clearance. Local code signature verification and ZIP integrity checks passed. Screen-reader operation, actual click delivery to another app, audio mix, Windows packaging, and battery use remain unverified.
