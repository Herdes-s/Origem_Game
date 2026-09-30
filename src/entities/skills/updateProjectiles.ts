import type { DamageNumber, HudState } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import type { ItemPickup } from "../items/world/itemPickup";
import { nextDamageNumberId } from "../combat/damageNumberId";
import { resolveEnemyKill } from "../combat/resolveEnemyKill";
import { isSolid, pixelToTile } from "../../utils/collision";
import { PLAYER_CONFIG } from "../player/player";
import type { Projectile } from "./projectile";

const DAMAGE_NUMBER_LIFETIME = 50;
// Projétil é um PONTO, não tem hitbox retangular de verdade ainda — esse
// raio é só uma margem de tolerância pra "encostou, contou".
const PROJECTILE_HIT_RADIUS = 14;

export type ProjectileUpdateResult = {
  projectiles: Projectile[];
  xpGained: number;
  killedRaces: Partial<Record<EnemyRace, number>>;
  killedTiers: Partial<Record<string, number>>;
};

// Avança cada projétil ativo `dtScale` frames-equivalentes (mesma escala
// de delta-time usada no resto do jogo) e resolve colisão: pára e some
// ao esgotar `maxDistance`, ao bater numa parede (qualquer tile sólido)
// OU ao encostar num inimigo vivo — o que vier primeiro, igual decidido
// ("se colidir em algo, acaba"). Contra inimigo, aplica o dano fixo da
// habilidade (sem crítico/defesa, mesma simplificação do castSkill.ts) e
// resolve a morte pelo MESMO caminho do ataque normal (resolveEnemyKill
// — drop/score/som/missão de caça, bugfix da parte 8).
export function updateProjectiles(
  projectiles: Projectile[],
  dtScale: number,
  enemies: Enemy[],
  damageNumbers: DamageNumber[],
  hud: HudState,
  pickups: ItemPickup[],
): ProjectileUpdateResult {
  const killedRaces: Partial<Record<EnemyRace, number>> = {};
  const killedTiers: Partial<Record<string, number>> = {};

  if (projectiles.length === 0) return { projectiles, xpGained: 0, killedRaces, killedTiers };

  const next: Projectile[] = [];
  let xpGained = 0;

  for (const p of projectiles) {
    const step = p.speed * dtScale;
    const nx = p.x + p.dirX * step;
    const ny = p.y + p.dirY * step;
    const traveled = p.traveledDistance + step;

    if (traveled >= p.maxDistance) continue; // alcance máximo — some
    if (isSolid(pixelToTile(nx), pixelToTile(ny))) continue; // bateu na parede — some

    let hit: Enemy | null = null;
    for (const enemy of enemies) {
      if (enemy.hp <= 0) continue;
      const dx = enemy.x - nx;
      const dy = enemy.y - ny;
      if (dx * dx + dy * dy <= PROJECTILE_HIT_RADIUS * PROJECTILE_HIT_RADIUS) {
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
        isCrit: false,
        taken: false,
      });

      if (hit.hp <= 0) {
        xpGained += hit.xpReward;
        resolveEnemyKill(hit, hud, pickups, killedRaces, killedTiers);
      }
      continue; // acertou — o projétil acaba aqui
    }

    next.push({ ...p, x: nx, y: ny, traveledDistance: traveled });
  }

  return { projectiles: next, xpGained, killedRaces, killedTiers };
}
