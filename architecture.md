# Architecture

## Stack
- Bun (runtime, package manager, test runner), TypeScript strict, Vite for the browser build, plain DOM and inline SVG for the game (no UI or game framework, no 3D or game engine).
- Why: the bootcamp's supported stack, with the same commands on Windows, macOS and Linux. A tap-to-place puzzle needs no framework; plain DOM keeps it small. SVG draws the detailed dollhouse rooms sharp at any size, with every spot and plant a tappable element.
- No database and no API. The game is a static site; the small Bun server from the scaffold stays only to serve the built game and `/health` locally for the factory's app checks.
- The scaffold's placeholder React screen is gone, and React with it: `src/web/main.ts` mounts the game into the page with plain DOM.

## How it runs
- Install: `bun install`
- Develop: `bun run dev` (Vite dev server on port 5173, with the Bun server beside it on `PORT`)
- Build: `bun run build` (the static game into `dist/`, with relative asset paths so it works from a sub-path)
- Start (production mode): `bun run start`: one Bun process serves `dist/` on `PORT` (default 3000). Open `http://localhost:3000`.
- Health: `GET /health` answers `200 ok` once the server is ready.
- Test everything: `bun run check` (`tsc --noEmit`, then `bun test`). CI runs exactly this.
- The bet's command: `bun run stats` (reads `playlog.json` in the project folder) or `bun run stats <path-to-playlog.json>`.
  A relative path is read from the project folder (where `bun run` runs scripts, even from a subfolder); a path given that does not exist fails with `stats: <path> not found`, exit 1.
- Publishing (Phase 3): a CI job builds `dist/` and publishes it to GitHub Pages on every merge to `main`.

## Shape
- Browser only: the game runs entirely in the page and keeps its state in the browser's local storage.
- `src/web/main.ts`: entry; mounts the game.
- `src/web/game/`: the game in plain TypeScript.
  - `rules`: the pure simulation. Given a level and a state (where each plant is, the day, pest stages), it says each plant's mood and advances one day (pests appear, grow, spread, clear; calendar events apply). A floor tile's light comes from the window's sun patch, minus the shadows of tall plants; a spot's humidity rises with each neighbouring plant. No DOM, no clock, no randomness, so `bun test` covers it.
  - `levels`: the level list, in play order. The rooms and spots (floor tiles and surfaces; light, humidity, which spots neighbour each other; spots in different rooms are never neighbours) are defined once; each level is data on top: its stage of the year (which changes spot light and humidity), the plants it adds (preferred light and humidity, tolerances, any pests they arrive with), default positions for plants not carried over, length in days, calendar events, helpers. The stats command reads the total from this list.
  - `solver`: a search over placements and moves used only by tests, proving each level is solvable, reporting its fewest moves, and checking that neither "preferred light, ignore pests" nor the previous level's solving layout solves it.
  - `view`: lays out the screen, draws the state with `art` through a camera (the SVG viewBox), so a tap-to-zoom can be added later without redrawing anything, animates changes (`style.md`, Motion) and turns taps into moves (tap a plant, then a spot).
  - `art`: the drawings, as functions that return SVG: the isometric projection helper, the palette from `style.md`, rooms and furniture, one module per plant species (taking its mood and pest stage), pots, pests, badges, helpers. No game rules here.
  - `playlog`: appends events to local storage and exports them as `playlog.json`.
- `src/server/`: the scaffold's Bun server, reduced to serving `dist/` and `/health`. No routes under `/api`, no SQLite.
- `scripts/stats.ts`: `bun run stats`. Reads a play log file and the level list, prints the five lines defined in `PRD.md`'s bet; zeros when no path is given and there is no `playlog.json`, an error when a path given does not exist.
- Tests are `*.test.ts` beside the code.

## Data
- **Play log:** an ordered list of events, each with a type (`level_started`, `attempt_reset`, `level_solved`), the level id, a timestamp, and the player's local calendar date. Kept in local storage, exported as JSON. Event names live in one list, `EVENT_TYPES` in `src/web/game/playlog.ts`, which the game and `scripts/stats.ts` both import.
- **Progress (Phase 3):** which levels are solved, plus where every plant stood when the last level was solved (the next level's start), stored in local storage.
- **Derived, never stored:** play days, attempts per solved level, abandoned levels. `bun run stats` computes them from the log.

## Boundaries
- No API keys, no outside services, no network requests after the page loads. The app starts and `bun run check` passes with no `.env`.
- No auth: the published game is a public static page. It holds no personal data beyond what the owner puts in levels and the personal note.
- Play data leaves the device only through "Export play log".

## Decisions deferred
- The exact light and humidity scales (start with 3 levels each: low, medium, high) and plant tolerances. Settle while designing levels 2 and 3.
- The living room's and kitchen's spots and the owner's plants. Settle before Phase 3 is filed.
- Whether progress needs its own storage or is always derived from the play log. Settle in Phase 3.
- Pot sizes (a small pot fits any spot, a large pot only a large spot). Settle when Phase 2 is filed, together with tall plants.
- Tap-to-zoom. Settle at the Phase 3 playtest.
