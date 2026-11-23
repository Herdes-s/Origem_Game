import type { DamageNumber, HudState } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import type { ItemPickup } from "../items/world/itemPickup";
import { hitEnemyWithSkill, type SkillHitContext } from "./skillHit";

// SANGRAMENTO NO INIMIGO (v0.6, parte 10) — o Combate do PLAYER faz o último
// golpe deixar o alvo sangrando: perde % da vida MÁXIMA por segundo (1%) por 3
// s, IGNORANDO a defesa (como o sangramento que o goblin dá no player). Um tick
// por segundo, piso de 1. Reaplicar renova a duração (não acumula). A morte
// por sangramento passa pelo mesmo caminho de qualquer acerto (XP, drop, abate,
// pontuação). Só o INIMIGO que ainda está vivo recebe o sangramento.
const BLEED_TICK_MS = 1000;

export function applyEnemyBleed(
  enemy: Enemy,
  pctPerSecond: number,
  durationMs: number,
): void {
  if (enemy.hp <= 0) return;
  const wasBleeding = (enemy.bleedMs ?? 0) > 0;
  enemy.bleedMs = durationMs;
  enemy.bleedPctPerSecond = pctPerSecond;
  if (!wasBleeding) enemy.bleedTickMs = BLEED_TICK_MS;
}

export type BleedResult = {
  xpGained: number;
  killedRaces: Partial<Record<EnemyRace, number>>;
  killedTiers: Partial<Record<string, number>>;
};

export function updateEnemyBleeding(
  enemies: Enemy[],
  dtMs: number,
  damageNumbers: DamageNumber[],
  hud: HudState,
  pickups: ItemPickup[],
  lifestealPct: number,
): BleedResult {
  const killedRaces: Partial<Record<EnemyRace, number>> = {};
  const killedTiers: Partial<Record<string, number>> = {};
  let xpGained = 0;
  const ctx: SkillHitContext = {
    damageNumbers,
    hud,
    pickups,
    killedRaces,
    killedTiers,
    lifestealPct,
  };

  for (const enemy of enemies) {
    if (!enemy.bleedMs || enemy.bleedMs <= 0) continue;
    if (enemy.hp <= 0) {
      enemy.bleedMs = 0; // morreu por outro motivo: o sangramento acaba
      continue;
    }
    enemy.bleedMs -= dtMs;
    enemy.bleedTickMs = (enemy.bleedTickMs ?? BLEED_TICK_MS) - dtMs;
    while ((enemy.bleedTickMs ?? 0) <= 0 && enemy.hp > 0) {
      enemy.bleedTickMs = (enemy.bleedTickMs ?? 0) + BLEED_TICK_MS;
      const damage = Math.max(
        1,
        Math.round((enemy.hpMax * (enemy.bleedPctPerSecond ?? 1)) / 100),
      );
      xpGained += hitEnemyWithSkill(enemy, damage, false, ctx, 0, 0, {
        ignoreDefense: true,
        noAlert: true, // sangramento não revela onde o player está
      });
    }
  }
  return { xpGained, killedRaces, killedTiers };
}
