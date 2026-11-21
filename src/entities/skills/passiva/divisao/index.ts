import type { SkillDefinition } from "../../skillTypes";

// DIVISÃO (v0.6, parte 10) — a versão do PLAYER da passiva do Slime. O doc do
// Slime divide o corpo em 2 menores (25% da vida e 60% do dano cada); como o
// player não tem aliado nem clone, a tradução é: ao cair a 50% de vida entra o
// efeito Dividido (8 s, +20% de dano = 2 corpos x 60%), uma vez por combate. É
// uma interpretação de Claude (ele dá o veredito). Efeito em gameLoopSteps.ts
// → tickPlayerPassives; ganha XP a cada abate.
export const DIVISAO: SkillDefinition = {
  id: "divisao",
  name: "Divisão",
  category: "passiva",
  description: "Passiva: ao cair a 50% de vida, seu corpo se divide em dois por 8 s e você causa 20% a mais de dano (uma vez por combate).",
  damage: 0,
  cooldownMs: 0,
  requiredLevel: 1,
  color: "#86efac",
  iconSrc: "/assets/skills/icons/divisao.png",
  range: "curto",
  rangeDistance: 0,
  rarity: "comum",
  compatibleClasses: ["guerreiro", "mago"],
  passive: {
    xpTrigger: "kill",
    splitBelowHpFraction: 0.5,
  },
};
