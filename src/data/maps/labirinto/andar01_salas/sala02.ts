import type { MapDefinition } from "../../types";

// Sala 02 do andar 1 do Labirinto da Origem — mesmo tema/tamanho da
// sala01 (retângulo simples), só trocando onde fica a porta de volta
// (aqui é pela parede DIREITA do corredor, ver andar01.ts) e o objetivo.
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
    [1, 6, 6, 6, 6, 6, 7, 6, 7, 6, 7, 6, 7, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 7, 6, 7, 6, 7, 6, 7, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],

  // Esqueletos vagando pela sala — mesmo bicho já usado na sala01, só
  // reaproveitando (combinado: só bioma/monstro se repete, o mapa em
  // si é único). Level um pouco mais alto que a sala01 (progressão).
  wanderSpawns: [
    // { race: "esqueleto", tier: "esqueleto", count: 3, levelRange: { min: 10, max: 16 } },
  ],
  patrolSpawns: [
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [3, 3, 3, 3],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [3, 4, 3, 4],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [15, 3, 15, 3],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [15, 4, 15, 4],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    // fileira 3
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [6, 7, 6, 7],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [8, 7, 8, 7],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [10, 7, 10, 7],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [12, 7, 12, 7],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    // fileira 4
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [6, 9, 6, 9],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [8, 9, 8, 9],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [10, 9, 10, 9],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [12, 9, 12, 9],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    // fileira 5
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [6, 9, 6, 9],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [8, 9, 8, 9],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [10, 9, 10, 9],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [12, 9, 12, 9],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    // fileira 6
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [6, 8, 6, 8],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [8, 8, 8, 8],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [10, 8, 10, 8],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [12, 8, 12, 8],
      levelRange: { min: 10, max: 20 },
      behavior: "stationary",
    },
  ],
  buildings: [
    {
      spriteSrc: "/assets/buildings/espantalho.png",
      tileX: 6,
      tileY: 2,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: true,
    },
    {
      spriteSrc: "/assets/buildings/espantalho.png",
      tileX: 8,
      tileY: 2,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: true,
    },
    {
      spriteSrc: "/assets/buildings/espantalho.png",
      tileX: 10,
      tileY: 2,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: true,
    },
    {
      spriteSrc: "/assets/buildings/espantalho.png",
      tileX: 12,
      tileY: 2,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: true,
    },
    {
      spriteSrc: "/assets/buildings/espantalho.png",
      tileX: 6,
      tileY: 4,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: true,
    },
    {
      spriteSrc: "/assets/buildings/espantalho.png",
      tileX: 8,
      tileY: 4,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: true,
    },
    {
      spriteSrc: "/assets/buildings/espantalho.png",
      tileX: 10,
      tileY: 4,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: true,
    },
    {
      spriteSrc: "/assets/buildings/espantalho.png",
      tileX: 12,
      tileY: 4,
      tilesW: 1,
      tilesH: 1,
      occludesEntities: true,
    },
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
