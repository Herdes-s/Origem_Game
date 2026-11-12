// Fórmulas dos atributos MÁGICOS (v0.6) — mesmo espírito de
// attributeFormulas.ts: único lugar pra recalibrar. Só o player usa por
// enquanto (inimigo não tem MANA/INT/ESP). Cada ponto vale um tanto
// fixo, sem "base" por baixo (mesma convenção de FOR/CON/RES).
export const MAGIC_SCALING = {
  // MANA → barra de mana (abaixo do HP). Gasta ao usar habilidade,
  // regenera sozinha (a poção de mana também enche).
  manaBase: 20,
  manaPerPoint: 6,
  // Regeneração por segundo: base × (1 + 0.05 × MANA) — cresce com o atributo
  // (MANA 5 = 1.5/s, MANA 10 = 1.8/s, MANA 20 = 2.4/s).
  manaRegenBase: 1.2,
  manaRegenPerPoint: 0.05,

  // INT → dano mágico (habilidades de categoria "magia" e o ataque básico do
  // cajado): multiplica o dano base. +4% por ponto — INT 5 = ×1.20, INT 10 =
  // ×1.40, INT 20 = ×1.80 (README de atributos).
  magicDamagePerInt: 0.04,

  // ESP → enfraquece os efeitos NEGATIVOS: o DANO e a DURAÇÃO de todos eles
  // (queimadura, desidratação, cansaço, fraqueza e as telas escuras/ofuscadas)
  // viram base ÷ (1 + 0.05 × ESP) — ESP 5 = −20%, ESP 10 = −33%, ESP 20 = −50%.
  // Sem teto: nunca chega a zero (ESP 100 = −83%), então não precisa.
  effectResistancePerEsp: 0.05,
};

export function computeManaMax(mana: number): number {
  return MAGIC_SCALING.manaBase + mana * MAGIC_SCALING.manaPerPoint;
}

export function computeManaRegen(mana: number): number {
  return (
    MAGIC_SCALING.manaRegenBase * (1 + mana * MAGIC_SCALING.manaRegenPerPoint)
  );
}

export function computeMagicDamageMultiplier(int: number): number {
  return 1 + int * MAGIC_SCALING.magicDamagePerInt;
}

// Multiplicador aplicado ao DANO e à DURAÇÃO de cada efeito NEGATIVO
// (1 = sem resistência, 0.8 = 20% menos). É este que o jogo usa.
export function computeEffectMultiplier(esp: number): number {
  return 1 / (1 + Math.max(0, esp) * MAGIC_SCALING.effectResistancePerEsp);
}

// O mesmo valor visto como "% a menos" (0.2 = 20% menos) — só pra mostrar
// no painel de status.
export function computeEffectDamageReduction(esp: number): number {
  return 1 - computeEffectMultiplier(esp);
}
