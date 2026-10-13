// Fórmulas dos atributos MÁGICOS (v0.6) — mesmo espírito de
// attributeFormulas.ts: único lugar pra recalibrar. Só o player usa por
// enquanto (inimigo não tem MANA/INT/ESP). Cada ponto vale um tanto
// fixo, sem "base" por baixo (mesma convenção de FOR/CON/RES).
export const MAGIC_SCALING = {
  // MANA → barra de mana (abaixo do HP). Gasta ao usar habilidade,
  // regenera sozinha (a poção de mana também enche).
  manaBase: 20,
  manaPerPoint: 6,
  manaRegenPerSecond: 1.5,

  // INT → dano das habilidades de categoria "magia": multiplica o dano
  // base da habilidade. INT 5 = ×1.25, INT 10 = ×1.5, INT 20 = ×2.
  magicDamagePerInt: 0.05,

  // ESP → reduz o dano dos efeitos NEGATIVOS (queimadura, desidratação...).
  // Só o dano contínuo por enquanto — lentidão e overlay de tela não são
  // afetados. Teto pra nunca zerar o dano de vez.
  effectDamageReductionPerEsp: 0.03,
  effectDamageReductionMax: 0.75,
};

export function computeManaMax(mana: number): number {
  return MAGIC_SCALING.manaBase + mana * MAGIC_SCALING.manaPerPoint;
}

export function computeMagicDamageMultiplier(int: number): number {
  return 1 + int * MAGIC_SCALING.magicDamagePerInt;
}

// 0 a effectDamageReductionMax (ex: 0.15 = 15% menos dano de efeito).
export function computeEffectDamageReduction(esp: number): number {
  return Math.min(
    MAGIC_SCALING.effectDamageReductionMax,
    Math.max(0, esp * MAGIC_SCALING.effectDamageReductionPerEsp),
  );
}
