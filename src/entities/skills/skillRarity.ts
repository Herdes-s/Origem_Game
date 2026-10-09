import type { SkillRarity } from "./skillTypes";

// Custo em ponto de habilidade — pra APRENDER e pra EVOLUIR, o mesmo
// valor pelas duas pontas (v0.6, parte 12). Números placeholder pra ele
// balancear testando.
export const SKILL_RARITY_COST: Record<SkillRarity, number> = {
  comum: 1,
  rara: 2,
  epica: 3,
  lendaria: 5,
};

// Cor pra diferenciar raridade de relance no livro/barra de habilidade
// — convenção comum de RPG (cinza/azul/roxo/dourado).
export const SKILL_RARITY_COLOR: Record<SkillRarity, string> = {
  comum: "#94a3b8",
  rara: "#38bdf8",
  epica: "#a855f7",
  lendaria: "#f59e0b",
};

export const SKILL_RARITY_LABEL: Record<SkillRarity, string> = {
  comum: "Comum",
  rara: "Rara",
  epica: "Épica",
  lendaria: "Lendária",
};
