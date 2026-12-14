## Living World · Build 35

The Mac bundle uses the existing Kile icon and supplied studio graphics. See [startup](docs/living/studio.jpg), [credits](docs/living/credits.jpg) and [optional postcard](docs/living/postcard.jpg).

# Hearth · An Unseen Interactive game

The official [lockup](assets/branding/unseen-interactive/logo-horizontal-white.png) is byte-for-byte the supplied horizontal white PNG. See [manifest](assets/branding/unseen-interactive/logo-horizontal-white.json). The external source archive Unseen Interactive.-20261214T001425Z-1-001.zip has SHA-256 2e7fb691e17faf8b6d4ac795e1b1cf96616cff0d5d823cbaec5693cba379b6eb. Preserve the full kit separately from the runtime.

The brand and responsive sheets pair white with ink. Both light and dark GIFs have 18 frames with a 1.4-second initial hold. A short reveal of the static official mark allows immediate handoff when loading finishes. The animation has no compulsory wait. A timer fallback covers occluded windows where WebKit defers animation frames. A failed startup offers retry. System reduced motion disables transitions. The in-game preference selects a static Kile.

[Cold launch](docs/brand/studio.jpg) · [Loading](docs/brand/loading.jpg) · [Title](docs/brand/title.jpg) · [Gallery](docs/brand/gallery.jpg) · [Guide](docs/brand/guide.jpg) · [Options](docs/brand/options.jpg) · [Pause](docs/brand/paused.jpg) · [About](docs/brand/about.jpg) · [Credits](docs/brand/credits.jpg) · [Strip](docs/brand/strip.jpg) · [Optional credit](docs/brand/postcard.png) · [Gameplay clip](docs/brand/walk.gif)

Kile’s [app icon](assets/icon/Kile.png) adapts the supplied smiling hero into a campfire scene. The studio logo remains separate. assets/icon/package.py emits PNG and multiresolution ICNS. The native bundle uses the ICNS. The Windows tray configuration uses the PNG. The menu bar retains the recovery glyph. The tutorial and guide use the supplied wave and static portrait. Postcards export only the game canvas, with studio credit off by default.

Captures use the isolated native test host. The opening two snapshots are triggered during initialization. The later screens are scripted. The clip is a small sampled GIF, not a frame-rate benchmark. Windows, full accessibility coverage, a controlled cold-start comparison and light/dark Dock checks remain open.
