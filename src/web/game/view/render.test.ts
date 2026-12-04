import { expect, test } from "bun:test";
import { project } from "../art/iso";
import { sunPatch } from "../rules/light";
import { LEVELS } from "../levels";
import { move, nextDay, spots, start } from "../rules/game";
import { renderRoom, renderScreen } from "./render";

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

test("picking up a plant shows every spot as a tap target; nothing shows otherwise", () => {
  const idle = renderRoom(level, start(level), null);
  const picked = renderRoom(level, start(level), "calathea");
  for (const s of spots(level)) expect(picked).toContain(`data-spot="${s.id}"`);
  expect(idle).not.toContain('data-spot="tile-3-3"');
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
