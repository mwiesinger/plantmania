// One drawing per species, each taking the plant's state. Drawn standing on (0, 0).
import type { MiteStage, Species } from "../../rules/types";
import * as cactus from "./cactus";
import * as calathea from "./calathea";
import * as fern from "./fern";

export interface PlantLook {
  happy: boolean;
  mites: MiteStage;
}

export const SPECIES: Record<Species, { draw(look: PlantLook): string; height: number }> = { cactus, fern, calathea };
