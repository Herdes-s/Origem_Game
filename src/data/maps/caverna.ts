import type { MapDefinition } from "./types";

export const CAVERNA: MapDefinition = {
  id: "caverna",
  name: "Caverna",
  startTx: 15,
  startTy: 11, // centro do mapa (mesmo ponto que já era o START antigo)
  indoor: true, // caverna não recebe sol — escura sem luz própria (v0.6)

  tiles: [
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 9, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 9, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      1, 1, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 0, 0,
      1, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      1, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
  ],

  wanderSpawns: [
    { race: "slime", tier: "slime", count: 6, levelRange: { min: 1, max: 5 } },
  ],

  patrolSpawns: [
    {
      race: "slime",
      tier: "slimeHeroi",
      patrol: [8, 3, 19, 3],
      levelRange: { min: 5, max: 10 },
    },
    {
      race: "slime",
      tier: "slimeHeroi",
      patrol: [7, 8, 26, 8],
      levelRange: { min: 5, max: 10 },
    },
    {
      race: "slime",
      tier: "slimeHeroi",
      patrol: [9, 13, 9, 17],
      levelRange: { min: 5, max: 10 },
    },
    {
      race: "slime",
      tier: "bossSlime",
      patrol: [14, 18, 14, 18],
      levelRange: { min: 15, max: 20 },
    },
  ],

  buildings: [],
  npcs: [],
  resourceNodes: [
    // Pedra: pega com a mão, nunca recarrega nessa sessão (regrowGameMs
    // null) — diferente da macieira, não é uma coisa viva que volta a dar.
    {
      id: "pedra_caverna_1",
      tileX: 12,
      tileY: 10,
      interactionRadius: 48,
      regrowGameMs: null,
      primary: {
        itemId: "pedra",
        quantityMin: 1,
        quantityMax: 2,
        actionLabel: "Coletar",
        harvestMs: 3000, // tempo real parado, não tempo de jogo
      },
    },
    {
      id: "pedra_caverna_2",
      tileX: 20,
      tileY: 6,
      interactionRadius: 48,
      regrowGameMs: null,
      primary: {
        itemId: "pedra",
        quantityMin: 1,
        quantityMax: 2,
        actionLabel: "Coletar",
        harvestMs: 3000, // tempo real parado, não tempo de jogo
      },
    },
    {
      id: "pedra_caverna_3",
      tileX: 6,
      tileY: 16,
      interactionRadius: 48,
      regrowGameMs: null,
      primary: {
        itemId: "pedra",
        quantityMin: 1,
        quantityMax: 2,
        actionLabel: "Coletar",
        harvestMs: 3000, // tempo real parado, não tempo de jogo
      },
    },
    // Pedra sólida: precisa de picareta, rende mais, também nunca
    // recarrega nessa sessão. Sem sprite própria — size maior (36 vs 24
    // do ícone padrão) é o único jeito de diferenciar visualmente da
    // pedra pequena por enquanto (mesmo item, mesma cor). UMA ação só —
    // sai pedra na maioria das vezes, com 25% de chance de sair minério
    // de ferro EM VEZ de pedra (não os dois juntos — ver altDrops em
    // resourceNode.ts). Antes disso existia era um `secondary` separado
    // (2 ações pra ter chance de ferro); ficou mais simples assim.
    {
      id: "pedra_solida_caverna_1",
      tileX: 22,
      tileY: 16,
      interactionRadius: 96,
      regrowGameMs: null,
      primary: {
        itemId: "pedra",
        quantityMin: 3,
        quantityMax: 5,
        requiredTool: "picareta",
        actionLabel: "Minerar",
        harvestMs: 6000, // tempo real parado, não tempo de jogo
        altDrops: [
          {
            itemId: "minerio_ferro",
            chance: 0.5,
            quantityMin: 1,
            quantityMax: 2,
          },
        ],
      },
      spriteSrc: "/assets/nature/monte_de_pedra.png",
      spriteSrcDepleted: "/assets/nature/monte_pedra_quebrada.png",
      size: 96,
    },
    {
      id: "pedra_solida_caverna_2",
      tileX: 16,
      tileY: 2,
      interactionRadius: 96,
      regrowGameMs: null,
      primary: {
        itemId: "pedra",
        quantityMin: 3,
        quantityMax: 5,
        requiredTool: "picareta",
        actionLabel: "Minerar",
        harvestMs: 6000, // tempo real parado, não tempo de jogo
        altDrops: [
          {
            itemId: "minerio_ferro",
            chance: 0.5,
            quantityMin: 1,
            quantityMax: 2,
          },
        ],
      },
      spriteSrc: "/assets/nature/monte_de_pedra.png",
      spriteSrcDepleted: "/assets/nature/monte_pedra_quebrada.png",
      size: 96,
    },
    {
      id: "pedra_solida_caverna_3",
      tileX: 6,
      tileY: 7,
      interactionRadius: 96,
      regrowGameMs: null,
      primary: {
        itemId: "pedra",
        quantityMin: 3,
        quantityMax: 5,
        requiredTool: "picareta",
        actionLabel: "Minerar",
        harvestMs: 6000, // tempo real parado, não tempo de jogo
        altDrops: [
          {
            itemId: "minerio_ferro",
            chance: 0.5,
            quantityMin: 1,
            quantityMax: 2,
          },
        ],
      },
      spriteSrc: "/assets/nature/monte_de_pedra.png",
      spriteSrcDepleted: "/assets/nature/monte_pedra_quebrada.png",
      size: 96,
    },
    {
      id: "pedra_solida_caverna_4",
      tileX: 20,
      tileY: 9,
      interactionRadius: 96,
      regrowGameMs: null,
      primary: {
        itemId: "pedra",
        quantityMin: 3,
        quantityMax: 5,
        requiredTool: "picareta",
        actionLabel: "Minerar",
        harvestMs: 6000, // tempo real parado, não tempo de jogo
        altDrops: [
          {
            itemId: "minerio_ferro",
            chance: 0.5,
            quantityMin: 1,
            quantityMax: 2,
          },
        ],
      },
      spriteSrc: "/assets/nature/monte_de_pedra.png",
      spriteSrcDepleted: "/assets/nature/monte_pedra_quebrada.png",
      size: 96,
    },
  ],
  portals: [
    // canto superior direito → chegada na floresta perto do portal de lá
    { tx: 14, ty: 20, targetMapId: "floresta", targetTx: 1, targetTy: 10 },
  ],
  chests: [],
  // EXEMPLO (v0.6) — só 2 pontos de pedra luminosa pra validar o
  // sistema; usuário espalha o resto pelas paredes de verdade depois
  // (mesma convenção dos baús). Coordenadas escolhidas perto dos nós de
  // pedra que já existem no mapa, só pra não cair em cima de parede.
  lightSources: [
    { tx: 6, ty: 7, radius: 3, kind: "pedra" },
    { tx: 20, ty: 7, radius: 3, kind: "pedra" },
  ],
};
