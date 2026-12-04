// A search over moves and days, used only by tests to prove each level can be solved.
import { move, nextDay, outcome, spots, start } from "./rules/game";
import type { Level, State } from "./rules/types";

/** The fewest moves that solve the level from its start, or null when nothing solves it. */
export function fewestMoves(level: Level): number | null {
  const ids = spots(level).map((s) => s.id);
  const key = (s: State) => `${s.day}|${level.plants.map((p) => `${s.at[p.id]}:${s.mites[p.id]}`).join("|")}`;
  // 0-1 breadth-first search: a day passing is free, a move costs one.
  const seen = new Set<string>();
  let frontier: State[] = [start(level)];
  for (let cost = 0; frontier.length > 0; cost++) {
    const next: State[] = [];
    const queue = [...frontier];
    while (queue.length > 0) {
      const state = queue.pop()!;
      const k = key(state);
      if (seen.has(k)) continue;
      seen.add(k);
      if (outcome(level, state) === "solved") return cost;
      const later = nextDay(level, state);
      if (later !== state) queue.push(later);
      for (const p of level.plants) {
        for (const id of ids) {
          const moved = move(level, state, p.id, id);
          if (moved !== state) next.push(moved);
        }
      }
    }
    frontier = next;
  }
  return null;
}
