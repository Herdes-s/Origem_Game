import type { ItemDefinition } from "../itemTypes";

export const ARMAS: Record<string, ItemDefinition> = {
  espada_de_ferro: {
    id: "espada_de_ferro",
    name: "Espada de ferro",
    category: "arma",
    weight: 6,
    maxStack: 1,
    color: "#64748b",
    iconSrc: "/assets/items/espada_de_ferro.png",
    description: "Uma espada de ferro bem afiada",
    // v0.6 parte 9 — habilidade "cortante" exige isso equipado.
    weaponCategory: "cortante",
  },
};
