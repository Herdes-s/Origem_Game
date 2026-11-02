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
  // CAJADO (v0.6) — arma de magia: o ataque básico solta uma pequena bola
  // de energia (dano mágico) em vez de golpe corpo a corpo; números do tiro
  // em entities/items/staff.ts. Feito na forja (ver crafting/recipes.ts).
  cajado: {
    id: "cajado",
    name: "Cajado",
    category: "arma",
    weight: 3,
    maxStack: 1,
    color: "#a78bfa",
    iconSrc: "/assets/items/cajado.png",
    description: "Um cajado de madeira com uma pedra luminosa. O ataque básico dispara uma pequena bola de energia.",
    weaponCategory: "magia",
  },
};
