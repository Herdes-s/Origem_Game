import type { MapDefinition } from "../../types";

// Sala 02 do andar 1 do Labirinto da Origem — mesmo tema/tamanho da
// sala01 (retângulo simples), só trocando onde fica a porta de volta
// (aqui é pela parede DIREITA do corredor, ver andar01.ts) e o objetivo.
// Objetivo: pegar "fragmento_labirinto_a1s02" (ver
// entities/items/definitions/materiais.ts e
// data/maps/labirinto/index.ts pra onde esse mapId+item estão
// registrados).
export const LABIRINTO_A1_SALA02: MapDefinition = {
  id: "labirinto_a1_sala02",
  name: "Salão das Correntes",
  startTx: 7,
  startTy: 13, // só usado se esse mapa virar o inicial (não é o caso)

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
    [1,1,1,1,1,1,1,5,1,1,1,1,1,1],
  ],

  // Esqueletos vagando pela sala — mesmo bicho já usado na sala01, só
  // reaproveitando (combinado: só bioma/monstro se repete, o mapa em
  // si é único). Level um pouco mais alto que a sala01 (progressão).
  wanderSpawns: [
    { race: "esqueleto", tier: "esqueleto", count: 3, levelRange: { min: 10, max: 16 } },
  ],
  patrolSpawns: [],
  buildings: [],
  npcs: [],
  resourceNodes: [
    {
      id: "restos_espalhados_a1s02",
      tileX: 4,
      tileY: 5,
      interactionRadius: 64,
      regrowGameMs: 24 * 60 * 60 * 1000, // 1 vez por dia de jogo — não importa muito, o objetivo já fica marcado no 1º pego
      primary: {
        itemId: "fragmento_labirinto_a1s02",
        quantityMin: 1,
        quantityMax: 1,
        actionLabel: "Coletar",
        harvestMs: 2500,
      },
    },
  ],
  portals: [
    // Porta de volta bate com a entrada aberta na parede DIREITA do
    // corredor (torre.ty=10) — ver andar01.ts.
    { tx: 7, ty: 19, targetMapId: "torre", targetTx: 41, targetTy: 10 },
  ],
  chests: [],
};
