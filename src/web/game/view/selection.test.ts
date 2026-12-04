import { expect, test } from "bun:test";
import { LEVELS } from "../levels";
import { nextDay, start } from "../rules/game";
import { tap } from "./selection";

const level = LEVELS[0]!;

test("two taps move a plant: the plant, then a spot", () => {
  const state = start(level);
  const first = tap(level, state, null, "shelf-middle-right");
  expect(first).toEqual({ selected: "cactus", next: state });
  const second = tap(level, first.next, first.selected, "tile-2-2");
  expect(second.selected).toBeNull();
  expect(second.next.at.cactus).toBe("tile-2-2");
});

test("tapping a spot holding another plant swaps the two", () => {
  const picked = tap(level, start(level), null, "tile-1-2");
  const { next } = tap(level, picked.next, picked.selected, "ledge");
  expect(next.at).toMatchObject({ calathea: "ledge", fern: "tile-1-2" });
});

test("tapping the picked-up plant again puts it back down", () => {
  const state = start(level);
  expect(tap(level, state, "calathea", "tile-1-2")).toEqual({ selected: null, next: state });
});

test("tapping an empty spot with nothing picked up does nothing", () => {
  const state = start(level);
  expect(tap(level, state, null, "tile-3-3")).toEqual({ selected: null, next: state });
});

test("taps do nothing once the level is over", () => {
  const over = nextDay(level, nextDay(level, nextDay(level, start(level))));
  expect(tap(level, over, null, "tile-1-2")).toEqual({ selected: null, next: over });
  expect(tap(level, over, "calathea", "ledge")).toEqual({ selected: null, next: over });
});
