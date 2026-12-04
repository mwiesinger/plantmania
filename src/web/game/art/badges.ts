// Badges and counted glyphs: shapes, so they read without colour.
import type { Step } from "../rules/types";
import { n } from "./iso";
import { C } from "./palette";

const disc = `<circle r="9.5" fill="${C.white}" stroke="${C.sand}" stroke-width="1.2"/>`;

/** A wilting leaf: the plant would like a different spot. */
export const droopBadge = (x: number, y: number) =>
  `<g transform="translate(${n(x)},${n(y)})">${disc}<path d="M-3,-5 Q2,-6 2.5,1" stroke="#9A8A52" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M2.5,0 Q-1.5,2.5 0.5,6.5 Q5.5,4 2.5,0 Z" fill="#B59A5A"/></g>`;

/** A mite with six legs. */
export function miteBadge(x: number, y: number): string {
  let s = `<g transform="translate(${n(x)},${n(y)})">${disc}<ellipse cx="0" cy="0.5" rx="2.9" ry="3.6" fill="${C.terraShade}"/><circle cx="0" cy="-3.6" r="1.7" fill="${C.terraShade}"/>`;
  for (const side of [1, -1]) for (const dy of [-1.5, 0.8, 3]) s += `<line x1="${side * 2.4}" y1="${dy}" x2="${side * 5.6}" y2="${n(dy + (dy - 0.8) * 0.6)}" stroke="${C.terraShade}" stroke-width="1" stroke-linecap="round"/>`;
  return s + "</g>";
}

/** `count` small suns in a row centred on (x, y). */
export function suns(count: Step, x: number, y: number): string {
  let s = "";
  for (let i = 0; i < count; i++) s += `<circle cx="${n(x + (i - (count - 1) / 2) * 6)}" cy="${n(y)}" r="2.1" fill="${C.sunBadge}" stroke="#FFF7E6" stroke-width=".8"/>`;
  return s;
}

/** `count` small drops in a row centred on (x, y). */
export function drops(count: Step, x: number, y: number): string {
  let s = "";
  for (let i = 0; i < count; i++) {
    const cx = x + (i - (count - 1) / 2) * 6;
    s += `<path d="M${n(cx)},${n(y - 3)} Q${n(cx + 2.4)},${n(y)} ${n(cx + 2.1)},${n(y + 0.9)} A2.1,2.1 0 0 1 ${n(cx - 2.1)},${n(y + 0.9)} Q${n(cx - 2.4)},${n(y)} ${n(cx)},${n(y - 3)} Z" fill="${C.dropBadge}" stroke="#F4F9FC" stroke-width=".7"/>`;
  }
  return s;
}
