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
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 10, 3, 3, 3, 3, 10, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 1, 1, 3, 3, 3, 3, 3, 3, 1, 1, 3, 3, 3, 3, 3, 3, 10, 3, 3, 3, 1],
    [1, 3, 3, 1, 10, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 10, 3, 3, 1],
    [1, 3, 3, 10, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 10, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 1, 1, 3, 10, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 1, 3, 3, 1],
    [1, 3, 3, 1, 3, 3, 3, 10, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 10, 1, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 10, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],

  faunaSpawns: [
    { species: "coelho", count: 5 },
    // Lobos só à noite (20h–5h); ao amanhecer vão até o portal da caverna e somem.
    { species: "lobo", count: 4, exitTile: [0, 10] },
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
      patrol: [9, 12, 9, 15], // x=9: a coluna 8 tinha parede em y=15 (sem 5x5 livres)
      levelRange: { min: 8, max: 15 },
    },
    {
      race: "goblin",
      tier: "bossGoblin",
      patrol: [12, 16, 12, 16],
      levelRange: { min: 20, max: 25 },
    },
    {
      race: "slime",
      tier: "slimeHeroi",
      patrol: [15, 8, 15, 11],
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
    // Vegetação decorativa sem colisão: margeia a água sem fechar a passagem.
    {
      spriteSrc: "/assets/nature/junco_lago.png",
      tileX: 8,
      tileY: 10,
      tilesW: 1,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/nature/junco_lago.png",
      tileX: 14,
      tileY: 13,
      tilesW: 1,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/nature/nenufar.png",
      tileX: 11,
      tileY: 11,
      tilesW: 1,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/nature/nenufar.png",
      tileX: 13,
      tileY: 12,
      tilesW: 1,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/nature/samambaia.png",
      tileX: 2,
      tileY: 7,
      tilesW: 1,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/nature/samambaia.png",
      tileX: 21,
      tileY: 6,
      tilesW: 1,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/nature/flores_silvestres.png",
      tileX: 2,
      tileY: 16,
      tilesW: 1,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/nature/flores_silvestres.png",
      tileX: 21,
      tileY: 18,
      tilesW: 1,
      tilesH: 1,
      fit: "contain",
    },
  ],
  npcs: [
    // Guardas da entrada da Grande Torre — um de cada lado do acesso.
    {
      id: "guarda_labirinto_1",
      name: "Guarda da Torre (esquerda)",
      spriteSrc: "/assets/npcs/guarda01_idle.png",
      tileX: 9,
      tileY: 5,
      role: "guarda",
      interactionRadius: 90,
    },
    {
      id: "guarda_labirinto_2",
      name: "Guarda da Torre (direita)",
      spriteSrc: "/assets/npcs/guarda02_idle.png",
      tileX: 14,
      tileY: 5,
      role: "guarda",
      interactionRadius: 90,
    },
    // Guarda da saída sul, que leva à Vila dos Aventureiros.
    {
      id: "guarda_cidade",
      name: "Guarda da Cidade",
      spriteSrc: "/assets/npcs/guarda03_idle.png",
      tileX: 15,
      tileY: 19,
      role: "guarda",
      interactionRadius: 90,
    },
  ],
  resourceNodes: [
    // Macieiras: primeiro colhe as maçãs; quando ficam sem frutos, podem
    // ser cortadas com machado. As árvores ficam nas bordas para preservar
    // corredores largos de combate e circulação.
    ...(
      [
        [4, 8],
        [19, 7],
        [6, 17],
        [20, 15],
        [7, 18],
      ] as const
    ).map(([tileX, tileY], i) => ({
      id: `macieira_floresta_${i + 1}`,
      tileX,
      tileY,
      interactionRadius: 96,
      regrowGameMs: 6 * 60 * 60 * 1000,
      primary: {
        itemId: "maca",
        quantityMin: 2,
        quantityMax: 4,
        actionLabel: "Coletar",
        harvestMs: 3000,
      },
      secondary: {
        itemId: "madeira",
        quantityMin: 1,
        quantityMax: 2,
        requiredTool: "machado",
        actionLabel: "Cortar",
        harvestMs: 5000,
      },
      spriteSrc: "/assets/nature/macieira_com_maca.png",
      spriteSrcDepleted: "/assets/nature/macieira_sem_maca.png",
      spriteSrcHarvested: "/assets/nature/macieira_cortada.png",
      size: 96,
    })),
    // Árvores sem frutos: fonte direta de madeira, também cortadas com machado.
    ...(
      [
        [3, 12],
        [20, 11],
        [18, 18],
      ] as const
    ).map(([tileX, tileY], i) => ({
      id: `arvore_madeira_floresta_${i + 1}`,
      tileX,
      tileY,
      interactionRadius: 96,
      regrowGameMs: 12 * 60 * 60 * 1000,
      primary: {
        itemId: "madeira",
        quantityMin: 2,
        quantityMax: 4,
        requiredTool: "machado",
        actionLabel: "Cortar",
        harvestMs: 5000,
      },
      spriteSrc: "/assets/nature/macieira_sem_maca.png",
      spriteSrcDepleted: "/assets/nature/macieira_cortada.png",
      size: 96,
    })),
    // Galhos caídos pelo caminho — coleta manual, sem ferramenta.
    ...(
      [
        [7, 7, "galho_chao_01"],
        [17, 9, "galho_chao_02"],
        [6, 14, "galho_chao_01"],
        [17, 16, "galho_chao_02"],
        [10, 18, "galho_chao_01"],
      ] as const
    ).map(([tileX, tileY, sprite], i) => ({
      id: `galho_floresta_${i + 1}`,
      tileX,
      tileY,
      interactionRadius: 42,
      regrowGameMs: 2 * 60 * 60 * 1000,
      primary: {
        itemId: "galho",
        quantityMin: 1,
        quantityMax: 2,
        actionLabel: "Coletar",
        harvestMs: 2000,
      },
      spriteSrc: `/assets/nature/${sprite}.png`,
      size: 58,
    })),
    // Ervas medicinais em pequenos agrupamentos, sempre fora dos pontos de patrulha.
    ...(
      [
        [5, 6, "erva_medicinal.png"],
        [4, 10, "erva_medicinal_azul.png"],
        [18, 9, "erva_medicinal_roxa.png"],
        [6, 18, "erva_medicinal.png"],
        [21, 16, "erva_medicinal_azul.png"],
      ] as const
    ).map(([tileX, tileY, sprite], i) => ({
      id: `erva_medicinal_floresta_${i + 1}`,
      tileX,
      tileY,
      interactionRadius: 64,
      regrowGameMs: 2 * 60 * 60 * 1000,
      primary: {
        itemId: "erva",
        quantityMin: 1,
        quantityMax: 2,
        actionLabel: "Coletar",
        harvestMs: 2000,
      },
      spriteSrc: `/assets/nature/${sprite}`,
      size: 48,
    })),
  ],
  portals: [
    // perto de onde o player chega vindo da caverna
    { tx: 0, ty: 10, targetMapId: "caverna", targetTx: 28, targetTy: 10 },
    // baixo → chegada na cidade perto da saída de lá
    { tx: 12, ty: 20, targetMapId: "cidade", targetTx: 13, targetTy: 2 },

    { tx: 10, ty: 4, targetMapId: "torre", targetTx: 23, targetTy: 43 },
    { tx: 11, ty: 4, targetMapId: "torre", targetTx: 24, targetTy: 43 },
    { tx: 12, ty: 4, targetMapId: "torre", targetTx: 25, targetTy: 43 },
    { tx: 13, ty: 4, targetMapId: "torre", targetTx: 26, targetTy: 43 },
  ],
  chests: [],
};
