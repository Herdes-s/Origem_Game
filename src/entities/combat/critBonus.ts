// Bônus de crítico RELATIVO ao crítico base de quem ataca (player OU
// monstro — por isso mora em combat/ e não em player/). Regra do jogo: o
// bônus é uma PORCENTAGEM DA BASE, não pontos somados. Ex: base de 5% de
// chance com bônus de +150% → 5% × 1,5 = +7,5% → 12,5% no total. O mesmo
// vale pro multiplicador de dano crítico (base 1.5 com +2% → 1.5 × 1.02).
// Os bônus de várias fontes (passivas, no futuro equipamento...) SOMAM
// entre si primeiro e aplicam uma vez só sobre a base. SEM teto: chance
// acima de 100% só significa "sempre crita" (o sorteio é
// Math.random() < chance) — e como o bônus depende da base, não explode.
export type CritBase = {
  critChance: number; // 0.1 = 10%
  critDamageMultiplier: number; // 1.5 = crítico causa 150% do dano
};

export function applyRelativeCritBonus<T extends CritBase>(
  base: T,
  chanceBonusPct: number, // 1.5 = +150% da chance base
  damageBonusPct: number, // 0.02 = +2% do multiplicador base
): T {
  if (chanceBonusPct === 0 && damageBonusPct === 0) return base;
  return {
    ...base,
    critChance: base.critChance * (1 + chanceBonusPct),
    critDamageMultiplier: base.critDamageMultiplier * (1 + damageBonusPct),
  };
}
