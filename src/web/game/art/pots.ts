// Pots, drawn standing on (0, 0) and rising to y = -height.
import { poly } from "./iso";
import { C } from "./palette";

export function terracotta(): string {
  const h = 20, top = 26, bottom = 18;
  return (
    poly([[-bottom / 2, 0], [0, 0], [0, -h], [-top / 2, -h]], C.terra) +
    poly([[0, 0], [bottom / 2, 0], [top / 2, -h], [0, -h]], C.terraShade) +
    `<rect x="${-top / 2 - 2}" y="${-h - 5}" width="${top + 4}" height="6" rx="1.6" fill="#D4896B"/>` +
    `<ellipse cx="0" cy="${-h - 5}" rx="${top / 2}" ry="2.6" fill="${C.soil}"/>`
  );
}

export function white(): string {
  const h = 19, top = 27, bottom = 21;
  return (
    `<path d="M${-bottom / 2},0 Q${-top / 2 - 1},${-h / 2} ${-top / 2},${-h} L0,${-h} L0,0 Z" fill="${C.white}"/>` +
    `<path d="M${bottom / 2},0 Q${top / 2 + 1},${-h / 2} ${top / 2},${-h} L0,${-h} L0,0 Z" fill="${C.whiteShade}"/>` +
    `<ellipse cx="0" cy="${-h}" rx="${top / 2}" ry="3" fill="${C.soil}"/>`
  );
}

export function basket(): string {
  const h = 19, top = 28, bottom = 22;
  let s = poly([[-bottom / 2, 0], [0, 0], [0, -h], [-top / 2, -h]], C.rattan) + poly([[0, 0], [bottom / 2, 0], [top / 2, -h], [0, -h]], C.rattanShade);
  for (let y = -4; y > -h; y -= 4) {
    const k = 1 + (-y / h) * ((top - bottom) / bottom);
    s += `<line x1="${(-bottom / 2) * k}" y1="${y}" x2="${(bottom / 2) * k}" y2="${y}" stroke="#8E6E3E" stroke-width=".7" opacity=".55"/>`;
  }
  return s + `<rect x="${-top / 2 - 1}" y="${-h - 3}" width="${top + 2}" height="4" rx="2" fill="#D6B67F"/><ellipse cx="0" cy="${-h - 3}" rx="${top / 2 - 1}" ry="2.4" fill="${C.soil}"/>`;
}
