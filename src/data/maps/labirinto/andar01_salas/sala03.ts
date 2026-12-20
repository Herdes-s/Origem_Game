import type { MapDefinition } from "../../types";

// Sala 03 do andar 1 do Labirinto da Origem — mesmo padrão das
// anteriores. Objetivo: pegar "fragmento_labirinto_a1s03".
export const LABIRINTO_A1_SALA03: MapDefinition = {
  id: "labirinto_a1_sala03",
  name: "Quartel da Guarda",
  startTx: 9,
  startTy: 18, // só usado se esse mapa virar o inicial (não é o caso)
  indoor: true, // sala do labirinto — escura sem luz própria (v0.6)

  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 7, 7, 6, 6, 7, 7, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 7, 7, 6, 6, 7, 7, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 5, 5, 1, 1, 1, 1, 1, 1, 1, 1],
  ],

  faunaSpawns: [{ species: "cao_esqueletico", count: 2 }],
  wanderSpawns: [
    {
      race: "esqueleto",
      tier: "esqueleto",
      count: 9,
      levelRange: { min: 20, max: 25 },
    },
  ],
  patrolSpawns: [],
  buildings: [
    // Alojamentos: dormitório longo na ala superior esquerda.
    {
      spriteSrc: "/assets/buildings/quartel_ruinas.png",
      tileX: 1,
      tileY: 2,
      tilesW: 5,
      tilesH: 4,
      fit: "contain",
      occludesEntities: true,
      occludesAnchorTileY: 4,
    },
    // Refeitório: mesas e balcão visíveis pela fachada aberta.
    {
      spriteSrc: "/assets/buildings/refeitorio_ruinas.png",
      tileX: 12,
      tileY: 2,
      tilesW: 5,
      tilesH: 4,
      fit: "contain",
      occludesEntities: true,
      occludesAnchorTileY: 4,
    },
    // Cozinha e fornalha na ala inferior esquerda.
    {
      spriteSrc: "/assets/buildings/forja_ruinas.png",
      tileX: 1,
      tileY: 10,
      tilesW: 5,
      tilesH: 4,
      fit: "contain",
      occludesEntities: true,
      occludesAnchorTileY: 12,
    },
    // Guarita e depósito de equipamento na ala inferior direita.
    {
      spriteSrc: "/assets/buildings/guarita_ruinas.png",
      tileX: 12,
      tileY: 10,
      tilesW: 5,
      tilesH: 4,
      fit: "contain",
      occludesEntities: true,
      occludesAnchorTileY: 12,
    },

    // Pátio central: treino, corrida e simulação de combate.
    {
      spriteSrc: "/assets/buildings/training/boneco_treino_alvo.png",
      tileX: 8,
      tileY: 8,
      tilesW: 2,
      tilesH: 2,
      fit: "contain",
      occludesEntities: true,
      occludesAnchorTileY: 9,
    },
    {
      spriteSrc: "/assets/buildings/cerca_madeira.png",
      tileX: 6,
      tileY: 6,
      tilesW: 2,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/buildings/cerca_madeira.png",
      tileX: 10,
      tileY: 6,
      tilesW: 2,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/buildings/cerca_madeira.png",
      tileX: 10,
      tileY: 15,
      tilesW: 2,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/buildings/cerca_madeira.png",
      tileX: 6,
      tileY: 15,
      tilesW: 2,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/buildings/banco.png",
      tileX: 6,
      tileY: 12,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: true,
      occludesAnchorTileY: 12,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/buildings/banco.png",
      tileX: 10,
      tileY: 12,
      tilesW: 2,
      tilesH: 1,
      occludesEntities: true,
      occludesAnchorTileY: 12,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/buildings/caixotes.png",
      tileX: 6,
      tileY: 9,
      tilesW: 1,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/buildings/caixotes.png",
      tileX: 11,
      tileY: 9,
      tilesW: 1,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/buildings/poste_lanterna.png",
      tileX: 6,
      tileY: 5,
      tilesW: 1,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 6,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/buildings/poste_lanterna.png",
      tileX: 11,
      tileY: 5,
      tilesW: 1,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 6,
      fit: "contain",
    },
  ],
  npcs: [],
  resourceNodes: [],
  portals: [
    // Porta de volta bate com a entrada aberta na parede ESQUERDA do
    // corredor (torre.ty=15) — ver andar01.ts.
    { tx: 8, ty: 19, targetMapId: "torre", targetTx: 3, targetTy: 26 },
    { tx: 9, ty: 19, targetMapId: "torre", targetTx: 3, targetTy: 26 },
  ],
  // Baú da câmara interna (v0.6) — guarda o livro da habilidade Perfuração
  // de Teste (comum, penetrante: exige arma penetrante, hoje a picareta). O
  // `loot` só entra na 1ª abertura (ver ChestConfig).
  chests: [
    {
      tx: 10,
      ty: 1,
      name: "Fragmento — Quartel da Guarda",
      loot: [{ itemId: "fragmento_labirinto_a1s03", quantity: 1 }],
    },
  ],
  lightSources: [{ tx: 9, ty: 10, radius: 7, kind: "fogo" }],
};
