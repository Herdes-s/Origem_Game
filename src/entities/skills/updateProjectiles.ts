import type { DamageNumber, HudState, Position } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import type { ItemPickup } from "../items/world/itemPickup";
import { nextDamageNumberId } from "../combat/damageNumberId";
import { resolveEnemyKill } from "../combat/resolveEnemyKill";
import { playCrit, playHurt } from "../audio/soundEngine";
import { isSolid, pixelToTile } from "../../utils/collision";
import { PLAYER_CONFIG } from "../player/player";
import type { Projectile } from "./projectile";
import { spawnSkillEffect, type SkillEffectInstance } from "./skillEffects";

const DAMAGE_NUMBER_LIFETIME = 50;
// Projétil é um PONTO, não tem hitbox retangular de verdade ainda — esse
// raio é só uma margem de tolerância pra "encostou, contou". Vale pro
// projétil de MONSTRO acertando o PLAYER.
const PROJECTILE_HIT_RADIUS = 14;

// Projétil do PLAYER acertando MONSTRO: o alvo tem corpo, então o raio de
// acerto é o corpo do monstro (escala com o sizeScale do tier — o chefão
// é maior) + a "espessura" do projétil. Com o raio fixo de 14px acima o
// tiro só pegava num miolo de ~28px de um sprite de 64px, bem menos que o
// alcance de contato dos próprios monstros (46-72px) e que o ataque
// corpo a corpo do player (70px) — erro por pouco era comum. Números
// placeholder pra ajustar testando: slime/goblin/esqueleto normais ~32px,
// chefão (x1.6) ~46px.
const ENEMY_BODY_RADIUS = 24;
const PROJECTILE_BODY_RADIUS = 8;

export type ProjectileUpdateResult = {
  projectiles: Projectile[];
  xpGained: number;
  killedRaces: Partial<Record<EnemyRace, number>>;
  killedTiers: Partial<Record<string, number>>;
  critHits: number; // acertos CRÍTICOS de projétil do player neste frame (gatilho de XP das passivas "crit")
};

// Avança cada projétil ativo `dtScale` frames-equivalentes (mesma escala
// de delta-time usada no resto do jogo) e resolve colisão: pára e some
// ao esgotar `maxDistance`, ao bater numa parede (qualquer tile sólido)
// OU ao encostar em quem ele pode acertar — o que vier primeiro, igual
// decidido ("se colidir em algo, acaba"). `owner` decide contra quem
// colide (v0.6, parte 11): "player" contra `enemies` (resolve a morte
// pelo MESMO caminho do ataque normal — resolveEnemyKill), "enemy"
// contra a posição do PLAYER (`playerPos`).
export function updateProjectiles(
  projectiles: Projectile[],
  dtScale: number,
  enemies: Enemy[],
  playerPos: Position,
  damageNumbers: DamageNumber[],
  hud: HudState,
  pickups: ItemPickup[],
  // Efeitos visuais de habilidade (skillEffectsRef.current) — recebe a
  // EXPLOSÃO no ponto de impacto (acerto ou parede). Só visual.
  skillEffects: SkillEffectInstance[],
): ProjectileUpdateResult {
  const killedRaces: Partial<Record<EnemyRace, number>> = {};
  const killedTiers: Partial<Record<string, number>> = {};

  if (projectiles.length === 0)
    return { projectiles, xpGained: 0, killedRaces, killedTiers, critHits: 0 };

  const next: Projectile[] = [];
  let xpGained = 0;
  let critHits = 0;

  for (const p of projectiles) {
    const step = p.speed * dtScale;
    const nx = p.x + p.dirX * step;
    const ny = p.y + p.dirY * step;
    const traveled = p.traveledDistance + step;

    if (traveled >= p.maxDistance) continue; // alcance máximo — some quieto
    if (isSolid(pixelToTile(nx), pixelToTile(ny))) {
      // bateu na parede — explode onde estava (ainda no lado livre)
      spawnSkillEffect(skillEffects, p.impactSpriteKey, p.x, p.y, 0);
      continue;
    }

    if (p.owner === "enemy") {
      const dx = playerPos.x - nx;
      const dy = playerPos.y - ny;
      if (dx * dx + dy * dy <= PROJECTILE_HIT_RADIUS * PROJECTILE_HIT_RADIUS) {
        hud.hp = Math.max(0, hud.hp - p.damage);
        playHurt();
        damageNumbers.push({
          id: nextDamageNumberId(),
          x: playerPos.x + (Math.random() * 10 - 5),
          y: playerPos.y - 20,
          value: p.damage,
          timer: DAMAGE_NUMBER_LIFETIME,
          maxTimer: DAMAGE_NUMBER_LIFETIME,
          isCrit: false,
          taken: true,
        });
        spawnSkillEffect(skillEffects, p.impactSpriteKey, nx, ny, 0);
        continue; // acertou o player — acaba aqui
      }

      next.push({ ...p, x: nx, y: ny, traveledDistance: traveled });
      continue;
    }

    // owner === "player"
    let hit: Enemy | null = null;
    for (const enemy of enemies) {
      if (enemy.hp <= 0) continue;
      const dx = enemy.x - nx;
      const dy = enemy.y - ny;
      const reach =
        ENEMY_BODY_RADIUS * enemy.sizeScale + PROJECTILE_BODY_RADIUS;
      if (dx * dx + dy * dy <= reach * reach) {
        hit = enemy;
        break;
      }
    }

    if (hit) {
      hit.hp = Math.max(0, hit.hp - p.damage);
      hit.hitFlashTimer = PLAYER_CONFIG.hitFlashDuration;

      damageNumbers.push({
        id: nextDamageNumberId(),
        x: hit.x + (Math.random() * 10 - 5),
        y: hit.y - 20,
        value: p.damage,
        timer: DAMAGE_NUMBER_LIFETIME,
        maxTimer: DAMAGE_NUMBER_LIFETIME,
        isCrit: p.isCrit ?? false,
        taken: false,
      });
      if (p.isCrit) {
        critHits++;
        playCrit(hit.race);
      }

      if (hit.hp <= 0) {
        xpGained += hit.xpReward;
        resolveEnemyKill(hit, hud, pickups, killedRaces, killedTiers);
      }
      spawnSkillEffect(skillEffects, p.impactSpriteKey, nx, ny, 0);
      continue; // acertou — o projétil acaba aqui
    }

    next.push({ ...p, x: nx, y: ny, traveledDistance: traveled });
  }

  return { projectiles: next, xpGained, killedRaces, killedTiers, critHits };
}
