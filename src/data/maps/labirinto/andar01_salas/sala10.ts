import type { MapDefinition } from "../../types";

// Andar 1 — 10/11: Antecâmara do Trono. A guarda real fez sua última defesa diante das portas do trono.
export const LABIRINTO_A1_SALA10: MapDefinition = {
  id: "labirinto_a1_sala10",
  name: "Antecâmara do Trono",
  startTx: 3, startTy: 10,
  indoor: true,
  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 6, 6, 6, 1],
    [1, 6, 6, 6, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 6, 6, 6, 1],
    [5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ],
  wanderSpawns: [{ race: "esqueleto", tier: "esqueleto", count: 5, levelRange: { min: 2, max: 23 } }],
  patrolSpawns: [],
  buildings: [
    { spriteSrc: "/assets/buildings/poste_lanterna.png", tileX: 3, tileY: 3, tilesW: 1, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/poste_lanterna.png", tileX: 17, tileY: 3, tilesW: 1, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/poste_lanterna.png", tileX: 3, tileY: 14, tilesW: 1, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/poste_lanterna.png", tileX: 17, tileY: 14, tilesW: 1, tilesH: 1, fit: "contain" }
  ],
  npcs: [],
  resourceNodes: [],
  portals: [{ tx: 0, ty: 10, targetMapId: "torre", targetTx: 39, targetTy: 14 }],
  chests: [{ tx: 10, ty: 17, name: "Fragmento — Antecâmara do Trono", loot: [{ itemId: "fragmento_labirinto_a1s10", quantity: 1 }] }],
  lightSources: [{ tx: 10, ty: 10, radius: 7, kind: "fogo" }],
};
