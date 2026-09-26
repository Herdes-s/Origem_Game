import type { DamageNumber, Position } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import { nextDamageNumberId } from "../combat/damageNumberId";
import { PLAYER_CONFIG } from "../player/player";
import type { SkillDefinition } from "./skillTypes";

const DAMAGE_NUMBER_LIFETIME = 50; // mesmo valor usado pro ataque normal (playerMovement.ts)

// Alcance curto genérico pra habilidade de perto (v0.6, parte 4) — pega
// o inimigo vivo mais próximo dentro desse raio. NÃO é a hitbox
// retangular do ataque normal (essa pertence só ao sistema de ataque) —
// quando mira/projétil de longo alcance existir (parte 8), esse alcance
// vira só o caso "curto alcance" descrito lá.
const SHORT_RANGE_RADIUS = 60;

export type SkillCastResult = {
  // false = não fez nada (sem alvo no alcance) — cooldown/requisito são
  // checados por fora, antes de chamar essa função (ver useGameLoop.ts).
  used: boolean;
  xpGained: number;
};

// Motor de habilidade (v0.6, parte 4) — versão MÍNIMA de propósito: dano
// fixo da habilidade aplicado no inimigo vivo mais próximo dentro do
// alcance curto. Sem crítico, sem defesa do inimigo, sem knockback, sem
// drop, sem som — isso aqui é a prova de que requisito + cooldown + dano
// de uma habilidade funcionam fim a fim, não uma habilidade de verdade
// balanceada. Essas peças (e a fusão com o sistema de ataque normal, pra
// não duplicar lógica de combate pra sempre) entram junto com mira/
// projétil, elemento e categoria de arma nas próximas partes.
export function castSkill(
  skill: SkillDefinition,
  pos: Position,
  enemies: Enemy[],
  damageNumbers: DamageNumber[],
): SkillCastResult {
  let nearest: Enemy | null = null;
  let nearestDistSq = SHORT_RANGE_RADIUS * SHORT_RANGE_RADIUS;

  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const dx = enemy.x - pos.x;
    const dy = enemy.y - pos.y;
    const distSq = dx * dx + dy * dy;
    if (distSq <= nearestDistSq) {
      nearest = enemy;
      nearestDistSq = distSq;
    }
  }

  if (!nearest) return { used: false, xpGained: 0 };

  nearest.hp = Math.max(0, nearest.hp - skill.damage);
  nearest.hitFlashTimer = PLAYER_CONFIG.hitFlashDuration;

  damageNumbers.push({
    id: nextDamageNumberId(),
    x: nearest.x + (Math.random() * 10 - 5),
    y: nearest.y - 20,
    value: skill.damage,
    timer: DAMAGE_NUMBER_LIFETIME,
    maxTimer: DAMAGE_NUMBER_LIFETIME,
    isCrit: false,
    taken: false,
  });

  let xpGained = 0;
  if (nearest.hp <= 0) {
    nearest.animState = "death";
    nearest.frameIndex = 0;
    nearest.frameTimer = 0;
    xpGained = nearest.xpReward;
  }

  return { used: true, xpGained };
}
