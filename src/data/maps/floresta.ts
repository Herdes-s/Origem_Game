import type { MapDefinition } from "./types";

export const FLORESTA: MapDefinition = {
  id: "floresta",
  name: "Floresta",
  startTx: 11,
  startTy: 6, // usado só se o player entrar aqui como mapa inicial (não é o caso hoje)

  // Tiles: 3=grama (chão), 2=água (bloqueia), 1=parede/árvore, 4=covil,
  // 5=portal de volta pra caverna. Mapa mais fechado/orgânico que a
  // caverna — dá pra sentir que é outra fase.
  tiles: [
    [
      11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11,
      11, 11, 11, 11, 11, 11,
    ],
    [
      11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11,
      11, 11, 11, 11, 11, 11,
    ],
    [
      11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11,
      11, 11, 11, 11, 11, 11,
    ],
    [
      11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11,
      11, 11, 11, 11, 11, 11,
    ],
    [
      11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 3, 3, 3, 3, 11, 11, 11, 11, 11,
      11, 11, 11, 11, 11,
    ],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 10, 3, 3, 10, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 1, 1, 3, 3, 3, 3, 3, 3, 1, 1, 3, 3, 3, 3, 3, 10, 3, 3, 3, 3, 1],
    [1, 3, 3, 1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 10, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 10, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 10, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 10, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 10, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 10, 3, 3, 3, 3, 3, 10, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 1, 1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 1, 3, 3, 1],
    [1, 3, 3, 1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],

  wanderSpawns: [
    {
      race: "goblin",
      tier: "goblin",
      count: 5,
      levelRange: { min: 5, max: 10 },
    }, // floresta favorece goblin (mais ágil, combina com o tema)
    { race: "slime", tier: "slime", count: 2, levelRange: { min: 5, max: 10 } },
  ],

  patrolSpawns: [
    {
      race: "goblin",
      tier: "goblinHeroi",
      patrol: [4, 7, 4, 10],
      levelRange: { min: 8, max: 15 },
    },
    {
      race: "goblin",
      tier: "bossGoblin",
      patrol: [12, 18, 12, 18],
      levelRange: { min: 20, max: 25 },
    },
    {
      race: "slime",
      tier: "slimeHeroi",
      patrol: [18, 7, 18, 10],
      levelRange: { min: 8, max: 15 },
    },
  ],

  buildings: [
    {
      spriteSrc: "/assets/buildings/entrada_torre.png",
      tileX: 5,
      tileY: -1,
      tilesH: 7,
      tilesW: 14,
    },
  ],
  npcs: [
    {
      id: "guarda_labirinto_1",
      name: "guarda labirinto 1",
      spriteSrc: "/assets/npcs/guarda01_idle.png",
      tileX: 10,
      tileY: 5,
      role: "guarda",
      interactionRadius: 90,
    },
    {
      id: "guarda_labirinto_2",
      name: "guarda labirinto 2",
      spriteSrc: "/assets/npcs/guarda02_idle.png",
      tileX: 13,
      tileY: 5,
      role: "guarda",
      interactionRadius: 90,
    },
    // {
    //   id: "guarda_cidade",
    //   name: "guarda03",
    //   spriteSrc: "/assets/npcs/guarda03_idle.png",
    //   tileX: 11,
    //   tileY: 19,
    //   role: "guarda",
    //   interactionRadius: 90,
    // }
  ],
  resourceNodes: [
    // Macieira: colhe maçã sem ferramenta (recarrega em 6h de tempo de
    // JOGO — com TIME_SCALE=4, ~1h30 reais). Depois de colher, vira
    // "sem fruto" (spriteSrcDepleted) e fica cortável a machado por
    // madeira UMA vez, até as maçãs voltarem — ver secondary.
    {
      id: "macieira_floresta_1",
      tileX: 7,
      tileY: 9,
      interactionRadius: 96,
      regrowGameMs: 6 * 60 * 60 * 1000,
      primary: {
        itemId: "maca",
        quantityMin: 2,
        quantityMax: 4,
        actionLabel: "🍎 Colher",
        harvestMs: 3000, // tempo real parado, não tempo de jogo
      },
      secondary: {
        itemId: "madeira",
        quantityMin: 1,
        quantityMax: 2,
        requiredTool: "machado",
        actionLabel: "🪓 Cortar",
        harvestMs: 5000, // tempo real parado, não tempo de jogo
      },
      spriteSrc: "/assets/nature/macieira_com_maca.png",
      spriteSrcDepleted: "/assets/nature/macieira_sem_maca.png",
      spriteSrcHarvested: "/assets/nature/macieira_cortada.png",
      size: 96,
    },
    {
      id: "macieira_floresta_2",
      tileX: 16,
      tileY: 14,
      interactionRadius: 96,
      regrowGameMs: 6 * 60 * 60 * 1000,
      primary: {
        itemId: "maca",
        quantityMin: 2,
        quantityMax: 4,
        actionLabel: "🍎 Colher",
        harvestMs: 3000, // tempo real parado, não tempo de jogo
      },
      secondary: {
        itemId: "madeira",
        quantityMin: 1,
        quantityMax: 2,
        requiredTool: "machado",
        actionLabel: "🪓 Cortar",
        harvestMs: 5000, // tempo real parado, não tempo de jogo
      },
      spriteSrc: "/assets/nature/macieira_com_maca.png",
      spriteSrcDepleted: "/assets/nature/macieira_sem_maca.png",
      spriteSrcHarvested: "/assets/nature/macieira_cortada.png",
      size: 96,
    },
    {
      id: "macieira_floresta_3",
      tileX: 11,
      tileY: 15,
      interactionRadius: 96,
      regrowGameMs: 6 * 60 * 60 * 1000,
      primary: {
        itemId: "maca",
        quantityMin: 2,
        quantityMax: 4,
        actionLabel: "🍎 Colher",
        harvestMs: 3000, // tempo real parado, não tempo de jogo
      },
      secondary: {
        itemId: "madeira",
        quantityMin: 1,
        quantityMax: 2,
        requiredTool: "machado",
        actionLabel: "🪓 Cortar",
        harvestMs: 5000, // tempo real parado, não tempo de jogo
      },
      spriteSrc: "/assets/nature/macieira_com_maca.png",
      spriteSrcDepleted: "/assets/nature/macieira_sem_maca.png",
      spriteSrcHarvested: "/assets/nature/macieira_cortada.png",
      size: 96,
    },
    {
      id: "macieira_floresta_4",
      tileX: 18,
      tileY: 7,
      interactionRadius: 96,
      regrowGameMs: 6 * 60 * 60 * 1000,
      primary: {
        itemId: "maca",
        quantityMin: 2,
        quantityMax: 4,
        actionLabel: "🍎 Colher",
        harvestMs: 3000, // tempo real parado, não tempo de jogo
      },
      secondary: {
        itemId: "madeira",
        quantityMin: 1,
        quantityMax: 2,
        requiredTool: "machado",
        actionLabel: "🪓 Cortar",
        harvestMs: 5000, // tempo real parado, não tempo de jogo
      },
      spriteSrc: "/assets/nature/macieira_com_maca.png",
      spriteSrcDepleted: "/assets/nature/macieira_sem_maca.png",
      spriteSrcHarvested: "/assets/nature/macieira_cortada.png",
      size: 96,
    },
    {
      id: "macieira_floresta_5",
      tileX: 20,
      tileY: 10,
      interactionRadius: 96,
      regrowGameMs: 6 * 60 * 60 * 1000,
      primary: {
        itemId: "maca",
        quantityMin: 2,
        quantityMax: 4,
        actionLabel: "🍎 Colher",
        harvestMs: 3000, // tempo real parado, não tempo de jogo
      },
      secondary: {
        itemId: "madeira",
        quantityMin: 1,
        quantityMax: 2,
        requiredTool: "machado",
        actionLabel: "🪓 Cortar",
        harvestMs: 5000, // tempo real parado, não tempo de jogo
      },
      spriteSrc: "/assets/nature/macieira_com_maca.png",
      spriteSrcDepleted: "/assets/nature/macieira_sem_maca.png",
      spriteSrcHarvested: "/assets/nature/macieira_cortada.png",
      size: 96,
    },
    // Árvore de madeira — nunca teve fruto, sempre precisou de machado.
    // Recarrega em 12h de jogo (o dobro da macieira — dá mais madeira
    // de uma vez, então demora mais). Mesma sprite "sem fruto" da
    // macieira colhida — já é literalmente uma árvore pelada.
    {
      id: "arvore_madeira_floresta_1",
      tileX: 19,
      tileY: 13,
      interactionRadius: 96,
      regrowGameMs: 12 * 60 * 60 * 1000,
      primary: {
        itemId: "madeira",
        quantityMin: 2,
        quantityMax: 4,
        requiredTool: "machado",
        actionLabel: "🪓 Cortar",
        harvestMs: 5000, // tempo real parado, não tempo de jogo
      },
      spriteSrc: "/assets/nature/macieira_sem_maca.png",
      spriteSrcDepleted: "/assets/nature/macieira_cortada.png",
      size: 96,
    },
    {
      id: "arvore_madeira_floresta_2",
      tileX: 5,
      tileY: 15,
      interactionRadius: 96,
      regrowGameMs: 12 * 60 * 60 * 1000,
      primary: {
        itemId: "madeira",
        quantityMin: 2,
        quantityMax: 4,
        requiredTool: "machado",
        actionLabel: "🪓 Cortar",
        harvestMs: 5000, // tempo real parado, não tempo de jogo
      },
      spriteSrc: "/assets/nature/macieira_sem_maca.png",
      spriteSrcDepleted: "/assets/nature/macieira_cortada.png",
      size: 96,
    },
    {
      id: "arvore_madeira_floresta_3",
      tileX: 4,
      tileY: 13,
      interactionRadius: 96,
      regrowGameMs: 12 * 60 * 60 * 1000,
      primary: {
        itemId: "madeira",
        quantityMin: 2,
        quantityMax: 4,
        requiredTool: "machado",
        actionLabel: "🪓 Cortar",
        harvestMs: 5000, // tempo real parado, não tempo de jogo
      },
      spriteSrc: "/assets/nature/macieira_sem_maca.png",
      spriteSrcDepleted: "/assets/nature/macieira_cortada.png",
      size: 96,
    },
    // Galho solto — pega com a mão, recarrega rápido (2h de jogo, ~30min
    // reais) já que é só um graveto caindo de novo, não uma árvore
    // inteira crescendo. Sem sprite própria, cai no ícone/cor do item.
    {
      id: "galho_floresta_1",
      tileX: 14,
      tileY: 1,
      interactionRadius: 40,
      regrowGameMs: 2 * 60 * 60 * 1000,
      primary: {
        itemId: "galho",
        quantityMin: 1,
        quantityMax: 2,
        actionLabel: "Pegar galho",
        harvestMs: 2000, // tempo real parado, não tempo de jogo
      },
    },
    {
      id: "galho_floresta_2",
      tileX: 8,
      tileY: 16,
      interactionRadius: 40,
      regrowGameMs: 2 * 60 * 60 * 1000,
      primary: {
        itemId: "galho",
        quantityMin: 1,
        quantityMax: 2,
        actionLabel: "Pegar galho",
        harvestMs: 2000, // tempo real parado, não tempo de jogo
      },
    },
    {
      id: "galho_floresta_3",
      tileX: 21,
      tileY: 11,
      interactionRadius: 40,
      regrowGameMs: 2 * 60 * 60 * 1000,
      primary: {
        itemId: "galho",
        quantityMin: 1,
        quantityMax: 2,
        actionLabel: "Pegar galho",
        harvestMs: 2000, // tempo real parado, não tempo de jogo
      },
    },
    {
      id: "erva_medicinal_1",
      tileX: 5,
      tileY: 5,
      interactionRadius: 64,
      regrowGameMs: 2 * 60 * 60 * 1000,
      primary: {
        itemId: "erva",
        quantityMin: 1,
        quantityMax: 2,
        actionLabel: "Pegar erva",
        harvestMs: 2000, // tempo real parado, não tempo de jogo
      },
      spriteSrc: "assets/nature/erva_medicinal.png",
      size: 45,
    },
  ], 
  portals: [
    // perto de onde o player chega vindo da caverna
    { tx: 0, ty: 10, targetMapId: "caverna", targetTx: 14, targetTy: 19 },
    // baixo → chegada na cidade perto da saída de lá
    { tx: 12, ty: 20, targetMapId: "cidade", targetTx: 10, targetTy: 2 },

    { tx: 10, ty: 4, targetMapId: "torre", targetTx: 23, targetTy: 42 },
    { tx: 11, ty: 4, targetMapId: "torre", targetTx: 24, targetTy: 42 },
    { tx: 12, ty: 4, targetMapId: "torre", targetTx: 25, targetTy: 42 },
    { tx: 13, ty: 4, targetMapId: "torre", targetTx: 26, targetTy: 42 },
  ],
};
