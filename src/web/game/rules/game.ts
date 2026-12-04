// The pure simulation: which spots exist, each plant's mood, moves, days, and the outcome.
// No DOM, no clock, no randomness, and inputs are never changed: every step returns a new state.
import { tileLight } from "./light";
import type { Conditions, Level, MiteStage, Outcome, PlantDef, PlantId, Room, Spot, SpotId, State } from "./types";

const spotCache = new WeakMap<Room, Spot[]>();

/** Every spot a plant can stand on: the free floor tiles, then the surfaces. */
export function spots(level: Level): Spot[] {
  const room = level.room;
  const cached = spotCache.get(room);
  if (cached) return cached;
  const { tiles, tileSize, humidity } = room.floor;
  const blocked = (x: number, y: number) =>
    room.furniture.some(({ standsOnFloor, box }) => standsOnFloor && x >= box.x && x <= box.x + box.dx && y >= box.y && y <= box.y + box.dy);
  const list: Spot[] = [];
  for (let j = 0; j < tiles; j++) {
    for (let i = 0; i < tiles; i++) {
      const at = { x: (i + 0.5) * tileSize, y: (j + 0.5) * tileSize, z: 0 };
      if (blocked(at.x, at.y)) continue;
      list.push({ id: `tile-${i}-${j}`, at, tile: [i, j], light: tileLight(room, i, j), humidity });
    }
  }
  for (const { id, at, light, humidity } of room.surfaces) list.push({ id, at, light, humidity });
  spotCache.set(room, list);
  return list;
}

export function spot(level: Level, id: SpotId): Spot | undefined {
  return spots(level).find((s) => s.id === id);
}

function plant(level: Level, id: PlantId): PlantDef {
  const def = level.plants.find((p) => p.id === id);
  if (!def) throw new Error(`No plant "${id}" in level "${level.id}"`);
  return def;
}

function conditionsOf(level: Level, state: State, id: PlantId): Conditions {
  const where = spot(level, state.at[id] ?? "");
  if (!where) throw new Error(`Plant "${id}" is not on a spot in level "${level.id}"`);
  return where;
}

/** A plant is happy when its spot's light and humidity both match what it wants. */
export function isHappy(level: Level, state: State, id: PlantId): boolean {
  const { wants } = plant(level, id);
  const here = conditionsOf(level, state, id);
  return here.light === wants.light && here.humidity === wants.humidity;
}

export function start(level: Level): State {
  return {
    day: 1,
    at: Object.fromEntries(level.plants.map((p) => [p.id, p.start])),
    mites: Object.fromEntries(level.plants.map((p) => [p.id, 0 as MiteStage])),
  };
}

export function isOver(level: Level, state: State): boolean {
  return state.day > level.days;
}

/** Move a plant to a spot. A plant already there swaps places with it; pests travel with each. */
export function move(level: Level, state: State, id: PlantId, to: SpotId): State {
  const from = state.at[id];
  if (isOver(level, state) || from === undefined || from === to || !spot(level, to)) return state;
  const at = { ...state.at, [id]: to };
  for (const [other, where] of Object.entries(state.at)) if (other !== id && where === to) at[other] = from;
  return { ...state, at };
}

/**
 * The day passes. A plant on a spot brighter and drier than it wants gets spider mites, one stage
 * per day up to 2; mites clear after a day on a spot the plant likes.
 */
export function nextDay(level: Level, state: State): State {
  if (isOver(level, state)) return state;
  const mites: Record<PlantId, MiteStage> = {};
  for (const { id, wants } of level.plants) {
    const here = conditionsOf(level, state, id);
    const stage = state.mites[id] ?? 0;
    if (here.light > wants.light && here.humidity < wants.humidity) mites[id] = stage === 0 ? 1 : 2;
    else if (isHappy(level, state, id)) mites[id] = 0;
    else mites[id] = stage;
  }
  return { ...state, day: state.day + 1, mites };
}

/** Solved once the last day has passed with every plant happy and free of pests. */
export function outcome(level: Level, state: State): Outcome {
  if (!isOver(level, state)) return "playing";
  const fine = level.plants.every((p) => isHappy(level, state, p.id) && (state.mites[p.id] ?? 0) === 0);
  return fine ? "solved" : "unsolved";
}
