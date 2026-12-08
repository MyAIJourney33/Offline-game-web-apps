# Game Shelf (Offline-game-web-apps)

Ad-free games that run offline on a phone, hosted free on GitHub Pages.

## Install on iPhone
1. Open the GitHub Pages link in Safari while online.
2. Tap Share → Add to Home Screen.
3. Open it once from the home screen. After that it works with no Wi-Fi or data.

## Games
- `idle-tycoon/` — idle tycoon clicker
- `hex-slide/` — tap hex tiles to slide them off the board
- `bolt-drop/` — unscrew bolts into matching color boxes until every plate drops
- `swarm/` and `cell/` — survive 10 minutes against a growing horde; both run on the shared engine in `survivor/`
- `scene-builder/` — drag pieces onto their outlines to finish six scenes

## Adding a game
1. Put it in its own folder with an `index.html`.
2. Add the folder's files to `FILES` in `sw.js` and bump `VERSION`.
3. Add a tile for it in the root `index.html`.

All names, art and levels are original. Only genre mechanics are borrowed.
