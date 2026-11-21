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
  // Passivas vindas dos monstros (parte 10) — valores absolutos, ver
  // SkillDefinition.passive. 0 = nenhuma equipada.
  regenPctPerSecond: number; // soma
  dodgeChance: number; // soma, teto de 60%
  splitBelowHpFraction: number; // maior entre as equipadas
  reviveHpFraction: number; // maior
  reviveDelayMs: number; // maior
};

export function getPassiveBonuses(skills: PlayerSkills): PassiveBonuses {
  const total: PassiveBonuses = {
    critChancePct: 0,
    critDamagePct: 0,
    regenPctPerSecond: 0,
    dodgeChance: 0,
    splitBelowHpFraction: 0,
    reviveHpFraction: 0,
    reviveDelayMs: 0,
  };
  for (const { level, def } of getEquippedPassives(skills)) {
    const p = def.passive;
    total.critChancePct += (p?.critChancePerLevel ?? 0) * level;
    total.critDamagePct += (p?.critDamagePerLevel ?? 0) * level;
    total.regenPctPerSecond += p?.regenPctPerSecond ?? 0;
    total.dodgeChance = Math.min(0.6, total.dodgeChance + (p?.dodgeChance ?? 0));
    total.splitBelowHpFraction = Math.max(total.splitBelowHpFraction, p?.splitBelowHpFraction ?? 0);
    total.reviveHpFraction = Math.max(total.reviveHpFraction, p?.reviveHpFraction ?? 0);
    total.reviveDelayMs = Math.max(total.reviveDelayMs, p?.reviveDelayMs ?? 0);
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
  const p = def.passive;
  if (p?.regenPctPerSecond)
    parts.push(`cura ${p.regenPctPerSecond}% da vida máxima por segundo (pausa se queimar)`);
  if (p?.dodgeChance)
    parts.push(`${pct(p.dodgeChance)}% de esquivar golpes físicos diretos`);
  if (p?.splitBelowHpFraction)
    parts.push(`com ${pct(p.splitBelowHpFraction)}% de vida você se divide: +20% de dano por 8 s`);
  if (p?.reviveHpFraction)
    parts.push(`ao morrer, volta com ${pct(p.reviveHpFraction)}% da vida após ${(p.reviveDelayMs ?? 0) / 1000} s (1 vez por vida)`);
  return parts.join(" · ");
}
