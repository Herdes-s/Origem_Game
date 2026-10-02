import type { ItemDefinition } from "../itemTypes";

// Ferramentas — só precisa POSSUIR no inventário pra usar (não equipa,
// não gasta/quebra ainda). Usadas como `requiredTool` em
// entities/items/world/resourceNode.ts.
export const FERRAMENTAS: Record<string, ItemDefinition> = {
  machado: {
    id: "machado",
    name: "Machado",
    category: "ferramenta",
    weight: 4,
    maxStack: 1,
    color: "#a16207",
    iconSrc: "/assets/items/machado.png",
    description: "Necessário para cortar árvores e conseguir madeira.",
    // v0.6 parte 9 — habilidade "cortante" exige isso equipado.
    weaponCategory: "cortante",
  },
  picareta: {
    id: "picareta",
    name: "Picareta",
    category: "ferramenta",
    weight: 4,
    maxStack: 1,
    color: "#71717a",
    iconSrc: "/assets/items/picareta.png",
    description: "Necessária para minerar pedras sólidas.",
    // v0.6 parte 9 — habilidade "penetrante" exige isso equipado.
    weaponCategory: "penetrante",
  },
};
