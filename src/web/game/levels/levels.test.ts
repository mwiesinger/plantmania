import { expect, test } from "bun:test";
import { fewestMoves } from "../solver";
import { LEVELS } from ".";

for (const level of LEVELS) {
  test(`level "${level.name}" can be solved in ${level.days} days`, () => {
    const moves = fewestMoves(level);
    console.log(`${level.name}: fewest moves ${moves}`);
    expect(moves).not.toBeNull();
  });
}
