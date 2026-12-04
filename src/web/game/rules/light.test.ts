import { expect, test } from "bun:test";
import { PLACEHOLDER_ROOM } from "../levels/rooms";
import { LEVELS } from "../levels";
import { spots } from "./game";
import { sunPatch, tileLight } from "./light";
import { HIGH, LOW, MEDIUM, type Step } from "./types";

const L = LOW, M = MEDIUM, H = HIGH, X = null;

test("floor tile light follows the window's sun patch (rows from the back wall, columns from the window)", () => {
  // X: furniture stands there (the shelf at tile 2-0, the sideboard at tile 0-4).
  const expected: (Step | null)[][] = [
    [M, L, X, L, L],
    [M, M, L, L, L],
    [H, H, H, H, L],
    [M, H, H, H, L],
    [X, L, M, M, L],
  ];
  const level = LEVELS[0]!;
  const tiles = new Map(spots(level).filter((s) => s.tile).map((s) => [s.id, s.light]));
  const actual = expected.map((row, j) => row.map((_, i) => tiles.get(`tile-${i}-${j}`) ?? X));
  expect(actual).toEqual(expected);
});

test("a tile along the window's wall is at least medium even outside the patch", () => {
  // Tile 0-0 lies beside the window, wholly outside the patch.
  expect(tileLight(PLACEHOLDER_ROOM, 0, 0)).toBe(MEDIUM);
  expect(tileLight(PLACEHOLDER_ROOM, 1, 0)).toBe(LOW);
});

test("the sun patch is the window carried along the sun to the floor", () => {
  const patch = sunPatch(PLACEHOLDER_ROOM);
  expect(patch).toHaveLength(4);
  // The bottom edge of the window lands just inside the room, the top edge far out on the floor.
  expect(patch[0]![0]).toBeCloseTo(0.3 / 0.85);
  expect(patch[2]![0]).toBeCloseTo(6.2 / 0.85);
});
