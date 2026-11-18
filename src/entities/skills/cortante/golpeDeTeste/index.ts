import type { SkillDefinition } from "../../skillTypes";

// Habilidade de TESTE (v0.6, parte 4) — só pra validar o motor
// (requisito, cooldown, dano) fim a fim, disparada por um atalho de
// debug (tecla "k", ver useGameLoop.ts) até o sistema de slot/mira
// existir de verdade. Sem elemento, sem projétil, curto alcance. Deve
// ser removida (ou virar uma habilidade de verdade) quando a parte 5+
// já tiver conteúdo real pra testar no lugar dela.
export const GOLPE_DE_TESTE: SkillDefinition = {
  id: "golpe_de_teste",
  name: "Golpe de Teste",
  category: "cortante",
  description: "Habilidade de teste do motor — golpe curto de dano fixo, sem crítico nem knockback.",
  damage: 15,
  cooldownMs: 3000,
  requiredLevel: 1,
  color: "#dc2626",
  spriteKey: "fx_corte",
  iconSrc: "/assets/skills/icons/golpe_de_teste.png",
  range: "curto",
  rangeDistance: 2, // ~ mesmo alcance que já tinha (2 tiles)
  areaShape: "arc", // parte 3: acerta todos num arco à frente (provisório 120°; vira o Corte na parte 4)
  arcDegrees: 120,
  element: "fogo",
  rarity: "comum",
  compatibleClasses: ["guerreiro"],
};
