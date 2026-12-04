// Spider mites drawn over a plant: web strands between leaf tips, and pale specks at stage 2.
import type { MiteStage } from "../rules/types";
import { n, type Pt } from "./iso";

/** `tips` are the plant's leaf tips; strands join neighbouring tips, more of them at stage 2. */
export function mites(tips: Pt[], stage: MiteStage): string {
  if (stage === 0 || tips.length < 2) return "";
  const pairs = tips.slice(1).map((t, k) => [tips[k]!, t] as const);
  const strands = stage === 1 ? pairs.filter((_, k) => k % 2 === 0) : [...pairs, [tips[0]!, tips[tips.length - 1]!] as const];
  let s = "";
  for (const [a, b] of strands) {
    s += `<path d="M${n(a[0])},${n(a[1])} Q${n((a[0] + b[0]) / 2)},${n((a[1] + b[1]) / 2 + 3)} ${n(b[0])},${n(b[1])}" fill="none" stroke="#FFFFFF" stroke-width="${stage === 1 ? 0.6 : 0.9}" opacity=".9"/>`;
  }
  if (stage === 2) {
    for (const [x, y] of tips) for (const k of [0.45, 0.65, 0.85]) s += `<circle cx="${n(x * k)}" cy="${n(y * k)}" r=".8" fill="#F6F2E4"/>`;
  }
  return s;
}
