import type { MapDefinition } from "../../types";

// Sala 03 do andar 1 do Labirinto da Origem — mesmo padrão das
// anteriores. Objetivo: pegar "fragmento_labirinto_a1s03".
export const LABIRINTO_A1_SALA03: MapDefinition = {
  id: "labirinto_a1_sala03",
  name: "Cripta Silenciosa",
  startTx: 9,
  startTy: 15, // só usado se esse mapa virar o inicial (não é o caso)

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
    [1,1,1,1,1,1,1,1,1,5,1,1,1,1],
  ],

  wanderSpawns: [
    { race: "esqueleto", tier: "esqueleto", count: 3, levelRange: { min: 12, max: 18 } },
  ],
  patrolSpawns: [],
  buildings: [],
  npcs: [],
  resourceNodes: [
    {
      id: "restos_espalhados_a1s03",
      tileX: 10,
      tileY: 4,
      interactionRadius: 64,
      regrowGameMs: 24 * 60 * 60 * 1000,
      primary: {
        itemId: "fragmento_labirinto_a1s03",
        quantityMin: 1,
        quantityMax: 1,
        actionLabel: "Coletar",
        harvestMs: 2500,
      },
    },
  ],
  portals: [
    // Porta de volta bate com a entrada aberta na parede ESQUERDA do
    // corredor (torre.ty=15) — ver andar01.ts.
    { tx: 9, ty: 19, targetMapId: "torre", targetTx: 3, targetTy: 15 },
  ],
  chests: [],
};
