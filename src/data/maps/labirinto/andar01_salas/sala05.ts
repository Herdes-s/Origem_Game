import type { MapDefinition } from "../../types";

// Sala 05 do andar 1 do Labirinto da Origem — última sala antes da
// escada pro andar 2 (ainda não existe). Mesmo padrão das anteriores,
// só com 1 esqueleto a mais e level mais alto (última sala do andar).
// Objetivo: pegar "fragmento_labirinto_a1s05".
export const LABIRINTO_A1_SALA05: MapDefinition = {
  id: "labirinto_a1_sala05",
  name: "Capela Esquecida",
  startTx: 11,
  startTy: 18, // só usado se esse mapa virar o inicial (não é o caso)
  indoor: true, // sala do labirinto — escura sem luz própria (v0.6)

  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 7, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 5, 5, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],

  wanderSpawns: [
    {
      race: "esqueleto",
      tier: "esqueleto",
      count: 4,
      levelRange: { min: 20, max: 25 },
    },
  ],
  patrolSpawns: [],
  buildings: [
    {
      spriteSrc: "/assets/buildings/altar.png",
      tileX: 9,
      tileY: 3,
      tilesW: 4,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 4,
    },
  ],
  npcs: [],
  resourceNodes: [],
  portals: [
    // Porta de volta bate com a entrada aberta na parede ESQUERDA do
    // corredor (torre.ty=30) — ver andar01.ts.
    { tx: 11, ty: 19, targetMapId: "torre", targetTx: 3, targetTy: 14 },
    { tx: 10, ty: 19, targetMapId: "torre", targetTx: 3, targetTy: 14 },
  ],
  chests: [
    {
      tx: 10,
      ty: 1,
      name: "Fragmento — Capela Esquecida",
      loot: [{ itemId: "fragmento_labirinto_a1s05", quantity: 1 }],
    },
  ],
  lightSources: [{ tx: 10, ty: 10, radius: 7, kind: "fogo" }],
};
