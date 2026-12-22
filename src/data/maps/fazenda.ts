import type { MapDefinition } from "./types";

// Fazenda (v0.7, Ideia 3) — mapa ao lado da cidade, em clima de interior.
// 6 canteiros (NPC "canteiro": a cultura é desenhada por cima, ver
// entities/farm/farmRender.ts), o fazendeiro (ensina e guarda o livro) e o
// comerciante (sementes e venda da colheita). Regras em entities/farm/.
export const FAZENDA: MapDefinition = {
  id: "fazenda",
  name: "Fazenda",
  startTx: 2,
  startTy: 8, // não usado — chegada sempre vem de um portal (cidade → aqui)

  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 10, 3, 10, 3, 10, 3, 3, 3, 10, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 10, 3, 10, 3, 10, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 10, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],

  wanderSpawns: [],
  patrolSpawns: [],

  buildings: [],
  npcs: [
    {
      id: "canteiro_1",
      name: "Canteiro",
      spriteSrc: "/assets/npcs/canteiro_idle.png",
      tileX: 3,
      tileY: 3,
      role: "canteiro",
      interactionRadius: 80,
    },
    {
      id: "canteiro_2",
      name: "Canteiro",
      spriteSrc: "/assets/npcs/canteiro_idle.png",
      tileX: 5,
      tileY: 3,
      role: "canteiro",
      interactionRadius: 80,
    },
    {
      id: "canteiro_3",
      name: "Canteiro",
      spriteSrc: "/assets/npcs/canteiro_idle.png",
      tileX: 7,
      tileY: 3,
      role: "canteiro",
      interactionRadius: 80,
    },
    {
      id: "canteiro_4",
      name: "Canteiro",
      spriteSrc: "/assets/npcs/canteiro_idle.png",
      tileX: 3,
      tileY: 5,
      role: "canteiro",
      interactionRadius: 80,
    },
    {
      id: "canteiro_5",
      name: "Canteiro",
      spriteSrc: "/assets/npcs/canteiro_idle.png",
      tileX: 5,
      tileY: 5,
      role: "canteiro",
      interactionRadius: 80,
    },
    {
      id: "canteiro_6",
      name: "Canteiro",
      spriteSrc: "/assets/npcs/canteiro_idle.png",
      tileX: 7,
      tileY: 5,
      role: "canteiro",
      interactionRadius: 80,
    },
    {
      id: "fazendeiro",
      name: "Fazendeiro",
      spriteSrc: "/assets/npcs/fazendeiro_idle.png",
      tileX: 11,
      tileY: 3,
      role: "fazendeiro",
      interactionRadius: 90,
    },
    {
      id: "comerciante_fazenda",
      name: "Comerciante",
      spriteSrc: "/assets/npcs/comerciante_idle.png",
      tileX: 11,
      tileY: 6,
      role: "comerciante",
      interactionRadius: 90,
    },
  ],
  resourceNodes: [],
  portals: [
    // Volta pra cidade, ao lado da passagem leste
    { tx: 1, ty: 8, targetMapId: "cidade", targetTx: 25, targetTy: 20 },
  ],
  chests: [],
};
