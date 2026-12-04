// Entry: opens the play log and mounts the game into the page.
import { LEVELS } from "./game/levels";
import { browserStorage, openPlaylog } from "./game/playlog";
import { mount } from "./game/view/mount";

mount(document.getElementById("root")!, LEVELS[0]!, openPlaylog(browserStorage()));
