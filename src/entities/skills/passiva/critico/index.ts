import type { SkillDefinition } from "../../skillTypes";

// Passiva de TESTE (v0.6) — a primeira habilidade passiva com efeito de
// verdade no motor: soma bônus de crítico enquanto estiver EQUIPADA num
// slot passivo (ver entities/skills/passiveBonuses.ts). No nível 1: +5%
// de chance de crítico e +2% de dano crítico; os valores crescem de forma
// linear por nível (placeholder até o balanceamento de verdade).
// Não é "usada": não tem botão, cooldown nem dano — por isso os campos de
// habilidade ativa (damage, cooldownMs, range...) ficam zerados.
export const CRITICO: SkillDefinition = {
  id: "critico",
  name: "Crítico",
  category: "passiva",
  description: "Passiva: aumenta a chance de acerto crítico e o dano dos críticos.",
  damage: 0,
  cooldownMs: 0,
  requiredLevel: 1,
  color: "#facc15",
  iconSrc: "/assets/skills/icons/critico.png",
  range: "curto",
  rangeDistance: 0,
  rarity: "comum",
  // Vale pra qualquer classe (é só um bônus de stat, não depende de arma).
  compatibleClasses: ["guerreiro", "mago"],
  passive: {
    critChancePerLevel: 0.05, // +5 pontos percentuais por nível
    critDamagePerLevel: 0.02, // +0,02 no multiplicador de crítico por nível (1.50 → 1.52)
  },
};
