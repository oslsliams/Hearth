## Living World · Build 35

Floating island references informed the rim and satellite trade route. The rainy village and market references informed wet surfaces and workplace activity. See [native captures](LIVING_REPORT.md#verification).

# Reference decisions · Foundations

[Master index](docs/Reference_Index.csv) · [Original 169](HEARTH_3_REFERENCE_LIBRARY.md) · [Development folder](https://drive.google.com/drive/folders/1xHuarhLr0ooGSPxYVhcw79juQD3fhXCK) · [Kile](https://drive.google.com/drive/folders/1jFfQxAM4eHty11YGNf90mLQCFuoi8K3a)

The collection spans 267 entries across 15 categories. The index includes discovery links, redirects, blocked pages and pages requiring scripts. Inclusion does not mean every page, image or minute of footage was independently reviewed. Existing visual research is preserved in the prior report.

| Material | Implementation decision | Evidence |
|---|---|---|
| Desktop gameplay and Electron window documentation | Dedicated horizontal anchors and paging, with menu recovery | projection.test.js and window.txt |
| Terrain, architecture, Red Blob graph references | Share stair edges between search and illustration, preserve plot identifiers | world.js and art.js |
| Citizen routines and behavior research | Rank feasible work, store the selected order, pair visitors by seeded encounter | foundations.test.js |
| Lighting and historical screenshot | Keep the manuscript panels and sunset contrast. Illuminate lamps at the chosen sunset level | sunset.jpg and ledger.jpg |
| Economic references including inventory controls and throughput displays | Reserve capacity and expose two flows independently in the ledger | full-store and cancellation checks |
| Atomic commit and transaction documentation | Separate a readable save from failed backup writes. Retain pre-replacement copies | interface.test.js |
| Property testing and browser testing references | Replay fixed seeds and snapshot a separate native host | verify.command and preview.py |
| Launch, studio sheets and onboarding | Show the real mark, transition on readiness, introduce Kile through actions | BRAND_INTEGRATION.md |
| Page Visibility and animation documentation | Keep time advancement independent of visible frames. Avoid hidden panel and canvas updates | ui.js |
| Sound libraries and licensing | Keep local synthesis. No third-party samples, brand substitutes or gameplay assets imported | ASSET_LICENSES.md |

The next review should compare a first-time human player’s path to their first sale against Kile’s prompts, and check scale, contrast and focus recovery on a second display.
