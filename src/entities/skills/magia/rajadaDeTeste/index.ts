import type { SkillDefinition } from "../../skillTypes";

// Habilidade de TESTE de raridade "rara" (v0.6, parte 12) — existe pra
// exercitar o custo escalado (2 pontos em vez de 1, ver skillRarity.ts)
// e o bloqueio do Aventureiro (só aprende "comum"). Elemento luz: o
// backfire em nível baixo aplica Cegueira (clarão branco na tela), que
// nenhuma outra habilidade de teste cobria ainda.
export const RAJADA_DE_TESTE: SkillDefinition = {
  id: "rajada_de_teste",
  name: "Rajada de Teste",
  category: "magia",
  description: "Habilidade de teste do motor — projétil forte de longo alcance, raridade rara.",
  damage: 25,
  cooldownMs: 3500,
  requiredLevel: 1,
  color: "#facc15",
  spriteKey: "fx_magia_luz",
  impactSpriteKey: "fx_explosao_luz",
  iconSrc: "/assets/skills/icons/rajada_de_teste.png",
  range: "longo",
  rangeDistance: 7,
  projectileSpeed: 7,
  element: "luz",
  manaCost: 20,
  // Habilidade "grande": preparação mais longa (0,9s) pro player.
  telegraphMs: 900,
  rarity: "rara",
  compatibleClasses: ["mago"],
};
