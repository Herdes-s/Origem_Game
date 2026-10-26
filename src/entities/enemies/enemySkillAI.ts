import type { AttackState, DamageNumber, HudState, Position } from "../../types/game";
import type { Enemy } from "./enemyTypes";
import type { SkillDefinition } from "../skills/skillTypes";
import { getSkillDefinition } from "../skills/skillRegistry";
import { nextProjectileId, type Projectile } from "../skills/projectile";
import { spawnSkillEffect, type SkillEffectInstance } from "../skills/skillEffects";
import { nextDamageNumberId } from "../combat/damageNumberId";
import { playHurt } from "../audio/soundEngine";
import { PLAYER_CONFIG } from "../player/player";
import { TILE_SIZE } from "../../data/map";

const DAMAGE_NUMBER_LIFETIME = 50;
// Preparação padrão quando a habilidade não define a própria
// (SkillDefinition.telegraphMs) — tempo entre "o monstro decidiu usar"
// e "a habilidade sai de verdade", pra dar chance do player reagir.
const DEFAULT_TELEGRAPH_MS = 600;

function distSq(ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  return dx * dx + dy * dy;
}

// IA de habilidade de monstro (v0.6, parte 11) — cada tier pode ter um
// loadout fixo (EnemyTierConfig.skills, ver raceConfigs.ts/goblin.ts
// etc.), reaproveitando o MESMO registro de habilidade que o player usa
// (skillRegistry.ts). Separado do núcleo de chefão de propósito — isso
// continua sendo outra coisa, como decidido ("são como acessórios").
//
// Fluxo: sem preparação ativa, procura a primeira habilidade do loadout
// com cooldown pronto E o player dentro do alcance — começa a PREPARAR
// (telegraph) em vez de sair na hora. Com a preparação em andamento, só
// conta o tempo; quando chega a zero, dispara de verdade (rechecando o
// alcance — o player pode ter saído enquanto preparava).
export function updateEnemySkillAI(
  enemy: Enemy,
  skillIds: string[],
  player: Position,
  hud: HudState,
  attackRef: React.RefObject<AttackState>,
  damageNumbers: DamageNumber[],
  projectiles: Projectile[],
  dtMs: number,
  now: number,
  skillEffects: SkillEffectInstance[],
): void {
  if (enemy.skillTelegraph) {
    enemy.skillTelegraph.remainingMs -= dtMs;
    if (enemy.skillTelegraph.remainingMs > 0) return;

    const { skillId } = enemy.skillTelegraph;
    enemy.skillTelegraph = undefined;
    enemy.skillCooldowns = enemy.skillCooldowns ?? {};
    enemy.skillCooldowns[skillId] = now;

    const def = getSkillDefinition(skillId);
    if (def) fireMonsterSkill(def, enemy, player, hud, attackRef, damageNumbers, projectiles, skillEffects);
    return;
  }

  for (const skillId of skillIds) {
    const def = getSkillDefinition(skillId);
    if (!def) continue;

    const lastUsed = enemy.skillCooldowns?.[skillId] ?? 0;
    if (now - lastUsed < def.cooldownMs) continue;

    const rangePx = def.rangeDistance * TILE_SIZE;
    if (distSq(enemy.x, enemy.y, player.x, player.y) > rangePx * rangePx) continue;

    enemy.skillTelegraph = { skillId, remainingMs: def.telegraphMs ?? DEFAULT_TELEGRAPH_MS };
    return; // só prepara 1 habilidade por vez
  }
}

function fireMonsterSkill(
  def: SkillDefinition,
  enemy: Enemy,
  player: Position,
  hud: HudState,
  attackRef: React.RefObject<AttackState>,
  damageNumbers: DamageNumber[],
  projectiles: Projectile[],
  skillEffects: SkillEffectInstance[],
): void {
  if (def.range === "curto") {
    const rangePx = def.rangeDistance * TILE_SIZE;
    if (distSq(enemy.x, enemy.y, player.x, player.y) > rangePx * rangePx) return; // player fugiu enquanto preparava

    spawnSkillEffect(skillEffects, def.spriteKey, player.x, player.y - 8, Math.atan2(player.y - enemy.y, player.x - enemy.x));
    hud.hp = Math.max(0, hud.hp - def.damage);
    playHurt();
    if (attackRef.current) attackRef.current.hitFlash = PLAYER_CONFIG.hitFlashDuration;

    damageNumbers.push({
      id: nextDamageNumberId(),
      x: player.x + (Math.random() * 10 - 5),
      y: player.y - 20,
      value: def.damage,
      timer: DAMAGE_NUMBER_LIFETIME,
      maxTimer: DAMAGE_NUMBER_LIFETIME,
      isCrit: false,
      taken: true,
    });
    return;
  }

  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;

  projectiles.push({
    id: nextProjectileId(),
    skillId: def.id,
    x: enemy.x,
    y: enemy.y,
    dirX: dx / dist,
    dirY: dy / dist,
    speed: def.projectileSpeed ?? 6,
    maxDistance: def.rangeDistance * TILE_SIZE,
    traveledDistance: 0,
    damage: def.damage,
    color: def.color,
    spriteKey: def.spriteKey,
    impactSpriteKey: def.impactSpriteKey,
    owner: "enemy",
  });
}
