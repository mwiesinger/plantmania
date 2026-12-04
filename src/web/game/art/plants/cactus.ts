// The ribbed cactus in a terracotta pot.
import type { PlantLook } from ".";
import type { Pt } from "../iso";
import { C } from "../palette";
import { mites } from "../pests";
import { terracotta } from "../pots";

const POT = 23;
export const height = POT + 47;

export function draw({ happy, mites: stage }: PlantLook): string {
  const body = happy ? C.leaf : C.leafDull;
  const lit = happy ? "#7FA86A" : C.leafDullLight;
  const column = (x: number, y: number, w: number, h: number) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${body}"/><rect x="${x + 1}" y="${y + 1.5}" width="${w * 0.38}" height="${h - 3}" rx="${w * 0.19}" fill="${lit}"/>`;
  let s = column(-15, -33, 7, 16) + `<rect x="-15" y="-22" width="10" height="6" rx="3" fill="${body}"/>`;
  s += column(8, -38, 6.5, 14) + `<rect x="5" y="-29" width="9" height="5.5" rx="2.75" fill="${body}"/>`;
  s += column(-7, -46, 14, 46);
  for (const x of [-2.4, 2.4]) s += `<line x1="${x}" y1="-43" x2="${x}" y2="-2" stroke="${C.leafDark}" stroke-width="1" opacity=".55"/>`;
  const tips: Pt[] = [[-11.5, -32], [-5, -40], [0, -46], [5, -40], [11, -37]];
  return `${terracotta()}<g transform="translate(0,${-POT}) rotate(${happy ? 0 : -8})">${s}${mites(tips, stage)}</g>`;
}
