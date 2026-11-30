import type { DamageNumber, HudState } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import type { ItemPickup } from "../items/world/itemPickup";
import {
  ENEMY_BODY_RADIUS,
  hitEnemyWithSkill,
  type SkillHitContext,
} from "../combat/skillHit";
import { SKILL_XP_MAX_TARGETS } from "./skillProgression";
import type { SkillElement } from "./skillTypes";
import { elementCycleMultiplier } from "../combat/elementCycle";
import { getEnemyElement } from "../enemies/raceConfigs";
import { spawnSkillEffect, type SkillEffectInstance } from "./skillEffects";

// ZONA DE HABILIDADE (v0.6, parte 8 do sistema de combate) — área no chão
// que dá dano em INTERVALOS a quem estiver dentro (hoje só a Área de Trevas,
// ver SkillDefinition.zone). Vive em skillZonesRef (GamePage), é criada no
// disparo (activateSkill.ts), avançada a cada frame aqui, desenhada por
// renderSkillZones.ts e some ao fim da duração, ao trocar de mapa ou ao
// morrer. Não é projétil: não anda e não colide.
export type SkillZone = {
  id: number;
  skillId: string;
  x: number;
  y: number;
  radiusPx: number;
  durationMs: number;
  remainingMs: number;
  tickMs: number;
  tickTimerMs: number; // falta pro próximo tick; começa em 0 = o 1º tick é na hora
  damage: number; // dano de CADA tick, já com poder da classe, INT, nível e efeitos (sem crítico)
  color: string;
  // Elemento da habilidade que abriu a zona (parte 20b): cada tick entra no CICLO
  // de elementos contra o elemento do inimigo (ver combat/elementCycle.ts).
  element?: SkillElement;
  visionMultiplier: number; // multiplicador da visão dos inimigos dentro (0.4 = 40%)
  xpGiven: boolean; // o XP da habilidade sai UMA vez, no 1º tick que acerta alguém
  // LANÇAMENTO (parte 10): enquanto delayMs > 0 o orbe ainda está voando de
  // (originX, originY) até o centro — a zona não dá dano, não cega e o relógio
  // dela não anda. Quando zera, abre com o clarão `landSpriteKey`.
  originX: number;
  originY: number;
  delayMs: number;
  totalDelayMs: number;
  orbSpriteKey?: string;
  landSpriteKey: string;
};

let zoneId = 0;
export const nextZoneId = () => ++zoneId;

// Quanto a "cegueira" dos inimigos dura depois do último frame dentro da
// zona (ms) — evita piscar na borda e dá um respiro curto ao sair.
const BLIND_LINGER_MS = 400;

export type ZoneUpdateResult = {
  zones: SkillZone[];
  xpGained: number;
  killedRaces: Partial<Record<EnemyRace, number>>;
  killedTiers: Partial<Record<string, number>>;
  // Alvos atingidos por habilidade (id → alvos, teto 3 por tick que conta pro
  // XP) — mesmo formato do updateProjectiles.skillHits.
  skillHits: Record<string, number>;
};

// Avança todas as zonas `dtMs`: dá os ticks que venceram (cada tick é um
// acerto completo em cada inimigo vivo dentro: defesa, flash, morte e roubo
// de vida via hitEnemyWithSkill) e marca os inimigos dentro como cegos.
// `lifestealPct` = Sombra ativa no player (0 = nenhuma).
export function updateSkillZones(
  zones: SkillZone[],
  dtMs: number,
  enemies: Enemy[],
  damageNumbers: DamageNumber[],
  hud: HudState,
  pickups: ItemPickup[],
  lifestealPct: number,
  skillEffects: SkillEffectInstance[], // clarão ao a zona abrir
): ZoneUpdateResult {
  const killedRaces: Partial<Record<EnemyRace, number>> = {};
  const killedTiers: Partial<Record<string, number>> = {};
  const skillHits: Record<string, number> = {};
  if (zones.length === 0)
    return { zones, xpGained: 0, killedRaces, killedTiers, skillHits };

  const ctx: SkillHitContext = {
    damageNumbers,
    hud,
    pickups,
    killedRaces,
    killedTiers,
    lifestealPct,
  };
  let xpGained = 0;
  const next: SkillZone[] = [];

  for (const zone of zones) {
    // Orbe ainda voando: só conta o tempo de voo; ao pousar, o clarão.
    if (zone.delayMs > 0) {
      zone.delayMs -= dtMs;
      if (zone.delayMs <= 0) {
        zone.delayMs = 0;
        spawnSkillEffect(skillEffects, zone.landSpriteKey, zone.x, zone.y, 0);
      }
      next.push(zone);
      continue;
    }

    const inside = (enemy: Enemy) =>
      enemy.hp > 0 &&
      Math.hypot(enemy.x - zone.x, enemy.y - zone.y) -
        ENEMY_BODY_RADIUS * enemy.sizeScale <=
        zone.radiusPx;

    // Cegueira dos inimigos dentro (visão reduzida, ver enemyAI.ts).
    for (const enemy of enemies) {
      if (!inside(enemy)) continue;
      enemy.blindedMs = BLIND_LINGER_MS;
      enemy.blindVisionMultiplier = zone.visionMultiplier;
    }

    // Ticks primeiro, relógio depois: o 1º tick sai no PRIMEIRO frame da zona
    // e os seguintes de `tickMs` em `tickMs`, então 8000/1000 = exatamente 8
    // ticks (nunca 9 por causa do atraso de um frame).
    while (zone.tickTimerMs <= 0) {
      zone.tickTimerMs += zone.tickMs;
      let targets = 0;
      for (const enemy of enemies) {
        if (!inside(enemy)) continue;
        targets++;
        // tick de zona não alerta: os da zona estão cegos de qualquer jeito
        const cycle = elementCycleMultiplier(
          zone.element,
          getEnemyElement(enemy.race),
        );
        xpGained += hitEnemyWithSkill(
          enemy,
          Math.round(zone.damage * cycle),
          false,
          ctx,
          0,
          0,
          { noAlert: true },
        );
      }
      if (targets > 0 && !zone.xpGiven) {
        zone.xpGiven = true;
        skillHits[zone.skillId] =
          (skillHits[zone.skillId] ?? 0) + Math.min(SKILL_XP_MAX_TARGETS, targets);
      }
    }

    zone.tickTimerMs -= dtMs;
    zone.remainingMs -= dtMs;
    if (zone.remainingMs > 0) next.push(zone);
  }

  return { zones: next, xpGained, killedRaces, killedTiers, skillHits };
}
