// Entry: mounts the game into the page.
import { LEVELS } from "./game/levels";
import { mount } from "./game/view/mount";

mount(document.getElementById("root")!, LEVELS[0]!);
