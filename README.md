# Hearth 2.0 • A little civilization on your desktop

Unseen Interactive • Apple silicon development alpha

![Orchard Reach at sunset](comparison/town.jpg)

[Mac build](builds/Hearth-2-Mac.zip?raw=true) · [Offline browser version](Hearth.html?raw=true) · [Visual comparison](comparison/README.md) · [Test report](HEARTH_2_TEST_REPORT.md)

Unzip and open Hearth.app. The application is locally signed, without Apple notarization. If macOS blocks the downloaded app, open the downloaded Hearth.html in a desktop browser or build locally. Native overlay features require the desktop app. The earlier alpha is still in builds/Hearth.zip.

## Take a tour

Choose **Tour** on the welcome card or **Options → Tour a sample village**. Orchard Reach starts in the medieval era. Highgarden has 100 residents. Use End tour to go back. Edits during a tour are temporary. Use Options → Light & weather to try rain, sunset and night. Zoom with + and −, drag while zoomed and click the percentage to recenter. View hides management panels. Escape restores the standard camera. Postcard exports the island alone, excluding your desktop and tasks.

## Grow a settlement

Choose a name and place a lumber yard, cabin and farm. Click a marked plot or use Pick a plot. Residents bring goods to the fire. Add a quarry and storehouse. Study Joinery for the timber chain and Harvest for grain, flour and bread. Balance trade with consumption. Build a library after Joinery. Learn Town charter and Humanism, then build the university, central station and museum to progress through the eras. Economy → Districts & expansion unlocks six riverbank plots for 35 coins after Humanism. Three neighborhoods can specialize in commerce, gardens or learning. Select a building to inspect needs, change its front garden or upgrade. The People directory offers work preferences, favorites, personal histories and a follow camera.

The timer is optional. Focus sessions contribute sparks to Great Works. Enable sound or chimes in Options. Island, Strip and Tiny are compact modes. Use the ♨ menu to restore input, change display, move, scale or quit on Mac.

## Saves

Three local slots, one prior version per slot, a preserved pre-migration v1 snapshot, and manual JSON export. Export before switching hosts, changing file paths or updating. File-based browser storage varies by browser. Import replaces the active slot. Use a spare slot when experimenting. Keep exports private if they contain personal tasks. One quarter offline simulation speed is capped at 1,800 seconds of game time.

## Source and build

Edit web/world.js for simulation, web/art.js for rendering, web/ui.js for controls and web/book.css for styles. Source atlases and scenery are in web. pack.py embeds them and both tour fixtures into Hearth.html. Run **python3 pack.py** before browser or Windows testing. On macOS with Python 3 and Xcode command line tools run

```sh
./build.command
swiftc -module-cache-path /tmp/hearth-cache runner.swift -o runner
./runner web/world.js tests.js
./runner web/world.js journey.js
./runner mock.js web/world.js web/art.js web/ui.js draw.js
```

For native snapshots run python3 preview.py and open HearthQA.app. It uses an ephemeral WebKit store, writes comparison PNGs and quits. On a Windows test machine with npm install Electron and electron-builder as development dependencies, then try npm start and npm run dist. Windows remains unverified.

[Audit](HEARTH_2_AUDIT.md) · [Art direction](HEARTH_2_REFERENCES.md) · [Asset notes](ASSET_LICENSES.md) · [Performance](PERFORMANCE_REPORT.md) · [Known issues](KNOWN_ISSUES.md) · [Roadmap](HEARTH_2_ROADMAP.md)
