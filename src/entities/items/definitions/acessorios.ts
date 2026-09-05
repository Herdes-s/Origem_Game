import type { ItemDefinition } from "../itemTypes";

// Nenhum acessório ainda — gaveta pronta pra quando existir equipamento.
export const ACESSORIOS: Record<string, ItemDefinition> = {
   nucleo_goblin : {
    id: "nucleo_goblin",
    name: "Núcleo do Goblin",
    category: "acessorio",
    weight: 5,
    maxStack: 1,
    color: "#00ff00",
    iconSrc: "/assets/items/acessorios/nucleo_goblin.png",
  },

  nucleo_slime : {
    id: "nucleo_slime",
    name: "Núcleo do Slime",
    category: "acessorio",
    weight: 5,
    maxStack: 1,
    color: "#00ff00",
    iconSrc: "/assets/items/acessorios/nucleo_slime.png",
  }
};
