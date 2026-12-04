// Taps become moves: tap a plant to pick it up, then a spot to move it there.
import { move, outcome } from "../rules/game";
import type { Level, PlantId, SpotId, State } from "../rules/types";

export interface Tapped {
  selected: PlantId | null;
  next: State;
}

export function tap(level: Level, state: State, selected: PlantId | null, spot: SpotId): Tapped {
  if (outcome(level, state) !== "playing") return { selected: null, next: state };
  if (selected === null) {
    const here = Object.keys(state.at).find((id) => state.at[id] === spot) ?? null;
    return { selected: here, next: state };
  }
  return { selected: null, next: move(level, state, selected, spot) };
}
