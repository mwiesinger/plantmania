# Style: how Plantmania looks and feels

**In one line:** a detailed, warm, angled dollhouse view of our own home in low winter sun, where every plant is drawn with care and the room slowly turns into a jungle.

Every change that draws something follows this file. Review checks against it. `docs/mockup-level-1.html` shows it: open it in a browser.

## Inspiration, and what we do not copy

The feel is inspired by cozy plant-arranging puzzle games such as *Urban Jungle* (Kylyk Games): a small room seen whole at a glance, soft simple shapes, warm light as the star, plants that react when you move them, and a room that comes alive as you play. Plantmania takes that essence, not the look.

**Never copy, even loosely:** another game's characters (in *Urban Jungle*: Ayta, Nurgun, the cat Rufus) or a pet mascot, its story or chapters, its levels or rooms, its HUD layout, its diary or collection book, its random-draw plant dock, its coin shop or rarities, its plant or furniture designs, its blue-and-orange range circles, its name or logo. No photographs, nothing traced from photographs or screenshots, no images from anywhere else: every drawing is made in this repository.

## Camera and framing

- A fixed, angled cutaway of one room: the floor and the two back walls are shown, the front walls are cut away, like a dollhouse seen from above at an angle (a 2:1 isometric projection: floor lines run at about 26.6° up from horizontal).
- The room sits on a thin, soft-edged floor slab with a gentle shadow beneath it, on a warm off-white background.
- Portrait phone first: at 390 px wide the room fills the width, with the controls below it. No camera rotation, no panning; the whole room is always in view.
- One room at a time, full size. With two rooms, a switcher above the room ("Living room · Kitchen") slides between them; the other room's tab carries a mood or pest badge when a plant there needs attention. A picked-up plant stays picked up while switching, so it can be placed in the other room.
- Drawn with inline SVG in code, so it is sharp at any size and every spot and plant is its own tappable element.

## Shapes and shading

- Soft, simple shapes with rounded corners; flat fills with gentle shading: every surface has a lit tone and a shaded tone (two or three tones per material), never a photographic texture.
- No black outlines. Edges are read from tone changes; a slightly darker tone of the same colour may outline a small object.
- Every object casts a soft contact shadow (a blurred ellipse in warm grey at low opacity) so it sits on its surface.
- Detail budget: plants carry the most detail, furniture a medium amount (planks on the floor, drawer fronts, the weave of a basket), walls and floor stay calm.

## Palette

Taken from the owner's home. Use these, or tones between them; add no saturated primaries.

| Role | Hex |
|---|---|
| Wall white (lit) | `#F6F3EE` |
| Wall white (shade) | `#E8E1D7` |
| White furniture | `#FBFAF7` / shade `#E6E0D6` |
| Sand textile | `#E3D3BC` / shade `#CDB894` |
| Light oak | `#DDBB8C` / shade `#B98F5E` |
| Rattan, jute, woven | `#C9A46C` / shade `#A07E4A` |
| Sofa grey | `#A9A6A1` |
| Black accents (plant holders, lamps) | `#2E2C29` |
| Terracotta (pots, art) | `#C8775A` / shade `#A65E45` |
| Leaf greens | light `#8DB574`, mid `#5A8A4F`, dark `#355E3B`, deep `#22392B` |
| Winter sun patch | `#FFE2A8` at about 55% opacity |
| Winter sky / mountains / snow | `#CFE3F2` / `#8E9DB0` / `#FFFFFF` |
| Sun badge / water badge | `#D9A441` / `#7FA9C4` |
| Frost and mist | `#E8F1F7` |
| Text | `#3B342C` on light, `#FBFAF7` on oak |
| The red heart (one kitchen cabinet, only there) | `#E0524F` |

## Light is the star

- Sun comes in through windows as a warm parallelogram of light on the floor and walls. A bright spot visibly sits in it; a shady spot visibly does not.
- The season shows in the light: long, low, golden patches in early and deep winter; shorter, whiter, higher sun in spring. Snow on the mountains and the balcony in winter, less by spring.
- Sheer curtains soften a window (a lighter, wider patch). A frosted window glows softly with no patch.
- Calendar events show in the scene: heating on (a faint warm shimmer over the radiator), a dry Föhn day (a clear, hard sky), a curtain closing (the patch shrinks).

## Showing light and humidity

- Only while a plant is picked up: the floor shows as a grid of tiles, and every tile and surface shows what it offers. A tile: a warm tint by its light, plus 1 to 3 small suns and 1 to 3 small drops. A surface (shelf board, sideboard, ledge, sill) with free space: a dashed white ring marking the space, with a small chip of the same suns and drops above it.
- A spot that matches what the picked-up plant wants gets a white outline with a soft green fill (a ring turns solid green, its chip gets a green border).
- The picked-up plant shows what it wants with the same badges, so a match is read at a glance. Never colour alone: rays and drops are counted shapes.
- Plants go on the floor and on furniture wherever there is room: shelf boards, the sideboard, ledges, sills, wall holders, hooks. Decorations (books, baskets, vases) fill part of a surface and leave the rest free; a piece of furniture blocks the floor tile it stands on.
- Nothing permanent clutters the room when no plant is picked up: no grid, no numbers.
- Light on the floor comes from the sun patch drawn there: a tile mostly in the patch is high, partly in it medium, outside it low (medium right by the window). What she sees is the rule.
- A tall plant's shadow cuts the sun patch in the sun's direction, and the tiles in it lose light.
- Plants standing next to each other share humid air: a soft frost-blue mist and a few droplets around the group.

## Plants

- Each species is recognisable without its label: its leaf shape, pattern and habit (the calathea's striped oval leaves, the fern's arching fronds, the ribbed cactus, the monstera's split leaves, pothos trailing from a wall holder, the alocasia's arrow-shaped dark leaves).
- Drawn in three or four greens with a lit edge on each leaf; patterned leaves keep their pattern.
- Pots match the home: terracotta, white ceramic, woven baskets, matte black wall holders, a black wire stand.
- **Happy:** leaves up and open, a slow idle sway (2 to 4 seconds, a few degrees), and a small sparkle once when it becomes happy.
- **Drooping:** leaves tilt down and lose a little colour toward the tips, plus a small droop badge. Never dead, never brown and crisp.
- **Spider mites:** stage 1, faint web strands between two leaves and a few pale specks; stage 2, visible webbing across the plant, stippled leaves and a mite badge.
- **Mealybugs:** small white cotton dots in the leaf joints, more of them each stage, plus a mealybug badge.
- The badges for mood and pests are shapes, so they read without colour.

## Our home

The rooms are ours, drawn in this style:
- Living room: light oak plank floor, white walls, tall windows with sheer sand curtains, the mountains outside; a white sideboard with an oak top, a grey sofa, a sand armchair by the window, a round oak coffee table on a jute rug, a tall white pole shelf of plants and books, black wall plant holders, a ribbed wooden pendant lamp, a round rattan mirror, woven wall baskets, a dried-flower wreath, warm abstract prints.
- Kitchen: white cabinets, speckled grey stone counters, a black hob, a frosted window with mountains above the frost, a curved corner counter with a wooden slat niche, the red heart on one cabinet.
- Phase 1's placeholder level (a sunny window, a shady shelf, a bathroom ledge) uses the same style and palette.
- No city, street or address appears anywhere.

## Motion

- Tap a plant: it lifts a little (scales to 1.05, its shadow grows). Tap a spot: it moves there in a short arc (about 250 ms) and settles with a small bounce.
- "Next day": a soft fade of the light (about 600 ms), the sun patch moves, then plants and pests change one after another, so each change is seen.
- Solved: the room warms, every plant does one happy wiggle, and a small card says so.
- Gentle only: no shaking, no red flashes. With reduced motion set on the phone, moves are instant and only fades remain.

## Controls and words

- Minimal: the room switcher above the room (with two rooms); below it, the day ("Day 2 of 3", with "1 move left today" under it when the level limits moves), the calendar of coming days as a strip of small badges, a short note, and the buttons "Next day" and "Reset level". Nothing else on screen.
- Rounded cards in sand on white, the main button in oak with light text, tap targets at least 44 px.
- Font: the phone's rounded system font (`ui-rounded, system-ui, sans-serif`); nothing loaded from the network.
- Words are warm, short and kind, speaking to her as "you": "The calathea would like a shadier spot." Never "fail", "wrong", "dead" or "game over".
