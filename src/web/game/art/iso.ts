// The 2:1 isometric projection from room units to the SVG's coordinates, and shape helpers.
import type { Box } from "../rules/types";
import { C } from "./palette";

export type Pt = [number, number];

const SCALE = 20;
const ORIGIN: Pt = [195, 150];

/** Screen point of room point (x, y, z): floor lines run 26.6° up from horizontal. */
export function project(x: number, y: number, z = 0): Pt {
  return [ORIGIN[0] + (x - y) * SCALE, ORIGIN[1] + ((x + y) * SCALE) / 2 - z * SCALE];
}

export const n = (v: number) => +v.toFixed(1);
export const pts = (a: Pt[]) => a.map((p) => `${n(p[0])},${n(p[1])}`).join(" ");
export const poly = (a: Pt[], fill: string, extra = "") => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;
export const line = (a: Pt, b: Pt, stroke: string, width = 1, extra = "") =>
  `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;

/** A solid block: its +y face (toward the camera, left), +x face (right) and top. */
export function block({ x, y, z, dx, dy, dz }: Box, top: string, front: string, side: string): string {
  const P = project;
  return (
    poly([P(x, y + dy, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], front) +
    poly([P(x + dx, y, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x + dx, y, z + dz)], side) +
    poly([P(x, y, z + dz), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], top)
  );
}

/** A soft contact shadow under something standing at screen point p. */
export const contactShadow = (p: Pt, rx: number, ry: number) =>
  `<ellipse cx="${n(p[0])}" cy="${n(p[1] + 1)}" rx="${n(rx)}" ry="${n(ry)}" fill="${C.text}" opacity=".16" filter="url(#soft)"/>`;
