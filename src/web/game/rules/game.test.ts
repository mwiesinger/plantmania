import { describe, expect, test } from "bun:test";
import { LEVELS } from "../levels";
import { isHappy, move, nextDay, outcome, spots, start } from "./game";
import type { State } from "./types";

const level = LEVELS[0]!;

/** The fewest-move solution: calathea onto the ledge (the fern swaps down), fern to the top shelf, cactus into the sun. */
function solveMoves(state: State): State {
  state = move(level, state, "calathea", "ledge");
  state = move(level, state, "fern", "shelf-top");
  return move(level, state, "cactus", "tile-2-2");
}

const days = (state: State, n: number) => Array.from({ length: n }).reduce<State>((s) => nextDay(level, s), state);

describe("spider mites on the calathea", () => {
  test("faint webbing after a day in the sun, visible after two, cleared a day after it moves to a spot it likes", () => {
    let state = start(level);
    expect(state.mites.calathea).toBe(0);
    state = nextDay(level, state);
    expect(state.mites.calathea).toBe(1);
    state = nextDay(level, state);
    expect(state.mites.calathea).toBe(2);
    state = move(level, state, "calathea", "ledge");
    expect(state.mites.calathea).toBe(2);
    state = nextDay(level, state);
    expect(state.mites.calathea).toBe(0);
  });

  test("no mites on a spot that is only dark or only humid", () => {
    let state = nextDay(level, start(level));
    expect(state.mites.cactus).toBe(0);
    expect(state.mites.fern).toBe(0);
    // Tile 4-0 is drier than the fern wants, but not brighter.
    state = nextDay(level, move(level, start(level), "fern", "tile-4-0"));
    expect(state.mites.fern).toBe(0);
  });

  test("mites stay on a spot the plant doesn't like, even where they don't grow", () => {
    // The bottom shelf is as dark as the calathea wants, but drier: no new mites, no clearing.
    const state = nextDay(level, move(level, nextDay(level, start(level)), "calathea", "shelf-bottom"));
    expect(state.mites.calathea).toBe(1);
  });
});

describe("mood", () => {
  test("shows right after a move, before the day passes", () => {
    const before = start(level);
    expect(isHappy(level, before, "calathea")).toBe(false);
    const after = move(level, before, "calathea", "ledge");
    expect(after.day).toBe(1);
    expect(isHappy(level, after, "calathea")).toBe(true);
    expect(isHappy(level, after, "fern")).toBe(false);
  });
});

describe("moves", () => {
  test("moving onto an occupied spot swaps the two plants", () => {
    const state = move(level, start(level), "calathea", "ledge");
    expect(state.at.calathea).toBe("ledge");
    expect(state.at.fern).toBe("tile-1-2");
  });

  test("mites travel with the plant", () => {
    const state = move(level, nextDay(level, start(level)), "calathea", "sideboard-left");
    expect(state.mites.calathea).toBe(1);
  });

  test("a spot under furniture, an unknown spot, the plant's own spot and a finished level change nothing", () => {
    const state = start(level);
    expect(spots(level).some((s) => s.id === "tile-2-0")).toBe(false);
    expect(move(level, state, "cactus", "tile-2-0")).toBe(state);
    expect(move(level, state, "cactus", "nowhere")).toBe(state);
    expect(move(level, state, "cactus", "shelf-middle-right")).toBe(state);
    const over = days(state, 3);
    expect(move(level, over, "cactus", "tile-2-2")).toBe(over);
    expect(nextDay(level, over)).toBe(over);
  });

  test("never change the state they are given", () => {
    const state = start(level);
    const copy = structuredClone(state);
    solveMoves(state);
    nextDay(level, state);
    expect(state).toEqual(copy);
  });
});

describe("outcome", () => {
  test("start is day 1, with every plant at its start and no mites", () => {
    const state = start(level);
    expect(state).toEqual({
      day: 1,
      at: { calathea: "tile-1-2", cactus: "shelf-middle-right", fern: "ledge" },
      mites: { calathea: 0, cactus: 0, fern: 0 },
    });
  });

  test("playing until the last day has passed", () => {
    expect(outcome(level, days(solveMoves(start(level)), 2))).toBe("playing");
  });

  test("solved after day 3 with every plant happy and pest-free", () => {
    expect(outcome(level, days(solveMoves(start(level)), 3))).toBe("solved");
  });

  test("not solved when nothing moves", () => {
    expect(outcome(level, days(start(level), 3))).toBe("unsolved");
  });

  test("a calathea left one day in the sun can still be solved", () => {
    expect(outcome(level, days(solveMoves(days(start(level), 1)), 2))).toBe("solved");
  });
});
