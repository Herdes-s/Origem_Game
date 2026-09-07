// "Em combate" pro sistema de núcleos (v0.5) — ver entities/items/
// nucleo.ts. Guardado num ref (não state), atualizado toda vez que o
// player CAUSA dano (playerMovement.ts) ou TOMA dano (enemyAI.ts).
// 0 = nunca entrou em combate ainda nessa sessão.
export type CombatState = {
  lastCombatAtMs: number;
};

export function createCombatState(): CombatState {
  return { lastCombatAtMs: 0 };
}

// Tempo (ms) sem causar/tomar dano até considerar "fora de combate" —
// decidido em conversa: 20 segundos.
export const COMBAT_GRACE_MS = 20_000;

export function isInCombat(state: CombatState, nowMs: number): boolean {
  if (state.lastCombatAtMs === 0) return false;
  return nowMs - state.lastCombatAtMs < COMBAT_GRACE_MS;
}

export function markCombatAction(state: CombatState, nowMs: number): void {
  state.lastCombatAtMs = nowMs;
}
