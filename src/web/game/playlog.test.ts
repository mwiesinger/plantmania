import { expect, test } from "bun:test";
import { EVENT_TYPES, openPlaylog, playEvent, playlogJson, type EventType, type StorageLike } from "./playlog";

const KEY = "plantmania.playlog";
const fakeStorage = (): StorageLike & { map: Map<string, string> } => {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
};
const clock = () => {
  let minute = 0;
  return () => new Date(2026, 11, 25, 9, minute++);
};

test("the event names are the three the bet counts", () => {
  expect([...EVENT_TYPES]).toEqual(["level_started", "attempt_reset", "level_solved"]);
});

test("an event holds its type, level id, timestamp and the player's local date", () => {
  // Late evening west of UTC is already the next day in UTC, so only the local date gives December 24.
  const zone = process.env.TZ;
  process.env.TZ = "America/Los_Angeles";
  try {
    const lateEvening = new Date(2026, 11, 24, 23, 59);
    expect(lateEvening.toISOString().slice(0, 10)).toBe("2026-12-25");
    expect(playEvent("level_started", "first-frost", lateEvening)).toEqual({
      type: "level_started",
      level: "first-frost",
      at: lateEvening.toISOString(),
      date: "2026-12-24",
    });
    expect(playEvent("level_solved", "first-frost", new Date(2027, 0, 7, 0, 1)).date).toBe("2027-01-07");
  } finally {
    if (zone === undefined) delete process.env.TZ;
    else process.env.TZ = zone;
  }
});

test("appending keeps events in order and stores them", () => {
  const storage = fakeStorage();
  const log = openPlaylog(storage, clock());
  log.append("level_started", "first-frost");
  log.append("attempt_reset", "first-frost");
  log.append("level_solved", "first-frost");
  expect(log.events().map((e) => e.type)).toEqual(["level_started", "attempt_reset", "level_solved"]);
  expect(JSON.parse(storage.map.get(KEY)!)).toEqual([...log.events()]);
  expect(log.saved).toBe(true);
});

test("a reopened log reads back what was stored and keeps growing", () => {
  const storage = fakeStorage();
  const now = clock();
  const first = openPlaylog(storage, now);
  first.append("level_started", "first-frost");
  first.append("attempt_reset", "first-frost");
  const reloaded = openPlaylog(storage, now);
  expect(reloaded.events()).toEqual(first.events());
  reloaded.append("level_started", "first-frost");
  expect(reloaded.events().map((e) => e.type)).toEqual(["level_started", "attempt_reset", "level_started"]);
  expect(JSON.parse(storage.map.get(KEY)!)).toHaveLength(3);
});

test("when saving fails, appending goes on in memory and the log says it isn't saved", () => {
  const full: StorageLike = {
    getItem: () => null,
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  };
  const log = openPlaylog(full, clock());
  expect(log.saved).toBe(true);
  expect(() => log.append("level_started", "first-frost")).not.toThrow();
  expect(log.saved).toBe(false);
  expect(log.events()).toHaveLength(1);

  const none = openPlaylog(null, clock());
  expect(none.saved).toBe(false);
  none.append("level_started", "first-frost");
  expect(none.events()).toHaveLength(1);
});

test("an unreadable stored log starts empty and says it isn't saved", () => {
  for (const stored of ["not json", "{}"]) {
    const storage = fakeStorage();
    storage.map.set(KEY, stored);
    const log = openPlaylog(storage, clock());
    expect(log.events()).toEqual([]);
    expect(log.saved).toBe(false);
  }
  const blocked: StorageLike = {
    getItem: () => {
      throw new Error("SecurityError");
    },
    setItem: () => {},
  };
  expect(openPlaylog(blocked, clock()).saved).toBe(false);
});

test("two pages open on one log both add to it", () => {
  const storage = fakeStorage();
  const now = clock();
  const older = openPlaylog(storage, now);
  older.append("level_started", "first-frost");
  const newer = openPlaylog(storage, now);
  newer.append("level_started", "first-frost");
  newer.append("level_solved", "first-frost");
  older.append("attempt_reset", "first-frost");
  const types: EventType[] = ["level_started", "level_started", "level_solved", "attempt_reset"];
  expect(JSON.parse(storage.map.get(KEY)!).map((e: { type: string }) => e.type)).toEqual(types);
  expect(older.events().map((e) => e.type)).toEqual(types);
  expect(newer.events().map((e) => e.type)).toEqual(types);
});

test("the exported file is every event, in order", () => {
  const log = openPlaylog(fakeStorage(), clock());
  log.append("level_started", "first-frost");
  log.append("level_solved", "first-frost");
  expect(JSON.parse(playlogJson(log.events()))).toEqual([...log.events()]);
});
