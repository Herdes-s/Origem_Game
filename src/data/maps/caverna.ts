import type { MapDefinition } from "./types";
import { realMinutesToGameMs } from "../../entities/time/gameTime";

// PEDRAS LUMINOSAS da caverna (v0.6): pontos de coleta que voltam 30 min
// REAIS depois de colhidos (regrowGameMs é em tempo de JOGO, daí a
// conversão — o jogo roda TIME_SCALE vezes mais rápido que o relógio real).
// A mão basta (sem ferramenta); cada ponto dá 1 pedra e brilha enquanto
// estiver disponível (lightRadius). Pra adicionar mais pontos, é só copiar
// uma entrada, trocar id/tileX/tileY — o id precisa ser único no jogo todo.
const PEDRA_LUMINOSA_REGROW_MS = realMinutesToGameMs(30);
function pedraLuminosaNode(n: number, tileX: number, tileY: number) {
  return {
    id: `pedra_luminosa_caverna_${n}`,
    tileX,
    tileY,
    interactionRadius: 48,
    regrowGameMs: PEDRA_LUMINOSA_REGROW_MS,
    primary: {
      itemId: "pedra_luminosa",
      quantityMin: 1,
      quantityMax: 1,
      actionLabel: "Pegar",
      harvestMs: 1500, // tempo real parado, não tempo de jogo
    },
    spriteSrc: "/assets/nature/pedra_luminosa.png",
    size: 64,
    lightRadius: 3,
  };
}

export const CAVERNA: MapDefinition = {
  id: "caverna",
  name: "Caverna",
  startTx: 15,
  startTy: 11, // centro do mapa (mesmo ponto que já era o START antigo)
  indoor: true, // caverna não recebe sol — escura sem luz própria (v0.6)

  tiles: [
    [
      17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17,
      17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17,
    ],
    [
      17, 16, 16, 16, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 16, 16,
      16, 16, 20, 20, 20, 20, 20, 20, 20, 20, 20, 17,
    ],
    [
      17, 16, 16, 16, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 21, 16,
      16, 16, 20, 20, 20, 20, 20, 20, 20, 20, 20, 17,
    ],
    [
      17, 20, 21, 17, 21, 20, 20, 20, 16, 16, 16, 16, 16, 16, 16, 16, 20, 20,
      21, 17, 20, 20, 20, 20, 20, 20, 21, 20, 16, 17,
    ],
    [
      17, 20, 20, 19, 20, 20, 20, 20, 20, 20, 20, 20, 16, 16, 16, 16, 20, 20,
      20, 19, 20, 20, 20, 20, 20, 20, 20, 20, 16, 17,
    ],
    [
      17, 20, 20, 17, 20, 20, 20, 20, 20, 20, 20, 20, 16, 16, 16, 16, 20, 20,
      20, 17, 20, 20, 20, 18, 18, 20, 17, 17, 16, 17,
    ],
    [
      17, 21, 21, 20, 18, 18, 20, 20, 16, 16, 16, 16, 20, 20, 20, 20, 20, 20,
      20, 20, 20, 20, 20, 20, 16, 16, 17, 17, 20, 17,
    ],
    [
      17, 21, 21, 20, 20, 20, 21, 20, 16, 16, 16, 16, 20, 20, 20, 20, 20, 20,
      20, 20, 20, 20, 20, 20, 16, 16, 16, 16, 20, 17,
    ],
    [
      17, 20, 17, 19, 20, 20, 20, 20, 16, 16, 16, 18, 20, 20, 20, 20, 20, 20,
      18, 20, 20, 20, 20, 20, 16, 16, 16, 16, 20, 17,
    ],
    [
      17, 20, 17, 17, 16, 16, 16, 16, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20,
      20, 20, 21, 16, 16, 16, 20, 20, 20, 20, 20, 17,
    ],
    [
      17, 20, 20, 20, 16, 16, 16, 16, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20,
      20, 20, 16, 16, 16, 16, 20, 20, 20, 20, 20, 5,
    ],
    [
      17, 20, 20, 20, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16,
      16, 16, 16, 16, 16, 16, 16, 16, 16, 20, 20, 17,
    ],
    [
      17, 16, 16, 16, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 16, 16,
      16, 16, 20, 20, 20, 20, 20, 20, 20, 20, 20, 17,
    ],
    [
      17, 16, 16, 16, 18, 20, 20, 20, 20, 16, 20, 20, 20, 20, 20, 20, 16, 16,
      16, 16, 20, 20, 20, 20, 20, 20, 20, 20, 20, 17,
    ],
    [
      17, 16, 16, 16, 20, 18, 20, 20, 20, 16, 20, 20, 20, 20, 20, 20, 16, 16,
      16, 16, 20, 20, 20, 18, 20, 20, 20, 20, 20, 17,
    ],
    [
      17, 20, 17, 17, 20, 20, 20, 20, 20, 16, 20, 20, 16, 16, 16, 16, 20, 20,
      20, 20, 20, 20, 20, 20, 18, 20, 20, 17, 16, 17,
    ],
    [
      17, 20, 17, 17, 20, 20, 20, 20, 20, 16, 20, 20, 16, 16, 16, 16, 20, 20,
      20, 20, 20, 20, 21, 20, 20, 20, 20, 19, 16, 17,
    ],
    [
      17, 20, 21, 21, 20, 20, 20, 20, 20, 16, 20, 20, 16, 16, 16, 16, 20, 20,
      20, 20, 20, 20, 20, 20, 20, 20, 20, 17, 16, 17,
    ],
    [
      17, 20, 20, 20, 20, 20, 20, 20, 16, 16, 16, 16, 20, 20, 16, 20, 20, 20,
      20, 20, 20, 20, 20, 20, 16, 16, 16, 17, 20, 17,
    ],
    [
      17, 20, 21, 20, 20, 4, 20, 20, 16, 16, 16, 16, 20, 16, 16, 16, 20, 18, 18,
      20, 20, 20, 20, 20, 4, 16, 21, 16, 20, 17,
    ],
    [
      17, 20, 20, 20, 20, 20, 20, 20, 16, 16, 16, 16, 16, 16, 16, 20, 20, 20,
      20, 20, 20, 20, 20, 20, 16, 16, 16, 16, 20, 17,
    ],
    [
      17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17,
      17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17,
    ],
  ],

  faunaSpawns: [
    { species: "aranha", count: 3 },
    // Morcegos saem ao entardecer (18h–5h) e voltam pela saída da caverna.
    { species: "morcego", count: 4, exitTile: [29, 10] },
  ],
  wanderSpawns: [
    { race: "slime", tier: "slime", count: 6, levelRange: { min: 1, max: 5 } },
  ],

  patrolSpawns: [
    {
      race: "slime",
      tier: "slimeHeroi",
      patrol: [8, 3, 13, 3],
      levelRange: { min: 5, max: 10 },
    },
    {
      race: "slime",
      tier: "slimeHeroi",
      patrol: [7, 11, 26, 11],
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
      patrol: [25, 10, 25, 10],
      levelRange: { min: 15, max: 20 },
    },
  ],

  // Decoração visual da mina. São sprites sem colisão; o grid continua
  // sendo a única fonte de bloqueio e foi preservado nas áreas de spawn.
  buildings: [
    {
      spriteSrc: "/assets/cave/escora_madeira.png",
      tileX: 3,
      tileY: 2,
      tilesW: 2,
      tilesH: 2,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/cave/estalagmites.png",
      tileX: 22,
      tileY: 3,
      tilesW: 2,
      tilesH: 2,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/cave/carrinho_mina.png",
      tileX: 2,
      tileY: 17,
      tilesW: 2,
      tilesH: 2,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/cave/escora_madeira.png",
      tileX: 18,
      tileY: 2,
      tilesW: 2,
      tilesH: 2,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/cave/caixotes_mina.png",
      tileX: 1,
      tileY: 6,
      tilesW: 2,
      tilesH: 2,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/cave/caixotes_mina.png",
      tileX: 26,
      tileY: 5,
      tilesW: 2,
      tilesH: 2,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/cave/tocha_caverna.png",
      tileX: 2,
      tileY: 2,
      tilesW: 1,
      tilesH: 2,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/cave/tocha_caverna.png",
      tileX: 26,
      tileY: 2,
      tilesW: 1,
      tilesH: 2,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/cave/tocha_caverna.png",
      tileX: 2,
      tileY: 18,
      tilesW: 1,
      tilesH: 2,
      fit: "contain",
    },
    {
      spriteSrc: "/assets/cave/tocha_caverna.png",
      tileX: 26,
      tileY: 18,
      tilesW: 1,
      tilesH: 2,
      fit: "contain",
    },
  ],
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
      spriteSrc: "/assets/cave/pedras_soltas.png",
      size: 64,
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
      spriteSrc: "/assets/cave/pedras_soltas.png",
      size: 64,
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
      spriteSrc: "/assets/cave/pedras_soltas.png",
      size: 64,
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
    // Pedras luminosas (v0.6) — 6 pontos espalhados pela caverna; some
    // quando colhida e volta em 30 min reais. Mais pontos = mais linhas
    // pedraLuminosaNode(n, tileX, tileY) (n único).
    pedraLuminosaNode(1, 8, 2),
    pedraLuminosaNode(2, 24, 2),
    pedraLuminosaNode(3, 2, 12),
    pedraLuminosaNode(4, 13, 15),
    pedraLuminosaNode(5, 26, 13),
    pedraLuminosaNode(6, 22, 19),
  ],
  portals: [
    // canto superior direito → chegada na floresta perto do portal de lá
    { tx: 29, ty: 10, targetMapId: "floresta", targetTx: 1, targetTy: 10 },
  ],
  // Baú ESCONDIDO atrás do bloco de pedra da esquerda (v0.6) — guarda o livro
  // da habilidade Soco de Teste (comum, impacto: funciona de punho vazio, serve
  // a qualquer classe). O `loot` só entra na 1ª abertura (ver ChestConfig).
  chests: [
    {
      tx: 1,
      ty: 4,
      name: "Baú escondido",
      loot: [{ itemId: "livro_impacto", quantity: 1 }],
    },
    {
      tx: 1,
      ty: 3,
      name: "Baú escondido",
      loot: [
        { itemId: "capacete_de_ferro", quantity: 1 },
        { itemId: "peitoral_de_ferro", quantity: 1 },
        { itemId: "calca_de_ferro", quantity: 1 },
        { itemId: "botas_de_ferro", quantity: 1 },
      ],
    },
  ],
  // Tochas fixas nas bordas: complementam as seis pedras coletáveis.
  lightSources: [
    { tx: 2, ty: 3, radius: 2, kind: "fogo" },
    { tx: 26, ty: 3, radius: 2, kind: "fogo" },
    { tx: 2, ty: 19, radius: 2, kind: "fogo" },
    { tx: 26, ty: 19, radius: 2, kind: "fogo" },
  ],
};
