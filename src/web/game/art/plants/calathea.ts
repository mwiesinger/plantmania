// The calathea: striped oval leaves on stems, in a woven basket. Drooping leaves tilt down.
import type { PlantLook } from ".";
import { n, type Pt } from "../iso";
import { C } from "../palette";
import { mites } from "../pests";
import { basket } from "../pots";

const POT = 21;
export const height = POT + 34;

const LEAVES = [
  { angle: -140, length: 21, stem: 11 },
  { angle: -118, length: 23, stem: 14 },
  { angle: -106, length: 18, stem: 8 },
  { angle: -96, length: 25, stem: 16 },
  { angle: -82, length: 19, stem: 8 },
  { angle: -74, length: 23, stem: 14 },
  { angle: -44, length: 21, stem: 11 },
];

export function draw({ happy, mites: stage }: PlantLook): string {
  let s = "";
  const tips: Pt[] = [];
  for (const leaf of LEAVES) {
    const side = leaf.angle < -90 ? -1 : 1;
    const stemAngle = ((leaf.angle + (happy ? 0 : side * 16)) * Math.PI) / 180;
    const bladeAngle = leaf.angle + (happy ? 0 : side * 42);
    const base: Pt = [Math.cos(stemAngle) * leaf.stem, Math.sin(stemAngle) * leaf.stem];
    const L = leaf.length, w = L * 0.44;
    s += `<path d="M0,0 Q${n(base[0] * 0.4)},${n(base[1] * 0.7)} ${n(base[0])},${n(base[1])}" stroke="#6F7F4E" stroke-width="1.4" fill="none"/>`;
    const blade =
      `<path d="M0,0 Q${n(L * 0.35)},${n(-w * 0.78)} ${L},0 Q${n(L * 0.35)},${n(w * 0.78)} 0,0 Z" fill="${happy ? "#55834F" : C.leafDull}"/>` +
      `<line x1="1" y1="0" x2="${L - 2}" y2="0" stroke="${C.leafDeep}" stroke-width=".8"/>` +
      [0.25, 0.5, 0.75].map((t) => `<ellipse cx="${n(L * t)}" cy="0" rx="1.8" ry="${n(w * 0.22)}" fill="${C.leafDark}" opacity=".8"/>`).join("");
    s += `<g transform="translate(${n(base[0])},${n(base[1])}) rotate(${bladeAngle})">${blade}</g>`;
    const b = (bladeAngle * Math.PI) / 180;
    tips.push([base[0] + Math.cos(b) * L * 0.85, base[1] + Math.sin(b) * L * 0.85]);
  }
  return `${basket()}<g transform="translate(0,${-POT})">${s}${mites(tips, stage)}</g>`;
}
