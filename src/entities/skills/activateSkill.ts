import type {
  DamageNumber,
  Direction,
  HudState,
  Position,
} from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import type { ItemPickup } from "../items/world/itemPickup";
import type { WeaponCategory } from "../items/itemTypes";
import type { InventorySlot } from "../items/itemTypes";
import { getItemDefinition } from "../items/itemRegistry";
import type { PlayerSkills } from "../player/playerSkills";
import { isSkillLearned } from "../player/playerSkills";
import type { ActiveEffect } from "../effects/effectTypes";
import {
  applyEffect,
  areActiveSkillsLocked,
  getDamageMultiplier,
} from "../effects/activeEffects";
import { NO_CRIT, rollCrit, type CritStats } from "../combat/critRoll";
import { ELEMENT_TO_EFFECT } from "../effects/elementEffects";
import { TILE_SIZE } from "../../data/map";
import { getSkillDefinition } from "./skillRegistry";
import {
  getSkillPowerMultiplier,
  isWrongClassForSkill,
} from "./getSkillPowerMultiplier";
import { castSkill } from "./castSkill";
import { DIRECTION_VECTORS } from "../combat/directionVector";
import { nextProjectileId, type Projectile } from "./projectile";
import type { SkillEffectInstance } from "./skillEffects";
import type { SkillDefinition } from "./skillTypes";
import { nextDamageNumberId } from "../combat/damageNumberId";

export type ActivateSkillResult = {
  // false = bloqueada (não aprendida, nível insuficiente, em cooldown,
  // categoria de arma errada, ou curto alcance sem alvo por perto) —
  // nada aconteceu, cooldown NÃO é gasto.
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
  // Críticos neste disparo (só curto alcance, que resolve na hora) — gatilho
  // de XP das passivas com xpTrigger "crit". O projétil de longo alcance
  // crita ao ACERTAR e conta em updateProjectiles.ts.
  critHits: number;
  // Backfire (v0.6, parte 9) — preenchido quando a habilidade tem
  // elemento, ainda está em nível baixo, E o sorteio deu ruim: é o novo
  // array de efeitos (já com o efeito aplicado) pra substituir
  // effectsRef.current; null = sem backfire nenhum dessa vez.
  newEffects: ActiveEffect[] | null;
};

const NOT_FIRED: ActivateSkillResult = {
  fired: false,
  xpGained: 0,
  skillXpGained: false,
  killedRaces: {},
  killedTiers: {},
  critHits: 0,
  newEffects: null,
};

// Backfire (v0.6, parte 9) — só rola enquanto a habilidade ainda está no
// nível 1 (não evoluiu nenhuma vez ainda); evoluir ela PARA de vez o
// risco. Números placeholder pra balancear testando.
const BACKFIRE_MAX_LEVEL = 1;
const BACKFIRE_CHANCE = 0.3;

// Categoria da arma/ferramenta na mão direita AGORA — punho vazio conta
// como "impacto" (soco), ver WeaponCategory em itemTypes.ts. Usada pelo
// disparo (fireSkill) e pela checagem antes de começar a preparar.
export function resolveEquippedWeaponCategory(
  handRight: InventorySlot,
): WeaponCategory {
  const def = handRight ? getItemDefinition(handRight.itemId) : undefined;
  return def?.weaponCategory ?? "impacto";
}

// Aviso na tela quando uma habilidade é recusada por estar travada por
// efeito (mesmo formato do "Sem mana!").
export function pushSkillsLockedMessage(
  pos: Position,
  damageNumbers: DamageNumber[],
) {
  damageNumbers.push({
    id: nextDamageNumberId(),
    x: pos.x,
    y: pos.y - 30,
    value: 0,
    timer: 45,
    maxTimer: 45,
    isCrit: false,
    taken: true,
    text: "Habilidades travadas!",
    color: "#ef4444",
  });
}

export type UsableSkill = {
  def: SkillDefinition;
  powerMultiplier: number;
  wrongClass: boolean;
  manaCost: number;
};

// Requisitos pra a habilidade poder SAIR agora (aprendida, nível,
// categoria de arma, classe, cooldown, mana) — null = não pode, nada
// acontece (a única "voz" é o aviso "Sem mana!" na tela). Compartilhada
// entre o disparo (activateSkill, abaixo) e o início da PREPARAÇÃO
// (GamePage → beginSkill), pra o player nem começar a carregar uma
// habilidade que não poderia sair. Não gasta nada.
export function checkSkillUsable(
  skillId: string,
  pos: Position,
  skills: PlayerSkills,
  classId: string,
  classLevel: number,
  equippedWeaponCategory: WeaponCategory,
  effects: ActiveEffect[],
  cooldowns: Record<string, number>,
  now: number,
  hud: HudState,
  damageNumbers: DamageNumber[],
): UsableSkill | null {
  const def = getSkillDefinition(skillId);
  if (!def) return null;
  if (!isSkillLearned(skills, skillId)) return null;
  if (classLevel < def.requiredLevel) return null;
  if (def.category !== "magia" && def.category !== equippedWeaponCategory)
    return null;

  // Poder da classe atual sobre essa habilidade (v0.6, parte 10) — null
  // = bloqueada de vez (hoje só Aventureiro + raridade não-comum).
  const powerMultiplier = getSkillPowerMultiplier(classId, def);
  if (powerMultiplier === null) return null;

  // Nunca usada = sem cooldown (com `?? 0` ela ficava bloqueada nos
  // primeiros segundos depois de abrir o jogo, enquanto now < cooldownMs).
  const lastUsed = cooldowns[skillId] ?? -Infinity;
  if (now - lastUsed < def.cooldownMs) return null;

  // Efeito negativo no nível máximo trava TODAS as habilidades ativas
  // (ver areActiveSkillsLocked). Checado aqui também (e não só ao tocar no
  // slot) porque uma preparação em andamento pode ter sido travada no
  // meio do caminho — na hora de sair, cai aqui e não gasta nada.
  if (areActiveSkillsLocked(effects)) {
    pushSkillsLockedMessage(pos, damageNumbers);
    return null;
  }

  // Mana (v0.6) — classe errada DOBRA o custo (como decidido). Sem mana
  // suficiente não faz nada e avisa na tela.
  const wrongClass = isWrongClassForSkill(classId, def);
  const manaCost = (def.manaCost ?? 0) * (wrongClass ? 2 : 1);
  if (hud.mana < manaCost) {
    damageNumbers.push({
      id: nextDamageNumberId(),
      x: pos.x,
      y: pos.y - 30,
      value: 0,
      timer: 45,
      maxTimer: 45,
      isCrit: false,
      taken: true,
      text: "Sem mana!",
      color: "#60a5fa",
    });
    return null;
  }

  return { def, powerMultiplier, wrongClass, manaCost };
}

// Ativa uma habilidade equipada (v0.6, partes 8-9) — chamada DIRETO pelo
// clique/toque (SkillBarHud ou o toque de mira no cenário), não pelo
// game loop: cooldown, aprendizado, nível e categoria de arma são
// checados aqui mesmo, na hora do evento. Muta `cooldowns` e
// `projectiles` diretamente (são os próprios objetos `.current` de uma
// ref) — mesmo espírito do resto do jogo.
//
// `aimAt`: null = curto alcance, dispara na direção ATUAL do player;
// preenchido (ponto do mundo) = longo alcance, mira pra lá. Cooldown só
// é gasto quando a habilidade REALMENTE sai — curto alcance sem nenhum
// inimigo por perto não gasta nada (mesma regra desde a parte 4); longo
// alcance sempre gasta ao confirmar o alvo, mesmo que erre.
//
// `equippedWeaponCategory`: categoria da arma/ferramenta na mão direita
// AGORA (punho vazio conta como "impacto" — resolvido por quem chama,
// ver GamePage/index.tsx). Habilidade "magia" ignora isso, nunca
// bloqueia por arma.
export function activateSkill(
  skillId: string,
  aimAt: Position | null,
  pos: Position,
  direction: Direction,
  skills: PlayerSkills,
  classId: string,
  classLevel: number,
  equippedWeaponCategory: WeaponCategory,
  effects: ActiveEffect[],
  magicDamageMultiplier: number, // INT — só escala habilidade de categoria "magia" (ver combat/magicFormulas.ts)
  // Dano do JOGADOR + dano da ARMA na mão (FOR × 1,5 + dano da arma, punhos
  // se vazia) — a base da fórmula do doc: dano da habilidade = base × % da
  // habilidade (SkillDefinition.damagePercent). Calculado por quem chama
  // (useSkillCasting.ts), com a mesma tabela do ataque normal.
  damageBase: number,
  cooldowns: Record<string, number>,
  now: number,
  enemies: Enemy[],
  damageNumbers: DamageNumber[],
  projectiles: Projectile[],
  hud: HudState,
  pickups: ItemPickup[],
  skillEffects: SkillEffectInstance[],
  crit: CritStats = NO_CRIT, // stats de crítico do player JÁ com as passivas (computeBaseStats)
  effectMultiplier: number = 1, // resistência do ESP: encurta a duração do efeito de backfire (stats.effectMultiplier)
): ActivateSkillResult {
  const usable = checkSkillUsable(
    skillId,
    pos,
    skills,
    classId,
    classLevel,
    equippedWeaponCategory,
    effects,
    cooldowns,
    now,
    hud,
    damageNumbers,
  );
  if (!usable) return NOT_FIRED;
  const { def, powerMultiplier, wrongClass, manaCost } = usable;
  const spendMana = () => {
    hud.mana = Math.max(0, hud.mana - manaCost);
  };

  // Backfire — calculado ANTES de disparar (não depende de acertar
  // ninguém), mesmo pro longo alcance que pode errar o alvo. Classe
  // errada DOBRA a chance, como decidido ("as duas penalidades somam").
  let newEffects: ActiveEffect[] | null = null;
  const skillLevel = skills.learned[skillId]?.level ?? 1;
  const backfireChance = BACKFIRE_CHANCE * (wrongClass ? 2 : 1);
  if (
    def.element &&
    skillLevel <= BACKFIRE_MAX_LEVEL &&
    Math.random() < backfireChance
  ) {
    const effectId = ELEMENT_TO_EFFECT[def.element];
    newEffects = applyEffect(effects, effectId, effectMultiplier).effects;
  }

  // INT (v0.6): dano de MAGIA escala com o atributo; física não.
  const intMultiplier = def.category === "magia" ? magicDamageMultiplier : 1;
  // Fraqueza (e qualquer efeito com damageMultiplier) reduz o dano das
  // habilidades também, não só do ataque normal.
  // Habilidade nova: (jogador + arma) × %. Sem damagePercent (legada) cai no
  // dano fixo de sempre.
  const baseDamage =
    def.damagePercent !== undefined
      ? damageBase * (def.damagePercent / 100)
      : def.damage;
  const poweredDamage = Math.round(
    baseDamage * powerMultiplier * intMultiplier * getDamageMultiplier(effects),
  );

  if (def.range === "curto") {
    // Arco e linha (areaShape) apontam pro inimigo MAIS PRÓXIMO no alcance —
    // mesmo critério do golpe de um alvo e do auto-alvo do ataque normal —,
    // e só sem ninguém no alcance caem na direção em que o player olha. Mira
    // livre (não só 4 lados), senão um inimigo na diagonal escaparia da
    // linha estreita.
    let facing = DIRECTION_VECTORS[direction];
    if (def.areaShape) {
      const rangePx = def.rangeDistance * TILE_SIZE;
      let nearestDistSq = rangePx * rangePx;
      for (const enemy of enemies) {
        if (enemy.hp <= 0) continue;
        const dx = enemy.x - pos.x;
        const dy = enemy.y - pos.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > 0 && distSq <= nearestDistSq) {
          nearestDistSq = distSq;
          const dist = Math.sqrt(distSq);
          facing = { x: dx / dist, y: dy / dist };
        }
      }
    }
    const result = castSkill(
      { ...def, damage: poweredDamage },
      pos,
      facing,
      enemies,
      damageNumbers,
      hud,
      pickups,
      skillEffects,
      crit,
    );
    if (!result.used) return NOT_FIRED; // nem o backfire acontece — a habilidade não saiu de verdade
    cooldowns[skillId] = now;
    spendMana();
    return {
      fired: true,
      xpGained: result.xpGained,
      skillXpGained: true,
      killedRaces: result.killedRaces,
      killedTiers: result.killedTiers,
      critHits: result.critHits,
      newEffects,
    };
  }

  const target = aimAt ?? {
    x: pos.x + DIRECTION_VECTORS[direction].x,
    y: pos.y + DIRECTION_VECTORS[direction].y,
  };
  const dx = target.x - pos.x;
  const dy = target.y - pos.y;
  const dist = Math.hypot(dx, dy) || 1;

  // Crítico rolado no DISPARO (o projétil carrega o dano já multiplicado e a
  // marca `isCrit` pro número/som do acerto).
  const shot = rollCrit(poweredDamage, crit);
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
    damage: shot.damage,
    isCrit: shot.isCrit,
    color: def.color,
    spriteKey: def.spriteKey,
    impactSpriteKey: def.impactSpriteKey,
    explosionRadiusPx:
      def.explosionRadius !== undefined
        ? def.explosionRadius * TILE_SIZE
        : undefined,
    stunMs: def.stunMs,
    owner: "player",
  };
  projectiles.push(projectile);

  cooldowns[skillId] = now;
  spendMana();
  return {
    fired: true,
    xpGained: 0,
    skillXpGained: true,
    killedRaces: {},
    killedTiers: {},
    critHits: 0,
    newEffects,
  };
}
