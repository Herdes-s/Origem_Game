import type { Enemy, EnemyBehavior, EnemyTierConfig } from "./enemyTypes";
import type { Position } from "../../types/game";
import { rollEnemyAttributesForLevel, computeEnemyStats } from "./enemyAttributes";
import { RACE_ATTRIBUTE_WEIGHTS } from "./raceConfigs";
import { computeEnemyXpReward } from "../player/playerProgress";

let nextId = 1;

function randBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

// Cópia de `parent` pra a DIVISÃO do Slime (parte 9, ver enemyPassives.ts):
// mesmos stats (já reduzidos), id novo, SEM covil nem slot de spawn (o
// original continua com eles) e estado de animação/knockback zerado.
export function cloneEnemyForSplit(parent: Enemy): Enemy {
  return {
    ...parent,
    id: nextId++,
    denId: undefined,
    spawnId: undefined,
    skillCooldowns: parent.skillCooldowns ? { ...parent.skillCooldowns } : undefined,
    skillTelegraph: undefined,
    animState: "idle",
    frameIndex: 0,
    frameTimer: 0,
    hitFlashTimer: 0,
    knockbackX: 0,
    knockbackY: 0,
    damageCooldownTimer: 0,
    deathAnimDone: false,
  };
}

export function createEnemy(
  tierConfig: EnemyTierConfig,
  level:      number,
  x:          number,
  y:          number,
  patrolA?:   Position,
  patrolB?:   Position,
  behaviorOverride?: "wander" | "patrol" | "stationary",
): Enemy {
  // Sorteia os atributos (FOR/DES/CON/RES/Precisão) pro level dado, com a
  // personalidade (pesos) da raça, e converte pra stats de combate com a
  // mesma fórmula do player — dois inimigos do mesmo tier/level não saem
  // idênticos.
  const weights = RACE_ATTRIBUTE_WEIGHTS[tierConfig.race];
  const attributes = rollEnemyAttributesForLevel(weights, level);
  const stats = computeEnemyStats(attributes, tierConfig.baseSpeed);

  const hp = Math.max(1, Math.round(stats.hpMax));
  const damage = stats.damage;
  const speed = parseFloat(stats.speed.toFixed(2));

  // Comportamento vem do TIER por padrão, mas `behaviorOverride` (vindo
  // do campo opcional `behavior` de um PatrolSpawnConfig — ver
  // data/maps/types.ts) tem prioridade quando o mapa quiser um
  // comportamento diferente do padrão daquele tier. "patrol" e
  // "stationary" exigem patrolA (posição fixa) pra valer, senão caem pra
  // "wander" (mesma rede de segurança que já existia) — "patrol" também
  // precisa de patrolB (o segundo ponto), "stationary" não usa.
  const effectiveBehavior = behaviorOverride ?? tierConfig.behavior;
  const isPatrol = effectiveBehavior === "patrol" && !!patrolA && !!patrolB;
  const isStationary = effectiveBehavior === "stationary" && !!patrolA;
  const behavior: EnemyBehavior = isPatrol ? "patrol" : isStationary ? "stationary" : "wander";

  return {
    id:    nextId++,
    race:  tierConfig.race,
    tier:  tierConfig.tier,
    tierLabel: tierConfig.label,
    level,

    x,
    y,
    hp,
    hpMax:  hp,
    damage,
    speed,
    knockbackForce: stats.knockbackForce,
    defense: stats.defense,
    critChance: stats.critChance,
    critDamageMultiplier: stats.critDamageMultiplier,
    attributes,

    sizeScale:           tierConfig.sizeScale,
    spriteKey:           tierConfig.spriteKey,
    visionRadius:        tierConfig.visionRadius,
    contactRadius:       tierConfig.contactRadius,
    damageCooldown:      tierConfig.damageCooldown,
    damageCooldownTimer: 0,

    behavior,
    baseBehavior: behavior,

    color: tierConfig.color,
    // XP calculado agora, não copiado fixo do tier — 20% do xp que o
    // LEVEL desse inimigo pede pra subir, multiplicado pelo cargo dele
    // (normal/herói/chefão) — ver playerProgress.ts.
    xpReward: computeEnemyXpReward(level, tierConfig.xpTier),
    scoreReward: tierConfig.scoreReward,
    drop: tierConfig.drop,
    passives: tierConfig.passives,

    // Animação começa em idle, frame 0
    animState:  "idle",
    frameIndex: 0,
    frameTimer: 0,
    direction: "down",

    hitFlashTimer: 0,
    knockbackX: 0,
    knockbackY: 0,

    deathAnimDone: false,

    patrolA:      (isPatrol || isStationary) ? patrolA : undefined,
    patrolB:      isPatrol ? patrolB : undefined,
    patrolTarget: isPatrol ? "B"     : undefined,

    wanderDx:    behavior === "wander" ? (Math.random() * 2 - 1) : undefined,
    wanderDy:    behavior === "wander" ? (Math.random() * 2 - 1) : undefined,
    wanderTimer: behavior === "wander" ? Math.round(randBetween(60, 180)) : undefined,
  };
}