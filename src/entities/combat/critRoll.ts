// Rolagem de CRÍTICO compartilhada (v0.6): habilidades de curto alcance,
// habilidades de longo alcance (projétil) e o ataque básico do cajado usam
// esta. (O golpe corpo a corpo normal faz a mesma conta dentro de
// playerMovement.ts, porque a defesa do inimigo entra logo depois.)
// `chance` e `multiplier` vêm dos stats do player JÁ com as passivas
// (computeBaseStats) — é por aqui que a passiva Crítico ajuda as habilidades.
export type CritStats = {
  chance: number; // 0.1 = 10% (sem teto: acima de 1 sempre crita)
  multiplier: number; // 1.5 = crítico causa 150% do dano
};

export const NO_CRIT: CritStats = { chance: 0, multiplier: 1 };

export function rollCrit(damage: number, crit: CritStats): { damage: number; isCrit: boolean } {
  const isCrit = Math.random() < crit.chance;
  return { damage: Math.round(isCrit ? damage * crit.multiplier : damage), isCrit };
}
