import type { SkillDefinition, SkillRarity } from "./skillTypes";

// EVOLUÇÃO DAS HABILIDADES (v0.6, parte 6 do sistema de combate) — números
// do doc "Sistema de Combate", seção "Evolução das habilidades". Até aqui o
// nível da habilidade não mudava nada; agora cada nível dá um bônus PEQUENO,
// SOMADO ao valor base (não multiplicado nível sobre nível), com piso pra
// recarga e mana:
//   comum: nível máximo 10, +3% de dano por nível (total +27%)
//   rara:  nível máximo 7,  +6% de dano por nível (total +36%)
//   ambas: recarga −2% e mana −2% por nível (piso de 80% do valor base)
// O nível 1 é o valor base (o bônus conta a partir do nível 2). O acúmulo do
// medidor de elemento NÃO diminui com a evolução (decisão do doc). Custo em
// ponto de habilidade: skillRarity.ts (1 comum, 2 rara).
export type SkillProgressionRules = {
  maxLevel: number;
  damagePerLevel: number; // fração somada ao dano por nível acima do 1 (0.03 = +3%)
  cooldownReductionPerLevel: number; // fração tirada da recarga por nível
  manaReductionPerLevel: number; // fração tirada do custo de mana por nível
  minCooldownRatio: number; // piso: a recarga nunca passa abaixo disso do valor base
  minManaRatio: number; // idem pra mana
};

const COMUM: SkillProgressionRules = {
  maxLevel: 10,
  damagePerLevel: 0.03,
  cooldownReductionPerLevel: 0.02,
  manaReductionPerLevel: 0.02,
  minCooldownRatio: 0.8,
  minManaRatio: 0.8,
};

const RARA: SkillProgressionRules = {
  ...COMUM,
  maxLevel: 7,
  damagePerLevel: 0.06,
};

// Épica e lendária não existem no doc nem em nenhuma habilidade: usam a regra
// da rara como PLACEHOLDER até alguém definir.
export const SKILL_PROGRESSION: Record<SkillRarity, SkillProgressionRules> = {
  comum: COMUM,
  rara: RARA,
  epica: RARA,
  lendaria: RARA,
};

// XP pra evoluir (doc: "o XP necessário sobe cerca de 25% por nível").
// A base do nível 1 NÃO está no doc: 10 é o valor que já existia (2 usos de
// 5 XP) — placeholder pra ele balancear. Aventureiro evolui mais devagar:
// 50% a mais de XP por nível.
export const SKILL_XP_BASE = 10;
export const SKILL_XP_GROWTH_PER_LEVEL = 1.25;
export const ADVENTURER_XP_MULTIPLIER = 1.5;

// Habilidade em ÁREA conta no máximo 3 alvos por uso pro XP (doc).
export const SKILL_XP_MAX_TARGETS = 3;

export function getMaxSkillLevel(def: SkillDefinition): number {
  return SKILL_PROGRESSION[def.rarity].maxLevel;
}

export type SkillLevelBonuses = {
  damageMultiplier: number; // 1 = sem bônus
  cooldownMultiplier: number; // 1 = recarga base
  manaMultiplier: number; // 1 = mana base
};

// Bônus do `level` (nível 1 = tudo 1). Nível acima do máximo (save antigo)
// vale como o máximo.
export function getSkillLevelBonuses(
  def: SkillDefinition,
  level: number,
): SkillLevelBonuses {
  const rules = SKILL_PROGRESSION[def.rarity];
  const steps = Math.max(0, Math.min(level, rules.maxLevel) - 1);
  return {
    damageMultiplier: 1 + rules.damagePerLevel * steps,
    cooldownMultiplier: Math.max(
      rules.minCooldownRatio,
      1 - rules.cooldownReductionPerLevel * steps,
    ),
    manaMultiplier: Math.max(
      rules.minManaRatio,
      1 - rules.manaReductionPerLevel * steps,
    ),
  };
}

// Recarga e mana JÁ com o bônus do nível — quem checa/gasta (activateSkill) e
// quem mostra a sombra de recarga (barra de habilidades) usa estes.
export function getEffectiveCooldownMs(def: SkillDefinition, level: number): number {
  return Math.round(def.cooldownMs * getSkillLevelBonuses(def, level).cooldownMultiplier);
}

export function getEffectiveManaCost(def: SkillDefinition, level: number): number {
  return Math.round((def.manaCost ?? 0) * getSkillLevelBonuses(def, level).manaMultiplier);
}

const pct = (fraction: number) => Math.round(fraction * 100);

// Texto do bônus do nível atual pro Livro de Habilidades ("+9% dano · −6%
// recarga"). Vazio no nível 1 ou em passiva (que tem bônus próprio).
export function describeSkillLevelBonuses(def: SkillDefinition, level: number): string {
  if (def.passive) return "";
  const b = getSkillLevelBonuses(def, level);
  const parts: string[] = [];
  if (b.damageMultiplier > 1) parts.push(`+${pct(b.damageMultiplier - 1)}% de dano`);
  if (b.cooldownMultiplier < 1) parts.push(`−${pct(1 - b.cooldownMultiplier)}% de recarga`);
  if (b.manaMultiplier < 1 && (def.manaCost ?? 0) > 0)
    parts.push(`−${pct(1 - b.manaMultiplier)}% de mana`);
  return parts.join(" · ");
}
