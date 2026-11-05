import type { MapDefinition } from "../../types";

// Sala 03 do andar 1 do Labirinto da Origem — mesmo padrão das
// anteriores. Objetivo: pegar "fragmento_labirinto_a1s03".
export const LABIRINTO_A1_SALA03: MapDefinition = {
  id: "labirinto_a1_sala03",
  name: "Cripta Silenciosa",
  startTx: 9,
  startTy: 15, // só usado se esse mapa virar o inicial (não é o caso)
  indoor: true, // sala do labirinto — escura sem luz própria (v0.6)

  tiles: [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,6,6,6,6,6,6,1,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,1,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,1,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,1,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,8,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,1,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,1,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,1,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,1,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1,1],
    [1,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,5],
    [1,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,1],
    [1,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ],

  wanderSpawns: [
    { race: "esqueleto", tier: "esqueleto", count: 3, levelRange: { min: 12, max: 18 } },
  ],
  patrolSpawns: [
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [11, 3, 11, 3],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary"
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [13, 3, 13, 3],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary"
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [11, 7, 11, 7],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary"
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [13, 7, 13, 7],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary"
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [11, 5, 11, 5],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary"
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [13, 5, 13, 5],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary"
    },
  ],
  buildings: [
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 9,
      tileY: 2,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 9,
      tileY: 3,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 11,
      tileY: 2,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 11,
      tileY: 3,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 13,
      tileY: 2,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 13,
      tileY: 3,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 15,
      tileY: 2,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 15,
      tileY: 3,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    // p2
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 9,
      tileY: 7,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 9,
      tileY: 8,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 11,
      tileY: 7,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 11,
      tileY: 8,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 13,
      tileY: 7,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 13,
      tileY: 8,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 15,
      tileY: 7,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
    {
      spriteSrc: "/assets/buildings/cama.png",
      tileX: 15,
      tileY: 8,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: false,
    },
  ],
  npcs: [],
  resourceNodes: [
    {
      id: "restos_espalhados_a1s03",
      tileX: 10,
      tileY: 4,
      interactionRadius: 64,
      regrowGameMs: 24 * 60 * 60 * 1000,
      primary: {
        itemId: "fragmento_labirinto_a1s03",
        quantityMin: 1,
        quantityMax: 1,
        actionLabel: "Coletar",
        harvestMs: 2500,
      },
    },
  ],
  portals: [
    // Porta de volta bate com a entrada aberta na parede ESQUERDA do
    // corredor (torre.ty=15) — ver andar01.ts.
    { tx: 17, ty: 14, targetMapId: "torre", targetTx: 3, targetTy: 26 },
  ],
  // Baú da câmara interna (v0.6) — guarda o livro da habilidade Perfuração
  // de Teste (comum, penetrante: exige arma penetrante, hoje a picareta). O
  // `loot` só entra na 1ª abertura (ver ChestConfig).
  chests: [
    {
      tx: 16,
      ty: 2,
      name: "Baú da Cripta",
      loot: [{ itemId: "livro_perfuracao_de_teste", quantity: 1 }],
    },
  ],
};
