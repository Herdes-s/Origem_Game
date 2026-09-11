import type { MapDefinition } from "../../types";

// Sala 04 do andar 1 do Labirinto da Origem — mesmo padrão das
// anteriores. Objetivo: pegar "fragmento_labirinto_a1s04".
export const LABIRINTO_A1_SALA04: MapDefinition = {
  id: "labirinto_a1_sala04",
  name: "Galeria dos Ossos",
  startTx: 8,
  startTy: 11, // só usado se esse mapa virar o inicial (não é o caso)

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
    [1,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,5,1,1,1,1,1],
  ],

  wanderSpawns: [
    { race: "esqueleto", tier: "esqueleto", count: 3, levelRange: { min: 14, max: 20 } },
  ],
  patrolSpawns: [],
  buildings: [],
  npcs: [],
  resourceNodes: [
    {
      id: "restos_espalhados_a1s04",
      tileX: 3,
      tileY: 15,
      interactionRadius: 64,
      regrowGameMs: 24 * 60 * 60 * 1000,
      primary: {
        itemId: "fragmento_labirinto_a1s04",
        quantityMin: 1,
        quantityMax: 1,
        actionLabel: "Coletar",
        harvestMs: 2500,
      },
    },
  ],
  portals: [
    // Porta de volta bate com a entrada aberta na parede DIREITA do
    // corredor (torre.ty=25) — ver andar01.ts.
    { tx: 8, ty: 19, targetMapId: "torre", targetTx: 41, targetTy: 25 },
  ],
  chests: [],
};
