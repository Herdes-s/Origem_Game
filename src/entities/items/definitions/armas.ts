import type { ItemDefinition } from "../itemTypes";

export const ARMAS: Record<string, ItemDefinition> = {
  espada_de_ferro: {
    id: "espada_de_derro",
    name: "Espada de ferro",
    category: "arma",
    weight: 6,
    maxStack: 1,
    color: "#64748b",
    iconSrc: "/assets/items/espada_de_ferro.png",
    description: "Uma espada de ferro bem afiada",
  },
};
