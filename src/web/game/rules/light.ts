// Floor light comes from the window's sun patch: what the player sees drawn is the rule.
import { HIGH, LOW, MEDIUM, type Room, type Step } from "./types";

type Point2 = [number, number];

/** A tile with at least this share of its area in the sun patch is high light ("mostly in it"). */
export const MOSTLY_IN_SUN = 0.6;
/** A tile with at least this share is medium light ("partly in it"). */
export const PARTLY_IN_SUN = 0.1;

/**
 * The sun patch on the floor: the window's four corners carried along the sun's direction down
 * to the floor, as (x, y) points. The only place the patch is computed; the art draws this.
 */
export function sunPatch(room: Room): Point2[] {
  const { y0, y1, z0, z1 } = room.window;
  const { dx, dy, dz } = room.sun;
  const hit = (y: number, z: number): Point2 => [(z / dz) * dx, y + (z / dz) * dy];
  return [hit(y0, z0), hit(y1, z0), hit(y1, z1), hit(y0, z1)];
}

/** The light on floor tile (i, j): by how much of it lies in the sun patch. */
export function tileLight(room: Room, i: number, j: number): Step {
  const s = room.floor.tileSize;
  const lit = area(clipToRect(sunPatch(room), i * s, j * s, (i + 1) * s, (j + 1) * s)) / (s * s);
  const light: Step = lit >= MOSTLY_IN_SUN ? HIGH : lit >= PARTLY_IN_SUN ? MEDIUM : LOW;
  // Tiles along the window's wall are never darker than medium.
  return i === 0 && light < MEDIUM ? MEDIUM : light;
}

/** Sutherland–Hodgman: the part of a convex polygon inside an axis-aligned rectangle. */
function clipToRect(poly: Point2[], x0: number, y0: number, x1: number, y1: number): Point2[] {
  // Each edge as a signed distance: zero or more is inside.
  const edges: ((p: Point2) => number)[] = [(p) => p[0] - x0, (p) => x1 - p[0], (p) => p[1] - y0, (p) => y1 - p[1]];
  let out = poly;
  for (const inside of edges) {
    const input = out;
    out = [];
    input.forEach((cur, k) => {
      const prev = input[(k + input.length - 1) % input.length]!;
      const a = inside(prev);
      const b = inside(cur);
      if (b >= 0) {
        if (a < 0) out.push(cross(prev, cur, a, b));
        out.push(cur);
      } else if (a >= 0) {
        out.push(cross(prev, cur, a, b));
      }
    });
  }
  return out;
}

function cross(p: Point2, q: Point2, a: number, b: number): Point2 {
  const t = a / (a - b);
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
}

/** Shoelace area. */
function area(poly: Point2[]): number {
  let sum = 0;
  poly.forEach((p, k) => {
    const q = poly[(k + 1) % poly.length]!;
    sum += p[0] * q[1] - q[0] * p[1];
  });
  return Math.abs(sum) / 2;
}
