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
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 9, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 9, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      1, 1, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 0, 0,
      1, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      1, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4,
      0, 0, 0, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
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
      patrol: [14, 18, 14, 18],
      levelRange: { min: 15, max: 20 },
    },
  ],

  buildings: [],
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
    pedraLuminosaNode(5, 27, 10),
    pedraLuminosaNode(6, 22, 19),
  ],
  portals: [
    // canto superior direito → chegada na floresta perto do portal de lá
    { tx: 14, ty: 20, targetMapId: "floresta", targetTx: 1, targetTy: 10 },
  ],
  // Baú ESCONDIDO atrás do bloco de pedra da esquerda (v0.6) — guarda o livro
  // da habilidade Soco de Teste (comum, impacto: funciona de punho vazio, serve
  // a qualquer classe). O `loot` só entra na 1ª abertura (ver ChestConfig).
  chests: [
    {
      tx: 1,
      ty: 4,
      name: "Baú escondido",
      loot: [{ itemId: "livro_soco_de_teste", quantity: 1 }],
    },
  ],
  // EXEMPLO (v0.6) — só 2 pontos de pedra luminosa pra validar o
  // sistema; usuário espalha o resto pelas paredes de verdade depois
  // (mesma convenção dos baús). Coordenadas escolhidas perto dos nós de
  // pedra que já existem no mapa, só pra não cair em cima de parede.
  lightSources: [
    { tx: 6, ty: 7, radius: 3, kind: "pedra" },
    { tx: 20, ty: 7, radius: 3, kind: "pedra" },
  ],
};
