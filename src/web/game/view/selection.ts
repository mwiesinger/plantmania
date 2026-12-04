// Taps and button presses become moves: tap a plant to pick it up, then a spot to move it there.
import type { EventType } from "../playlog";
import { move, nextDay, outcome, start } from "../rules/game";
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

export type Press = "next" | "reset";

export interface Pressed {
  next: State;
  /** What the press adds to the play log, if anything. */
  event: EventType | null;
}

/** "Reset level" ends the attempt and starts a new one; "Next day" that brings the level to solved logs the solve. */
export function press(level: Level, state: State, action: Press): Pressed {
  if (action === "reset") return { next: start(level), event: "attempt_reset" };
  const next = nextDay(level, state);
  const solved = outcome(level, state) !== "solved" && outcome(level, next) === "solved";
  return { next, event: solved ? "level_solved" : null };
}
