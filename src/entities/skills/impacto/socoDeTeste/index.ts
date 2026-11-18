import type { SkillDefinition } from "../../skillTypes";

// Habilidade de TESTE de categoria "impacto" (v0.6, parte 9) — exige
// mão direita VAZIA (punho, ver activateSkill.ts: sem nada equipado
// conta como "impacto") ou uma arma de impacto no futuro (luva, soco).
// Curto alcance, elemento terra (backfire em nível baixo pode causar
// Fraqueza).
export const SOCO_DE_TESTE: SkillDefinition = {
  id: "soco_de_teste",
  name: "Soco de Teste",
  category: "impacto",
  description: "Habilidade de teste do motor — soco de curto alcance, exige mão vazia.",
  damage: 10,
  cooldownMs: 1500,
  requiredLevel: 1,
  color: "#92400e",
  spriteKey: "fx_impacto",
  iconSrc: "/assets/skills/icons/soco_de_teste.png",
  range: "curto",
  rangeDistance: 2,
  stunMs: 1000, // parte 3: atordoa 1s (vira o Impacto na parte 4)
  element: "terra",
  rarity: "comum",
  compatibleClasses: ["guerreiro"],
};
