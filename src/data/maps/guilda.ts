import type { MapDefinition } from "./types";
import { TILE } from "../tiles";

// Guilda dos Aventureiros — sala vazia por enquanto (sem NPC, sem
// quadro de missão ainda). Só a navegação de verdade existe: entrar
// pela porta da cidade te traz pra cá, e a porta daqui te devolve pra
// cidade exatamente onde você saiu.
export const GUILDA: MapDefinition = {
  id: "guilda",
  name: "Guilda dos Aventureiros",
  startTx: 3,
  startTy: 2, // não usado — chegada sempre vem de um portal (cidade → aqui)
  indoor: true, // interior de prédio — escuro sem luz própria (v0.6)

  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 9, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, TILE.DOOR, 1, 1, 1, 1],
  ],

  wanderSpawns: [],
  patrolSpawns: [],
  buildings: [],
  npcs: [
    {
      id: "recepcionista_guilda",
      name: "Recepcionista",
      spriteSrc: "/assets/npcs/recepcionista_guilda_idle.png",
      tileX: 4,
      tileY: 1,
      role: "guilda",
      interactionRadius: 90,
    },
    {
      id: "mural_missoes",
      name: "Mural de Missões",
      spriteSrc: "/assets/furniture/quadro_missoes.png",
      tileX: 2,
      tileY: 0,
      role: "mural",
      interactionRadius: 80,
    },
  ],
  resourceNodes: [],
  portals: [
    // Porta de saída — devolve exatamente na frente da porta da Guilda na cidade
    { tx: 4, ty: 7, targetMapId: "cidade", targetTx: 5, targetTy: 7 },
  ],
  chests: [
    { tx: 6, ty: 1, name: "Baú da guilda", loot: [
      {itemId: "pocao_cura_fraca", quantity: 2},
      {itemId: "livro_critico", quantity: 1},
    ] },
  ],
  // EXEMPLO (v0.6) — 1 tocha perto do baú, só pra validar o sistema;
  // usuário ajusta/adiciona o resto testando in-game.
  lightSources: [
    { tx: 5, ty: 2, radius: 3.5, kind: "fogo" },
  ],
};
