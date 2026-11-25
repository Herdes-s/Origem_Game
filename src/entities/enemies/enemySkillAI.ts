import { tryPlayerDodge, type PlayerDodge } from "./enemyPassives";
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
  // Aplica um efeito de status no PLAYER (ex: "sangramento" do Combate) — quem
  // chama (useGameLoop) é dono da lista de efeitos. Omitido = o efeito não sai.
  applyPlayerEffect?: (effectId: string) => void,
  dodge?: PlayerDodge, // passiva Astúcia do player (parte 10)
  defense = 0, // defesa do player (parte 12)
): void {
  // Golpes em SEQUÊNCIA em andamento (Combate): conta o intervalo e dá o
  // próximo; o último aplica o efeito da habilidade (sangramento).
  if (enemy.skillCombo) {
    enemy.skillCombo.timerMs -= dtMs;
    if (enemy.skillCombo.timerMs > 0) return;

    const combo = enemy.skillCombo;
    const comboDef = getSkillDefinition(combo.skillId);
    if (!comboDef) {
      enemy.skillCombo = undefined;
      return;
    }
    combo.hitsLeft -= 1;
    const isLast = combo.hitsLeft <= 0;
    // O player pode ter andado entre um corte e outro: tolera 30% a mais de
    // alcance nos cortes seguintes; fora disso o corte passa em branco.
    const reach = comboDef.rangeDistance * TILE_SIZE * 1.3;
    if (distSq(enemy.x, enemy.y, player.x, player.y) <= reach * reach) {
      hitPlayerWithSkill(comboDef, enemy, player, hud, attackRef, damageNumbers, skillEffects, isLast ? applyPlayerEffect : undefined, dodge, defense);
    }
    if (isLast) enemy.skillCombo = undefined;
    else combo.timerMs = comboDef.comboIntervalMs ?? 250;
    return;
  }

  if (enemy.skillTelegraph) {
    enemy.skillTelegraph.remainingMs -= dtMs;
    if (enemy.skillTelegraph.remainingMs > 0) return;

    const { skillId } = enemy.skillTelegraph;
    enemy.skillTelegraph = undefined;
    enemy.skillCooldowns = enemy.skillCooldowns ?? {};
    enemy.skillCooldowns[skillId] = now;

    const def = getSkillDefinition(skillId);
    if (def) fireMonsterSkill(def, enemy, player, hud, attackRef, damageNumbers, projectiles, skillEffects, applyPlayerEffect, dodge, defense);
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

// Dano BRUTO de um golpe de habilidade de monstro, JÁ com o crítico dele (parte
// 12): % do dano do próprio monstro (ou o dano fixo da habilidade) e a chance e
// o multiplicador de crítico que vêm da Precisão dele — os mesmos do toque
// (tryDamagePlayer em enemyAI.ts). A DEFESA do player ainda não foi descontada.
function rollMonsterSkillDamage(
  def: SkillDefinition,
  enemy: Enemy,
): { damage: number; isCrit: boolean } {
  const base =
    def.monsterDamagePercent !== undefined
      ? Math.max(1, Math.round((enemy.damage * def.monsterDamagePercent) / 100))
      : def.damage;
  const isCrit = Math.random() < enemy.critChance;
  return { damage: isCrit ? base * enemy.critDamageMultiplier : base, isCrit };
}

// UM golpe de habilidade de monstro de curto alcance no player: dano (% do dano
// do monstro quando a habilidade define monsterDamagePercent, senão o dano
// fixo de sempre), efeito visual, som, flash e número de dano; `effectId`, se
// dado, é aplicado no player (último golpe da sequência). Não desconta a
// defesa do player (como as outras habilidades de monstro).
function hitPlayerWithSkill(
  def: SkillDefinition,
  enemy: Enemy,
  player: Position,
  hud: HudState,
  attackRef: React.RefObject<AttackState>,
  damageNumbers: DamageNumber[],
  skillEffects: SkillEffectInstance[],
  applyPlayerEffect?: (effectId: string) => void,
  dodge?: PlayerDodge, // Astúcia do player: esquivou deste golpe (curto alcance = físico direto)
  defense = 0, // defesa (RES) do player: desconta do dano, piso de 1, como no toque
): void {
  // Esquivou: sem dano, sem efeito visual nem efeito de status deste golpe.
  if (tryPlayerDodge(dodge, player, damageNumbers)) return;

  // Crítico do monstro e defesa do player valem nas habilidades como no toque
  // (parte 12): defesa vale pra dano físico E mágico, é uma só.
  const roll = rollMonsterSkillDamage(def, enemy);
  const damage = Math.max(1, Math.round(roll.damage - defense));

  spawnSkillEffect(skillEffects, def.spriteKey, player.x, player.y - 8, Math.atan2(player.y - enemy.y, player.x - enemy.x));
  hud.hp = Math.max(0, hud.hp - damage);
  playHurt();
  if (attackRef.current) attackRef.current.hitFlash = PLAYER_CONFIG.hitFlashDuration;

  damageNumbers.push({
    id: nextDamageNumberId(),
    x: player.x + (Math.random() * 10 - 5),
    y: player.y - 20,
    value: damage,
    timer: DAMAGE_NUMBER_LIFETIME,
    maxTimer: DAMAGE_NUMBER_LIFETIME,
    isCrit: roll.isCrit,
    taken: true,
  });

  if (def.appliesPlayerEffectOnLastHit && applyPlayerEffect)
    applyPlayerEffect(def.appliesPlayerEffectOnLastHit);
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
  applyPlayerEffect?: (effectId: string) => void,
  dodge?: PlayerDodge,
  defense = 0,
): void {
  if (def.range === "curto") {
    const rangePx = def.rangeDistance * TILE_SIZE;
    if (distSq(enemy.x, enemy.y, player.x, player.y) > rangePx * rangePx) return; // player fugiu enquanto preparava

    const hits = def.comboHits ?? 1;
    // 1º golpe agora; os outros vêm de updateEnemySkillAI a cada comboIntervalMs
    // (o último aplica o efeito). Habilidade de golpe único aplica já.
    hitPlayerWithSkill(def, enemy, player, hud, attackRef, damageNumbers, skillEffects, hits <= 1 ? applyPlayerEffect : undefined, dodge, defense);
    if (hits > 1)
      enemy.skillCombo = { skillId: def.id, hitsLeft: hits - 1, timerMs: def.comboIntervalMs ?? 250 };
    return;
  }

  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;

  const monsterShot = rollMonsterSkillDamage(def, enemy);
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
    damage: monsterShot.damage, // já com o crítico; a defesa do player desconta no impacto (updateProjectiles)
    isCrit: monsterShot.isCrit,
    appliesPlayerEffect: def.appliesPlayerEffectOnLastHit,
    color: def.color,
    spriteKey: def.spriteKey,
    impactSpriteKey: def.impactSpriteKey,
    owner: "enemy",
  });
}
