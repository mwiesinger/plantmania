// The fern: arching fronds from a white pot. Drooping fronds hang lower.
import type { PlantLook } from ".";
import { n, type Pt } from "../iso";
import { C } from "../palette";
import { mites } from "../pests";
import { white } from "../pots";

const POT = 19;
export const height = POT + 30;

const FRONDS = [
  { angle: -150, length: 36, colour: "#7FA86A" },
  { angle: -125, length: 34, colour: C.leaf },
  { angle: -100, length: 30, colour: C.leafDark },
  { angle: -80, length: 30, colour: C.leafDark },
  { angle: -56, length: 34, colour: C.leaf },
  { angle: -32, length: 36, colour: "#7FA86A" },
  { angle: -112, length: 26, colour: C.leafLight },
  { angle: -68, length: 26, colour: C.leafLight },
];

export function draw({ happy, mites: stage }: PlantLook): string {
  const droop = happy ? 0 : 1;
  let s = "";
  const tips: Pt[] = [];
  for (const f of FRONDS) {
    const a = (f.angle * Math.PI) / 180;
    const mid: Pt = [Math.cos(a) * f.length * 0.45, Math.sin(a) * f.length - 6 + droop * 8];
    const end: Pt = [Math.cos(a) * f.length * 1.1, Math.sin(a) * f.length * 0.72 + 6 + droop * 14];
    // A tapered frond: out along one side of the curve and back along the other.
    const w = 5;
    s += `<path d="M0,0 Q${n(mid[0] - w)},${n(mid[1] - w)} ${n(end[0])},${n(end[1])} Q${n(mid[0] + w)},${n(mid[1] + w)} 0,0 Z" fill="${happy ? f.colour : C.leafDull}"/>`;
    s += `<path d="M0,0 Q${n(mid[0])},${n(mid[1])} ${n(end[0])},${n(end[1])}" fill="none" stroke="${C.leafDeep}" stroke-width=".7" opacity=".5"/>`;
    tips.push([end[0] * 0.8, end[1] * 0.8]);
  }
  tips.sort((p, q) => p[0] - q[0]);
  return `${white()}<g transform="translate(0,${-POT})">${s}${mites(tips, stage)}</g>`;
}
