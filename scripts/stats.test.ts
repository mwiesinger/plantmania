import { expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LEVELS } from "../src/web/game/levels";
import { EVENT_TYPES, playlogJson, type EventType, type PlayEvent } from "../src/web/game/playlog";
import { stats } from "./stats";

const [STARTED, RESET, SOLVED] = EVENT_TYPES;
const ev = (type: EventType, level: string, date: string, at = `${date}T09:00:00.000Z`): PlayEvent => ({
  type,
  level,
  at,
  date,
});

// Hand count: first-frost is opened, reset, reopened (a reload, on an evening whose UTC instant is already the
// next day), reset again, then solved: 4 attempts. It is replayed after the solve, which adds nothing; that replay
// is solved on Dec 29 without a level being started that day. window-sill is opened and reset but never solved.
// Levels are started on Dec 25, 26, 27 and 28: 4 play days (Dec 29 is not one).
const sample: PlayEvent[] = [
  ev(STARTED, "first-frost", "2026-12-25"),
  ev(RESET, "first-frost", "2026-12-25"),
  ev(STARTED, "first-frost", "2026-12-26", "2026-12-27T06:30:00.000Z"),
  ev(RESET, "first-frost", "2026-12-26", "2026-12-27T06:40:00.000Z"),
  ev(SOLVED, "first-frost", "2026-12-26", "2026-12-27T06:50:00.000Z"),
  ev(STARTED, "window-sill", "2026-12-27"),
  ev(RESET, "window-sill", "2026-12-27"),
  ev(STARTED, "first-frost", "2026-12-28"),
  ev(RESET, "first-frost", "2026-12-28"),
  ev(SOLVED, "first-frost", "2026-12-29"),
];

test("the sample log gives the hand-counted numbers", () => {
  expect(stats(sample, 12)).toEqual([
    "play_days: 4",
    "levels_started: 2",
    "levels_solved: 1/12 (8%)",
    "median_attempts_per_solved_level: 4",
    "abandoned_levels: 1",
  ]);
});

test("the median and the percent are rounded to whole numbers", () => {
  // a takes 2 attempts and b takes 5: the median is 3.5, which rounds to 4.
  const twoSolved = [
    ev(STARTED, "a", "2026-12-25"),
    ev(RESET, "a", "2026-12-25"),
    ev(SOLVED, "a", "2026-12-25"),
    ev(STARTED, "b", "2026-12-25"),
    ev(RESET, "b", "2026-12-25"),
    ev(RESET, "b", "2026-12-25"),
    ev(RESET, "b", "2026-12-25"),
    ev(RESET, "b", "2026-12-25"),
    ev(SOLVED, "b", "2026-12-25"),
  ];
  expect(stats(twoSolved, 12)).toEqual([
    "play_days: 1",
    "levels_started: 2",
    "levels_solved: 2/12 (17%)",
    "median_attempts_per_solved_level: 4",
    "abandoned_levels: 0",
  ]);
});

test("an empty log gives the zero lines", () => {
  expect(stats([], 12)).toEqual([
    "play_days: 0",
    "levels_started: 0",
    "levels_solved: 0/12 (0%)",
    "median_attempts_per_solved_level: 0",
    "abandoned_levels: 0",
  ]);
});

const run = (cwd: string, ...args: string[]) =>
  Bun.spawnSync([process.execPath, join(import.meta.dir, "stats.ts"), ...args], {
    cwd,
    stdout: "pipe",
    stderr: "pipe",
  });

const inTempDir = (use: (dir: string) => void) => {
  const dir = mkdtempSync(join(tmpdir(), "stats-test-"));
  try {
    use(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const sampleLines = () => [
  "play_days: 4",
  "levels_started: 2",
  `levels_solved: 1/${LEVELS.length} (${Math.round(100 / LEVELS.length)}%)`,
  "median_attempts_per_solved_level: 4",
  "abandoned_levels: 1",
];

test("the command prints the five lines for the log at the given path", () => {
  inTempDir((dir) => {
    const path = join(dir, "sample.json");
    writeFileSync(path, playlogJson(sample));
    const p = run(tmpdir(), path);
    expect(p.exitCode).toBe(0);
    expect(p.stdout.toString().trim().split(/\r?\n/)).toEqual(sampleLines());
  });
});

test("with no path the command reads playlog.json in the folder it runs in", () => {
  inTempDir((dir) => {
    writeFileSync(join(dir, "playlog.json"), playlogJson(sample));
    const p = run(dir);
    expect(p.exitCode).toBe(0);
    expect(p.stdout.toString().trim().split(/\r?\n/)).toEqual(sampleLines());
  });
});

test("with no path and no playlog.json the command prints the zero lines against the game's level count", () => {
  inTempDir((dir) => {
    const p = run(dir);
    expect(p.exitCode).toBe(0);
    expect(p.stdout.toString().trim().split(/\r?\n/)).toEqual([
      "play_days: 0",
      "levels_started: 0",
      `levels_solved: 0/${LEVELS.length} (0%)`,
      "median_attempts_per_solved_level: 0",
      "abandoned_levels: 0",
    ]);
  });
});

test("a path given that does not exist is an error, not zeros", () => {
  inTempDir((dir) => {
    const p = run(dir, join(dir, "mine.json"));
    expect(p.exitCode).not.toBe(0);
    expect(p.stdout.toString()).toBe("");
    expect(p.stderr.toString()).toContain("not found");
  });
});

test("a file that is not a play log fails loudly instead of printing zeros", () => {
  inTempDir((dir) => {
    const path = join(dir, "playlog.json");
    writeFileSync(path, "not json");
    const p = run(dir, path);
    expect(p.exitCode).not.toBe(0);
    expect(p.stdout.toString()).toBe("");
    expect(p.stderr.toString()).toContain("is not a play log");
  });
});
