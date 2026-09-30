import type { HudState } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import { createItemPickup, type ItemPickup } from "../items/world/itemPickup";
import { playEnemyDeath } from "../audio/soundEngine";

// Tudo que precisa acontecer quando um inimigo morre — não importa a
// FONTE do golpe fatal (ataque normal, habilidade de curto alcance,
// projétil de longo alcance): animação de morte, som, score, drop
// (config-driven, vem do tier via enemy.drop) e o registro pra
// missão-de-caça/livro de conquistas (killedRaces/killedTiers, mutados
// direto — mesmo padrão de hud/pickups). Criado na v0.6 parte 8 (bugfix:
// matar com habilidade não dava drop nem contava pra missão de caça,
// porque castSkill.ts/updateProjectiles.ts resolviam a morte na mão,
// incompleto) — playerMovement.ts (ataque normal) ainda resolve a morte
// dele mesmo, igual sempre foi; só não foi trocado por essa função pra
// não mexer em código já testado sem necessidade.
export function resolveEnemyKill(
  enemy: Enemy,
  hud: HudState,
  pickups: ItemPickup[],
  killedRaces: Partial<Record<EnemyRace, number>>,
  killedTiers: Partial<Record<string, number>>,
): void {
  enemy.animState = "death";
  enemy.frameIndex = 0;
  enemy.frameTimer = 0;

  playEnemyDeath(enemy.race);
  hud.score += enemy.scoreReward;
  killedRaces[enemy.race] = (killedRaces[enemy.race] ?? 0) + 1;
  killedTiers[enemy.tier] = (killedTiers[enemy.tier] ?? 0) + 1;

  if (enemy.drop && Math.random() < enemy.drop.chance) {
    const { min, max } = enemy.drop;
    const quantity = Math.round(min + Math.random() * (max - min));
    pickups.push(createItemPickup(enemy.drop.itemId, quantity, { x: enemy.x, y: enemy.y }));
  }
}
