// The rooms, defined once. Levels place plants in them.
import { HIGH, LOW, MEDIUM, type Room } from "../rules/types";

/** Phase 1's placeholder room: a sunny window, a shady shelf, a bathroom ledge. */
export const PLACEHOLDER_ROOM: Room = {
  size: { w: 9, d: 9, h: 7 },
  window: { y0: 2.2, y1: 6.2, z0: 0.3, z1: 6.2 },
  sun: { dx: 1, dy: 0.3, dz: 0.85 },
  floor: { tiles: 5, tileSize: 1.8, humidity: LOW },
  furniture: [
    { id: "shelf", kind: "shelf", box: { x: 3.4, y: 0, z: 0, dx: 2.8, dy: 1.3, dz: 6.2 }, standsOnFloor: true },
    { id: "sideboard", kind: "sideboard", box: { x: 0, y: 6.9, z: 0, dx: 1.1, dy: 2.0, dz: 1.22 }, standsOnFloor: true },
    { id: "ledge", kind: "ledge", box: { x: 6.6, y: 0, z: 2.16, dx: 2.0, dy: 0.85, dz: 0.14 }, standsOnFloor: false },
  ],
  surfaces: [
    { id: "shelf-bottom", furniture: "shelf", at: { x: 5.5, y: 0.65, z: 0.9 }, light: LOW, humidity: MEDIUM },
    { id: "shelf-middle-left", furniture: "shelf", at: { x: 4.1, y: 0.65, z: 3.2 }, light: LOW, humidity: MEDIUM },
    { id: "shelf-middle-right", furniture: "shelf", at: { x: 5.5, y: 0.65, z: 3.2 }, light: LOW, humidity: MEDIUM },
    { id: "shelf-top", furniture: "shelf", at: { x: 5.5, y: 0.65, z: 6.0 }, light: MEDIUM, humidity: MEDIUM },
    { id: "sideboard-left", furniture: "sideboard", at: { x: 0.55, y: 7.4, z: 1.22 }, light: MEDIUM, humidity: LOW },
    { id: "sideboard-right", furniture: "sideboard", at: { x: 0.55, y: 8.4, z: 1.22 }, light: MEDIUM, humidity: LOW },
    { id: "ledge", furniture: "ledge", at: { x: 7.4, y: 0.42, z: 2.3 }, light: LOW, humidity: HIGH },
  ],
};
