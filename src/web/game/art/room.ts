// The room: slab, back walls, window, floor, sun patch and furniture, drawn from the room's data.
import { sunPatch } from "../rules/light";
import type { Furniture, Room } from "../rules/types";
import { block, line, poly, project as P, pts, type Pt } from "./iso";
import { C } from "./palette";

const WALL = 0.35; // wall thickness, for the cut ends
const SLAB = 0.45;

/** Shared definitions every room drawing uses: the soft blur for shadows and the patch edge. */
const defs = (floor: Pt[], window: Pt[]) => `<defs>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>
  <clipPath id="floor"><polygon points="${pts(floor)}"/></clipPath>
  <clipPath id="window"><polygon points="${pts(window)}"/></clipPath>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFD8EC"/><stop offset=".75" stop-color="${C.sky}"/><stop offset="1" stop-color="#F3F6F9"/></linearGradient>
</defs>`;

export function drawRoom(room: Room): string {
  const { w: W, d: D, h: H } = room.size;
  const win = room.window;
  const floor = [P(0, 0), P(W, 0), P(W, D), P(0, D)];
  const windowPane = [P(0, win.y0, win.z0), P(0, win.y1, win.z0), P(0, win.y1, win.z1), P(0, win.y0, win.z1)];
  let s = defs(floor, windowPane);

  // Slab under the floor, with a soft shadow beneath.
  s += `<ellipse cx="${P(W, D)[0]}" cy="${P(W, D, -SLAB)[1] + 6}" rx="190" ry="10" fill="${C.text}" opacity=".08" filter="url(#soft)"/>`;
  s += poly([P(-WALL, D), P(W, D), P(W, D, -SLAB), P(-WALL, D, -SLAB)], C.oakMid);
  s += poly([P(W, -WALL), P(W, D), P(W, D, -SLAB), P(W, -WALL, -SLAB)], C.oakShade);

  // The two back walls, their caps and cut ends, baseboards.
  s += poly([P(0, 0), P(0, D), P(0, D, H), P(0, 0, H)], C.wallShade);
  s += poly([P(0, 0), P(W, 0), P(W, 0, H), P(0, 0, H)], C.wall);
  s += poly([P(-WALL, -WALL, H), P(-WALL, D, H), P(0, D, H), P(0, 0, H), P(W, 0, H), P(W, -WALL, H)], C.wallCap);
  s += poly([P(0, D), P(-WALL, D), P(-WALL, D, H), P(0, D, H)], "#D8CFC2");
  s += poly([P(W, 0), P(W, -WALL), P(W, -WALL, H), P(W, 0, H)], "#CFC6B8");
  s += poly([P(0, 0), P(0, D), P(0, D, 0.22), P(0, 0, 0.22)], C.white);
  s += poly([P(0, 0), P(W, 0), P(W, 0, 0.22), P(0, 0, 0.22)], C.white);

  s += drawWindow(room);

  // Floor: light oak planks, then the sun patch exactly where the rules say it is.
  let fl = poly(floor, C.oak);
  for (let y = 0.75; y < D; y += 0.75) fl += line(P(0, y), P(W, y), "#CDA874", 0.7);
  fl += poly(sunPatch(room).map(([x, y]) => P(x, y)), C.sunPatch, `opacity=".55"`);
  s += `<g clip-path="url(#floor)">${fl}</g>`;

  for (const piece of room.furniture) s += drawFurniture(room, piece);
  return s;
}

function drawWindow(room: Room): string {
  const { y0, y1, z0, z1 } = room.window;
  const L = (y: number, z: number) => P(0, y, z);
  const span = (t: number) => y0 + (y1 - y0) * t;
  // Mountains as two calm ridges, snow on the far one.
  const far = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map((t, k) => L(span(t), z0 + 2.4 + (k % 2) * 0.8));
  const near = [0, 0.18, 0.36, 0.54, 0.72, 0.9, 1].map((t, k) => L(span(t), z0 + 1.8 + (k % 2) * 0.6));
  let w = `<rect x="0" y="0" width="400" height="400" fill="url(#sky)"/>`;
  w += poly([L(y0, z0), ...far, L(y1, z0)], "#B5C0CE");
  for (const p of far.filter((_, k) => k % 2 === 1)) w += poly([[p[0] - 5, p[1] + 7], p, [p[0] + 5, p[1] + 7]], C.snow);
  w += poly([L(y0, z0), ...near, L(y1, z0)], C.mountain);
  w += poly([L(y0, z0), L(y1, z0), L(y1, z0 + 1.1), L(y0, z0 + 1.1)], "#F1F4F7");
  let s = `<g clip-path="url(#window)">${w}</g>`;
  s += `<polygon points="${pts([L(y0, z0), L(y1, z0), L(y1, z1), L(y0, z1)])}" fill="none" stroke="${C.white}" stroke-width="3.2"/>`;
  s += line(L((y0 + y1) / 2, z0), L((y0 + y1) / 2, z1), C.white, 2.6);
  return s;
}

function drawFurniture(room: Room, piece: Furniture): string {
  const b = piece.box;
  const heights = [...new Set(room.surfaces.filter((s) => s.furniture === piece.id).map((s) => s.at.z))];
  const R = (x: number, z: number) => P(x, 0, z); // on the back wall
  let s = "";
  if (piece.kind === "shelf") {
    for (const z of heights) {
      s += poly([R(b.x, z - 0.14), R(b.x + b.dx, z - 0.14), R(b.x + b.dx + 0.25, z - 0.7), R(b.x + 0.25, z - 0.7)], C.text, `opacity=".05"`);
      s += block({ ...b, z: z - 0.14, dz: 0.14 }, C.white, C.whiteShade, C.whiteMid);
    }
    for (const x of [b.x, b.x + b.dx]) s += line(P(x, b.y + b.dy, b.z), P(x, b.y + b.dy, b.z + b.dz), C.white, 3.2) + line(P(x, b.y + b.dy, b.z), P(x, b.y + b.dy, b.z + b.dz), C.whiteShade, 1, `transform="translate(1.2,0)"`);
  }
  if (piece.kind === "sideboard") {
    s += poly([P(b.x, b.y), P(b.x + b.dx + 0.05, b.y), P(b.x + b.dx + 0.25, b.y + b.dy), P(b.x, b.y + b.dy)], C.text, `opacity=".07"`);
    s += block({ ...b, z: b.z + 0.1, dz: b.dz - 0.22 }, C.white, C.whiteShade, C.whiteMid);
    s += block({ ...b, z: b.z + b.dz - 0.12, dz: 0.12 }, C.oak, C.oakMid, C.oakShade);
    s += line(P(b.x + b.dx, b.y, b.dz / 2), P(b.x + b.dx, b.y + b.dy, b.dz / 2), "#D9D2C6");
  }
  if (piece.kind === "ledge") {
    // A patch of bathroom wall tiles behind the ledge.
    const x0 = b.x - 0.25, x1 = b.x + b.dx + 0.25, z0 = b.z - 0.66, z1 = b.z + 2.14;
    s += poly([R(x0, z0), R(x1, z0), R(x1, z1), R(x0, z1)], C.tile);
    for (let x = x0; x <= x1 + 0.01; x += 0.42) s += line(R(x, z0), R(x, z1), C.tileLine, 0.7);
    for (let z = z0; z <= z1 + 0.01; z += 0.42) s += line(R(x0, z), R(x1, z), C.tileLine, 0.7);
    s += poly([R(b.x, b.z), R(b.x + b.dx, b.z), R(b.x + b.dx + 0.25, b.z - 0.46), R(b.x + 0.25, b.z - 0.46)], C.text, `opacity=".05"`);
    s += block(b, C.oak, C.oakMid, C.oakShade);
  }
  return s;
}
