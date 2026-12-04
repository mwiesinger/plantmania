# Engineering

- **One command checks everything:** `bun run check` runs type checks and every test. Every change keeps it green.
- **Tests:** every behavior change comes with a test that fails without it. Tests are `*.test.ts` beside the code. Game rules (moods, pest stages, spreading, clearing, calendar events, helpers, solved) are tested on the pure simulation by applying moves and advancing days, never through the DOM.
- **Every level is proven:** adding or changing a level comes with the solver test passing for it: solvable, fewest moves reported, and (from level 2 on) neither "preferred light, ignore pests" nor the previous level's solving layout solves it; from level 3 on, it needs at least 3 moves and at most 5% of a fixed-seed sample of 1,000 random layouts solves it.
- **Deterministic game logic:** the simulation never reads `Date.now`, `Math.random` or the DOM. The same moves on the same level always give the same result.
- **Levels are data:** a level is defined in the level list, not by code branches for that level.
- **Runs everywhere:** commands and scripts work on Windows, macOS and Linux, and CI runs the checks on Linux and Windows. No bash-only scripts in the app, and no hard-coded paths or path separators. Tests that write files clean up their temporary folders.
- **Dependencies:** add one only when it removes real work. Say why in the pull request. No game engine, no UI framework in the game.
- **No network:** the game makes no requests after the page loads; all assets ship in `dist/`.
- **Failures are never silent, and never stop play:** if saving to local storage fails, the game keeps playing and shows a small notice that progress may not be kept.
- **Event names live in one list:** `EVENT_TYPES` in `src/web/game/playlog.ts`; the game and `scripts/stats.ts` import it rather than typing the strings.
- **Secrets:** none this release. If one is ever added, read it from the environment and list it in `.env.example` with a fake value.
- **UI:** every screen works at 390 px wide by tapping alone; tap targets are at least 44 px; plant mood and pest stage are shown by shape or icon, not colour alone.
- **Look:** everything drawn follows `style.md` (camera, palette, shading, plants, motion, words); review checks it. Art is inline SVG made in code in `src/web/game/art/`: no image files from elsewhere, no photographs, no emoji standing in for art. Each species is one drawing that takes the plant's state (happy, drooping, pest and stage) as input. Drawing code reads the game state and never changes it. A pull request that changes how something looks says in its description what now looks different.
- **Small changes:** one outcome per pull request.
