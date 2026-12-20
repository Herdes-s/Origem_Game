import type { Enemy } from "../enemies/enemyTypes";
import { rollEnemyAttributesForLevel } from "../enemies/enemyAttributes";
import { RACE_ATTRIBUTE_WEIGHTS } from "../enemies/raceConfigs";
import type { FaunaSpecies } from "./faunaTypes";

let nextFaunaId = 1_000_000; // faixa própria: nunca colide com ids de inimigos

export function createFaunaEnemy(
  species: FaunaSpecies,
  x: number,
  y: number,
  opts: { packId?: number; exitX?: number; exitY?: number } = {},
): Enemy {
  return {
    id: nextFaunaId++,
    race: "fauna",
    tier: species.id,
    tierLabel: species.label,
    level: 1,

    x,
    y,
    hp: species.hp,
    hpMax: species.hp,
    damage: species.damage,
    speed: species.speed,
    knockbackForce: 3,
    defense: 0,
    critChance: 0,
    critDamageMultiplier: 1.5,
    attributes: rollEnemyAttributesForLevel(RACE_ATTRIBUTE_WEIGHTS.fauna, 1),

    sizeScale: species.sizeScale,
    spriteKey: species.spriteKey,
    visionRadius: species.visionRadius,
    contactRadius: species.contactRadius,
    damageCooldown: species.damageCooldown,
    damageCooldownTimer: 0,

    behavior: "wander",
    baseBehavior: "wander",

    color: species.color,
    xpReward: species.xpReward,
    scoreReward: species.scoreReward,
    drop: undefined, // drops múltiplos vêm de species.drops (ver resolveFaunaKill)

    animState: "idle",
    frameIndex: 0,
    frameTimer: 0,
    direction: "down",

    hitFlashTimer: 0,
    knockbackX: 0,
    knockbackY: 0,
    deathAnimDone: false,

    fauna: {
      speciesId: species.id,
      state: "idle",
      stateTimerMs: 500 + Math.random() * 1500,
      homeX: x,
      homeY: y,
      packId: opts.packId,
      exitX: opts.exitX,
      exitY: opts.exitY,
    },
  };
}
