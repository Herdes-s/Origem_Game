import type { SkillDefinition } from "../../skillTypes";

// Habilidade de TESTE de categoria "penetrante" (v0.6, parte 9) — exige
// uma arma penetrante equipada (picareta, hoje; lança no futuro, como
// decidido). Curto alcance, elemento vento (backfire em nível baixo
// pode causar Cansaço).
export const PERFURACAO_DE_TESTE: SkillDefinition = {
  id: "perfuracao_de_teste",
  name: "Perfuração de Teste",
  category: "penetrante",
  description: "Habilidade de teste do motor — estocada de curto alcance, exige arma penetrante.",
  damage: 13,
  cooldownMs: 2200,
  requiredLevel: 1,
  color: "#334155",
  spriteKey: "fx_penetrante",
  iconSrc: "/assets/skills/icons/perfuracao_de_teste.png",
  range: "curto",
  rangeDistance: 3, // parte 3: linha de 3 tiles que atravessa todos os alvos (provisório; vira a Perfuração na parte 4)
  areaShape: "line",
  lineWidth: 1,
  element: "vento",
  rarity: "comum",
  compatibleClasses: ["guerreiro"],
};
