import type { HudState } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import { createItemPickup, type ItemPickup } from "../items/world/itemPickup";
import { playEnemyDeath } from "../audio/soundEngine";
import { RECONSTRUCTION_DELAY_MS } from "../enemies/enemyPassives";
import { resolveFaunaKill } from "../fauna/faunaWorld";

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
// não mexer em código já testado sem necessidade. (Atualização da parte 9:
// agora o ataque normal também passa por aqui, pra o slime dividido contar
// o abate e o drop UMA vez nos três caminhos.)
export function resolveEnemyKill(
  enemy: Enemy,
  hud: HudState,
  pickups: ItemPickup[],
  killedRaces: Partial<Record<EnemyRace, number>>,
  killedTiers: Partial<Record<string, number>>,
): boolean {
  enemy.animState = "death";
  enemy.frameIndex = 0;
  enemy.frameTimer = 0;

  playEnemyDeath(enemy.race);

  // Animal (v0.7): drops múltiplos, XP mínimo e registro no bestiário — não
  // conta como abate de raça nem de tier (missão de caça, livro de conquistas).
  if (enemy.fauna) return resolveFaunaKill(enemy, hud, pickups);

  // Reconstrução do Esqueleto (parte 9c, enemyPassives.ts): a PRIMEIRA morte
  // não conta — sem pontuação, abate, drop nem XP; ele levanta depois de 3 s
  // (updateEnemies). Devolve false = "não morreu de verdade" (quem chama não
  // dá o XP). A segunda morte segue o caminho normal.
  if (enemy.passives?.includes("reconstrucao") && !enemy.reconstructed) {
    enemy.reconstructed = true;
    enemy.reviveInMs = RECONSTRUCTION_DELAY_MS;
    enemy.deathAnimFrozen = false;
    return false;
  }

  hud.score += enemy.scoreReward;

  // Slime dividido (parte 9, enemyPassives.ts): cada menor dá o próprio XP e
  // pontuação (25% do original), mas o ABATE (missão de caça, livro de
  // conquistas) e o DROP contam UMA vez só, quando o último da divisão morre.
  const family = enemy.splitFamily;
  if (family) {
    family.alive -= 1;
    if (family.alive > 0) return true;
  }

  killedRaces[enemy.race] = (killedRaces[enemy.race] ?? 0) + 1;
  killedTiers[enemy.tier] = (killedTiers[enemy.tier] ?? 0) + 1;

  if (enemy.drop && Math.random() < enemy.drop.chance) {
    const { min, max } = enemy.drop;
    const quantity = Math.round(min + Math.random() * (max - min));
    pickups.push(
      createItemPickup(enemy.drop.itemId, quantity, { x: enemy.x, y: enemy.y }),
    );
  }
  return true;
}
