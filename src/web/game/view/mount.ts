// Puts the game into the page and keeps its state. The state changes only through the rules; the play log only records.
import { downloadPlaylog, type Playlog } from "../playlog";
import { start } from "../rules/game";
import type { Level, PlantId } from "../rules/types";
import { renderPlaylog, renderScreen } from "./render";
import { press, tap } from "./selection";

export function mount(root: HTMLElement, level: Level, log: Playlog): void {
  let state = start(level);
  let selected: PlantId | null = null;
  const draw = () => {
    root.innerHTML = renderScreen(level, state, selected) + renderPlaylog(log.saved);
  };
  root.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest("[data-action]")?.getAttribute("data-action");
    const spot = event.target.closest("[data-spot]")?.getAttribute("data-spot");
    if (action === "next" || action === "reset") {
      const pressed = press(level, state, action);
      state = pressed.next;
      selected = null;
      if (pressed.event) log.append(pressed.event, level.id);
    } else if (action === "export") {
      downloadPlaylog(log.events());
      return;
    } else if (spot) {
      ({ selected, next: state } = tap(level, state, selected, spot));
    } else return;
    draw();
  });
  log.append("level_started", level.id);
  draw();
}
