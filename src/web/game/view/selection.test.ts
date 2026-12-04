import { expect, test } from "bun:test";
import { LEVELS } from "../levels";
import { move, nextDay, start } from "../rules/game";
import { press, tap } from "./selection";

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

test("Reset level starts a new attempt from the level's start and logs it", () => {
  const moved = move(level, start(level), "cactus", "tile-2-2");
  expect(press(level, moved, "reset")).toEqual({ next: start(level), event: "attempt_reset" });
});

test("Next day logs the solve once, on the day that solves the level", () => {
  let state = move(level, start(level), "calathea", "ledge");
  state = move(level, state, "fern", "shelf-top");
  state = move(level, state, "cactus", "tile-2-2");
  const events = [];
  for (let i = 0; i < 4; i++) {
    const pressed = press(level, state, "next");
    expect(pressed.next).toEqual(nextDay(level, state));
    events.push(pressed.event);
    state = pressed.next;
  }
  expect(events).toEqual([null, null, "level_solved", null]);
});

test("Next day never logs a solve when the level ends unsolved", () => {
  let state = start(level);
  for (let i = 0; i < 4; i++) {
    const pressed = press(level, state, "next");
    expect(pressed.event).toBeNull();
    state = pressed.next;
  }
});
