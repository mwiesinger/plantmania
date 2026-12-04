// The shapes the game is made of. Rooms and levels are data (see `levels/`); the rules read them.
//
// Room coordinates are in room units: x runs from the window wall (x = 0, the left wall on
// screen) to the right, y from the back wall (y = 0, the right wall on screen) toward the
// camera, and z up from the floor.

/** A step of light or humidity: 1 low, 2 medium, 3 high. Drawn as that many suns or drops. */
export type Step = 1 | 2 | 3;
export const LOW = 1;
export const MEDIUM = 2;
export const HIGH = 3;

export type SpotId = string;
export type PlantId = string;
export type Species = "cactus" | "fern" | "calathea";

/** 0 none, 1 faint webbing, 2 visible infestation. */
export type MiteStage = 0 | 1 | 2;

export interface Point3 {
  x: number;
  y: number;
  z: number;
}

export interface Conditions {
  light: Step;
  humidity: Step;
}

export interface Box {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
}

export interface Furniture {
  id: string;
  kind: "shelf" | "sideboard" | "ledge";
  box: Box;
  /** Furniture standing on the floor blocks the tiles under it. */
  standsOnFloor: boolean;
}

/** A place on a piece of furniture where one pot fits. `at` is where the pot stands. */
export interface Surface extends Conditions {
  id: SpotId;
  furniture: string;
  at: Point3;
}

export interface Room {
  size: { w: number; d: number; h: number };
  /** The window on the x = 0 wall, from y0 to y1 and z0 to z1. */
  window: { y0: number; y1: number; z0: number; z1: number };
  /** Direction the sunlight travels (into the room, and down). */
  sun: { dx: number; dy: number; dz: number };
  floor: { tiles: number; tileSize: number; humidity: Step };
  furniture: Furniture[];
  surfaces: Surface[];
}

export interface PlantDef {
  id: PlantId;
  species: Species;
  wants: Conditions;
  start: SpotId;
}

export interface Level {
  id: string;
  name: string;
  days: number;
  room: Room;
  plants: PlantDef[];
}

/** Anywhere a plant can stand: a free floor tile or a surface. */
export interface Spot extends Conditions {
  id: SpotId;
  at: Point3;
  /** Column and row, for floor tiles. */
  tile?: [number, number];
}

export interface State {
  /** 1-based. Greater than `level.days` once the last day has passed. */
  day: number;
  at: Record<PlantId, SpotId>;
  mites: Record<PlantId, MiteStage>;
}

export type Outcome = "playing" | "solved" | "unsolved";
