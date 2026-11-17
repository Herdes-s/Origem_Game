import type { MapDefinition } from "../../types";

// Andar 1 — 06/11: Salão dos Escribas. Estantes e mesas de escrita guardam registros interrompidos às pressas.
export const LABIRINTO_A1_SALA06: MapDefinition = {
  id: "labirinto_a1_sala06",
  name: "Salão dos Escribas",
  startTx: 3, startTy: 10,
  indoor: true,
  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ],
  wanderSpawns: [{ race: "esqueleto", tier: "esqueleto", count: 2, levelRange: { min: 3, max: 19 } }],
  patrolSpawns: [],
  buildings: [
    { spriteSrc: "/assets/buildings/banco.png", tileX: 3, tileY: 3, tilesW: 2, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/banco.png", tileX: 15, tileY: 3, tilesW: 2, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/banco.png", tileX: 3, tileY: 14, tilesW: 2, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/banco.png", tileX: 15, tileY: 14, tilesW: 2, tilesH: 1, fit: "contain" }
  ],
  npcs: [],
  resourceNodes: [],
  portals: [{ tx: 0, ty: 10, targetMapId: "torre", targetTx: 39, targetTy: 38 }],
  chests: [{ tx: 10, ty: 17, name: "Fragmento — Salão dos Escribas", loot: [{ itemId: "fragmento_labirinto_a1s06", quantity: 1 }] }],
  lightSources: [{ tx: 10, ty: 10, radius: 5, kind: "fogo" }],
};
