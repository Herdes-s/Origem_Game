import type { DamageNumber, HudState, Position } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import type { ItemPickup } from "../items/world/itemPickup";
import { NO_CRIT, rollCrit, type CritStats } from "../combat/critRoll";
import { elementCycleMultiplier } from "../combat/elementCycle";
import { getEnemyElement } from "../enemies/raceConfigs";
import {
  ENEMY_BODY_RADIUS,
  hitEnemyWithSkill,
  type SkillHitContext,
} from "../combat/skillHit";
import { TILE_SIZE } from "../../data/map";
import { tryDodge } from "../enemies/enemyPassives";
import { applyEnemyBleed } from "../combat/enemyBleed";
import { alertEnemyToPlayer } from "../enemies/enemyAggro";
import type { SkillDefinition } from "./skillTypes";
import { spawnSkillEffect, type SkillEffectInstance } from "./skillEffects";

export type SkillCastResult = {
  // false = não fez nada (sem alvo no alcance) — cooldown/requisito são
  // checados por fora, antes de chamar essa função (ver activateSkill.ts).
  used: boolean;
  xpGained: number;
  killedRaces: Partial<Record<EnemyRace, number>>;
  killedTiers: Partial<Record<string, number>>;
  critHits: number; // quantos acertos foram críticos (gatilho de XP das passivas com xpTrigger "crit")
  targets: number; // quantos inimigos o golpe atingiu (XP da habilidade, ver skillProgression.ts)
};

// Categorias de golpe FÍSICO direto (a Astúcia do Goblin esquiva destas).
const PHYSICAL_CATEGORIES: string[] = ["cortante", "penetrante", "impacto"];
const DEFAULT_ARC_DEGREES = 120;
const DEFAULT_LINE_WIDTH_TILES = 1;

// Quem o golpe de curto alcance atinge (v0.6, parte 3). Sem `areaShape`:
// só o inimigo vivo mais próximo dentro de `rangeDistance`, sem depender da
// direção (o de sempre). "arc"/"line": todos os inimigos vivos na forma, à
// frente de `facing` (vetor unitário — activateSkill já mira no inimigo mais
// próximo); o corpo do inimigo conta (ENEMY_BODY_RADIUS), então encostar na
// borda da forma já acerta.
function findTargets(
  skill: SkillDefinition,
  pos: Position,
  facing: { x: number; y: number },
  enemies: Enemy[],
): Enemy[] {
  const rangePx = skill.rangeDistance * TILE_SIZE;

  if (!skill.areaShape) {
    let nearest: Enemy | null = null;
    let nearestDistSq = rangePx * rangePx;
    for (const enemy of enemies) {
      if (enemy.hp <= 0) continue;
      const dx = enemy.x - pos.x;
      const dy = enemy.y - pos.y;
      const distSq = dx * dx + dy * dy;
      if (distSq <= nearestDistSq) {
        nearest = enemy;
        nearestDistSq = distSq;
      }
    }
    return nearest ? [nearest] : [];
  }

  const f = facing;
  const targets: Enemy[] = [];

  if (skill.areaShape === "arc") {
    const halfArc =
      (((skill.arcDegrees ?? DEFAULT_ARC_DEGREES) / 2) * Math.PI) / 180;
    for (const enemy of enemies) {
      if (enemy.hp <= 0) continue;
      const dx = enemy.x - pos.x;
      const dy = enemy.y - pos.y;
      const dist = Math.hypot(dx, dy);
      const body = ENEMY_BODY_RADIUS * enemy.sizeScale;
      if (dist - body > rangePx) continue;
      if (dist === 0) {
        targets.push(enemy); // em cima do player: dentro do arco
        continue;
      }
      const cos = Math.min(1, Math.max(-1, (dx * f.x + dy * f.y) / dist));
      if (Math.acos(cos) <= halfArc) targets.push(enemy);
    }
    return targets;
  }

  // "line"
  const halfWidthPx = ((skill.lineWidth ?? DEFAULT_LINE_WIDTH_TILES) * TILE_SIZE) / 2;
  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const dx = enemy.x - pos.x;
    const dy = enemy.y - pos.y;
    const along = dx * f.x + dy * f.y; // distância à frente
    const across = Math.abs(dx * -f.y + dy * f.x); // distância pro lado
    const body = ENEMY_BODY_RADIUS * enemy.sizeScale;
    if (along < 0 || along - body > rangePx) continue;
    if (across - body <= halfWidthPx) targets.push(enemy);
  }
  return targets;
}

// Motor de habilidade de CURTO alcance (v0.6) — resolve o golpe na hora.
// Cada alvo é um acerto completo (hitEnemyWithSkill em
// combat/skillHit.ts): rola crítico POR ALVO (stats do player, que já
// incluem a passiva Crítico), a DEFESA do inimigo reduz o dano (piso 1),
// atordoa se `skill.stunMs`, e a morte (drop/score/som/missão de caça)
// usa resolveEnemyKill — o MESMO caminho do ataque normal. Sem knockback,
// de propósito. Habilidade de LONGO alcance não passa por aqui — vira um
// projétil de verdade (ver activateSkill.ts + updateProjectiles.ts).
export function castSkill(
  skill: SkillDefinition,
  pos: Position,
  facing: { x: number; y: number }, // vetor unitário pra onde o golpe aponta (só arco/linha usam)
  enemies: Enemy[],
  damageNumbers: DamageNumber[],
  hud: HudState,
  pickups: ItemPickup[],
  skillEffects: SkillEffectInstance[],
  crit: CritStats = NO_CRIT,
  lifestealPct = 0, // Sombra ativa (combat/lifesteal.ts)
): SkillCastResult {
  const killedRaces: Partial<Record<EnemyRace, number>> = {};
  const killedTiers: Partial<Record<string, number>> = {};

  const targets = findTargets(skill, pos, facing, enemies);
  if (targets.length === 0)
    return { used: false, xpGained: 0, killedRaces, killedTiers, critHits: 0, targets: 0 };

  const ctx: SkillHitContext = {
    damageNumbers,
    hud,
    pickups,
    killedRaces,
    killedTiers,
    lifestealPct,
  };
  let xpGained = 0;
  let critHits = 0;

  // Golpe físico direto (cortante/penetrante/impacto): o alvo pode ESQUIVAR
  // (Astúcia do Goblin) — esquivou = sem dano, atordoamento nem XP.
  const physical = PHYSICAL_CATEGORIES.includes(skill.category);
  let hits = 0;

  for (const target of targets) {
    if (physical && tryDodge(target, damageNumbers)) {
      alertEnemyToPlayer(target); // esquivou, mas percebeu de onde veio o golpe
      continue;
    }
    hits++;
    // Golpes em SEQUÊNCIA (Combate do player, parte 10): `comboHits` golpes no
    // mesmo alvo, cada um com o próprio crítico e a própria defesa; o último
    // aplica o sangramento no inimigo. A esquiva (Astúcia) vale pra sequência
    // inteira, rolada uma vez.
    const comboHits = Math.max(1, skill.comboHits ?? 1);
    const baseAngle = Math.atan2(target.y - pos.y, target.x - pos.x);
    for (let i = 0; i < comboHits; i++) {
      if (target.hp <= 0) break; // morreu no meio da sequência
      // Ciclo de elementos (parte 16): o elemento do golpe contra o do alvo
      // (fixo por raça) — +30% se vence, −30% se perde. Sem elemento, ou Luz e
      // Trevas, vale 1.
      const cycle = elementCycleMultiplier(
        skill.element,
        getEnemyElement(target.race),
      );
      const { damage, isCrit } = rollCrit(Math.round(skill.damage * cycle), crit);
      if (isCrit) critHits++;
      xpGained += hitEnemyWithSkill(
        target,
        damage,
        isCrit,
        ctx,
        skill.stunMs,
        skill.pausesRegenMs,
      );

      // Efeito visual do golpe (corte/impacto/estocada) no alvo — só visual;
      // os da sequência saem levemente abertos em leque.
      spawnSkillEffect(
        skillEffects,
        skill.spriteKey,
        target.x + (i - (comboHits - 1) / 2) * 6,
        target.y - 8,
        baseAngle + (i - (comboHits - 1) / 2) * 0.5,
      );
    }
    if (skill.appliesEnemyBleedOnLastHit && target.hp > 0) {
      applyEnemyBleed(
        target,
        skill.appliesEnemyBleedOnLastHit.pctPerSecond,
        skill.appliesEnemyBleedOnLastHit.durationMs,
      );
    }
  }

  return {
    used: true,
    xpGained,
    killedRaces,
    killedTiers,
    critHits,
    targets: hits,
  };
}
