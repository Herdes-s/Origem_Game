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
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,5,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ],

  // Slimes vagando pela sala — mesmo bicho já usado na caverna/floresta,
  // só reaproveitando (combinado: só bioma/monstro se repete, o mapa em
  // si é único).
  wanderSpawns: [
    { race: "slime", tier: "slime", count: 3, levelRange: { min: 8, max: 14 } },
  ],
  patrolSpawns: [],
  buildings: [],
  npcs: [],
  resourceNodes: [
    {
      id: "corpo_aventureiro_a1s01",
      tileX: 6,
      tileY: 4,
      interactionRadius: 64,
      regrowGameMs: 24 * 60 * 60 * 1000, // 1 vez por dia de jogo — não importa muito, o objetivo já fica marcado no 1º pego
      primary: {
        itemId: "fragmento_labirinto_a1s01",
        quantityMin: 1,
        quantityMax: 1,
        actionLabel: "🔎 Revistar corpo",
        harvestMs: 2500,
      },
    },
  ],
  portals: [
    { tx: 10, ty: 18, targetMapId: "torre", targetTx: 3, targetTy: 40 },
  ],
};
