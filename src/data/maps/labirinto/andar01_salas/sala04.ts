import type { MapDefinition } from "../../types";

// Sala 03 do andar 1 do Labirinto da Origem — mesmo padrão das
// anteriores. Objetivo: pegar "fragmento_labirinto_a1s03".
export const LABIRINTO_A1_SALA04: MapDefinition = {
  id: "labirinto_a1_sala04",
  name: "Praça do Mercado Silenciosa",
  startTx: 9,
  startTy: 15, // só usado se esse mapa virar o inicial (não é o caso)
  indoor: false, // praça externa abandonada, seca e destruída

  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 1],
    [1, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 7, 7, 7, 6, 6, 6, 6, 7, 7, 7, 6, 6, 6, 6, 6, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ],

  wanderSpawns: [
    {
      race: "esqueleto",
      tier: "esqueleto",
      count: 3,
      levelRange: { min: 12, max: 18 },
    },
  ],
  patrolSpawns: [
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [11, 3, 11, 3],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [13, 3, 13, 3],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [11, 7, 11, 7],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [13, 7, 13, 7],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [11, 5, 11, 5],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [13, 5, 13, 5],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
  ],
  buildings: [
    // Sprites fornecidas pelo usuário: células 4x3, ajustadas sem cortar ou deformar.
    { spriteSrc: "/assets/buildings/loja_praca.png", tileX: 1, tileY: 1, tilesW: 5, tilesH: 4, fit: "contain", occludesEntities: true, occludesAnchorTileY: 4 },
    { spriteSrc: "/assets/buildings/guarita_praca.png", tileX: 12, tileY: 1, tilesW: 5, tilesH: 4, fit: "contain", occludesEntities: true, occludesAnchorTileY: 3 },
    { spriteSrc: "/assets/buildings/arvore_morta.png", tileX: 1, tileY: 5, tilesW: 3, tilesH: 4, fit: "contain", occludesEntities: true, occludesAnchorTileY: 8 },
    { spriteSrc: "/assets/buildings/arvore_morta.png", tileX: 6, tileY: 14, tilesW: 3, tilesH: 4, fit: "contain", occludesEntities: true, occludesAnchorTileY: 4 },
    { spriteSrc: "/assets/buildings/arvore_morta.png", tileX: 14, tileY: 4, tilesW: 3, tilesH: 4, fit: "contain", occludesEntities: true, occludesAnchorTileY: 8 },
    { spriteSrc: "/assets/buildings/barraca_vermelha.png", tileX: 1, tileY: 10, tilesW: 3, tilesH: 3, fit: "contain", occludesEntities: true, occludesAnchorTileY: 11 },
    { spriteSrc: "/assets/buildings/barraca_vermelha.png", tileX: 4, tileY: 10, tilesW: 3, tilesH: 3, fit: "contain", occludesEntities: true, occludesAnchorTileY: 11 },
    { spriteSrc: "/assets/buildings/barraca_bege.png", tileX: 14, tileY: 6, tilesW: 3, tilesH: 3, fit: "contain", occludesEntities: true, occludesAnchorTileY: 8 },
    { spriteSrc: "/assets/buildings/barraca_bege.png", tileX: 14, tileY: 10, tilesW: 3, tilesH: 3, fit: "contain", occludesEntities: true, occludesAnchorTileY: 11 },
    { spriteSrc: "/assets/buildings/fonte_seca.png", tileX: 7, tileY: 7, tilesW: 4, tilesH: 4, fit: "contain", occludesEntities: true, occludesAnchorTileY: 9 },
    { spriteSrc: "/assets/buildings/estandarte.png", tileX: 9, tileY: 4, tilesW: 2, tilesH: 3, fit: "contain", occludesEntities: true, occludesAnchorTileY: 6 },
    { spriteSrc: "/assets/buildings/entulho.png", tileX: 5, tileY: 12, tilesW: 3, tilesH: 2, fit: "contain", occludesEntities: true, occludesAnchorTileY: 13 },
    { spriteSrc: "/assets/buildings/estatua_quebrada.png", tileX: 6, tileY: 1, tilesW: 3, tilesH: 4, fit: "contain", occludesEntities: true, occludesAnchorTileY: 4 },
    { spriteSrc: "/assets/buildings/muro_destruido.png", tileX: 1, tileY: 16, tilesW: 5, tilesH: 3, fit: "contain", occludesEntities: true, occludesAnchorTileY: 18 },
    { spriteSrc: "/assets/buildings/caixotes_e_barris.png", tileX: 9, tileY: 16, tilesW: 3, tilesH: 3, fit: "contain", occludesEntities: true, occludesAnchorTileY: 18 },
    { spriteSrc: "/assets/buildings/carroca_quebrada.png", tileX: 13, tileY: 15, tilesW: 3, tilesH: 2, fit: "contain", occludesEntities: true, occludesAnchorTileY: 16 },
  ],
  npcs: [],
  resourceNodes: [],
  portals: [
    // Porta de volta bate com a entrada aberta na parede ESQUERDA do
    // corredor (torre.ty=15) — ver andar01.ts.
    { tx: 17, ty: 14, targetMapId: "torre", targetTx: 3, targetTy: 20 },
  ],
  // Baú da câmara interna (v0.6) — guarda o livro da habilidade Perfuração
  // de Teste (comum, penetrante: exige arma penetrante, hoje a picareta). O
  // `loot` só entra na 1ª abertura (ver ChestConfig).
  chests: [
    {
      tx: 10,
      ty: 1,
      name: "Fragmento — Quartel da Guarda",
      loot: [{ itemId: "fragmento_labirinto_a1s04", quantity: 1 }],
    },
  ],
  lightSources: [{ tx: 8, ty: 10, radius: 5, kind: "fogo" }, { tx: 9, ty: 10, radius: 5, kind: "fogo" }],
};
