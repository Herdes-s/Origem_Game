import type { MapDefinition } from "../../types";

// Andar 1 — 09/11: Salão do Conselho. Documentos rasgados e cadeiras tombadas sugerem decisões desesperadas e possível traição.
export const LABIRINTO_A1_SALA09: MapDefinition = {
  id: "labirinto_a1_sala09",
  name: "Salão do Conselho",
  startTx: 3, startTy: 10,
  indoor: true,
  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ],
  wanderSpawns: [{ race: "esqueleto", tier: "esqueleto", count: 4, levelRange: { min: 5, max: 22 } }],
  patrolSpawns: [],
  buildings: [
    { spriteSrc: "/assets/buildings/banco.png", tileX: 3, tileY: 3, tilesW: 2, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/banco.png", tileX: 15, tileY: 3, tilesW: 2, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/banco.png", tileX: 3, tileY: 14, tilesW: 2, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/banco.png", tileX: 15, tileY: 14, tilesW: 2, tilesH: 1, fit: "contain" }
  ],
  npcs: [],
  resourceNodes: [],
  portals: [{ tx: 0, ty: 10, targetMapId: "torre", targetTx: 39, targetTy: 20 }],
  chests: [{ tx: 10, ty: 17, name: "Fragmento — Salão do Conselho", loot: [{ itemId: "fragmento_labirinto_a1s09", quantity: 1 }] }],
  lightSources: [{ tx: 10, ty: 10, radius: 5, kind: "fogo" }],
};
