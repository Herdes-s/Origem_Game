import type { MapDefinition } from "./types";
import { TILE } from "../tiles";

// Forja — sala vazia por enquanto (sem ferreiro/crafting ainda). Mesmo
// template da Guilda: só a navegação de verdade existe.
export const FORJA: MapDefinition = {
  id: "forja",
  name: "Forja",
  startTx: 3,
  startTy: 2, // não usado — chegada sempre vem de um portal (cidade → aqui)
  indoor: true, // interior de prédio — escuro sem luz própria (v0.6)

  tiles: [
    [1,1,1,1,1,1,1],
    [1,0,0,9,0,0,1],
    [1,0,0,0,0,0,1],
    [1,0,0,0,0,0,1],
    [1,0,0,0,0,0,1],
    [1,1,1,TILE.DOOR,1,1,1],
  ],

  wanderSpawns: [],
  patrolSpawns: [],

  buildings: [],
  npcs: [
    {
      id: "ferreiro",
      name: "Ferreiro",
      spriteSrc: "/assets/npcs/ferreiro_idle.png",
      tileX: 3,
      tileY: 1,
      role: "forja",
      interactionRadius: 90,
    },
  ],
  resourceNodes: [],
  portals: [
    // Porta de saída — devolve exatamente na frente da porta da Forja na cidade
    { tx: 3, ty: 5, targetMapId: "cidade", targetTx: 15, targetTy: 6 },
  ],
  chests: [],
  lightSources: [
    { tx: 3, ty: 2, radius: 3, kind: "fogo" }
  ]
};