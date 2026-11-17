// Regeneração por % da VIDA MÁXIMA (v0.6, parte 2 do sistema de combate).
// Regra ÚNICA do doc "Sistema de Combate": o Núcleo de Slime cura o player
// com a MESMA regra da Regeneração do monstro Slime (2% da vida máxima por
// segundo), por decisão dele. Hoje só o núcleo usa; a Regeneração do slime
// (habilidade do monstro, parte 9) vai importar daqui, então os dois nunca
// divergem.
export const SLIME_REGEN_PCT_PER_SECOND = 2;

// Vida a recuperar em `dtMs` milissegundos, dado o % da vida máxima por
// segundo (2 = 2%/s).
export function regenAmount(
  hpMax: number,
  pctPerSecond: number,
  dtMs: number,
): number {
  return (hpMax * (pctPerSecond / 100) * dtMs) / 1000;
}
