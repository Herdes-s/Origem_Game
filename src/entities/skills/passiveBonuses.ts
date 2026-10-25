import type { PlayerSkills } from "../player/playerSkills";
import type { DerivedCombatStats } from "../combat/attributeFormulas";
import { getSkillDefinition } from "./skillRegistry";
import type { SkillDefinition } from "./skillTypes";

export type EquippedPassive = {
  skillId: string;
  level: number;
  def: SkillDefinition;
};

// Passivas que estão EQUIPADAS e valem agora: no slot passivo, aprendidas
// (o nível vem de skills.learned) e com bônus de passiva na definição.
// Um slot com habilidade ativa (save antigo, de quando qualquer coisa ia
// em qualquer slot) é ignorado.
export function getEquippedPassives(skills: PlayerSkills): EquippedPassive[] {
  const result: EquippedPassive[] = [];
  for (const skillId of skills.passive) {
    if (!skillId) continue;
    const def = getSkillDefinition(skillId);
    const progress = skills.learned[skillId];
    if (!def?.passive || !progress) continue;
    result.push({ skillId, level: progress.level, def });
  }
  return result;
}

export type PassiveBonuses = {
  critChance: number; // soma em pontos de chance (0.05 = +5%)
  critDamage: number; // soma no multiplicador de crítico (0.02 = 1.50 → 1.52)
};

export function getPassiveBonuses(skills: PlayerSkills): PassiveBonuses {
  const total: PassiveBonuses = { critChance: 0, critDamage: 0 };
  for (const { level, def } of getEquippedPassives(skills)) {
    total.critChance += (def.passive?.critChancePerLevel ?? 0) * level;
    total.critDamage += (def.passive?.critDamagePerLevel ?? 0) * level;
  }
  return total;
}

// Aplica as passivas equipadas nos stats derivados (chance de crítico
// continua limitada a 100%). Devolve um objeto novo, não muta. Chamado no
// loop (combate) e no StatusPanel (ficha) — um lugar só pra regra.
export function applyPassiveBonuses<T extends DerivedCombatStats>(stats: T, skills: PlayerSkills): T {
  const bonus = getPassiveBonuses(skills);
  if (bonus.critChance === 0 && bonus.critDamage === 0) return stats;
  return {
    ...stats,
    critChance: Math.min(1, stats.critChance + bonus.critChance),
    critDamageMultiplier: stats.critDamageMultiplier + bonus.critDamage,
  };
}

const pct = (value: number) => Math.round(value * 1000) / 10; // 0.05 → 5, 0.052 → 5.2

// Texto do que a passiva dá no nível atual (painel de efeitos/passivas).
export function describePassiveBonus(def: SkillDefinition, level: number): string {
  const parts: string[] = [];
  const chance = (def.passive?.critChancePerLevel ?? 0) * level;
  const damage = (def.passive?.critDamagePerLevel ?? 0) * level;
  if (chance > 0) parts.push(`+${pct(chance)}% de chance de crítico`);
  if (damage > 0) parts.push(`+${pct(damage)}% de dano crítico`);
  return parts.join(" · ");
}
