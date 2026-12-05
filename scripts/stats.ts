// `bun run stats [path]`: prints the bet's five numbers (PRD.md, "The bet") from one player's exported play log,
// `playlog.json` in the working folder unless a path is given (`bun run` works in the project folder). With no path
// and no playlog.json it prints the same five lines with zeros; a path given that does not exist is an error.
import { existsSync, readFileSync } from "node:fs";
import { LEVELS } from "../src/web/game/levels";
import { EVENT_TYPES, type PlayEvent } from "../src/web/game/playlog";

const [STARTED, RESET, SOLVED] = EVENT_TYPES;

/** The five lines, counted from the events in the order they happened. An attempt starts when a level is
 * opened or reset; a solved level's attempts are counted up to its first solve. */
export function stats(events: readonly PlayEvent[], totalLevels: number): string[] {
  const playDays = new Set<string>();
  const started = new Set<string>();
  const attempts = new Map<string, number>();
  const solvedAttempts = new Map<string, number>();
  for (const e of events) {
    if (e.type === STARTED) {
      playDays.add(e.date);
      started.add(e.level);
    }
    if (solvedAttempts.has(e.level)) continue;
    if (e.type === STARTED || e.type === RESET) attempts.set(e.level, (attempts.get(e.level) ?? 0) + 1);
    if (e.type === SOLVED) solvedAttempts.set(e.level, attempts.get(e.level) ?? 0);
  }
  const solved = solvedAttempts.size;
  const percent = totalLevels ? Math.round((100 * solved) / totalLevels) : 0;
  const abandoned = [...started].filter((level) => !solvedAttempts.has(level)).length;
  return [
    `play_days: ${playDays.size}`,
    `levels_started: ${started.size}`,
    `levels_solved: ${solved}/${totalLevels} (${percent}%)`,
    `median_attempts_per_solved_level: ${Math.round(median([...solvedAttempts.values()]))}`,
    `abandoned_levels: ${abandoned}`,
  ];
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

function fail(message: string): never {
  console.error(`stats: ${message}`);
  process.exit(1);
}

if (import.meta.main) {
  const named = process.argv[2];
  const path = named ?? "playlog.json";
  let events: PlayEvent[] = [];
  if (existsSync(path)) {
    try {
      const parsed: unknown = JSON.parse(readFileSync(path, "utf8"));
      if (!Array.isArray(parsed)) throw new Error("not a list of events");
      events = parsed;
    } catch (error) {
      fail(`${path} is not a play log (${error instanceof Error ? error.message : error})`);
    }
  } else if (named !== undefined) fail(`${path} not found`);
  console.log(stats(events, LEVELS.length).join("\n"));
}
