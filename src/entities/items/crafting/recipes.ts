import type { NpcRole } from "../../npc/npcTypes";


export type Recipe = {
  id: string;
  shop: NpcRole;
  resultItemId: string;
  resultQuantity: number;
  ingredients: { itemId: string; quantity: number }[];
  // Tempo de JOGO (totalPlayedMs), não tempo real — igual
  // regrowGameMs/respawnGameMs. É por isso que craftar "trava" sozinho
  // ao fechar o jogo: totalPlayedMs só anda com o jogo aberto, não
  // precisei inventar mecanismo novo pra isso (ver craftQueue.ts).
  craftMs: number;
};

// Toda receita já é "conhecida" de cara — não existe sistema de
// aprender/desbloquear receita ainda (nem NPC vendendo receita nova).
// Adicionar uma poção nova é só somar uma entrada aqui.
export const RECIPES: Recipe[] = [
  {
    id: "pocao_cura_fraca",
    shop: "pocoes",
    resultItemId: "pocao_cura_fraca",
    resultQuantity: 1,
    ingredients: [{ itemId: "erva", quantity: 5 }],
    craftMs: 5 * 60 * 1000,
  },
  // v0.6 — ingredientes placeholder (erva + pedaço de slime), ele ajusta
  {
    id: "pocao_de_mana",
    shop: "pocoes",
    resultItemId: "pocao_de_mana",
    resultQuantity: 1,
    ingredients: [
      { itemId: "erva", quantity: 3 },
      { itemId: "pedaco_slime", quantity: 2 },
    ],
    craftMs: 8 * 60 * 1000,
  },
  // CAJADO (v0.6) — 1 pedra luminosa (caverna) + 5 madeiras; tempo placeholder.
  {
    id: "cajado",
    shop: "forja",
    resultItemId: "cajado",
    resultQuantity: 1,
    ingredients: [
      { itemId: "pedra_luminosa", quantity: 1 },
      { itemId: "madeira", quantity: 5 },
    ],
    craftMs: 8 * 60 * 1000,
  },
  {
    id: "machado",
    shop: "forja",
    resultItemId: "machado",
    resultQuantity: 1,
    ingredients: [
      { itemId: "galho", quantity: 3 },
      { itemId: "pedra", quantity: 2 },
    ],
    craftMs: 8 * 60 * 1000,
  },
  {
    id: "picareta",
    shop: "forja",
    resultItemId: "picareta",
    resultQuantity: 1,
    ingredients: [
      { itemId: "pedra", quantity: 2 },
      { itemId: "galho", quantity: 1 },
    ],
    craftMs: 8 * 60 * 1000,
  },
  {
    id: "lanterna",
    shop: "forja",
    resultItemId: "lanterna",
    resultQuantity: 1,
    ingredients: [
      { itemId: "minerio_ferro", quantity: 2 },
      { itemId: "madeira", quantity: 1 },
    ],
    craftMs: 5 * 60 * 1000,
  },
  {
    id: "espada_de_ferro",
    shop: "forja",
    resultItemId: "espada_de_ferro",
    resultQuantity: 1,
    ingredients: [
      { itemId: "minerio_ferro", quantity: 3 },
      { itemId: "madeira", quantity: 2 },
    ],
    craftMs: 10 * 60 * 1000,
  },
  // ARMADURA DE FERRO (v0.6): minério de ferro; quantidades e tempos PLACEHOLDER
  // (proporcionais ao peso e à defesa de cada peça), ele ajusta.
  {
    id: "capacete_de_ferro",
    shop: "forja",
    resultItemId: "capacete_de_ferro",
    resultQuantity: 1,
    ingredients: [{ itemId: "minerio_ferro", quantity: 4 }],
    craftMs: 6 * 60 * 1000,
  },
  {
    id: "peitoral_de_ferro",
    shop: "forja",
    resultItemId: "peitoral_de_ferro",
    resultQuantity: 1,
    ingredients: [{ itemId: "minerio_ferro", quantity: 8 }],
    craftMs: 12 * 60 * 1000,
  },
  {
    id: "calca_de_ferro",
    shop: "forja",
    resultItemId: "calca_de_ferro",
    resultQuantity: 1,
    ingredients: [{ itemId: "minerio_ferro", quantity: 6 }],
    craftMs: 9 * 60 * 1000,
  },
  {
    id: "botas_de_ferro",
    shop: "forja",
    resultItemId: "botas_de_ferro",
    resultQuantity: 1,
    ingredients: [{ itemId: "minerio_ferro", quantity: 4 }],
    craftMs: 6 * 60 * 1000,
  },
  // ARCO (v0.6, parte 18): madeira, galhos e pedaço de slime como corda.
  {
    id: "arco",
    shop: "forja",
    resultItemId: "arco",
    resultQuantity: 1,
    ingredients: [
      { itemId: "madeira", quantity: 3 },
      { itemId: "galho", quantity: 2 },
      { itemId: "pedaco_slime", quantity: 2 },
    ],
    craftMs: 8 * 60 * 1000,
  },
];