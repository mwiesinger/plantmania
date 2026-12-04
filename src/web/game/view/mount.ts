// Puts the game into the page and keeps its state. The state changes only through the rules.
import { nextDay, start } from "../rules/game";
import type { Level, PlantId } from "../rules/types";
import { renderScreen } from "./render";
import { tap } from "./selection";

export function mount(root: HTMLElement, level: Level): void {
  let state = start(level);
  let selected: PlantId | null = null;
  const draw = () => {
    root.innerHTML = renderScreen(level, state, selected);
  };
  root.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest("[data-action]")?.getAttribute("data-action");
    const spot = event.target.closest("[data-spot]")?.getAttribute("data-spot");
    if (action === "next") {
      state = nextDay(level, state);
      selected = null;
    } else if (action === "reset") {
      state = start(level);
      selected = null;
    } else if (spot) {
      ({ selected, next: state } = tap(level, state, selected, spot));
    } else return;
    draw();
  });
  draw();
}
