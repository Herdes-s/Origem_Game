import type { MapDefinition } from "../../types";

// Sala 02 do andar 1 do Labirinto da Origem — Pátio de Treinamento.
// Um antigo pátio de instrução abandonado durante a invasão: bonecos
// de treino, estruturas quebradas, ossos e equipamento esquecido.
// Objetivo: pegar "fragmento_labirinto_a1s02" (ver
// entities/items/definitions/materiais.ts e
// data/maps/labirinto/index.ts pra onde esse mapId+item estão
// registrados).
export const LABIRINTO_A1_SALA02: MapDefinition = {
  id: "labirinto_a1_sala02",
  name: "Pátio de Treinamento",
  startTx: 18,
  startTy: 15, // só usado se esse mapa virar o inicial (não é o caso)
  indoor: true, // sala do labirinto — escura sem luz própria (v0.6)

  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 7, 6, 7, 6, 7, 6, 7, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 7, 6, 7, 6, 7, 6, 7, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],

  // Configuração original dos esqueletos preservada; apenas o cenário foi alterado.
  wanderSpawns: [
    { race: "esqueleto", tier: "esqueleto", count: 3, levelRange: { min: 15, max: 20 } },
  ],
  patrolSpawns: [
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [3, 3, 3, 3],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [3, 4, 3, 4],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [15, 3, 15, 3],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [15, 4, 15, 4],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    // fileira 1
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [8, 9, 8, 9],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [10, 9, 10, 9],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    // fileira 3
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [8, 8, 8, 8],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [10, 8, 10, 8],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
  ],
  buildings: [
    // Fileiras de bonecos de treino — alguns ainda de pé, outros gastos.
    { spriteSrc: "/assets/buildings/training/boneco_treino_alvo.png", tileX: 6, tileY: 2, tilesW: 1, tilesH: 2 ,occludesEntities: true,
      occludesAnchorTileY: 5, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/boneco_treino_escudo.png", tileX: 8, tileY: 2, tilesW: 1, tilesH: 2 ,occludesEntities: true,
      occludesAnchorTileY: 5, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/boneco_treino_alvo.png", tileX: 10, tileY: 2, tilesW: 1, tilesH: 2 ,occludesEntities: true,
      occludesAnchorTileY: 5, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/boneco_treino_escudo.png", tileX: 12, tileY: 2, tilesW: 1, tilesH: 2 ,occludesEntities: true,
      occludesAnchorTileY: 5, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/boneco_treino_escudo.png", tileX: 6, tileY: 4, tilesW: 1, tilesH: 2 ,occludesEntities: true,
      occludesAnchorTileY: 5, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/boneco_treino_alvo.png", tileX: 8, tileY: 4, tilesW: 1, tilesH: 2 ,occludesEntities: true,
      occludesAnchorTileY: 5, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/boneco_treino_escudo.png", tileX: 10, tileY: 4, tilesW: 1, tilesH: 2 ,occludesEntities: true,
      occludesAnchorTileY: 5, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/boneco_treino_alvo.png", tileX: 12, tileY: 4, tilesW: 1, tilesH: 2 ,occludesEntities: true,
      occludesAnchorTileY: 5, fit: "contain" },

    // Vestígios do treinamento interrompido e do ataque surpresa.
    { spriteSrc: "/assets/buildings/training/estrutura_treino_quebrada.png", tileX: 2, tileY: 7, tilesW: 2, tilesH: 2, occludesEntities: true, occludesAnchorTileY: 8, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/suporte_armas_escudos.png", tileX: 15, tileY: 7, tilesW: 2, tilesH: 2 , occludesEntities: true, occludesAnchorTileY: 8, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/ossos_treinamento.png", tileX: 2, tileY: 14, tilesW: 2, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/ossos_treinamento.png", tileX: 14, tileY: 14, tilesW: 2, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/alvo_pedra_quebrado.png", tileX: 3, tileY: 10, tilesW: 2, tilesH: 2, occludesEntities: true, occludesAnchorTileY: 11, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/banco_madeira_quebrado.png", tileX: 13, tileY: 11, tilesW: 2, tilesH: 1, fit: "contain" },
    { spriteSrc: "/assets/buildings/training/estandarte_treino_destruido.png", tileX: 9, tileY: 13, tilesW: 1, tilesH: 2, occludesEntities: true, occludesAnchorTileY: 14, fit: "contain" },
  ],
  npcs: [],
  resourceNodes: [],
  portals: [
    { tx: 18, ty: 15, targetMapId: "torre", targetTx: 3, targetTy: 32 },
  ],
  chests: [
    {
      tx: 9,
      ty: 1,
      name: "Fragmento — Pátio de Treinamento",
      loot: [{ itemId: "fragmento_labirinto_a1s02", quantity: 1 }],
    },
  ],
  lightSources: [{ tx: 9, ty: 4, radius: 5, kind: "fogo" }],
};
