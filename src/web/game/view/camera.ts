// The camera: which part of the drawing the room's SVG shows. A tap-to-zoom later changes only this.
export interface Camera {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The whole room, framed for a 390 px wide phone. */
export const CAMERA: Camera = { x: 0, y: 0, w: 390, h: 350 };

export const viewBox = (c: Camera) => `${c.x} ${c.y} ${c.w} ${c.h}`;
