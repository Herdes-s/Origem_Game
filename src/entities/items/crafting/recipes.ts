import type { NpcRole } from "../../npc/npcTypes";


export type Recipe = {
  id: string;
  shop: NpcRole;
  resultItemId: string;
  resultQuantity: number;
  ingredients: { itemId: string; quantity: number }[];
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
    ingredients: [{ itemId: "pedaco_slime", quantity: 5 }],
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
  },
];
