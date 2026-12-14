## Living World · Build 35

[Build 35 audit](LIVING_REPORT.md) covers new industries, transport, progression and remaining issues. The previous audit follows.

# Hearth 3.1 · Foundations

Unseen Interactive · Apple silicon development preview · Build 31

Start with [the title](docs/brand/title.jpg), [Kile’s tutorial](docs/brand/camp.jpg) and [the ledger](docs/brand/ledger.jpg). Light the first fire starts a three-person camp on an unused slot. Start Willowbend writes the ten-person village to the first empty slot. Tours are disposable. Use Options → Export before changing versions. Personal content is included in JSON exports.

Baseline bc16f72 remains on hearth-3. The first implementation is d948b3c. The tested runtime is c548ef6. Run ./verify.command on macOS with Swift, Python 3 and JavaScriptCore, then ./build.command to rebuild. Running python3 preview.py creates HearthQA.app with nonpersistent WebKit storage. Open that app for automated snapshot and movie capture. The QA bundle alone issues snapshot messages at launch and drives scripted actions.

## What the numbers mean

A recipe removes ingredients from the shelf at departure. The physical goods travel with the worker. The output reservation and the return space for the ingredients are claims. Production replaces carried ingredients with the fixed batch. The fire credits the batch exactly once. A site receives service credit only when its original serial still matches. Removing or pausing an unfinished job releases its claim and restores its ingredients. A finished load can outlive its workshop. Unstored dismantling refunds wait in a salvage pile.

The invariant for each good is opening balance plus production equals stock plus ingredients in transit plus finished cargo plus salvage plus consumption. Production includes focus rewards and recovered building material. Consumption includes construction and research. Storage checks are per good. Existing over-cap saves retain goods, and sparks are personal rewards. The ledger records 48 recent transfers and thirty minute samples. Legacy saves begin accounting from actual balances, without inventing historical transactions.

Research for a new era requires housed residents and actual deliveries from a sawmill, market and the relevant institutions. Old technology remains. The ledger is local and editable. This is a single-player progression rule, not tamper protection. Household upkeep currently uses a simple surplus threshold. Public readings release shelf space for inaugural publications. Both need balancing.

## Release status

The [185-row tracker](docs/Backlog.csv) and [75 playtest checks](docs/Playtest_Checks.csv) distinguish evidence, partial coverage and open work. [Regression report](PLAYTEST_REGRESSIONS.md) · [Brand captures](BRAND_INTEGRATION.md) · [Remaining work](KNOWN_ISSUES.md) · [Source decisions](REFERENCE_DECISIONS.md).

This is a playable checkpoint. The full 3.1 gate remains open. No 3.2–3.5 release is claimed.
