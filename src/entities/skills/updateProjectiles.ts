import { elementCycleMultiplier } from "../combat/elementCycle";
import { getEnemyElement } from "../enemies/raceConfigs";
import type { DamageNumber, HudState, Position } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import type { ItemPickup } from "../items/world/itemPickup";
import { nextDamageNumberId } from "../combat/damageNumberId";
import {
  ENEMY_BODY_RADIUS,
  hitEnemyWithSkill,
  type SkillHitContext,
} from "../combat/skillHit";
import { playHurt } from "../audio/soundEngine";
import { SKILL_XP_MAX_TARGETS } from "./skillProgression";
import { isSolid, pixelToTile } from "../../utils/collision";
import type { Projectile } from "./projectile";
import { spawnSkillEffect, type SkillEffectInstance } from "./skillEffects";

const DAMAGE_NUMBER_LIFETIME = 50;
// Projétil é um PONTO, não tem hitbox retangular de verdade ainda — esse
// raio é só uma margem de tolerância pra "encostou, contou". Vale pro
// projétil de MONSTRO acertando o PLAYER.
const PROJECTILE_HIT_RADIUS = 14;

// Projétil do PLAYER acertando MONSTRO: o alvo tem corpo, então o raio de
// acerto é o corpo do monstro (ENEMY_BODY_RADIUS, em combat/skillHit.ts,
// escala com o sizeScale do tier — o chefão é maior) + a "espessura" do
// projétil. Com o raio fixo de 14px acima o tiro só pegava num miolo de
// ~28px de um sprite de 64px, bem menos que o alcance de contato dos
// próprios monstros (46-72px) e que o ataque corpo a corpo do player
// (70px) — erro por pouco era comum.
const PROJECTILE_BODY_RADIUS = 8;

export type ProjectileUpdateResult = {
  projectiles: Projectile[];
  xpGained: number;
  killedRaces: Partial<Record<EnemyRace, number>>;
  killedTiers: Partial<Record<string, number>>;
  critHits: number; // acertos CRÍTICOS de projétil do player neste frame (gatilho de XP das passivas "crit")
  // Alvos atingidos neste frame por habilidade do player (id → alvos), com
  // teto de 3 por impacto — o XP da habilidade de longo alcance vem daqui,
  // quando o projétil ACERTA (parte 6). O tiro do cajado também aparece
  // (id "cajado"); quem consome ignora o que não é habilidade aprendida.
  skillHits: Record<string, number>;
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
  lifestealPct = 0, // Sombra ativa no player (combat/lifesteal.ts)
  applyPlayerEffect?: (effectId: string) => void, // efeito que projétil de MONSTRO aplica no player ao acertar (parte 9c)
  playerDefense = 0, // defesa (RES) do player: desconta do projétil de monstro, piso de 1 (parte 12)
): ProjectileUpdateResult {
  const killedRaces: Partial<Record<EnemyRace, number>> = {};
  const killedTiers: Partial<Record<string, number>> = {};

  if (projectiles.length === 0)
    return { projectiles, xpGained: 0, killedRaces, killedTiers, critHits: 0, skillHits: {} };

  const next: Projectile[] = [];
  let xpGained = 0;
  let critHits = 0;
  const skillHits: Record<string, number> = {};

  const hitCtx: SkillHitContext = {
    damageNumbers,
    hud,
    pickups,
    killedRaces,
    killedTiers,
    lifestealPct,
  };

  // Acerta os inimigos que o projétil `p` atinge ao impactar em (x, y):
  // sem explosão, só `primary` (quem ele tocou, ou ninguém se bateu na
  // parede); com `explosionRadiusPx`, TODOS os vivos na área (o corpo conta,
  // então a borda já acerta). Cada alvo é um acerto completo — defesa,
  // atordoamento e morte em hitEnemyWithSkill. O crítico foi rolado no
  // disparo e vale pra todos os alvos deste projétil.
  const impact = (
    p: Projectile,
    x: number,
    y: number,
    primary: Enemy | null,
  ) => {
    const targets = new Set<Enemy>();
    if (primary) targets.add(primary);
    if (p.explosionRadiusPx !== undefined) {
      for (const enemy of enemies) {
        if (enemy.hp <= 0) continue;
        const body = ENEMY_BODY_RADIUS * enemy.sizeScale;
        if (Math.hypot(enemy.x - x, enemy.y - y) - body <= p.explosionRadiusPx)
          targets.add(enemy);
      }
    }
    // XP da habilidade: alvos atingidos, no máximo 3 por impacto (doc).
    if (targets.size > 0)
      skillHits[p.skillId] =
        (skillHits[p.skillId] ?? 0) + Math.min(SKILL_XP_MAX_TARGETS, targets.size);
    for (const enemy of targets) {
      const isCrit = p.isCrit ?? false;
      if (isCrit) critHits++;
      // Ciclo de elementos (parte 16), por alvo: a explosão pode pegar
      // inimigos de elementos diferentes (slime de água e goblin de terra).
      const cycle = elementCycleMultiplier(p.element, getEnemyElement(enemy.race));
      xpGained += hitEnemyWithSkill(
        enemy,
        Math.round(p.damage * cycle),
        isCrit,
        hitCtx,
        p.stunMs,
      );
      // Empurrão da flecha (parte 18): na direção em que ela voava, igual ao
      // golpe corpo a corpo (que empurra pela força de FOR).
      if (p.knockback && enemy.hp > 0) {
        enemy.knockbackX = p.dirX * p.knockback;
        enemy.knockbackY = p.dirY * p.knockback;
      }
      // Osso Arremessado do player (parte 10): o inimigo atingido (e vivo) fica
      // cego — visão de perseguição reduzida, o mesmo efeito da Área de Trevas.
      if (p.blindEnemyMs && enemy.hp > 0) {
        enemy.blindedMs = p.blindEnemyMs;
        enemy.blindVisionMultiplier = 0.4;
        enemy.alertedMs = 0; // cego não localiza o player (a cegueira vence o alerta)
      }
    }
  };

  for (const p of projectiles) {
    const step = p.speed * dtScale;
    const nx = p.x + p.dirX * step;
    const ny = p.y + p.dirY * step;
    const traveled = p.traveledDistance + step;

    if (traveled >= p.maxDistance) continue; // alcance máximo — some quieto
    if (isSolid(pixelToTile(nx), pixelToTile(ny))) {
      // bateu na parede — explode onde estava (ainda no lado livre); se a
      // habilidade tem explosão, quem estiver na área leva o dano
      if (p.owner === "player" && p.explosionRadiusPx !== undefined)
        impact(p, p.x, p.y, null);
      spawnSkillEffect(skillEffects, p.impactSpriteKey, p.x, p.y, 0);
      continue;
    }

    if (p.owner === "enemy") {
      const dx = playerPos.x - nx;
      const dy = playerPos.y - ny;
      if (dx * dx + dy * dy <= PROJECTILE_HIT_RADIUS * PROJECTILE_HIT_RADIUS) {
        // Defesa do player (uma só, vale pra físico e mágico) desconta o dano
        // do projétil de monstro, piso de 1, como no toque.
        const taken = Math.max(1, Math.round(p.damage - playerDefense));
        hud.hp = Math.max(0, hud.hp - taken);
        playHurt();
        damageNumbers.push({
          id: nextDamageNumberId(),
          x: playerPos.x + (Math.random() * 10 - 5),
          y: playerPos.y - 20,
          value: taken,
          timer: DAMAGE_NUMBER_LIFETIME,
          maxTimer: DAMAGE_NUMBER_LIFETIME,
          isCrit: p.isCrit ?? false,
          taken: true,
        });
        if (p.appliesPlayerEffect) applyPlayerEffect?.(p.appliesPlayerEffect);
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
      impact(p, nx, ny, hit);
      spawnSkillEffect(skillEffects, p.impactSpriteKey, nx, ny, 0);
      continue; // acertou — o projétil acaba aqui
    }

    next.push({ ...p, x: nx, y: ny, traveledDistance: traveled });
  }

  return { projectiles: next, xpGained, killedRaces, killedTiers, critHits, skillHits };
}
