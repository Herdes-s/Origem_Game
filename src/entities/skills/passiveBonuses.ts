import type { PlayerSkills } from "../player/playerSkills";
import type { DerivedCombatStats } from "../combat/attributeFormulas";
import { applyRelativeCritBonus } from "../combat/critBonus";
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

// Bônus de passivas SOMADOS, ainda como porcentagem da base (ver
// entities/combat/critBonus.ts): 0.05 = +5% da chance de crítico base.
export type PassiveBonuses = {
  critChancePct: number;
  critDamagePct: number;
};

export function getPassiveBonuses(skills: PlayerSkills): PassiveBonuses {
  const total: PassiveBonuses = { critChancePct: 0, critDamagePct: 0 };
  for (const { level, def } of getEquippedPassives(skills)) {
    total.critChancePct += (def.passive?.critChancePerLevel ?? 0) * level;
    total.critDamagePct += (def.passive?.critDamagePerLevel ?? 0) * level;
  }
  return total;
}

// Aplica as passivas equipadas nos stats derivados: o bônus é RELATIVO ao
// crítico base (applyRelativeCritBonus) e sem teto. Devolve um objeto novo,
// não muta. Chamado no loop (combate) e no StatusPanel (ficha) via
// totalStats.ts — um lugar só pra regra.
export function applyPassiveBonuses<T extends DerivedCombatStats>(
  stats: T,
  skills: PlayerSkills,
): T {
  const bonus = getPassiveBonuses(skills);
  return applyRelativeCritBonus(
    stats,
    bonus.critChancePct,
    bonus.critDamagePct,
  );
}

const pct = (value: number) => Math.round(value * 1000) / 10; // 0.05 → 5, 0.052 → 5.2

// Texto do que a passiva dá no nível atual (painel de efeitos/passivas).
export function describePassiveBonus(
  def: SkillDefinition,
  level: number,
): string {
  const parts: string[] = [];
  const chance = (def.passive?.critChancePerLevel ?? 0) * level;
  const damage = (def.passive?.critDamagePerLevel ?? 0) * level;
  if (chance > 0) parts.push(`+${pct(chance)}% da chance de crítico base`);
  if (damage > 0) parts.push(`+${pct(damage)}% do dano crítico base`);
  return parts.join(" · ");
}
