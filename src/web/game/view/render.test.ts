import { expect, test } from "bun:test";
import { project } from "../art/iso";
import { C } from "../art/palette";
import { sunPatch } from "../rules/light";
import { LEVELS } from "../levels";
import { move, nextDay, spots, start } from "../rules/game";
import { renderPlaylog, renderRoom, renderScreen } from "./render";

const level = LEVELS[0]!;
const count = (s: string, part: string) => s.split(part).length - 1;

test("the room is drawn through the camera, with one tappable group per plant", () => {
  const svg = renderRoom(level, start(level), null);
  expect(svg).toContain('viewBox="0 0 390 350"');
  for (const p of level.plants) expect(count(svg, `data-plant="${p.id}"`)).toBe(1);
});

test("the sun patch is drawn where the rules put it", () => {
  const svg = renderRoom(level, start(level), null);
  const first = sunPatch(level.room).map(([x, y]) => project(x, y))[0]!;
  expect(svg).toContain(`${+first[0].toFixed(1)},${+first[1].toFixed(1)}`);
});

test("a picked-up plant shows every spot's light and humidity as counted suns and drops, occupied or not", () => {
  // Picking up the calathea leaves the fern on the ledge; picking up the fern leaves the calathea on a tile.
  for (const selected of ["calathea", "fern"]) {
    const svg = renderRoom(level, start(level), selected);
    for (const s of spots(level)) {
      // The spot's own groups (a plant's group also names its plant).
      const groups = [...svg.matchAll(new RegExp(`<g data-spot="${s.id}">(.*?)</g>`, "g"))].map((m) => m[1]!).join("");
      expect(groups).not.toBe("");
      expect([count(groups, `fill="${C.sunBadge}"`), count(groups, `fill="${C.dropBadge}"`)]).toEqual([s.light, s.humidity]);
    }
  }
  expect(renderRoom(level, start(level), null)).not.toContain('data-spot="tile-3-3"');
});

test("the screen shows the day, the buttons and, after the last day, a kind outcome", () => {
  const screen = renderScreen(level, start(level), null);
  expect(screen).toContain("First frost");
  expect(screen).toContain("Day 1 of 3");
  expect(screen).toContain("Reset level");
  expect(screen).toContain("Next day");

  const days3 = (s: ReturnType<typeof start>) => nextDay(level, nextDay(level, nextDay(level, s)));
  const unsolved = renderScreen(level, days3(start(level)), null);
  expect(unsolved).toContain("Try Reset level");
  expect(unsolved).not.toMatch(/fail|wrong|dead|game over/i);

  let state = move(level, start(level), "calathea", "ledge");
  state = move(level, state, "fern", "shelf-top");
  state = move(level, state, "cactus", "tile-2-2");
  expect(renderScreen(level, days3(state), null)).toContain("Solved!");
});

test("below the controls: Export play log, and a kind notice only when saving isn't working", () => {
  const saved = renderPlaylog(true);
  expect(saved).toContain('data-action="export"');
  expect(saved).toContain("Export play log");
  expect(saved).not.toContain("notice");

  const unsaved = renderPlaylog(false);
  expect(unsaved).toContain('data-action="export"');
  expect(unsaved).toContain('class="notice"');
  expect(unsaved).not.toMatch(/fail|wrong|dead|game over/i);
});
