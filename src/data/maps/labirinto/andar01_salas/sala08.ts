import type { MapDefinition } from "../../types";

// Andar 1 — 08/11: Masmorras. Grades, correntes e celas mostram que muitos prisioneiros nunca foram libertados.
export const LABIRINTO_A1_SALA08: MapDefinition = {
  id: "labirinto_a1_sala08",
  name: "Masmorras",
  startTx: 3, startTy: 10,
  indoor: true,
  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 1],
    [1, 6, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 1],
    [1, 6, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 1],
    [1, 6, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 1],
    [1, 6, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 1],
    [1, 6, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 1],
    [1, 6, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 1],
    [1, 6, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 1],
    [1, 6, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 6, 15, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ],
  wanderSpawns: [{ race: "esqueleto", tier: "esqueleto", count: 5, levelRange: { min: 6, max: 21 } }],
  patrolSpawns: [],
  buildings: [
    { spriteSrc: "/assets/buildings/cama.png", tileX: 2, tileY: 3, tilesW: 1, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/cama.png", tileX: 18, tileY: 3, tilesW: 1, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/cama.png", tileX: 2, tileY: 14, tilesW: 1, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/cama.png", tileX: 18, tileY: 14, tilesW: 1, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/caixotes.png", tileX: 9, tileY: 3, tilesW: 2, tilesH: 1, fit: "contain" }
  ],
  npcs: [],
  resourceNodes: [],
  portals: [{ tx: 0, ty: 10, targetMapId: "torre", targetTx: 39, targetTy: 26 }],
  chests: [{ tx: 10, ty: 17, name: "Fragmento — Masmorras", loot: [{ itemId: "fragmento_labirinto_a1s08", quantity: 1 }] }],
  lightSources: [{ tx: 10, ty: 10, radius: 7, kind: "fogo" }],
};
