import type { MapDefinition } from "./types";

// Cidade expandida: praça central, três edifícios principais, mercado e jardins.
// O mapa usa 28×24 tiles; 6 = caminho andável, 7 = footprint sólido dos prédios.
export const CIDADE: MapDefinition = {
  id: "cidade",
  name: "Vila dos Aventureiros",
  startTx: 14,
  startTy: 12,

  tiles: [
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1,
    ],
    [
      1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 6, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
      3, 3, 1,
    ],
    [
      1, 3, 7, 7, 7, 7, 7, 7, 7, 3, 3, 3, 3, 6, 6, 3, 3, 3, 3, 3, 7, 7, 7, 7, 3,
      3, 3, 1,
    ],
    [
      1, 3, 7, 7, 7, 7, 7, 7, 7, 10, 10, 3, 3, 6, 6, 3, 10, 10, 3, 3, 7, 7, 7, 7, 3,
      3, 3, 1,
    ],
    [
      1, 3, 7, 7, 7, 7, 7, 7, 7, 3, 3, 3, 3, 6, 6, 3, 3, 3, 3, 3, 7, 7, 7, 7, 3,
      3, 3, 1,
    ],
    [
      1, 3, 7, 7, 7, 7, 7, 7, 7, 3, 3, 3, 3, 6, 6, 3, 3, 3, 3, 3, 7, 6, 6, 7, 3,
      3, 3, 1,
    ],
    [
      1, 3, 7, 7, 7, 6, 7, 7, 7, 3, 3, 3, 3, 6, 6, 3, 3, 3, 3, 3, 3, 6, 6, 3, 3,
      3, 3, 1,
    ],
    [
      1, 3, 3, 6, 6, 6, 6, 6, 3, 3, 3, 3, 3, 6, 6, 3, 3, 3, 3, 3, 3, 6, 6, 3, 3,
      3, 3, 1,
    ],
    [
      1, 3, 3, 3, 3, 6, 3, 3, 3, 3, 10, 10, 10, 6, 6, 10, 10, 10, 3, 3, 3, 6, 6, 3, 10,
      10, 3, 1,
    ],
    [
      1, 3, 3, 3, 3, 6, 3, 3, 3, 3, 3, 3, 3, 6, 6, 3, 3, 3, 3, 3, 3, 6, 6, 3, 3,
      3, 3, 1,
    ],
    [
      1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6,
      6, 6, 1,
    ],
    [
      1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6,
      6, 6, 1,
    ],
    [
      1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 6, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
      3, 3, 1,
    ],
    [
      1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 10, 10, 6, 6, 10, 10, 3, 3, 3, 3, 3, 3, 3, 3,
      3, 3, 1,
    ],
    [
      1, 3, 7, 7, 7, 7, 7, 7, 7, 3, 10, 3, 3, 6, 6, 3, 3, 10, 3, 7, 7, 7, 7, 7, 7,
      3, 3, 1,
    ],
    [
      1, 3, 7, 7, 7, 7, 7, 7, 7, 10, 10, 3, 3, 6, 6, 3, 3, 3, 3, 7, 7, 7, 7, 7, 7,
      3, 3, 1,
    ],
    [
      1, 3, 7, 7, 7, 7, 7, 7, 7, 10, 10, 3, 3, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6,
      3, 3, 1,
    ],
    [
      1, 3, 7, 7, 7, 7, 7, 7, 7, 3, 3, 3, 3, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6,
      3, 3, 1,
    ],
    [
      1, 3, 7, 7, 7, 6, 7, 7, 7, 3, 10, 10, 3, 6, 6, 3, 10, 10, 7, 7, 7, 7, 7, 10, 3,
      3, 3, 1,
    ],
    [
      1, 3, 3, 3, 3, 6, 3, 3, 3, 3, 3, 3, 3, 6, 6, 3, 3, 3, 7, 7, 7, 7, 7, 3, 3,
      3, 3, 1,
    ],
    [
      1, 3, 3, 3, 3, 6, 3, 3, 3, 3, 3, 3, 3, 6, 6, 3, 3, 3, 7, 7, 7, 7, 7, 3, 3,
      3, 3, 1,
    ],
    [
      1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 3, 3, 3, 7, 7, 3, 7, 7, 3, 3,
      3, 3, 1,
    ],
    [
      1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 3, 3,
      3, 3, 1,
    ],
    [
      1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 3, 3,
      3, 3, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1,
    ],
  ],

  // Cavalo da carroça (v0.7): fica perto do portão norte (a carroça ainda não está no mapa).
  faunaSpawns: [{ species: "cavalo", count: 1, area: [10, 2, 17, 5] }],
  wanderSpawns: [],
  patrolSpawns: [],

  buildings: [
    // Edifícios principais — portas alinhadas aos portais abaixo.
    {
      spriteSrc: "/assets/buildings/guild.png",
      tileX: 2,
      tileY: 2,
      tilesW: 7,
      tilesH: 5,
      occludesEntities: true,
      occludesAnchorTileY: 5,
    },
    {
      spriteSrc: "/assets/buildings/forja.png",
      tileX: 20,
      tileY: 2,
      tilesW: 4,
      tilesH: 4,
      occludesEntities: true,
      occludesAnchorTileY: 4,
    },
    {
      // Hospedaria (v0.7): footprint 4x3 no canto sudeste; porta em (20,20).
      spriteSrc: "/assets/buildings/hospedaria.png",
      tileX: 18,
      tileY: 18,
      tilesW: 5,
      tilesH: 4,
      occludesEntities: true,
      occludesAnchorTileY: 21,
    },
    {
      spriteSrc: "/assets/buildings/loja_pocoes.png",
      tileX: 2,
      tileY: 14,
      tilesW: 7,
      tilesH: 5,
      occludesEntities: true,
      occludesAnchorTileY: 17,
    },

    // // Praça central: fonte e bancos em volta, sem bloquear circulação.
    // {
    //   spriteSrc: "/assets/buildings/fonte.png",
    //   tileX: 13,
    //   tileY: 10,
    //   tilesW: 2,
    //   tilesH: 2,
    //   occludesEntities: true,
    //   occludesAnchorTileY: 10,
    // },
    {
      spriteSrc: "/assets/buildings/banco.png",
      tileX: 10,
      tileY: 9,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/banco.png",
      tileX: 16,
      tileY: 9,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/banco.png",
      tileX: 10,
      tileY: 12,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/banco.png",
      tileX: 16,
      tileY: 12,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: false,
    },

    // Comércio e serviços da vila.
    {
      spriteSrc: "/assets/buildings/barraca_mercado.png",
      tileX: 19,
      tileY: 14,
      tilesW: 3,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 15,
    },
    {
      spriteSrc: "/assets/buildings/barraca_mercado.png",
      tileX: 22,
      tileY: 14,
      tilesW: 3,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 15,
    },
    {
      spriteSrc: "/assets/buildings/poco.png",
      tileX: 24,
      tileY: 7,
      tilesW: 2,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 8,
    },
    {
      // Placa marcando a passagem pra Fazenda (v0.7), ao lado do portal em (26,20).
      spriteSrc: "/assets/buildings/placa_madeira.png",
      tileX: 25,
      tileY: 18,
      tilesW: 1,
      tilesH: 2,
      fit: "contain",
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/placa_madeira.png",
      tileX: 18,
      tileY: 17,
      tilesW: 1,
      tilesH: 2,
      fit: "contain",
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/caixotes.png",
      tileX: 9,
      tileY: 15,
      tilesW: 2,
      tilesH: 2,
      fit: "contain",
      occludesEntities: false,
    },

    // Iluminação: postes distribuídos nos acessos e nos cantos da praça.
    {
      spriteSrc: "/assets/buildings/poste_lanterna.png",
      tileX: 10,
      tileY: 7,
      tilesW: 1,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 8,
    },
    {
      spriteSrc: "/assets/buildings/poste_lanterna.png",
      tileX: 17,
      tileY: 7,
      tilesW: 1,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 8,
    },
    {
      spriteSrc: "/assets/buildings/poste_lanterna.png",
      tileX: 10,
      tileY: 13,
      tilesW: 1,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 14,
    },
    {
      spriteSrc: "/assets/buildings/poste_lanterna.png",
      tileX: 17,
      tileY: 13,
      tilesW: 1,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 14,
    },

    // Vegetação e cercas — enquadram o espaço sem fechar as ruas.
    {
      spriteSrc: "/assets/nature/macieira_sem_maca.png",
      tileX: 9,
      tileY: 2,
      tilesW: 2,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 3,
    },
    {
      spriteSrc: "/assets/nature/macieira_sem_maca.png",
      tileX: 16,
      tileY: 2,
      tilesW: 2,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 3,
    },
    {
      spriteSrc: "/assets/nature/macieira_sem_maca.png",
      tileX: 10,
      tileY: 17,
      tilesW: 2,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 18,
    },
    {
      spriteSrc: "/assets/nature/macieira_sem_maca.png",
      tileX: 16,
      tileY: 17,
      tilesW: 2,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 18,
    },
    {
      spriteSrc: "/assets/nature/arbusto.png",
      tileX: 11,
      tileY: 5,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/nature/arbusto.png",
      tileX: 17,
      tileY: 5,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/nature/canteiro_flores.png",
      tileX: 11,
      tileY: 8,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/nature/canteiro_flores.png",
      tileX: 15,
      tileY: 8,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/nature/canteiro_flores.png",
      tileX: 11,
      tileY: 13,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/nature/canteiro_flores.png",
      tileX: 15,
      tileY: 13,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cerca_madeira.png",
      tileX: 9,
      tileY: 19,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cerca_madeira.png",
      tileX: 16,
      tileY: 19,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: false,
    },

    // Elementos já existentes, mantidos para futura expansão narrativa.
    {
      spriteSrc: "/assets/buildings/espantalho.png",
      tileX: 23,
      tileY: 18,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: true,
    },
  ],

  npcs: [],
  resourceNodes: [],

  portals: [
    // Saída norte para a floresta.
    { tx: 13, ty: 1, targetMapId: "floresta", targetTx: 12, targetTy: 19 },
    // Entradas dos edifícios.
    { tx: 5, ty: 6, targetMapId: "guilda", targetTx: 4, targetTy: 6 },
    { tx: 22, ty: 5, targetMapId: "forja", targetTx: 3, targetTy: 4 },
    { tx: 21, ty: 5, targetMapId: "forja", targetTx: 3, targetTy: 4 },
    { tx: 5, ty: 18, targetMapId: "loja_pocoes", targetTx: 3, targetTy: 4 },
    // Fazenda (v0.7) — passagem no canto sudeste, ao lado da hospedaria.
    { tx: 26, ty: 20, targetMapId: "fazenda", targetTx: 2, targetTy: 8 },
    // Hospedaria (v0.7) — porta no meio do prédio no canto sudeste.
    { tx: 20, ty: 21, targetMapId: "hospedaria", targetTx: 3, targetTy: 4 },
  ],
  chests: [],
  lightSources: [
    { tx: 10, ty: 8, radius: 3, kind: "fogo" },
    { tx: 17, ty: 8, radius: 3, kind: "fogo" },
    { tx: 10, ty: 14, radius: 3, kind: "fogo" },
    { tx: 17, ty: 14, radius: 3, kind: "fogo" },
    { tx: 5, ty: 6, radius: 4, kind: "fogo" },
    { tx: 22, ty: 5, radius: 4, kind: "fogo" },
    { tx: 21, ty: 5, radius: 4, kind: "fogo" },
    { tx: 5, ty: 18, radius: 4, kind: "fogo" },
    { tx: 21, ty: 15, radius: 4, kind: "fogo" },
    { tx: 22, ty: 15, radius: 4, kind: "fogo" },
  ],
};
