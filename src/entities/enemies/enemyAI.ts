import type {
  AttackState,
  DamageNumber,
  HudState,
  Position,
} from "../../types/game";
import { PLAYER_CONFIG } from "../player/player";
import type { Enemy } from "./enemyTypes";
import { SLIME_FRAME_SPEED } from "./slime/slimeSprite";
import { GOBLIN_FRAME_SPEED } from "./goblin/goblinSprite";
import { nextDamageNumberId } from "../combat/damageNumberId";
import { playHurt } from "../audio/soundEngine";
import { applyKnockback, computeIncomingKnockback } from "../combat/knockback";
import { tickStun } from "../combat/stun";
import { reviveEnemy, tryPlayerDodge, updateEnemyPassives, type PlayerDodge } from "./enemyPassives";
import { wouldCollide, isWaterAt, WATER_SPEED_MULTIPLIER } from "../../utils/collision";
import { ESQUELETO_FRAME_SPEED } from "./esqueleto/esqueletoSprite";
import { markCombatAction, type CombatState } from "../combat/combatState";
import { getTierConfig } from "./raceConfigs";
import { updateEnemySkillAI } from "./enemySkillAI";
import type { Projectile } from "../skills/projectile";
import type { SkillEffectInstance } from "../skills/skillEffects";
import { REFERENCE_FRAME_MS } from "../combat/deltaTime";
import { updateFauna } from "../fauna/faunaAI";
import { getSpecies } from "../fauna/faunaSpecies";

// Frames que o número de dano fica visível — mesmo valor de playerMovement.ts
const DAMAGE_NUMBER_LIFETIME = 50;

// Velocidade de animação por raça — cada raça tem sua própria tabela de
// frame speed (slime tem idle/move/attack/death, goblin idem). Adicionar
// uma raça nova é só adicionar uma entrada aqui.
const FRAME_SPEED_BY_RACE: Record<string, Record<string, number>> = {
  slime: SLIME_FRAME_SPEED,
  goblin: GOBLIN_FRAME_SPEED,
  esqueleto: ESQUELETO_FRAME_SPEED,
  fauna: { idle: 10, move: 7, attack: 5, death: 10 },
};

// Fração da velocidade de combate (enemy.speed) usada quando o inimigo
// NÃO está perseguindo o player (patrol/wander/stationary voltando pro
// ponto de origem) — só "chase" usa velocidade cheia. Um único valor
// pra todo mundo por enquanto; se algum dia precisar variar por
// raça/tier, isso vira um campo em EnemyTierConfig em vez de constante.
const PASSIVE_SPEED_MULTIPLIER = 0.45;

// Mede a distancia entre o ponto a e o ponto b
function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.sqrt((bx - ax) ** 2 + (by - ay) ** 2);
}

// Pega a direção de um ponto ao outro e transforma em vetor de tamanho1 e mantem apenas a direçao
function normalize(dx: number, dy: number): [number, number] {
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) return [0, 0];
  return [dx / len, dy / len];
}

// Move o inimigo para o normalize. speedMultiplier default = 1 (velocidade
// cheia, usada por "chase"); comportamentos passivos (patrol/wander/
// stationary) passam PASSIVE_SPEED_MULTIPLIER pra andar mais devagar
// enquanto não veem o player. Além disso, estando NA ÁGUA (ver
// TILE.WATER), aplica WATER_SPEED_MULTIPLIER por cima de QUALQUER
// comportamento — inclusive chase, então um inimigo perseguindo o
// player também nada mais devagar (não some no meio da água). Mob não
// tem restrição de ataque na água (diferente do player, ver
// playerMovement.ts) — isso aqui só afeta movimento.
function moveEnemy(enemy: Enemy, dx: number, dy: number, dt: number, speedMultiplier = 1) {
  const [ndx, ndy] = normalize(dx, dy);

  // Direção que o sprite encara — só visível pra raças "directional"
  // (slime ignora, é "omni"), mas não custa nada manter sempre atualizado
  if (ndx !== 0 || ndy !== 0) {
    enemy.direction =
      Math.abs(ndx) > Math.abs(ndy)
        ? ndx > 0
          ? "right"
          : "left"
        : ndy > 0
          ? "down"
          : "up";
  }

  const waterMultiplier = isWaterAt(enemy.x, enemy.y) ? WATER_SPEED_MULTIPLIER : 1;
  const nextX = enemy.x + ndx * enemy.speed * speedMultiplier * waterMultiplier * dt;
  const nextY = enemy.y + ndy * enemy.speed * speedMultiplier * waterMultiplier * dt;

  if (!wouldCollide(nextX, enemy.y)) enemy.x = nextX;
  if (!wouldCollide(enemy.x, nextY)) enemy.y = nextY;
}

// KNOCKBACK — lógica compartilhada com o player, ver entities/combat/knockback.ts

// ANIMAÇÂO

// controla animação do inimigo 
function updateAnimation(enemy: Enemy, dt: number) {
  const speed = FRAME_SPEED_BY_RACE[enemy.race]?.[enemy.animState] ?? 12;
  const count = 4;

  enemy.frameTimer += dt;
  if (enemy.frameTimer >= speed) {
    enemy.frameTimer = 0;
    enemy.frameIndex = (enemy.frameIndex + 1) % count;

    if (enemy.frameIndex === 0) return true;
  }
  return false;
}

// COMPORTAMENTOS
function chase(enemy: Enemy, player: Position, dt: number) {
  enemy.animState = "move";
  moveEnemy(enemy, player.x - enemy.x, player.y - enemy.y, dt);
}

function patrol(enemy: Enemy, dt: number) {
  if (!enemy.patrolA || !enemy.patrolB || !enemy.patrolTarget) return;

  const target = enemy.patrolTarget === "A" ? enemy.patrolA : enemy.patrolB;
  const d = dist(enemy.x, enemy.y, target.x, target.y);

  if (d < 4) {
    enemy.patrolTarget = enemy.patrolTarget === "A" ? "B" : "A";
    enemy.animState = "idle";
    return;
  }

  enemy.animState = "move";
  moveEnemy(enemy, target.x - enemy.x, target.y - enemy.y, dt, PASSIVE_SPEED_MULTIPLIER);
}

function wander(enemy: Enemy, dt: number) {
  if (
    enemy.wanderDx === undefined ||
    enemy.wanderDy === undefined ||
    enemy.wanderTimer === undefined
  )
    return;

  if (enemy.wanderTimer <= 0) {
    enemy.wanderDx = Math.random() * 2 - 1;
    enemy.wanderDy = Math.random() * 2 - 1;
    enemy.wanderTimer = 60 + Math.round(Math.random() * 120);
    enemy.animState = "idle";
  } else {
    enemy.animState = "move";
  }

  enemy.wanderTimer -= dt;
  moveEnemy(enemy, enemy.wanderDx, enemy.wanderDy, dt, PASSIVE_SPEED_MULTIPLIER);
}

// Fica parado em patrolA (o "ponto de origem") — só se move quando ainda
// não chegou lá. Sozinha essa função nunca persegue ninguém: é o
// dispatcher de comportamento em updateEnemies que troca pra "chase"
// quando o player entra em visionRadius, e volta pro baseBehavior
// "stationary" (chamando essa função de novo) quando ele sai — é isso
// que faz o inimigo voltar andando pro ponto dele, em vez de ficar onde
// parou de perseguir.
function stationary(enemy: Enemy, dt: number) {
  if (!enemy.patrolA) return;

  const d = dist(enemy.x, enemy.y, enemy.patrolA.x, enemy.patrolA.y);

  if (d < 4) {
    enemy.animState = "idle";
    return;
  }

  enemy.animState = "move";
  moveEnemy(enemy, enemy.patrolA.x - enemy.x, enemy.patrolA.y - enemy.y, dt, PASSIVE_SPEED_MULTIPLIER);
}

function tryDamagePlayer(
  enemy: Enemy,
  player: Position,
  hud: HudState,
  attackRef: React.RefObject<AttackState>,
  defense: number,
  weightMultiplier: number, // peso do player reduzindo o knockback recebido (ver entities/items/weight.ts)
  damageNumbers: DamageNumber[],
  combatState: CombatState, // ver entities/combat/combatState.ts — sistema de núcleos (v0.5)
  dt: number,
  dodge?: PlayerDodge, // passiva Astúcia do player (parte 10)
) {
  if (enemy.damageCooldownTimer > 0) {
    enemy.damageCooldownTimer -= dt;
    return;
  }

  if (dist(enemy.x, enemy.y, player.x, player.y) <= enemy.contactRadius) {
    // Astúcia do player (parte 10): esquivou do toque — sem dano, sem empurrão.
    if (tryPlayerDodge(dodge, player, damageNumbers)) {
      enemy.damageCooldownTimer = enemy.damageCooldown;
      return;
    }
    // Crítico do inimigo (vem da Precisão dele) + defesa do player (RES)
    // reduzindo o dano recebido, com piso de 1 — nunca zera de todo
    const isCrit = Math.random() < enemy.critChance;
    const rawDamage = isCrit
      ? enemy.damage * enemy.critDamageMultiplier
      : enemy.damage;
    const finalDamage = Math.max(1, Math.round(rawDamage - defense));
    hud.hp = Math.max(0, hud.hp - finalDamage);
    markCombatAction(combatState, performance.now());
    enemy.damageCooldownTimer = enemy.damageCooldown;
    playHurt();

    damageNumbers.push({
      id: nextDamageNumberId(),
      x: player.x + (Math.random() * 10 - 5),
      y: player.y - 20, // sobe um pouco acima do player
      value: finalDamage,
      timer: DAMAGE_NUMBER_LIFETIME,
      maxTimer: DAMAGE_NUMBER_LIFETIME,
      isCrit,
      taken: true,
    });

    if (attackRef.current) {
      attackRef.current.hitFlash = PLAYER_CONFIG.hitFlashDuration;

      // Empurra o PLAYER na direção inimigo→player — força vem do FOR do
      // inimigo (enemy.knockbackForce), amortecida pela RES do player e
      // multiplicada pelo peso dele (ver entities/combat/knockback.ts)
      const [ndx, ndy] = normalize(player.x - enemy.x, player.y - enemy.y);
      const force = computeIncomingKnockback(
        enemy.knockbackForce,
        defense,
        weightMultiplier,
      );
      attackRef.current.knockbackX = ndx * force;
      attackRef.current.knockbackY = ndy * force;
    }

    if (enemy.knockbackX === 0 && enemy.knockbackY === 0) {
      enemy.animState = "attack";
      enemy.frameIndex = 0;
      enemy.frameTimer = 0;
    }
  }
}

// FUNÇÂO PRINCIPAL
export function updateEnemies(
  enemies: Enemy[],
  player: Position,
  hud: HudState,
  attackRef: React.RefObject<AttackState>,
  defense: number,
  weightMultiplier: number, // peso do player — reduz o knockback RECEBIDO (mesmo multiplicador do DADO)
  damageNumbers: DamageNumber[],
  combatState: CombatState, // ver entities/combat/combatState.ts — sistema de núcleos (v0.5)
  dt: number,
  projectiles: Projectile[], // v0.6 parte 11 — só usado por tier com loadout de habilidade (ver enemySkillAI.ts)
  skillEffects: SkillEffectInstance[], // efeito visual de habilidade corpo a corpo do monstro (v0.6)
  applyPlayerEffect?: (effectId: string) => void, // efeito de status que habilidade de monstro aplica no player (parte 9b: sangramento do Combate)
  dodge?: PlayerDodge, // passiva Astúcia do player (parte 10): esquiva golpe físico direto
) {
  const dtMs = dt * REFERENCE_FRAME_MS;
  const now = performance.now();

  // Inimigos que nascem durante o frame (a divisão do Slime) entram na lista
  // só depois do laço.
  const spawned: Enemy[] = [];

  for (const enemy of enemies) {
    if (enemy.hitFlashTimer > 0) enemy.hitFlashTimer -= dt;

    applyKnockback(enemy, enemy, dt, PLAYER_CONFIG.knockbackDecay);

    if (enemy.hp <= 0) {
      if (enemy.animState !== "death") {
        enemy.animState = "death";
        enemy.frameIndex = 0;
        enemy.frameTimer = 0;
      }

      // Reconstrução (Esqueleto, parte 9c): o corpo fica no chão (a animação
      // de morte para no último quadro) e levanta depois de 3 s; enquanto
      // isso NÃO é removido da lista nem libera o slot de spawn.
      if (enemy.reviveInMs !== undefined) {
        if (!enemy.deathAnimFrozen && updateAnimation(enemy, dt)) {
          enemy.frameIndex = 3;
          enemy.deathAnimFrozen = true;
        }
        enemy.reviveInMs -= dtMs;
        if (enemy.reviveInMs <= 0) reviveEnemy(enemy, damageNumbers);
        continue;
      }

      const cycleDone = updateAnimation(enemy, dt);
      if (cycleDone) {
        enemy.deathAnimDone = true;
      }

      continue;
    }

    // FAUNA (v0.7): animais têm IA própria (entities/fauna/faunaAI.ts). Só o
    // dano por contato reaproveita tryDamagePlayer, e só quando o animal está
    // hostil naquele frame.
    if (enemy.fauna) {
      if (tickStun(enemy, dtMs)) {
        updateAnimation(enemy, dt);
        continue;
      }
      const wasAttacking = enemy.animState === "attack";
      const { canHitPlayer } = updateFauna(enemy, player, dt, dtMs);
      if (canHitPlayer && enemy.damage > 0) {
        const timerBefore = enemy.damageCooldownTimer;
        tryDamagePlayer(enemy, player, hud, attackRef, defense, weightMultiplier, damageNumbers, combatState, dt, dodge);
        const hit = timerBefore <= 0 && enemy.damageCooldownTimer > 0;
        const effectId = getSpecies(enemy.fauna.speciesId)?.appliesEffect;
        if (hit && effectId && applyPlayerEffect) applyPlayerEffect(effectId);
      }
      if (wasAttacking) enemy.animState = "attack"; // deixa a animação de golpe terminar
      const cycleDone = updateAnimation(enemy, dt);
      if (wasAttacking && cycleDone) enemy.animState = "move";
      continue;
    }

    // Passivas do tier (parte 9): Regeneração e Divisão do Slime. Rodam antes
    // do atordoamento: a cura continua atordoado (só o Impacto pausa).
    const passives = getTierConfig(enemy.race, enemy.tier)?.passives;
    if (passives && passives.length > 0)
      updateEnemyPassives(enemy, passives, dtMs, damageNumbers, spawned);

    // Atordoado (ver combat/stun.ts): sem andar, sem atacar por contato e
    // sem habilidade — só a animação (idle) continua rodando.
    if (tickStun(enemy, dtMs)) {
      updateAnimation(enemy, dt);
      continue;
    }

    if (enemy.animState === "attack") {
      const done = updateAnimation(enemy, dt);
      if (done) {
        enemy.animState = enemy.behavior === "chase" ? "move" : "idle";
      }
      tryDamagePlayer(
        enemy,
        player,
        hud,
        attackRef,
        defense,
        weightMultiplier,
        damageNumbers,
        combatState,
        dt,
        dodge,
      );
      const skillIds = getTierConfig(enemy.race, enemy.tier)?.skills;
      if (skillIds && skillIds.length > 0) {
        updateEnemySkillAI(enemy, skillIds, player, hud, attackRef, damageNumbers, projectiles, dtMs, now, skillEffects, applyPlayerEffect, dodge, defense);
      }
      continue;
    }

    const d = dist(enemy.x, enemy.y, player.x, player.y);

    // Cegueira (Área de Trevas): a visão encolhe enquanto o inimigo estiver na
    // zona (e um instante depois de sair).
    let visionRadius = enemy.visionRadius;
    const blinded = !!enemy.blindedMs && enemy.blindedMs > 0;
    if (blinded) {
      enemy.blindedMs = (enemy.blindedMs ?? 0) - dtMs;
      visionRadius *= enemy.blindVisionMultiplier ?? 1;
    }

    // Alerta por dano (parte 11): levou um golpe do player, sabe onde ele está e
    // vai atrás mesmo fora da visão; cego não localiza (ver enemyAggro.ts).
    if (enemy.alertedMs && enemy.alertedMs > 0) enemy.alertedMs -= dtMs;
    const alerted = !blinded && (enemy.alertedMs ?? 0) > 0;

    if (d <= visionRadius || alerted) {
      enemy.behavior = "chase";
    } else {
      enemy.behavior = enemy.baseBehavior;
    }

    switch (enemy.behavior) {
      case "chase":
        chase(enemy, player, dt);
        break;
      case "patrol":
        patrol(enemy, dt);
        break;
      case "wander":
        wander(enemy, dt);
        break;
      case "stationary":
        stationary(enemy, dt);
        break;
    }

    tryDamagePlayer(
      enemy,
      player,
      hud,
      attackRef,
      defense,
      weightMultiplier,
      damageNumbers,
      combatState,
      dt,
      dodge,
    );
    const skillIds = getTierConfig(enemy.race, enemy.tier)?.skills;
    if (skillIds && skillIds.length > 0) {
      updateEnemySkillAI(enemy, skillIds, player, hud, attackRef, damageNumbers, projectiles, dtMs, now, skillEffects, applyPlayerEffect, dodge, defense);
    }
    updateAnimation(enemy, dt);
  }

  if (spawned.length > 0) enemies.push(...spawned);
}