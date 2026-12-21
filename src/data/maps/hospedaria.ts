import type { MapDefinition } from "./types";
import { TILE } from "../tiles";

// Hospedaria (v0.7, Ideia 4) — balcão com a hospedeira (compra o pacote de
// dias) e uma cama (dorme de 1 a 12 horas). Regras em entities/inn/inn.ts.
// Chegar perto de cada um abre o painel pelo botão de ação, como nas lojas.
export const HOSPEDARIA: MapDefinition = {
  id: "hospedaria",
  name: "Hospedaria",
  startTx: 3,
  startTy: 4, // não usado — chegada sempre vem de um portal (cidade → aqui)
  indoor: true, // interior de prédio

  tiles: [
    [1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 9, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 9, 1],
    [1, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, TILE.DOOR, 1, 1, 1],
  ],

  wanderSpawns: [],
  patrolSpawns: [],

  buildings: [],
  npcs: [
    {
      id: "hospedeira",
      name: "Hospedeira",
      spriteSrc: "/assets/npcs/hospedeira_idle.png",
      tileX: 3,
      tileY: 1,
      role: "hospedaria",
      interactionRadius: 90,
    },
    {
      id: "cama_hospedaria",
      name: "Cama",
      spriteSrc: "/assets/npcs/cama_idle.png",
      tileX: 5,
      tileY: 3,
      role: "cama",
      interactionRadius: 80,
    },
  ],
  resourceNodes: [],
  portals: [
    // Porta de saída — devolve na frente da porta da hospedaria na cidade
    { tx: 3, ty: 5, targetMapId: "cidade", targetTx: 20, targetTy: 21 },
  ],
  chests: [],
  lightSources: [{ tx: 3, ty: 2, radius: 3, kind: "fogo" }],
};
