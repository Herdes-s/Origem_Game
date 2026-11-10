import type { DamageNumber, HudState, Position } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import type { ItemPickup } from "../items/world/itemPickup";
import { nextDamageNumberId } from "../combat/damageNumberId";
import { NO_CRIT, rollCrit, type CritStats } from "../combat/critRoll";
import { playCrit } from "../audio/soundEngine";
import { resolveEnemyKill } from "../combat/resolveEnemyKill";
import { TILE_SIZE } from "../../data/map";
import { PLAYER_CONFIG } from "../player/player";
import type { SkillDefinition } from "./skillTypes";
import { spawnSkillEffect, type SkillEffectInstance } from "./skillEffects";

const DAMAGE_NUMBER_LIFETIME = 50; // mesmo valor usado pro ataque normal (playerMovement.ts)

export type SkillCastResult = {
  // false = não fez nada (sem alvo no alcance) — cooldown/requisito são
  // checados por fora, antes de chamar essa função (ver activateSkill.ts).
  used: boolean;
  xpGained: number;
  killedRaces: Partial<Record<EnemyRace, number>>;
  killedTiers: Partial<Record<string, number>>;
  critHits: number; // 1 se o golpe foi crítico (gatilho de XP das passivas com xpTrigger "crit")
};

// Motor de habilidade de CURTO alcance (v0.6) — dano aplicado no inimigo
// vivo mais próximo dentro de `skill.rangeDistance` (tiles). Pode CRITAR
// (rola com os stats de crítico do player, que já incluem a passiva
// Crítico), mas sem defesa do inimigo e sem knockback — de propósito: isso
// prova requisito + cooldown + dano funcionando fim a fim, não é uma
// habilidade de verdade balanceada. Morte (drop/score/som/missão de
// caça) usa resolveEnemyKill — o MESMO caminho do ataque normal, então
// matar com habilidade dropa igual (bugfix da parte 8, que deixava isso
// incompleto). Habilidade de LONGO alcance não passa por aqui — vira um
// projétil de verdade (ver activateSkill.ts + updateProjectiles.ts).
export function castSkill(
  skill: SkillDefinition,
  pos: Position,
  enemies: Enemy[],
  damageNumbers: DamageNumber[],
  hud: HudState,
  pickups: ItemPickup[],
  skillEffects: SkillEffectInstance[],
  crit: CritStats = NO_CRIT,
): SkillCastResult {
  const killedRaces: Partial<Record<EnemyRace, number>> = {};
  const killedTiers: Partial<Record<string, number>> = {};

  const rangePx = skill.rangeDistance * TILE_SIZE;
  let nearest: Enemy | null = null;
  let nearestDistSq = rangePx * rangePx;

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

  if (!nearest)
    return { used: false, xpGained: 0, killedRaces, killedTiers, critHits: 0 };

  const { damage, isCrit } = rollCrit(skill.damage, crit);
  if (isCrit) playCrit(nearest.race);
  nearest.hp = Math.max(0, nearest.hp - damage);
  nearest.hitFlashTimer = PLAYER_CONFIG.hitFlashDuration;

  damageNumbers.push({
    id: nextDamageNumberId(),
    x: nearest.x + (Math.random() * 10 - 5),
    y: nearest.y - 20,
    value: damage,
    timer: DAMAGE_NUMBER_LIFETIME,
    maxTimer: DAMAGE_NUMBER_LIFETIME,
    isCrit,
    taken: false,
  });

  // Efeito visual do golpe (corte/impacto/estocada) no alvo — só visual.
  spawnSkillEffect(
    skillEffects,
    skill.spriteKey,
    nearest.x,
    nearest.y - 8,
    Math.atan2(nearest.y - pos.y, nearest.x - pos.x),
  );

  let xpGained = 0;
  if (nearest.hp <= 0) {
    xpGained = nearest.xpReward;
    resolveEnemyKill(nearest, hud, pickups, killedRaces, killedTiers);
  }

  return {
    used: true,
    xpGained,
    killedRaces,
    killedTiers,
    critHits: isCrit ? 1 : 0,
  };
}
