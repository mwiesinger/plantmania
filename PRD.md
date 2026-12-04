# Plantmania: a cozy plant-and-pest puzzle set in our own home

> **Release:** first release · **Kind:** browser game · **Owner:** mwiesinger

## Problem

The owner wants to give someone close a small, personal game they will actually come back to over the holidays, a few minutes a day on their phone. The cozy puzzle games they could gift today are generic: the rooms, the plants and the problems belong to someone else, so there is nothing about them that says "this is us". And plant-arranging games tend to stop at "put it in the right light"; the real-life trouble of houseplants (pests that appear and spread) is missing, which is where the interesting trade-offs live.

## Evidence

- The owner plays a cozy plant-arranging puzzle game and enjoys the "whole room works" moment it gives.
- Assumption: the main recipient enjoys short cozy puzzles and plays them on a phone. Validate by whether `play_days` reaches 4 in the window.
- Assumption: pests that can be seen coming add real puzzle tension without stress. Validate with `median_attempts_per_solved_level` landing between 2 and 6, first on levels 2 and 3 (Phase 2 gate), then over the window.
- Assumption: placing real plants in rooms of the owner's home makes the gift feel personal enough to return to. Validate by comparing `play_days` with `levels_started` at the end of the window.

## Why build it, and why now

A generic puzzle game is a nice present; one set in your own home, with your own plants, is a gift. Pests you can see coming turn "match plant to light" into a real trade-off: the sunny spot that suits one plant breeds mites on another, and crowding saves space but lets mealybugs walk. It costs nothing to install: a link opens it on any phone. Now, because it is meant to be given at Christmas and played over the holidays.

## Users and the job

- **Primary user:** the person the owner gifts it to (later, one or two more people each on their own phone), playing a few minutes a day on a phone.
- **Job:** When I have a few quiet minutes, I want a small, calm puzzle that I can solve with a clever rearrangement, so I can get that satisfying "aha" without stress.
- **Not for:** players who want challenge through time pressure or failure, competitive or online play, or a plant-care reference tool.

## The bet

- **Hypothesis:** If we ship the plant-and-pest puzzle game as a gift, the recipient will come back to it on their own across several days and solve most of the levels, because placing real plants from our home in the right spots, while outsmarting pests they can see coming, creates repeated "aha" moments that feel cozy rather than like work.
- **Signal:** the number of separate days they play, the share of levels they solve, and how many attempts a solved level takes (an attempt is one try at a level from its start until it is solved or reset).
- **Command:** `bun run stats` reads an exported play log (`playlog.json` in the project folder, or a path given after the command) and prints exactly five lines:
  ```
  play_days: <distinct calendar days with at least one level started>
  levels_started: <levels opened at least once>
  levels_solved: <n>/<total levels> (<percent>%)
  median_attempts_per_solved_level: <whole number, 0 when there are none>
  abandoned_levels: <levels started but never solved>
  ```
  With no path given and no `playlog.json` it prints the same five lines with zeros (for example `levels_solved: 0/12 (0%)` once the game has 12 levels); a path given that does not exist is an error. The total comes from the game's level list. Phase 1 builds this command.
- **Threshold:** `play_days` is at least 4, `levels_solved` is at least 75% of 12 levels, and `median_attempts_per_solved_level` is between 2 and 6.
- **Window:** the 14 days from Christmas Day: December 25, 2026 through January 7, 2027.
- **Wrong if:** they play on fewer than 4 days (a nice gesture, but not a game they wanted to return to), solve under 75% of levels (too hard or too confusing), or the median solved level takes 1 attempt (no real puzzle) or more than 6 (frustrating rather than cozy).

## Outcome

- Opening a link on a phone shows a title screen with a personal note, then 12 levels set in the owner's living room and kitchen, running through an Alpine winter, from the first cold days into spring.
- The rooms are drawn in detail as an angled dollhouse view of the owner's own living room and kitchen: white walls, sand textiles, oak and rattan, low winter sun laying warm patches across the floor, the mountains outside. Every plant is recognisable by species and reacts when moved: it sways when happy, droops when not, and shows its pests on its leaves. `style.md` describes the look.
- The rooms fill up as she plays: plants stay where she left them, each level brings one or two new ones, and the space slowly turns into a jungle.
- Every level changes what the rooms ask of her (a new plant set, the season's light and heating, a new pest situation), so the previous level's layout never solves the next one.
- Each level is a few days long: the player places plants in spots with different light and humidity, presses "Next day", and watches plants perk up or droop and pests appear, grow or spread.
- A small calendar warns what the coming days bring (a new plant arrives, the heating comes on, a dry Föhn day, a curtain closes off half the window), and helpers (a quarantine shelf, a ladybird) give clever ways out.
- Progress is kept on the phone between visits, and the recipient can export a play log for the owner to read with one command.

## Invariants

- No plant ever dies, and there are no timers, lives or fail screens: a level only ends by being solved or reset.
- Everything is playable by tapping alone on a phone screen 390 px wide.
- No account, no sign-in, no ads, no purchases.
- Play data stays on the player's device; it leaves only when the player presses "Export play log".
- After the page loads, the game makes no network requests.
- Every shipped level is solvable, proven by a test.
- All art is drawn in code in this repository, in the style of `style.md`: no photographs, nothing traced from photographs, and nothing taken from another game.

## Acceptance

- [ ] On a phone, the public link opens a title screen with a personal note and 12 levels that unlock in order; progress, and where every plant stands, survive closing and reopening the browser.
- [ ] Each level starts with the plants where she left them at the end of the previous one, plus its new arrivals.
- [ ] Moving a plant is two taps (plant, then spot) within a room, and three to the other room (plant, the other room's tab, spot); every plant shows happy or drooping immediately after it moves.
- [ ] Spider mites appear in stages on a plant left a day in a spot it can't tolerate, and clear a day after it is moved; mealybugs spread each day to plants in neighbouring spots.
- [ ] Each level shows a calendar of the coming days' events, and the events happen on those days.
- [ ] The quarantine shelf and the ladybird each solve at least one level that can't be solved without them, shown by the level tests.
- [ ] A test proves each of the 12 levels is solvable, that putting every plant in its preferred light while ignoring pests does not solve it, that the layout that solved the previous level, kept unchanged, does not solve it, and that it is not too easy: from level 3 on it needs at least 3 moves, and at most 5% of a fixed-seed sample of 1,000 random layouts of its plants solves it.
- [ ] Every room, piece of furniture, plant, pot, pest stage and helper is drawn in the style of `style.md`; each plant's species is recognisable without its label, and the season shows in the light.
- [ ] The 12 levels move through at least three stages of the year (early winter, deep winter, spring), and each stage changes the light or humidity of at least one spot.
- [ ] `bun run stats` prints the five lines from "The bet", and the numbers match a hand count over a sample play log.

## Phases

The factory files one phase at a time. Each phase leaves the game playable.

### Phase 1: One level, end to end, with stats

- **Proves:** the whole loop works, and looks the part: place plants, advance days, see a pest coming, solve or reset, and have every attempt measured, in a room drawn the way the finished game will look.
- **Outcome:** on a phone or laptop, the player opens the page and plays one rough, placeholder level (a floor of about 20 tiles in front of a sunny window, whose light comes from the sun patch drawn on them, plus spots on furniture with room: a shady shelf with space on its boards, a sideboard, and a bathroom ledge, with the shelf and ledge next to each other; a cactus, a fern and a calathea, drawn in detail in the style of `style.md`) from start to "Solved". The owner exports the play log and reads it with one command.
- **Acceptance:**
  - [ ] The game starts with one command; tapping a plant and then a spot moves it, each plant shows happy or drooping right away, "Next day" advances, and the 3-day level shows "Solved" when every plant is happy and pest-free at the end of day 3.
  - [ ] Spider mites appear on the calathea after a day in the sunny, dry window (day 1 faint webbing, day 2 a visible infestation) and clear a day after it is moved away; a test checks this without a browser.
  - [ ] The level is drawn as an angled dollhouse room in the style of `style.md` and fits a 390 px wide screen: the window's sun patch lies on the floor, the cactus, fern and calathea are recognisable without labels, happy and drooping show in each plant's pose and a badge, both mite stages show on the calathea's leaves, and a picked-up plant shows the floor's tiles and what every tile and surface offers, outlining the spots it would love. `docs/mockup-level-1.html` shows the look.
  - [ ] Level started, attempt reset and level solved are logged with a timestamp and survive a page reload; "Reset level" ends the attempt and starts a new one; "Export play log" downloads `playlog.json`.
  - [ ] `bun run stats` prints the five lines from "The bet" with correct numbers for a hand-written sample log, and the zero lines (`levels_solved: 0/1 (0%)`) with no path given and no `playlog.json`.
  - [ ] One command runs every test, and CI runs it on every pull request.
- **Before Phase 2 is filed:** Phase 1 is merged, and the owner plays the level once with the calathea left on the window (mites appear) and once correctly (solved), exports the log, and sees `bun run stats` count 1 level started, 1 solved, with at least 2 attempts.

### Phase 2: Real tension

- **Proves:** pests turn the game into a real puzzle: the obvious placement fails and a clever one works.
- **Outcome:** plants start to affect each other. A tall plant casts shade on the tiles behind it, away from the window. Plants next to each other share humid air, which humidity lovers need, and mealybugs appear on crowded plants and crawl to neighbours each day, so grouping helps one need and risks the other. Level 2 brings a mealybug-infested new arrival; level 3 combines mites and mealybugs. Both can only be solved by trading light against pest risk, and neither is solved by the previous level's layout. Solving a level offers the next one.
- **Acceptance:**
  - [ ] Mealybugs appear on a plant with plants in neighbouring spots on both sides, spread each day to plants in neighbouring spots, and clear from a plant that spends a full day with no neighbours; a test covers appear, spread and clear.
  - [ ] A tall plant casts a shadow on the floor in the sun's direction, and the tiles in it lose light; a test covers it, and the shadow is drawn across the sun patch.
  - [ ] Each plant in a neighbouring spot raises a spot's humidity by one level, up to high; a test covers it, and at least one of levels 2 and 3 needs grouping to be solved.
  - [ ] A level can set how many plants may be moved each day, shown under the day ("1 move left today"); levels 2 and 3 use it, the solvability test respects it, and at the Phase 2 playtest the owner decides whether it stays.
  - [ ] Levels 2 and 3 are playable, and solving a level shows a button to the next one.
  - [ ] A test proves levels 1 to 3 are each solvable and reports the fewest moves each needs (at least 3 for level 3); for levels 2 and 3 it shows that neither "preferred light, ignore pests" nor the previous level's solving layout solves them.
- **Before Phase 3 is filed:** Phase 2 is merged, and the owner plays levels 2 and 3 fresh; `bun run stats` on the exported log shows each solved, with a median of at least 2 attempts.

### Phase 3: Our home, on her phone

- **Proves:** the game feels personal and plays well where it will actually be played.
- **Outcome:** the levels are set in the owner's real living room and kitchen with the owner's real plants, the layout fits a phone held upright, the game is published at a public link, and the rooms carry over from level to level, filling up as she goes.
- **Acceptance:**
  - [ ] The game is published at a public link on every merge to the main branch, and opens and plays by tapping alone on a 390 px wide phone screen.
  - [ ] Levels 1 to 3 are set in the owner's living room and kitchen, drawn in the style of `style.md` with their own furniture and details, with plants from the owner's list each drawn as its species, and three more levels in those rooms bring the total to 6; the solvability test covers all 6.
  - [ ] One room shows at a time at full size, with a switcher ("Living room · Kitchen") whose other tab shows a badge when a plant there droops or has pests; a picked-up plant stays picked up while switching, so it can be moved to the other room; spots in different rooms are never neighbours, so pests don't spread between rooms.
  - [ ] Each level starts with the plants where she left them at the end of the previous level, plus one or two new arrivals; "Reset level" returns to that start. Levels unlock in order, and progress survives closing and reopening the browser.
- **Before Phase 4 is filed:** Phase 3 is merged, and the owner opens the public link on their own phone and solves one level start to finish.

### Phase 4: The full gift

- **Proves:** there is enough game, and enough variety, for two weeks of a few minutes a day.
- **Outcome:** the 12 levels run from early winter into spring, a calendar warns of coming events, the quarantine shelf and the ladybird give new ways out, and the game opens with a title screen and a personal note. A hidden screen shows the stats and the export button.
- **Acceptance:**
  - [ ] Each level shows a calendar of the coming days, with at least three kinds of event (a new plant arrives; the heating comes on and lowers humidity everywhere; a curtain or a dry Föhn day), and each happens on the day shown.
  - [ ] Each season looks different in the room: the length and colour of the sun patches and the snow outside change from early winter to spring, and every calendar event shows in the scene on its day.
  - [ ] The quarantine shelf (in the kitchen; a plant on it can't catch or spread pests, but gets poor light) and the ladybird (clears mealybugs from one plant) each appear in at least one level the tests show can't be solved without them.
  - [ ] There are 12 levels across at least three stages of the year (early winter, deep winter, spring), each stage changing the light or humidity of at least one spot; the level tests (solvable, not "preferred light", not the previous layout) cover all 12.
  - [ ] The game opens on a title screen with the owner's personal note; a hidden screen (reached from the title screen) shows the five stats lines and the export button.
- **Before the gift is given:** Phase 4 is merged, and the owner plays through at least 3 of the new levels on their phone, then clears the play log so the recipient starts at zero.

## Non-goals

- Plants dying, timers, lives or any fail state.
- Sound and music.
- Replaying an earlier level once later ones are played (the rooms have moved on); rooms beyond the living room and kitchen.
- Accounts, a server, online play, leaderboards, or sending play data anywhere automatically.
- Ads, purchases, or anything that asks for money.
- Photographs, art traced from photographs, real 3D or a rotating camera.
- Plant-care advice that claims to be accurate for real plants.
- Any name, art, characters, levels or look from existing games: Plantmania is original. It shares the cozy feel of plant-arranging puzzle games, not their assets (see `style.md`).

## Open questions

- [ ] Confirm: the game uses two real rooms, the living room and the kitchen, with the kitchen holding the quarantine shelf. Before Phase 3 is filed, the owner adds to this PRD each room's spots (light, humidity, which spots are next to each other) and 6 to 10 real plants. Until then, levels use placeholder rooms.
- [ ] Confirm: spots in different rooms are never neighbours, so moving a plant to the other room isolates it from pests on its own; the quarantine shelf adds full protection at the cost of light.
- [ ] Confirm: all 12 levels stay in the living room and kitchen; variety comes from plant sets, the rooms filling up, the seasons and new pest situations. More rooms or seasons are a later release, if she likes it.
- [ ] Confirm: the in-game year is not tied to the real date: the 12 levels run early winter (heating on, low sun), deep winter (shortest days, the mountains shading the low sun, dry Föhn days), late winter, and spring (heating off, strong sun returns), about 3 levels each.
- [ ] Confirm: carrying plants over never makes a level unsolvable, because every plant can be moved before the first "Next day"; a level starts pest-free unless it brings in an infested arrival.
- [ ] Confirm: the setting is "an Alpine winter", with no city or address named anywhere in the game (it is public to anyone with the link).
- [ ] Confirm: a play day is a calendar date in the player's own time zone, recorded on the phone when the level starts.
- [ ] Confirm: an attempt starts when a level is opened or reset; attempts for a solved level are counted up to its first solve; the median is rounded to the nearest whole number.
- [ ] Confirm: `bun run stats` reads one player's exported log at a time. With several recipients, run it once per file.
- [ ] Confirm: the mealybug rule (appear when a plant has neighbours on both sides, spread daily to neighbours, clear after a day alone). Tune after Phase 2's playtest.
- [ ] Confirm: shade and grouping: a tall plant's shadow falls on the tiles behind it in the sun's direction; each neighbouring plant raises humidity by one level, up to high. Tune after Phase 2's playtest.
- [ ] Confirm: each room's spots are floor tiles plus surfaces (shelves, sills, ledges, wall holders, hooks): about 15 to 20 in the living room and 8 to 10 in the kitchen, so the rooms show one at a time at full size.
- [ ] Confirm: the game is published from a public repository, so anyone with the link can play it.
- [ ] Confirm: the rooms and plants are drawn in detail as inline SVG in code, an angled dollhouse view in the style of `style.md`, not emoji or simple shapes. This adds work to every phase that adds rooms, plants or levels.
- [ ] Confirm: the owner's room photos stay out of the public repository; the owner describes the rooms in words (spots, furniture, light, neighbours) before Phase 3 is filed.
- [ ] Confirm: the factory starts on December 2, 2026 (bootcamp day), leaving 22 days before the gift. Target: Phase 2 merged by December 10, Phase 3 by December 14, Phase 4 by December 20, leaving 4 days to play through on a phone. If Phase 4 slips past December 20, ship fewer levels (at least 8) and change the bet's level count to match.
- [ ] Open: pot sizes as a difficulty lever: spots are small or large (a sideboard holds two small pots, a floor tile one large one), a small pot fits any spot, a large pot only a large spot. Natural to add with tall plants such as the monstera, since shade needs them. Decide when Phase 2 is filed.
- [ ] Open: tap-to-zoom: double-tap an area to glide in about 1.6×, double-tap again to see the whole room; no pinch or dragging, and the game stays fully playable without it. Decide at the Phase 3 playtest, with the real rooms on the owner's phone, whether spots feel cramped.
- [ ] Open: how the recipient gets the play log back to the owner on January 7 (message the file, or the owner exports it on their phone). Settle before Christmas.
