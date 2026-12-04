import { expect, test } from "bun:test";
import { LEVELS } from "../levels";
import { spots } from "./game";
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
