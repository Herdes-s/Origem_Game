import type { ItemDefinition } from "../itemTypes";

// Ingredientes de alquimia — matéria-prima pra poções (crafting ainda não
// existe, mas o item já entra no jogo via drop de inimigo). Descrição
// genérica de propósito ("ingrediente para alquimia") até a receita real
// que consome cada um existir.
export const INGREDIENTES: Record<string, ItemDefinition> = {
  pedaco_slime: {
    id: "pedaco_slime",
    name: "Pedaço de Slime",
    category: "ingrediente",
    weight: 0.5,
    maxStack: 30,
    color: "#4ade80",
    iconSrc: "/assets/items/pedaco_slime.png",
    description: "Restos de slime, pode ser vendido para guilda.",
  },
  sangue_de_goblin: {
    id: "sangue_de_goblin",
    name: "Sangue de Goblin",
    category: "ingrediente",
    weight: 0.5,
    maxStack: 30,
    color: "#4ad410",
    iconSrc: "/assets/items/sangue_de_goblin.png",
    description: "Sangue de um goblin, pode ser vendido na guilda."
  },
  osso: {
    id: "osso",
    name: "Ossada de Esqueleto",
    category: "ingrediente",
    weight: 0.5,
    maxStack: 30,
    color: "#e5e7eb",
    iconSrc: "/assets/items/osso.png",
    description: "Ossada de um esqueleto, pode ser vendido na guilda."
  }
};
