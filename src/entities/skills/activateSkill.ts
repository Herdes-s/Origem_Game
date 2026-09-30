import type { DamageNumber, Direction, HudState, Position } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import type { ItemPickup } from "../items/world/itemPickup";
import type { PlayerSkills } from "../player/playerSkills";
import { isSkillLearned } from "../player/playerSkills";
import { TILE_SIZE } from "../../data/map";
import { getSkillDefinition } from "./skillRegistry";
import { castSkill } from "./castSkill";
import { nextProjectileId, type Projectile } from "./projectile";

export type ActivateSkillResult = {
  // false = bloqueada (não aprendida, nível insuficiente, em cooldown,
  // ou curto alcance sem alvo por perto) — nada aconteceu, cooldown NÃO
  // é gasto.
  fired: boolean;
  xpGained: number; // XP de PERSONAGEM (matou um inimigo na hora — só curto alcance)
  skillXpGained: boolean; // se true, quem chamou dá SKILL_XP_PER_USE nela
  // Só preenchido no curto alcance (o golpe resolve na hora); longo
  // alcance sempre devolve vazio aqui — o projétil ainda está voando, a
  // morte (se acontecer) só se resolve depois, dentro de
  // updateProjectiles.ts, que devolve os próprios killedRaces/killedTiers
  // pro game loop processar.
  killedRaces: Partial<Record<EnemyRace, number>>;
  killedTiers: Partial<Record<string, number>>;
};

const NOT_FIRED: ActivateSkillResult = {
  fired: false,
  xpGained: 0,
  skillXpGained: false,
  killedRaces: {},
  killedTiers: {},
};

const DIRECTION_VECTORS: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

// Ativa uma habilidade equipada (v0.6, parte 8) — chamada DIRETO pelo
// clique/toque (SkillBarHud ou o toque de mira no cenário), não pelo
// game loop: cooldown, aprendizado e nível são checados aqui mesmo, na
// hora do evento, então não precisa ficar "escutando" tecla nenhuma a
// 60fps como as partes 4-6 faziam (ver useGameLoop.ts, esse polling
// sumiu). Muta `cooldowns` e `projectiles` diretamente (são os próprios
// objetos `.current` de uma ref) — mesmo espírito do resto do jogo.
//
// `aimAt`: null = curto alcance, dispara na direção ATUAL do player;
// preenchido (ponto do mundo) = longo alcance, mira pra lá. Cooldown só
// é gasto quando a habilidade REALMENTE sai — curto alcance sem
// nenhum inimigo por perto não gasta nada (mesma regra desde a parte 4);
// longo alcance sempre gasta ao confirmar o alvo, mesmo que erre (o
// projétil resolve sozinho o que acontece, no próximo frame).
export function activateSkill(
  skillId: string,
  aimAt: Position | null,
  pos: Position,
  direction: Direction,
  skills: PlayerSkills,
  playerLevel: number,
  cooldowns: Record<string, number>,
  now: number,
  enemies: Enemy[],
  damageNumbers: DamageNumber[],
  projectiles: Projectile[],
  hud: HudState,
  pickups: ItemPickup[],
): ActivateSkillResult {
  const def = getSkillDefinition(skillId);
  if (!def) return NOT_FIRED;
  if (!isSkillLearned(skills, skillId)) return NOT_FIRED;
  if (playerLevel < def.requiredLevel) return NOT_FIRED;

  const lastUsed = cooldowns[skillId] ?? 0;
  if (now - lastUsed < def.cooldownMs) return NOT_FIRED;

  if (def.range === "curto") {
    const result = castSkill(def, pos, enemies, damageNumbers, hud, pickups);
    if (!result.used) return NOT_FIRED;
    cooldowns[skillId] = now;
    return {
      fired: true,
      xpGained: result.xpGained,
      skillXpGained: true,
      killedRaces: result.killedRaces,
      killedTiers: result.killedTiers,
    };
  }

  const target = aimAt ?? {
    x: pos.x + DIRECTION_VECTORS[direction].x,
    y: pos.y + DIRECTION_VECTORS[direction].y,
  };
  const dx = target.x - pos.x;
  const dy = target.y - pos.y;
  const dist = Math.hypot(dx, dy) || 1;

  const projectile: Projectile = {
    id: nextProjectileId(),
    skillId: def.id,
    x: pos.x,
    y: pos.y,
    dirX: dx / dist,
    dirY: dy / dist,
    speed: def.projectileSpeed ?? 6,
    maxDistance: def.rangeDistance * TILE_SIZE,
    traveledDistance: 0,
    damage: def.damage,
    color: def.color,
  };
  projectiles.push(projectile);

  cooldowns[skillId] = now;
  return { fired: true, xpGained: 0, skillXpGained: true, killedRaces: {}, killedTiers: {} };
}
