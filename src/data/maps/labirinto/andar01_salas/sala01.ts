import type { MapDefinition } from "../../types";

// Sala 01 do andar 1 do Labirinto da Origem — Muralhas Rompidas.
// Pátio externo devastado pela invasão; mobs e objetivo preservados. Objetivo: pegar o item
// "fragmento_labirinto_a1s01" que o corpo de um aventureiro anterior
// guarda (ver resourceNodes) — GamePage detecta o item no inventário e
// chama handleCompleteLabirintoRoom (ver data/maps/labirinto/index.ts
// pra onde esse mapId+item estão registrados).
export const LABIRINTO_A1_SALA01: MapDefinition = {
  id: "labirinto_a1_sala01",
  name: "Muralhas Rompidas",
  startTx: 10,
  startTy: 17, // só usado se esse mapa virar o inicial (não é o caso)
  indoor: false, // pátio externo destruído; mantém a luz ambiente do mundo

  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [
      1, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22,
      22, 22, 1,
    ],
    [
      1, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22,
      22, 22, 1,
    ],
    [
      1, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22,
      22, 22, 1,
    ],
    [
      1, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 22, 22, 24, 24, 24, 24, 24,
      24, 24, 1,
    ],
    [
      1, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22,
      22, 22, 1,
    ],
    [
      1, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 22, 22, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [
      1, 23, 23, 23, 23, 23, 24, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [
      1, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [
      1, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [
      1, 22, 24, 24, 22, 22, 22, 22, 22, 22, 23, 23, 22, 22, 22, 24, 22, 22, 24,
      24, 22, 1,
    ],
    [
      1, 22, 22, 22, 22, 22, 22, 22, 22, 22, 23, 23, 22, 22, 22, 22, 22, 22, 22,
      22, 22, 1,
    ],
    [
      1, 22, 22, 22, 22, 22, 22, 22, 22, 22, 23, 23, 22, 22, 22, 22, 22, 22, 22,
      22, 22, 1,
    ],
    [
      1, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [
      1, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [
      1, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [
      1, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [
      1, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [
      1, 23, 23, 24, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [
      1, 23, 23, 23, 23, 23, 23, 24, 24, 24, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 5,
    ],
    [
      1, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23,
      23, 23, 1,
    ],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],

  // Distribuição original dos esqueletos preservada nesta atualização.
  wanderSpawns: [
    {
      race: "esqueleto",
      tier: "esqueleto",
      count: 6,
      levelRange: { min: 15, max: 20 },
    },
  ],
  patrolSpawns: [
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [3, 7, 3, 7],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [9, 7, 9, 7], // (6,7) não tem 5x5 livres; (9,7) é o ponto livre mais próximo
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [9, 7, 9, 7],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [12, 7, 12, 7],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [15, 7, 15, 7],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
    {
      race: "esqueleto",
      tier: "esqueleto",
      patrol: [18, 7, 18, 7],
      levelRange: { min: 15, max: 20 },
      behavior: "stationary",
    },
  ],
  buildings: [
    // Vegetação morta — posicionada nas bordas para manter o pátio jogável.
    {
      spriteSrc: "/assets/ruins/arvore_seca_grande.png",
      tileX: 1,
      tileY: 8,
      tilesW: 4,
      tilesH: 3,
      occludesEntities: true,
      occludesAnchorTileY: 10,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/arvore_seca_torta.png",
      tileX: 17,
      tileY: 8,
      tilesW: 4,
      tilesH: 3,
      occludesEntities: true,
      occludesAnchorTileY: 10,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/arbusto_espinhoso_seco.png",
      tileX: 2,
      tileY: 14,
      tilesW: 2,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 15,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/tufo_grama_morta.png",
      tileX: 6,
      tileY: 12,
      tilesW: 2,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/tufo_grama_morta.png",
      tileX: 14,
      tileY: 15,
      tilesW: 2,
      tilesH: 1,
      fit: "contain",
    },
    // Vestígios da defesa que caiu durante a invasão.
    {
      spriteSrc: "/assets/ruins/muralha_desabada_pedras.png",
      tileX: 5,
      tileY: 6,
      tilesW: 3,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 7,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/barricada_quebrada.png",
      tileX: 14,
      tileY: 9,
      tilesW: 3,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 10,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/roda_carroca_quebrada.png",
      tileX: 3,
      tileY: 17,
      tilesW: 2,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 18,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/caixote_danificado.png",
      tileX: 17,
      tileY: 16,
      tilesW: 2,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 17,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/bandeira_invadida.png",
      tileX: 18,
      tileY: 5,
      tilesW: 2,
      tilesH: 3,
      occludesEntities: true,
      occludesAnchorTileY: 7,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/fogueira_brasa.png",
      tileX: 9,
      tileY: 9,
      tilesW: 2,
      tilesH: 2,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/pedras_espalhadas.png",
      tileX: 8,
      tileY: 14,
      tilesW: 2,
      tilesH: 1,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/ruins/tronco_seco_caido.png",
      tileX: 7,
      tileY: 18,
      tilesW: 3,
      tilesH: 2,
      occludesEntities: true,
      occludesAnchorTileY: 19,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/buildings/muralha_quebrada.png",
      tileX: 4,
      tileY: 1,
      tilesW: 14,
      tilesH: 6,
      occludesEntities: true,
      occludesAnchorTileY: 4,
    },
    {
      spriteSrc: "/assets/buildings/torre_quebrada.png",
      tileX: 1,
      tileY: -2,
      tilesW: 3,
      tilesH: 9,
      occludesEntities: true,
      occludesAnchorTileY: 4,
    },
    {
      spriteSrc: "/assets/buildings/torre_quebrada.png",
      tileX: 18,
      tileY: -2,
      tilesW: 3,
      tilesH: 9,
      occludesEntities: true,
      occludesAnchorTileY: 4,
    },
  ],
  npcs: [],
  resourceNodes: [],
  portals: [
    { tx: 21, ty: 19, targetMapId: "torre", targetTx: 3, targetTy: 38 },
  ],
  chests: [
    {
      tx: 10,
      ty: 1,
      name: "Fragmento — Muralhas Rompidas",
      loot: [{ itemId: "fragmento_labirinto_a1s01", quantity: 1 }],
    },
  ],
  lightSources: [{ tx: 10, ty: 10, radius: 5, kind: "fogo" }],
};
