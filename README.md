# Hearth • Desktop Civilization
Unseen Interactive • playable alpha 0.1 • Apple silicon

![Hearth in Town mode](actual.png)

[Download the Mac build and source](builds/Hearth.zip?raw=true) · [Download the offline browser game](Hearth.html?raw=true) · [Research notes](RESEARCH.md)

Unzip the Mac download and open Hearth.app. If you cloned the repository, run the build command below or extract the archive inside `builds`. For an offline browser session, open Hearth.html. The browser version uses the same simulation with in-page previews of window modes. Each host and file location can have separate saves. Use Options → Export before moving or rebuilding. The Mac build is locally signed and has no Apple notarization. If the download is blocked, use the browser version or rebuild locally.

## First five minutes

Name the settlement. Choose Lumber yard, click a + meadow or use Pick a plot. Watch builders return to camp. Place a cabin and a farm to found a village. Increase speed to 5× for quicker construction. To try a developed village, choose a spare slot under Options, import Orchard.json and press Play. Import replaces the active slot. Keep exports private if they contain tasks.

Open People to rename residents or choose preferred work. The Economy menu links to each property. Upgrade with 25 wood and 5 coins. Upgraded houses increase beds, workshops increase output and stores add capacity. Dismantling returns half the initial wood. Gather lore over time and learn Joinery for a sawmill and library. Harvest unlocks the mill, bakery and market. Bread and planks support trade. Town charter unlocks cottages and the guildhall. Star charts unlock the observatory. Focus sessions award a spark that helps builders. Breaks have no reward.

Island, Strip and Tiny keep the world visible. Town restores management. Use ♨ in the Mac menu bar for Show & interact after click-through, repositioning, scaling, display selection or Quit. Escape dismisses panels. Postcard exports just the island. Audio starts muted.

## Build and tests

On macOS with Xcode command-line tools run the following in the extracted folder.

```sh
./build.command
swiftc -module-cache-path /tmp/hearth-cache runner.swift -o runner
./runner web/world.js tests.js
./runner mock.js web/world.js web/art.js web/ui.js draw.js
```

On Windows with Node and npm, run npm install --save-dev --save-exact electron electron-builder, then npm start and npm run dist. This experimental packaging path needs a Windows test machine. Review and lock dependency versions before shipping.

## Architecture and design

main.swift hosts local pages in a borderless WKWebView. windows.cjs and preload.cjs are the alternate Electron shell. web/world.js owns one-second simulation steps, recipes, grid breadth-first search, progress, residents, study and the bounded chronicle. Ten minutes form a day, three days a season. The 11×11 island reserves corridors so all 26 plots remain accessible. Workers consume inputs at the workplace and deliver to a shared stock. Idling gathers basics. A 30-person limit keeps the island readable.

web/art.js contains original editable drawing routines, terrain and sprite caches, dynamic sorting, atmospheric layers and the character animation loop. web/ui.js handles input, settings, Web Audio tones and three version-1 local storage slots. Each overwrite keeps the prior valid snapshot. Autosave runs every 10 seconds and after actions. Offline time runs at one quarter speed up to 1,800 simulated seconds. Wall-clock focus sessions survive pauses in game time. No accounts, telemetry, external fonts, network assets or global typing hooks.

## Development log and QA

December 13, 2026. Surveyed references and available tools. Built the Swift host, simulation, art, controls and tests. The first native run showed a blank canvas. Added a synchronous first draw and centered the canvas with flex layout. Observed Town, floating Island, Strip, changing counters, Build catalog and placement markers in a live preview on Apple silicon. actual.png is a WKWebView snapshot from that run. Added automatic plot choice, scene refresh fallback, foliage variation and shortage handling afterward. Final bundle rebuilt and signature checked. The screenshot predates those final adjustments.

JavaScriptCore simulation test passed 813 assertions. 21,600 simulated seconds with 30 residents took 4.268 seconds of wall time in one run. All plots occupied, trips checked every minute for three game years, stock bounded. Test covers both processing chains as an integrated economy, identities, construction, research, timer boundary, time cap, low supplies and round trip. Mock UI tests cover actions, slot switching, damaged primary save fallback, task completion, focus controls and draw calls. These timings exclude rendering. No full desktop CPU, GPU, memory, battery or frame-rate profile yet.

## Release gates and limitations in priority order

1. Verify interaction recovery, quitting, sleep, multiple monitors, drag, window sizing, native save dialogs, relaunch persistence and audio on physical machines. Check click-through with an ordinary window underneath, then recover via ♨. Check a fresh save, export it, reopen, reimport into another slot and compare names. Last seconds of unattended activity may be lost on abrupt termination. Backup is localStorage, without a transactional disk journal or migrations beyond v1. Only import trusted exports.
2. Build and smoke test Windows. Profile compact and full windows with 30 residents over an extended session. Add installer signing and notarization before distribution.
3. Expand art variety, accessibility, soundscapes, social routines, weather and tutorial. Tasks are a simple checklist. No deadlines, advanced animations, relocation, custom roads, wallpaper integration or global shortcuts. Later historical eras, extra biomes, districts, large cities, multiplayer, Steam services and cloud saves are future work. No commercial release or store submission has occurred.

## Asset rights

All shipped game graphics and tones are generated by the included project code. The five reference pictures and commercial game assets are excluded. System fonts remain on the device. No third-party media licenses required for these assets. Review Electron and redistributable notices if building the optional Windows package. No third-party runtime is bundled with the Mac executable.
