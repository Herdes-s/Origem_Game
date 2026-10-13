import type { ItemDefinition } from "../itemTypes";

// Poções — cada "qualidade" é o próprio item, com id/slot/pilha
// separados (uma fraca e uma forte nunca ocupam o mesmo slot). Cura e
// mana (v0.6) existem, só nível inferior — as próximas entram aqui do
// mesmo jeito, sem mudar mais nada no sistema de craft/uso.
export const POCOES: Record<string, ItemDefinition> = {
  pocao_cura_fraca: {
    id: "pocao_cura_fraca",
    name: "Poção de Cura Fraca",
    category: "pocao",
    weight: 0.5,
    maxStack: 10,
    color: "#ef4444",
    iconSrc: "/assets/items/pocao_cura_fraca.png",
    description: "Cura 25 de HP ao consumir.",
    effect: { type: "heal", amount: 25 },
  },
  pocao_de_mana: {
    id: "pocao_de_mana",
    name: "Poção de Mana",
    category: "pocao",
    weight: 0.5,
    maxStack: 10,
    color: "#3b82f6",
    iconSrc: "/assets/items/pocao_de_mana.png",
    description: "Recupera 30 de mana ao consumir.",
    effect: { type: "mana", amount: 30 },
  },
};
