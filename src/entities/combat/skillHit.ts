import type { DamageNumber, HudState } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import type { ItemPickup } from "../items/world/itemPickup";
import { playCrit } from "../audio/soundEngine";
import { PLAYER_CONFIG } from "../player/player";
import { nextDamageNumberId } from "./damageNumberId";
import { applyLifesteal } from "./lifesteal";
import { resolveEnemyKill } from "./resolveEnemyKill";
import { applyStun } from "./stun";
import { alertEnemyToPlayer } from "../enemies/enemyAggro";
import { pauseEnemyRegen } from "../enemies/enemyPassives";

const DAMAGE_NUMBER_LIFETIME = 50; // mesmo valor do ataque normal (playerMovement.ts)

// Raio do CORPO do inimigo pra acerto de habilidade (px, escala com o
// sizeScale do tier — o chefão é maior). Vale pro projétil do player e pras
// formas de área (arco/linha/explosão): o alvo tem corpo, não é um ponto.
// Números placeholder pra ajustar testando: slime/goblin/esqueleto normais
// ~24px, chefão (x1.6) ~38px.
export const ENEMY_BODY_RADIUS = 24;

export type SkillHitContext = {
  damageNumbers: DamageNumber[];
  hud: HudState;
  pickups: ItemPickup[];
  killedRaces: Partial<Record<EnemyRace, number>>;
  killedTiers: Partial<Record<string, number>>;
  // Sombra ativa no player (% do dano causado que volta como vida, 0 = nenhuma)
  // — ver combat/lifesteal.ts. Omitido = sem roubo de vida.
  lifestealPct?: number;
};

// UM acerto de habilidade do PLAYER num inimigo — o caminho único de
// castSkill.ts (corpo a corpo, arco/linha) e updateProjectiles.ts (projétil
// e explosão), pra todas as habilidades respeitarem as mesmas regras:
//  - a DEFESA do inimigo (RES dele) reduz o dano, piso de 1 — a mesma conta
//    do ataque normal (playerMovement.ts), depois do crítico;
//  - flash, número de dano e som de crítico;
//  - `stunMs` > 0 atordoa se o inimigo sobreviveu (ver stun.ts);
//  - morte resolvida por resolveEnemyKill (drop/score/som/missão de caça).
// `rawDamage` já vem com crítico/poder da classe/INT/efeitos aplicados.
// Devolve o XP de PERSONAGEM ganho (só se o acerto matou).
export function hitEnemyWithSkill(
  enemy: Enemy,
  rawDamage: number,
  isCrit: boolean,
  ctx: SkillHitContext,
  stunMs = 0,
  pauseRegenMs = 0, // pausa a Regeneração do monstro (Impacto, ver enemyPassives.ts)
  // ignoreDefense: dano direto que não desconta a defesa (sangramento do
  // inimigo, combat/enemyBleed.ts).
  options: { ignoreDefense?: boolean; noAlert?: boolean } = {},
): number {
  const damage = options.ignoreDefense
    ? Math.max(1, Math.round(rawDamage))
    : Math.max(1, Math.round(rawDamage - enemy.defense));
  const hpBefore = enemy.hp;
  if (isCrit) playCrit(enemy.race);
  enemy.hp = Math.max(0, enemy.hp - damage);
  enemy.hitFlashTimer = PLAYER_CONFIG.hitFlashDuration;
  // Acertou: o inimigo descobre onde o player está e vai atrás (dano contínuo
  // e ticks de zona passam noAlert). Ver enemies/enemyAggro.ts.
  if (!options.noAlert) alertEnemyToPlayer(enemy);
  if (ctx.lifestealPct) {
    // dano que de fato tirou (sem o excesso do golpe que matou)
    applyLifesteal(ctx.hud, Math.min(damage, hpBefore), ctx.lifestealPct);
  }

  ctx.damageNumbers.push({
    id: nextDamageNumberId(),
    x: enemy.x + (Math.random() * 10 - 5),
    y: enemy.y - 20,
    value: damage,
    timer: DAMAGE_NUMBER_LIFETIME,
    maxTimer: DAMAGE_NUMBER_LIFETIME,
    isCrit,
    taken: false,
  });

  if (pauseRegenMs > 0) pauseEnemyRegen(enemy, pauseRegenMs);

  if (enemy.hp > 0) {
    if (stunMs > 0) applyStun(enemy, stunMs, ctx.damageNumbers);
    return 0;
  }
  // false = o esqueleto vai se reconstruir (parte 9c): ainda não morreu, sem XP
  const died = resolveEnemyKill(enemy, ctx.hud, ctx.pickups, ctx.killedRaces, ctx.killedTiers);
  return died ? enemy.xpReward : 0;
}
