// The level list, in play order.
import { HIGH, LOW, MEDIUM, type Level } from "../rules/types";
import { PLACEHOLDER_ROOM } from "./rooms";

export const LEVELS: Level[] = [
  {
    id: "first-frost",
    name: "First frost",
    days: 3,
    room: PLACEHOLDER_ROOM,
    plants: [
      { id: "calathea", species: "calathea", wants: { light: LOW, humidity: HIGH }, start: "tile-1-2" },
      { id: "cactus", species: "cactus", wants: { light: HIGH, humidity: LOW }, start: "shelf-middle-right" },
      { id: "fern", species: "fern", wants: { light: MEDIUM, humidity: MEDIUM }, start: "ledge" },
    ],
  },
];
