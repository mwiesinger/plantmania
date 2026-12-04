// The play log: what the player did, kept on the device and leaving it only through "Export play log".
// Imported by scripts/stats.ts too, so nothing here touches the page outside browserStorage and downloadPlaylog.

export const EVENT_TYPES = ["level_started", "attempt_reset", "level_solved"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export interface PlayEvent {
  type: EventType;
  level: string;
  /** The instant, as an ISO timestamp (UTC). */
  at: string;
  /** The player's own calendar date, YYYY-MM-DD in their time zone. */
  date: string;
}

export function playEvent(type: EventType, level: string, when: Date): PlayEvent {
  const pad = (n: number) => String(n).padStart(2, "0");
  const date = `${when.getFullYear()}-${pad(when.getMonth() + 1)}-${pad(when.getDate())}`;
  return { type, level, at: when.toISOString(), date };
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const KEY = "plantmania.playlog";

export type Playlog = ReturnType<typeof openPlaylog>;

/** Opens the log kept in storage. Storage is read again before every append and every export, so pages open
 * side by side (another tab, an older tab) add to one log instead of overwriting each other. When storage can't
 * be read or written, play goes on, this session's events are kept in memory, and `saved` turns false for the
 * rest of the session. */
export function openPlaylog(storage: StorageLike | null, now: () => Date = () => new Date()) {
  let saved = storage !== null;
  let all: PlayEvent[] = [];
  // Takes the stored log as the current one; on trouble, stops using storage and keeps what is in memory.
  const reread = () => {
    if (!saved) return;
    try {
      const parsed: unknown = JSON.parse(storage!.getItem(KEY) ?? "[]");
      if (!Array.isArray(parsed)) throw new Error("the stored play log is not a list");
      all = parsed;
    } catch {
      saved = false;
    }
  };
  reread();
  return {
    append(type: EventType, level: string): void {
      reread();
      all.push(playEvent(type, level, now()));
      if (!saved) return;
      try {
        storage!.setItem(KEY, JSON.stringify(all));
      } catch {
        saved = false;
      }
    },
    events(): readonly PlayEvent[] {
      reread();
      return all;
    },
    get saved(): boolean {
      return saved;
    },
  };
}

/** The exported file: every event in the order it happened, as a top-level JSON array. */
export function playlogJson(events: readonly PlayEvent[]): string {
  return JSON.stringify(events, null, 2);
}

/** The page's local storage, or null where the browser refuses it (private modes, blocked storage). */
export function browserStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Saves the log as playlog.json through the browser's download; no request leaves the page. */
export function downloadPlaylog(events: readonly PlayEvent[]): void {
  const url = URL.createObjectURL(new Blob([playlogJson(events)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "playlog.json";
  link.click();
  // Some mobile browsers read the file after click returns, so let go of it a moment later.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
