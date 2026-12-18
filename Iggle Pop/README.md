# Spirit Trail — Deluxe Edition

An updated standalone, original arcade maze-rescue game built from the supplied Fuzzball Edition. The four heroes, four spirit colors, three worlds, six stages, rescue-chain rules, original audio, power-ups, score/combo system and Adventure/Sprint modes have been retained.

## Play in VS Code

1. Extract the ZIP.
2. Open the **Spirit Trail Deluxe** folder in VS Code.
3. Right-click **intro.html** → **Open with Live Server**.
4. Choose a hero or open Settings, then select Start adventure or 90-second sprint.
5. Click Start rescue to begin the game and its music.

No npm installation, backend or online assets are required. Run the game from a local web server rather than opening `intro.html` directly as a `file://` URL; browsers can block audio on local files. Use Live Server, or run `python -m http.server 8000` in the project folder and open http://localhost:8000/intro.html.

## Controls

| Action | Keyboard | Mouse / touch |
|---|---|---|
| Move | Arrow keys / WASD | Tap a walkable tile or hold the directional buttons |
| Dash | Hold Space or Shift | Hold Dash |
| Go to shrine | Walk to the shrine | Tap its board tile or the matching shrine button |
| Pause / resume | P or Escape | Pause / Resume |

Pop bubbles to form a chain and lead each color to its matching shrine. Color-independent shapes help identify the correct shrine. Deliver consecutive spirits of a matching color for increasing combo points. A Bramble can cut the chain or cost a heart; collect Guard, Freeze or Sort power-ups. Complete all six stages, or try the timed 90-second Sprint.

## What's new

### Visual polish and animation

- A redesigned two-column home screen with animated hero and spirit bubbles, responsive hero selection, compact settings and an illustrated How to Play screen.
- Reskinned game console with world-dependent colors, stage progress, rescue progress bar, clearly labeled HUD, visual chain counters, shrine shortcuts and larger touch targets.
- Linear time-based tile interpolation, buffered turns, elapsed-time-aware motion and movement that resolves pickups on arrival.
- Dash afterimages, short particle bursts, floating messages and a final rescue celebration before the results screen.
- Spirit sprites are more visible inside their translucent bubbles, with shape markers that match shrines.
- High-resolution Canvas rendering (device pixel ratio capped at 2) and reduced-motion preference support.

### Performance

- Three runtime floor textures converted to smaller WebP assets while original PNGs are preserved. Their combined size is approximately 169 KB versus 1.53 MB previously.
- Pre-rendered terrain and cached scaled character/collectible sprites.
- Compact breadth-first pathfinding buffers; tap-to-move calculates a route once, not once per tile.
- HUD text updates are throttled and skipped when unchanged; save writes are batched instead of writing to storage on every score change.
- Bounded particles and dash effects, and a Battery saver graphics mode (roughly 30 draws per second, smaller drawing buffer and fewer effects; gameplay simulation remains time-based).

### Usability

- Tap a shrine in the rescue guide to auto-navigate; an optional route guide shows the computed route.
- Hold Shift or Space to dash; directional touch controls use a D-pad on narrow screens.
- Help is available from the main menu and game screen.
- Restart the current stage from the pause dialog (stage score, hearts and combo record return to the start-of-stage values).
- Pause automatically when the page becomes hidden or loses focus.
- Music, sound, difficulty, world, hero, route guidance and visual settings persist locally.

## Project files

- `intro.html`, `intro.js`: menus, settings, hero selection.
- `index.html`, `game.js`: gameplay, Canvas drawing, input, state machine, animation and HUD.
- `style.css`: responsive interface and reduced-motion rules.
- `audio.js`: music and sound preferences.
- `assets/`: original sprites, backgrounds, shrine assets, wallpapers/platforms, and original local sound/music files, with optimized WebP floor textures added.
- `tests/`: regression tests for all levels, gameplay, real-time movement, routes, HUD update limits and audio.

## Verification

Run with Node.js 18 or newer:

```
node tests/game.test.cjs
node tests/audio.test.cjs
```

The original gameplay and audio tests pass. Added checks cover linear movement, cached auto-navigation, arrival-based collection, idle HUD updates and bounded effects. HTML-to-JavaScript references and local asset references were checked. All three worlds were rendered using a native Canvas renderer with the supplied sprites and optimized floor assets. A complete interactive browser and mobile-device test was not possible in the development environment because its Chromium binary was unavailable. Please try the game in Chrome or Edge using Live Server and check the audio and touch experience on your devices.

