// Lays out the screen from the game state. Pure: the same state always gives the same markup.
import { droopBadge, drops, miteBadge, suns } from "../art/badges";
import { contactShadow, n, poly, project, pts } from "../art/iso";
import { C } from "../art/palette";
import { SPECIES } from "../art/plants";
import { drawRoom } from "../art/room";
import { LEVELS } from "../levels";
import { isHappy, outcome, spot, spots } from "../rules/game";
import type { Level, PlantDef, PlantId, Spot, State, Step } from "../rules/types";
import { CAMERA, viewBox } from "./camera";

/** Plants on furniture are drawn a little smaller, so they fit between the boards. */
const ON_FURNITURE = 0.75;
const LIFT = 8;

const scale = (s: Spot) => (s.tile ? 1 : ON_FURNITURE);
const where = (level: Level, state: State, id: PlantId) => spot(level, state.at[id] ?? "")!;

export function renderRoom(level: Level, state: State, selected: PlantId | null): string {
  const occupied = new Set(Object.entries(state.at).filter(([id]) => id !== selected).map(([, s]) => s));
  let s = `<svg class="room" viewBox="${viewBox(CAMERA)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The room">`;
  s += drawRoom(level.room);
  if (selected) s += spots(level).filter((sp) => sp.tile).map((sp) => tile(level, sp, !occupied.has(sp.id))).join("");
  const plants = [...level.plants].sort((a, b) => depth(where(level, state, a.id)) - depth(where(level, state, b.id)));
  let badges = "";
  for (const p of plants) {
    const [plant, badge] = drawPlant(level, state, p, p.id === selected);
    s += plant;
    badges += badge;
  }
  s += badges;
  if (selected) s += spots(level).map((sp) => offer(sp, !occupied.has(sp.id))).join("");
  return s + "</svg>";
}

const depth = (s: Spot) => s.at.x + s.at.y;

/** A floor tile under the plants: tinted by its light, with its suns and drops when nothing stands on it. */
function tile(level: Level, sp: Spot, free: boolean): string {
  const [i, j] = sp.tile!;
  const size = level.room.floor.tileSize, e = 0.07;
  const corners = [project(i * size + e, j * size + e), project((i + 1) * size - e, j * size + e), project((i + 1) * size - e, (j + 1) * size - e), project(i * size + e, (j + 1) * size - e)];
  let s = `<g data-spot="${sp.id}">`;
  s += poly(corners, "#FFD98A", `opacity="${[0, 0.12, 0.28, 0.5][sp.light]}"`);
  s += `<polygon points="${pts(corners)}" fill="transparent" stroke="#FFFFFF" stroke-width=".9" opacity=".8"/>`;
  if (free) s += glyphs(sp, ...project(sp.at.x, sp.at.y));
  return s + "</g>";
}

/**
 * Over the plants: a surface's dashed ring, and a chip of suns and drops for every spot whose
 * tile does not already show them. On an occupied spot the chip sits over the plant's pot, so it
 * stays by its own spot and never reaches a board above.
 */
function offer(sp: Spot, free: boolean): string {
  if (sp.tile && free) return "";
  const [x, y] = project(sp.at.x, sp.at.y, sp.at.z);
  let s = `<g data-spot="${sp.id}">`;
  if (!sp.tile) {
    s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="14" ry="9" fill="transparent"/>`;
    s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="12" ry="5" fill="rgba(255,255,255,.35)" stroke="#FFFFFF" stroke-width="1.4" stroke-dasharray="3 2.5"/>`;
  }
  const w = 6 * Math.max(sp.light, sp.humidity) + 10;
  s += `<rect x="${n(x - w / 2)}" y="${n(y - 26)}" width="${w}" height="20" rx="7" fill="${C.white}" opacity=".95" stroke="${C.sand}"/>`;
  return s + glyphs(sp, x, y - 16) + "</g>";
}

/** The spot's light as counted suns above its humidity as counted drops. */
const glyphs = (sp: { light: Step; humidity: Step }, x: number, y: number) => suns(sp.light, x, y - 3.5) + drops(sp.humidity, x, y + 4.5);

function drawPlant(level: Level, state: State, p: PlantDef, lifted: boolean): [string, string] {
  const sp = where(level, state, p.id);
  const k = scale(sp);
  const [x, y] = project(sp.at.x, sp.at.y, sp.at.z);
  const happy = isHappy(level, state, p.id);
  const mites = state.mites[p.id] ?? 0;
  const { draw, height } = SPECIES[p.species];
  const rise = lifted ? LIFT : 0;
  let s = `<g data-spot="${sp.id}" data-plant="${p.id}" transform="translate(${n(x)},${n(y)}) scale(${k})">`;
  s += contactShadow([0, 0], lifted ? 19 : 15, lifted ? 6 : 4.5);
  s += `<rect x="-18" y="${-height}" width="36" height="${height + 4}" fill="transparent"/>`;
  s += `<g transform="translate(0,${-rise}) scale(${lifted ? 1.05 : 1})">${draw({ happy, mites })}</g></g>`;
  const top = y - (height + rise + 4) * k;
  const shown = [...(happy ? [] : [droopBadge]), ...(mites > 0 ? [miteBadge] : [])];
  return [s, shown.map((badge, i) => badge(x + 14 * k + 21 * i, top)).join("")];
}

const LIGHT_WORDS: Record<Step, string> = { 1: "shade", 2: "soft light", 3: "full sun" };
const HUMIDITY_WORDS: Record<Step, string> = { 1: "dry air", 2: "a little humidity", 3: "humid air" };

function note(level: Level, state: State, selected: PlantId | null): string {
  const result = outcome(level, state);
  if (result === "solved") return `<div class="card solved"><b>Solved!</b> Every plant is happy.</div>`;
  if (result === "unsolved") return `<p class="note">Not quite this time: some plants would like a different spot. Try Reset level.</p>`;
  const named = (id: PlantId) => level.plants.find((p) => p.id === id)!;
  const pick = selected ? named(selected) : null;
  if (pick) return `<p class="note">The ${pick.species} likes ${LIGHT_WORDS[pick.wants.light]} and ${HUMIDITY_WORDS[pick.wants.humidity]}. Tap a spot to move it there.</p>`;
  const mite = level.plants.find((p) => (state.mites[p.id] ?? 0) > 0);
  if (mite) {
    const lead = state.mites[mite.id] === 2 ? `Spider mites are spreading on the ${mite.species}.` : `Fine webs on the ${mite.species}.`;
    return `<p class="note">${lead} Spider mites like dry, sunny spots.</p>`;
  }
  const drooping = level.plants.find((p) => !isHappy(level, state, p.id));
  if (drooping) return `<p class="note">The ${drooping.species} would like a different spot. Tap it to pick it up.</p>`;
  return `<p class="note">Every plant looks happy. Press Next day when you're ready.</p>`;
}

export function renderScreen(level: Level, state: State, selected: PlantId | null): string {
  const over = outcome(level, state) !== "playing";
  return `<header class="top">
  <div class="level">Level ${LEVELS.indexOf(level) + 1}<b>${level.name}</b></div>
  <div class="day">Day ${Math.min(state.day, level.days)} of ${level.days}</div>
</header>
${renderRoom(level, state, selected)}
${note(level, state, selected)}
<div class="buttons">
  <button type="button" class="secondary" data-action="reset">Reset level</button>
  <button type="button" class="primary" data-action="next"${over ? " disabled" : ""}>Next day</button>
</div>`;
}

/** Below the level's controls: the play log's export, and a small notice when saving isn't working. */
export function renderPlaylog(saved: boolean): string {
  const notice = saved ? "" : `<p class="notice">Your progress may not be kept on this phone.</p>\n`;
  return `${notice}<div class="buttons">
  <button type="button" class="secondary" data-action="export">Export play log</button>
</div>`;
}
