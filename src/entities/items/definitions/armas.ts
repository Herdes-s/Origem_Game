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
  // ARCO (v0.6, parte 18): categoria nova, PROJÉTIL. O ataque básico dispara
  // flechas em ciclos de 5 tiros, seguidos de uma recarga em que não dá pra
  // atacar; números e regras em entities/items/bow.ts. Feito na forja.
  arco: {
    id: "arco",
    name: "Arco",
    category: "arma",
    weight: 3,
    maxStack: 1,
    color: "#a16207",
    iconSrc: "/assets/items/arco.png",
    description: "Um arco de madeira com corda de slime. O ataque básico dispara flechas, 5 por vez, e depois precisa recarregar.",
    weaponCategory: "projetil",
  },
};
