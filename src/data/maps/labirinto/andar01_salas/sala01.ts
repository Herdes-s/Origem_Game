import type { MapDefinition } from "../../types";

// Sala 01 do andar 1 do Labirinto da Origem — tema caverna (um dos
// biomas repetidos, como combinado). Objetivo: pegar o item
// "fragmento_labirinto_a1s01" que o corpo de um aventureiro anterior
// guarda (ver resourceNodes) — GamePage detecta o item no inventário e
// chama handleCompleteLabirintoRoom (ver data/maps/labirinto/index.ts
// pra onde esse mapId+item estão registrados).
export const LABIRINTO_A1_SALA01: MapDefinition = {
  id: "labirinto_a1_sala01",
  name: "Câmara dos Ecos",
  startTx: 10,
  startTy: 17, // só usado se esse mapa virar o inicial (não é o caso)

  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 7, 7, 7, 7, 7, 7, 7, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 6, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],

  // Slimes vagando pela sala — mesmo bicho já usado na caverna/floresta,
  // só reaproveitando (combinado: só bioma/monstro se repete, o mapa em
  // si é único).
  wanderSpawns: [
    {
      race: "esqueleto",
      tier: "esqueleto",
      count: 3,
      levelRange: { min: 8, max: 20 },
    },
  ],
  patrolSpawns: [],
  buildings: [
    {
      spriteSrc: "/assets/buildings/muralha_quebrada.png",
      tileX: 4,
      tileY: 1,
      tilesW: 14,
      tilesH: 6,
      occludesEntities: true,
      occludesAnchorTileY: 4,
    },
    {
      spriteSrc: "/assets/buildings/torre_quebrada.png",
      tileX: 1,
      tileY: -2,
      tilesW: 3,
      tilesH: 9,
      occludesEntities: true,
      occludesAnchorTileY: 4,
    },
    {
      spriteSrc: "/assets/buildings/torre_quebrada.png",
      tileX: 18,
      tileY: -2,
      tilesW: 3,
      tilesH: 9,
      occludesEntities: true,
      occludesAnchorTileY: 4,
    },
  ],
  npcs: [],
  resourceNodes: [
    {
      id: "corpo_aventureiro_a1s01",
      tileX: 11,
      tileY: 1,
      interactionRadius: 64,
      regrowGameMs: 24 * 60 * 60 * 1000, // 1 vez por dia de jogo — não importa muito, o objetivo já fica marcado no 1º pego
      primary: {
        itemId: "fragmento_labirinto_a1s01",
        quantityMin: 1,
        quantityMax: 1,
        actionLabel: "Coletar",
        harvestMs: 2500,
      },
    },
  ],
  portals: [
    { tx: 21, ty: 18, targetMapId: "torre", targetTx: 3, targetTy: 40 },
  ],
  chests: [],
};
