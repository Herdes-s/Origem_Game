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
  getDamageMultiplier,
} from "../effects/activeEffects";
import { NO_CRIT, rollCrit, type CritStats } from "../combat/critRoll";
import { TILE_SIZE } from "../../data/map";
import { getSkillDefinition } from "./skillRegistry";
import {
  getSkillPowerMultiplier,
  isWrongClassForSkill,
} from "./getSkillPowerMultiplier";
import { castSkill } from "./castSkill";
import { METER_COLOR } from "../effects/elementMeter";
import { ELEMENT_CONFLICT_MULTIPLIER } from "../combat/elementCycle";
import { MAGIC_ARROW_DAMAGE_FACTOR, type ArrowType } from "../items/bow";
import {
  DEFAULT_LIGHT_AXIS,
  LIGHT_AXIS_MIN_TO_USE,
  axisAffinity,
  axisDamageMultiplier,
  canUseAxisElement,
  isAxisElement,
  type AxisElement,
} from "../affinity/lightAxis";
import {
  elementDamageMultiplier,
  elementMeterMultiplier,
  type PlayerElement,
} from "../affinity/affinity";
import { DIRECTION_VECTORS } from "../combat/directionVector";
import { wouldCollide } from "../../utils/collision";
import { PX_PER_METER } from "../items/weaponStats";
import { nextProjectileId, type Projectile } from "./projectile";
import { spawnSkillEffect, type SkillEffectInstance } from "./skillEffects";
import type { SkillDefinition, SkillElement } from "./skillTypes";
import { nextZoneId, type SkillZone } from "./skillZone";
import { getLifestealPct } from "../effects/activeEffects";
import {
  SKILL_XP_MAX_TARGETS,
  getEffectiveCooldownMs,
  getEffectiveManaCost,
  getSkillLevelBonuses,
} from "./skillProgression";
import { nextDamageNumberId } from "../combat/damageNumberId";

export type ActivateSkillResult = {
  // false = bloqueada (não aprendida, nível insuficiente, em cooldown,
  // categoria de arma errada, ou curto alcance sem alvo por perto) —
  // nada aconteceu, cooldown NÃO é gasto.
  fired: boolean;
  xpGained: number; // XP de PERSONAGEM (matou um inimigo na hora — só curto alcance)
  // Quantos alvos contam pro XP da habilidade (v0.6, parte 6): o golpe de
  // CURTO alcance acerta na hora, então devolve min(3, alvos atingidos); o
  // projétil de longo alcance devolve 0 aqui e o XP vem quando ele ACERTA
  // (updateProjectiles.ts → skillHits). Quem chama dá SKILL_XP_PER_USE por
  // alvo. Doc: cada uso que acerta dá XP, área conta no máximo 3 alvos.
  skillXpTargets: number;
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
  // Uso de elemento (v0.6, parte 5) — preenchido quando a habilidade tem
  // elemento e ganho de medidor: quem chama aplica o efeito positivo do
  // elemento e soma `meterGain` ao medidor (applyElementUse em
  // effects/elementMeter.ts). null = habilidade sem elemento.
  // `meterGain` já vem com a redução por afinidade e `strength` (0 a 1) é a força
  // do efeito positivo (parte 14b; 1 = cheia, o caso das habilidades de elemento fixo).
  elementUse: { element: SkillElement; meterGain: number; strength: number } | null;
  // Exaustão (parte 7): quanto somar ao medidor de Exaustão (0 = nada). Quem
  // chama aplica com applyExhaustionUse (effects/elementMeter.ts).
  exhaustionGain: number;
  // Eixo Luz/Trevas (parte 17): o lado pra onde o USO desloca o eixo (5 pontos) —
  // preenchido só nas duas raras (usesLightAxis); quem chama atualiza o eixo.
  axisShift: AxisElement | null;
  // Recuo (parte 20b): ms a tirar da recarga das flechas do arco (quem chama aplica
  // em bow.ts, skipBowReload). Ausente/0 = nada.
  reloadSkipMs?: number;
};

const NOT_FIRED: ActivateSkillResult = {
  fired: false,
  xpGained: 0,
  skillXpTargets: 0,
  killedRaces: {},
  killedTiers: {},
  critHits: 0,
  elementUse: null,
  exhaustionGain: 0,
  axisShift: null,
};

// Categoria da arma/ferramenta na mão direita AGORA — punho vazio conta
// como "impacto" (soco), ver WeaponCategory em itemTypes.ts. Usada pelo
// disparo (fireSkill) e pela checagem antes de começar a preparar.
export function resolveEquippedWeaponCategory(
  handRight: InventorySlot,
): WeaponCategory {
  const def = handRight ? getItemDefinition(handRight.itemId) : undefined;
  return def?.weaponCategory ?? "impacto";
}

export type UsableSkill = {
  def: SkillDefinition;
  powerMultiplier: number;
  wrongClass: boolean;
  manaCost: number;
  level: number; // nível da habilidade (bônus de dano/recarga/mana da parte 6)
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
  cooldowns: Record<string, number>,
  now: number,
  hud: HudState,
  damageNumbers: DamageNumber[],
  // Luz do eixo Luz/Trevas (parte 17, 0 a 100; padrão 50/50) — barra a habilidade
  // rara que está abaixo de 30% de afinidade.
  lightAxis: number = DEFAULT_LIGHT_AXIS,
  // Tipo de flecha em uso (parte 20) — só pesa pras habilidades "projetil": a build
  // FÍSICA não gasta mana (gera Exaustão), a MÁGICA gasta.
  archerArrow: ArrowType | null = null,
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
  // Nível da habilidade (parte 6): cada nível reduz a recarga e a mana e
  // aumenta o dano (skillProgression.ts). Nunca aprendida (não deveria
  // chegar aqui) vale nível 1.
  const level = skills.learned[skillId]?.level ?? 1;
  if (now - lastUsed < getEffectiveCooldownMs(def, level)) return null;

  // Eixo Luz/Trevas (parte 17): a rara só sai com 30% ou mais de afinidade com o
  // elemento dela. Nada é gasto; avisa na tela.
  if (def.usesLightAxis && isAxisElement(def.element)) {
    if (!canUseAxisElement(lightAxis, def.element)) {
      damageNumbers.push({
        id: nextDamageNumberId(),
        x: pos.x,
        y: pos.y - 30,
        value: 0,
        timer: 55,
        maxTimer: 55,
        isCrit: false,
        taken: true,
        text: `${def.element === "luz" ? "Luz" : "Trevas"} abaixo de ${LIGHT_AXIS_MIN_TO_USE}%!`,
        color: def.element === "luz" ? "#facc15" : "#a78bfa",
      });
      return null;
    }
  }

  // Mana (v0.6) — classe errada DOBRA o custo (como decidido). Sem mana
  // suficiente não faz nada e avisa na tela.
  const wrongClass = isWrongClassForSkill(classId, def);
  const physicalArcherBuild =
    def.category === "projetil" && archerArrow !== "magica";
  const manaCost = physicalArcherBuild
    ? 0
    : getEffectiveManaCost(def, level) * (wrongClass ? 2 : 1);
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

  return { def, powerMultiplier, wrongClass, manaCost, level };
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
  // Base do dano MÁGICO: dano mágico do jogador (INT × 1,5) + dano do cajado na
  // mão (0 sem cajado) — usada pelas habilidades de categoria "magia". A base
  // FÍSICA (damageBase, logo abaixo) é a das demais. Dois contadores separados,
  // ver combat/magicFormulas.ts.
  magicDamageBase: number,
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
  zones: SkillZone[], // zonas no chão (parte 8): habilidade com `zone` abre uma aqui em vez de soltar projétil
  hud: HudState,
  pickups: ItemPickup[],
  skillEffects: SkillEffectInstance[],
  crit: CritStats = NO_CRIT, // stats de crítico do player JÁ com as passivas (computeBaseStats)
  // Elemento que o jogador está usando (seletor, parte 14) e o quanto ele vale
  // (força e afinidade, parte 14b) — só conta pra habilidade com
  // `elementFollowsPlayer` (Bola Elemental, Corte, Perfuração, Impacto).
  playerElement: PlayerElement | null = null,
  lightAxis: number = DEFAULT_LIGHT_AXIS, // parte 17: Luz do eixo Luz/Trevas (0 a 100)
  // Tipo de flecha em uso (parte 20): a BUILD das habilidades "projetil".
  archerArrow: ArrowType = "fisica",
): ActivateSkillResult {
  const usable = checkSkillUsable(
    skillId,
    pos,
    skills,
    classId,
    classLevel,
    equippedWeaponCategory,
    cooldowns,
    now,
    hud,
    damageNumbers,
    lightAxis,
    archerArrow,
  );
  if (!usable) return NOT_FIRED;
  const { def, powerMultiplier, manaCost, level } = usable;
  const spendMana = () => {
    hud.mana = Math.max(0, hud.mana - manaCost);
  };

  // Elemento do JOGADOR (parte 14): habilidade comum com `elementFollowsPlayer`
  // usa o elemento escolhido no seletor, e com ele o sprite, a cor, o efeito
  // positivo e o medidor. As demais (inclusive as raras) seguem com o elemento
  // fixo da definição. `effDef` é a definição JÁ resolvida pro elemento de agora.
  // Build do Arqueiro (parte 20): habilidade "projetil" com a flecha MÁGICA leva o
  // elemento do jogador, gasta mana e usa INT; com a FÍSICA gera Exaustão e não tem
  // elemento (nem sprite elemental).
  const archer = def.category === "projetil";
  const magicBuild = archer && archerArrow === "magica";
  const usesElement = !archer || magicBuild;
  let effDef: SkillDefinition = def;
  if (def.elementFollowsPlayer && playerElement && usesElement) {
    const sprites = def.elementSprites?.[playerElement.element];
    effDef = {
      ...def,
      element: playerElement.element,
      color: METER_COLOR[playerElement.element],
      spriteKey: sprites?.spriteKey ?? def.spriteKey,
      impactSpriteKey: sprites?.impactSpriteKey ?? def.impactSpriteKey,
    };
  }

  // Elemento (parte 5): USAR a habilidade soma `meterGain` ao medidor do
  // elemento e aplica o efeito positivo dele — não depende de acertar
  // ninguém (o longo alcance pode errar o alvo). Substitui o backfire por
  // nível baixo.
  // Habilidade que segue o jogador (parte 14b): a AFINIDADE entra aqui — o ganho
  // do medidor cai com ela (elementMeterMultiplier) e o efeito positivo e o dano
  // valem pela força do elemento (secundário mais fraco). Elemento fixo (raras,
  // Osso): tudo cheio, como antes.
  const followsPlayer =
    !!def.elementFollowsPlayer && playerElement !== null && usesElement;
  const elementUse =
    effDef.element && effDef.meterGain !== undefined
      ? {
          element: effDef.element,
          meterGain:
            effDef.meterGain *
            (followsPlayer && playerElement
              ? elementMeterMultiplier(playerElement.affinityPct)
              : 1),
          strength: followsPlayer && playerElement ? playerElement.force : 1,
        }
      : null;

  // Dois tipos de dano (v0.6): habilidade de MAGIA parte do dano mágico (INT),
  // as demais do físico (FOR). Cada um já inclui o dano da arma certa.
  // Eixo Luz/Trevas (parte 17): só as duas raras. `axisElement` também diz pra
  // onde o USO desloca o eixo (devolvido em axisShift).
  const axisElement: AxisElement | null =
    def.usesLightAxis && isAxisElement(def.element) ? def.element : null;
  const axisMultiplier = axisElement
    ? axisDamageMultiplier(axisAffinity(lightAxis, axisElement))
    : 1;
  // Arqueiro mágico: a fórmula do Mago com 10% a menos (o mesmo 0,9 da flecha mágica).
  const skillDamageBase =
    def.category === "magia"
      ? magicDamageBase
      : magicBuild
        ? magicDamageBase * MAGIC_ARROW_DAMAGE_FACTOR
        : damageBase;
  // Exaustão só na build FÍSICA do Arqueiro (a mágica gasta mana e sobe o medidor do elemento).
  const exhaustionGain = magicBuild ? 0 : (def.exhaustionGain ?? 0);
  // Fraqueza (e qualquer efeito com damageMultiplier) reduz o dano das
  // habilidades também, não só do ataque normal.
  // Habilidade nova: (jogador + arma) × %. Sem damagePercent (legada) cai no
  // dano fixo de sempre.
  const baseDamage =
    def.damagePercent !== undefined
      ? skillDamageBase * (def.damagePercent / 100)
      : def.damage;
  const poweredDamage = Math.round(
    baseDamage *
      getSkillLevelBonuses(def, level).damageMultiplier *
      powerMultiplier *
      getDamageMultiplier(effects) *
      (followsPlayer && playerElement
        ? elementDamageMultiplier(playerElement.force)
        : 1) *
      // Conflito de elementos (parte 16): equipamento de elemento oposto ao em
      // uso corta o dano da habilidade elementar pela metade.
      (followsPlayer && playerElement?.conflict
        ? ELEMENT_CONFLICT_MULTIPLIER
        : 1) *
      // Eixo Luz/Trevas (parte 17): ×1,0 com 50% de afinidade até ×1,3 com 100%.
      axisMultiplier,
  );

  // SALTO (parte 20b, Recuo): leva o player pra TRÁS (oposto à direção em que ele
  // olha) até `dashMeters` metros (6 m = 192 px), parando na primeira parede. Instantâneo: anda em
  // passos de 4 px checando a colisão. Sem espaço nenhum (parede logo atrás) a
  // habilidade NÃO sai e não gasta nada. Poeira na saída e na chegada.
  if (def.dashMeters) {
    const step = 4;
    const maxPx = def.dashMeters * PX_PER_METER;
    const back = DIRECTION_VECTORS[direction];
    const fromX = pos.x;
    const fromY = pos.y;
    let moved = 0;
    while (moved < maxPx) {
      // o último passo é encurtado: o salto nunca passa dos `dashMeters` metros
      const s = Math.min(step, maxPx - moved);
      const nx = pos.x - back.x * s;
      const ny = pos.y - back.y * s;
      if (wouldCollide(nx, ny)) break;
      pos.x = nx;
      pos.y = ny;
      moved += s;
    }
    if (moved < 8) {
      damageNumbers.push({
        id: nextDamageNumberId(),
        x: pos.x,
        y: pos.y - 30,
        value: 0,
        timer: 45,
        maxTimer: 45,
        isCrit: false,
        taken: true,
        text: "Sem espaço!",
        color: "#e2e8f0",
      });
      return NOT_FIRED;
    }
    spawnSkillEffect(skillEffects, effDef.spriteKey, fromX, fromY, 0);
    spawnSkillEffect(skillEffects, effDef.spriteKey, pos.x, pos.y, 0);
    cooldowns[skillId] = now;
    spendMana();
    return {
      fired: true,
      xpGained: 0,
      skillXpTargets: 1, // sem alvo: conta como 1 pro XP da habilidade
      killedRaces: {},
      killedTiers: {},
      critHits: 0,
      elementUse,
      exhaustionGain,
      axisShift: null,
      reloadSkipMs: def.reloadSkipMs ?? 0,
    };
  }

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
      { ...effDef, damage: poweredDamage },
      pos,
      facing,
      enemies,
      damageNumbers,
      hud,
      pickups,
      skillEffects,
      crit,
      getLifestealPct(effects), // Sombra: rouba vida do dano das habilidades também
    );
    if (!result.used) return NOT_FIRED; // nem o elemento é usado — a habilidade não saiu de verdade
    cooldowns[skillId] = now;
    spendMana();
    return {
      fired: true,
      xpGained: result.xpGained,
      skillXpTargets: Math.min(SKILL_XP_MAX_TARGETS, result.targets),
      killedRaces: result.killedRaces,
      killedTiers: result.killedTiers,
      critHits: result.critHits,
      elementUse,
      exhaustionGain,
      axisShift: axisElement,
    };
  }

  // ZONA no chão (parte 8, Área de Trevas): em vez de projétil, abre uma área
  // no ponto mirado (limitado ao alcance; sem mira, a 60% do alcance à frente).
  // O dano por tick já vai calculado (poder, INT, nível, efeitos; sem crítico).
  if (def.zone) {
    const rangePx = def.rangeDistance * TILE_SIZE;
    const aim = aimAt ?? {
      x: pos.x + DIRECTION_VECTORS[direction].x * rangePx * 0.6,
      y: pos.y + DIRECTION_VECTORS[direction].y * rangePx * 0.6,
    };
    const zdx = aim.x - pos.x;
    const zdy = aim.y - pos.y;
    const zdist = Math.hypot(zdx, zdy);
    const reach = zdist > rangePx ? rangePx / zdist : 1;
    const zoneX = pos.x + zdx * reach;
    const zoneY = pos.y + zdy * reach;
    zones.push({
      id: nextZoneId(),
      skillId: def.id,
      x: zoneX,
      y: zoneY,
      radiusPx: def.zone.radius * TILE_SIZE,
      durationMs: def.zone.durationMs,
      remainingMs: def.zone.durationMs,
      tickMs: def.zone.tickMs,
      tickTimerMs: 0,
      damage: poweredDamage,
      color: effDef.color,
      element: effDef.element, // parte 20b: cada tick entra no ciclo de elementos
      visionMultiplier: def.zone.visionMultiplier ?? 1,
      xpGiven: false,
      // A escuridão é LANÇADA: o orbe voa do player até o ponto (distância /
      // velocidade) e só então a zona abre. Sem orbe, abre na hora.
      originX: pos.x,
      originY: pos.y,
      delayMs: def.zone.orbSpriteKey
        ? Math.hypot(zoneX - pos.x, zoneY - pos.y) / (def.zone.orbSpeed ?? 0.5)
        : 0,
      totalDelayMs: def.zone.orbSpriteKey
        ? Math.hypot(zoneX - pos.x, zoneY - pos.y) / (def.zone.orbSpeed ?? 0.5)
        : 0,
      orbSpriteKey: def.zone.orbSpriteKey,
      landSpriteKey: effDef.spriteKey ?? "",
    });
    // Sem orbe o clarão sai já; com orbe sai ao pousar (updateSkillZones).
    if (!def.zone.orbSpriteKey) spawnSkillEffect(skillEffects, effDef.spriteKey, zoneX, zoneY, 0);
    cooldowns[skillId] = now;
    spendMana();
    return {
      fired: true,
      xpGained: 0,
      skillXpTargets: 0, // o XP sai no 1º tick que acertar (skillZone.ts)
      killedRaces: {},
      killedTiers: {},
      critHits: 0,
      elementUse,
      exhaustionGain,
      axisShift: axisElement,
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
  // Tiro Certeiro (parte 20): crítico garantido (100% de chance, mesmo dano crítico).
  const shot = rollCrit(
    poweredDamage,
    def.guaranteedCrit ? { ...crit, chance: 1 } : crit,
  );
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
    element: effDef.element, // parte 16: o acerto entra no ciclo de elementos
    color: effDef.color,
    spriteKey: effDef.spriteKey,
    impactSpriteKey: effDef.impactSpriteKey,
    explosionRadiusPx:
      def.explosionRadius !== undefined
        ? def.explosionRadius * TILE_SIZE
        : undefined,
    stunMs: def.stunMs,
    blindEnemyMs: def.blindsEnemyMs,
    owner: "player",
  };
  projectiles.push(projectile);

  cooldowns[skillId] = now;
  spendMana();
  return {
    fired: true,
    xpGained: 0,
    skillXpTargets: 0, // o projétil ainda vai voar: o XP vem quando ele acertar (updateProjectiles.ts)
    killedRaces: {},
    killedTiers: {},
    critHits: 0,
    elementUse,
    exhaustionGain,
    axisShift: axisElement,
  };
}
