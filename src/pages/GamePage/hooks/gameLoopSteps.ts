// Passos do loop de atualização (60fps), um por responsabilidade. O
// useGameLoop só orquestra a ordem; cada passo recebe os refs/callbacks por
// `ctx` e os controles de "só avisa o React quando muda" por `throttles`.
import { regenAmount } from "../../../entities/combat/regeneration";
import { getPassiveBonuses } from "../../../entities/skills/passiveBonuses";
import type { GameLoopArgs } from "./gameLoopTypes";
import type { RefObject } from "react";
import type { EnemyRace } from "../../../data/maps/types";
import { updatePlayerMovement } from "../../../entities/player/playerMovement";
import { computeBaseStats } from "../../../entities/player/totalStats";
import { getDamageMultiplier } from "../../../entities/effects/activeEffects";
import { tickLightItem } from "../../../entities/items/lightStone";
import { rollCrit } from "../../../entities/combat/critRoll";
import { getKillWeapon, getStaffAttack, getStaffShotLook, staffRangePx } from "../../../entities/items/staff";
import {
  bowRangePx,
  getMagicArrowLook,
  magicArrowBaseDamage,
  type ArrowType,
  type BowAttackConfig,
} from "../../../entities/items/bow";
import type { DerivedPlayerStats } from "../../../entities/player/playerAttributes";
import { nextProjectileId } from "../../../entities/skills/projectile";
import { computeAmbientDarkness, computeGameTime } from "../../../entities/time/gameTime";
import { playPlayerDeath } from "../../../entities/audio/soundEngine";
import { getCurrentMap } from "../../../data/maps";
import { TILE_SIZE } from "../../../data/map";
import { findNearestPickup, tickPickups } from "../../../entities/items/world/itemPickup";
import { findNearestNpc } from "../../../entities/npc/npcInteraction";
import { findNearestChest } from "../../../entities/items/world/chest";
import { findNearestAvailableNode, getActiveYield } from "../../../entities/items/world/resourceNode";
import { updateHarvestChannel } from "../../../entities/items/world/harvestChannel";
import { updateSkillCast } from "../../../entities/skills/skillCast";
import { isInCombat } from "../../../entities/combat/combatState";
import { tickNucleo } from "../../../entities/items/nucleo";
import { getNucleoEffect } from "../../../entities/effects/nucleoEffect";
import { getEffectDefinition } from "../../../entities/effects/effectRegistry";
import { applyEffect, tickEffects } from "../../../entities/effects/activeEffects";
import { applyElementUse, syncOverloadEffects, tickMeters } from "../../../entities/effects/elementMeter";
import { nextDamageNumberId } from "../../../entities/combat/damageNumberId";

const PORTAL_COOLDOWN_FRAMES = 30; // ~0.5s — evita re-teleportar no mesmo frame/instante

export type LoopThrottles = {
  portalCooldownRef: RefObject<number>;
  lastNucleoSyncAtRef: RefObject<number>;
  lastLightSyncAtRef: RefObject<number>;
  nucleoActiveRef: RefObject<boolean>;
  debugEffectLastAtRef: RefObject<number>;
  lastEffectsSyncAtRef: RefObject<number>;
  lastMetersSyncAtRef: RefObject<number>;
  // Estado das passivas do player vindas dos monstros (parte 10) — vive aqui
  // porque é por partida, não vai pro save.
  passiveStateRef: RefObject<PlayerPassiveState>;
  lastNearbyPickupIdRef: RefObject<number | null>;
  lastNearNpcIdRef: RefObject<string | null>;
  lastNearNodeIdRef: RefObject<string | null>;
  lastNearChestPosRef: RefObject<string | null>;
};

// Estado das passivas Divisão e Reconstrução do player (parte 10).
//  - splitArmed: a Divisão pode disparar de novo (rearma fora de combate com a vida acima do limite)
//  - reviveUsed: a Reconstrução desta vida já foi gasta (reabilita numa morte de verdade)
//  - reconstructingMs: > 0 = "morto" esperando, imóvel e invulnerável
export type PlayerPassiveState = {
  splitArmed: boolean;
  reviveUsed: boolean;
  reconstructingMs: number;
};

export function createPlayerPassiveState(): PlayerPassiveState {
  return { splitArmed: true, reviveUsed: false, reconstructingMs: 0 };
}

const passivePopup = (
  ctx: GameLoopArgs,
  text: string,
  color: string,
  dy: number,
) =>
  ctx.damageNumbersRef.current.push({
    id: nextDamageNumberId(),
    x: ctx.posRef.current.x,
    y: ctx.posRef.current.y - dy,
    value: 0,
    timer: 60,
    maxTimer: 60,
    isCrit: false,
    taken: true,
    text,
    color,
  });

// Passivas do PLAYER vindas dos monstros (parte 10 — ver skills/passiva/):
// Regeneração (cura 2%/s, pausa se queimar), Divisão (a 50% de vida entra o
// efeito Dividido, uma vez por combate) e a ESPERA da Reconstrução (imóvel e
// invulnerável até levantar). A Astúcia mora no enemyAI (esquiva do golpe) e o
// disparo da Reconstrução em tickChannelsPortalAndDeath. 1x por frame, logo
// depois de tickPlayerStatus.
export function tickPlayerPassives(
  ctx: GameLoopArgs,
  throttles: LoopThrottles,
  { timestamp, dtMs, stats }: {
    timestamp: number;
    dtMs: number;
    stats: ReturnType<typeof computeBaseStats>;
  },
) {
  const { skillsRef, hudRef, effectsRef, onEffectsSync, keysRef, combatRef } = ctx;
  const state = throttles.passiveStateRef.current;
  const hud = hudRef.current;

  // Reconstrução em andamento: o corpo se refaz — sem agir, sem morrer.
  if (state.reconstructingMs > 0) {
    state.reconstructingMs -= dtMs;
    for (const key of Object.keys(keysRef.current)) keysRef.current[key] = false;
    hud.hp = 1;
    if (state.reconstructingMs <= 0) {
      state.reconstructingMs = 0;
      const bonus = getPassiveBonuses(skillsRef.current);
      hud.hp = Math.max(1, Math.round(stats.hpMax * (bonus.reviveHpFraction || 0.25)));
      passivePopup(ctx, "Reconstruído!", "#e2e8f0", 36);
    }
    return;
  }

  const bonus = getPassiveBonuses(skillsRef.current);

  // Regeneração: 2% da vida máxima por segundo; pausa enquanto queima.
  if (bonus.regenPctPerSecond > 0 && hud.hp > 0 && hud.hp < stats.hpMax) {
    const burning = effectsRef.current.some((e) => e.effectId === "queimadura");
    if (!burning) {
      hud.hp = Math.min(
        stats.hpMax,
        hud.hp + regenAmount(stats.hpMax, bonus.regenPctPerSecond, dtMs),
      );
    }
  }

  // Divisão: ao cair no limite entra o efeito Dividido; rearma fora de combate
  // com a vida de volta acima do limite.
  if (bonus.splitBelowHpFraction > 0) {
    const limit = stats.hpMax * bonus.splitBelowHpFraction;
    if (state.splitArmed && hud.hp > 0 && hud.hp <= limit) {
      state.splitArmed = false;
      const applied = applyEffect(effectsRef.current, "dividido");
      effectsRef.current = applied.effects;
      onEffectsSync(applied.effects);
      passivePopup(ctx, "Dividido!", "#86efac", 36);
    } else if (
      !state.splitArmed &&
      hud.hp > limit &&
      !isInCombat(combatRef.current, timestamp)
    ) {
      state.splitArmed = true;
    }
  }
}

export function tickPlayerStatus(
  ctx: GameLoopArgs,
  throttles: LoopThrottles,
  { timestamp, dtMs, stats }: {
    timestamp: number;
    dtMs: number;
    stats: ReturnType<typeof computeBaseStats>;
  },
) {
  const {
    posRef,
    keysRef,
    hudRef,
    damageNumbersRef,
    pickupsRef,
    totalPlayedMsRef,
    equipmentRef,
    combatRef,
    effectsRef,
    onEffectsSync,
    elementMetersRef,
    onMetersSync,
    onNucleoChargeSync,
    onNucleoActiveSync,
    onLightBurned,
    onNucleoBreak,
  } = ctx;
  const {
    lastNucleoSyncAtRef,
    lastLightSyncAtRef,
    nucleoActiveRef,
    debugEffectLastAtRef,
    lastEffectsSyncAtRef,
    lastMetersSyncAtRef,
  } = throttles;

  const inCombat = isInCombat(combatRef.current, timestamp);
  // Drops no chão (todos os mapas) gastam o cronômetro e somem quando
  // acaba (30 min de jogo) — ver entities/items/world/itemPickup.ts.
  pickupsRef.current = tickPickups(pickupsRef.current, dtMs);

  const nucleoTick = tickNucleo(
    equipmentRef.current.nucleo,
    inCombat,
    dtMs,
    stats.hpMax,
  );
  equipmentRef.current = {
    ...equipmentRef.current,
    nucleo: nucleoTick.nextSlot,
  };

  if (nucleoTick.hpDelta > 0) {
    hudRef.current.hp = Math.min(
      stats.hpMax,
      hudRef.current.hp + nucleoTick.hpDelta,
    );
  }

  // Efeito do núcleo no anel: avisa a UI só quando liga/desliga. Ao
  // LIGAR, o nome sobe na tela (mesmo feedback dos efeitos negativos,
  // só que verde).
  const nucleoActive =
    inCombat && (nucleoTick.furia !== null || nucleoTick.hpDelta > 0);
  if (nucleoActive !== nucleoActiveRef.current) {
    nucleoActiveRef.current = nucleoActive;
    onNucleoActiveSync(nucleoActive);
    if (nucleoActive) {
      const nucleoEffect = getNucleoEffect(
        equipmentRef.current.nucleo,
        true,
      );
      const def = nucleoEffect
        ? getEffectDefinition(nucleoEffect.effectId)
        : undefined;
      if (def) {
        damageNumbersRef.current.push({
          id: nextDamageNumberId(),
          x: posRef.current.x,
          y: posRef.current.y - 30,
          value: 0,
          timer: 60,
          maxTimer: 60,
          isCrit: false,
          taken: true,
          text: `${def.name}!`,
          color: "#4ade80",
        });
      }
    }
  }
  if (nucleoTick.brokeRaceId) {
    onNucleoBreak(nucleoTick.brokeRaceId);
    onNucleoChargeSync(equipmentRef.current); // quebra é rara e importante — sincroniza na hora, sem esperar o throttle
  } else if (timestamp - lastNucleoSyncAtRef.current > 500) {
    lastNucleoSyncAtRef.current = timestamp;
    onNucleoChargeSync(equipmentRef.current);
  }

  // Luz que se gasta (pedra luminosa na mão esquerda): só queima com o
  // mapa ESCURO (caverna sempre; ar livre à noite). Cada unidade que
  // esgota vira "pedra sem brilho" (onLightBurned) e o estado é
  // sincronizado com a UI pelo mesmo caminho do núcleo (na hora ao
  // apagar, senão a cada 500ms).
  const mapIsDark =
    computeAmbientDarkness(
      computeGameTime(totalPlayedMsRef.current),
      getCurrentMap().indoor ?? false,
    ) > 0;
  const lightTick = tickLightItem(
    equipmentRef.current.handLeft,
    mapIsDark,
    dtMs,
  );
  if (lightTick.nextSlot !== equipmentRef.current.handLeft) {
    equipmentRef.current = {
      ...equipmentRef.current,
      handLeft: lightTick.nextSlot,
    };
    if (lightTick.burned) {
      onLightBurned(lightTick.burned.itemId, lightTick.burned.count);
      onNucleoChargeSync(equipmentRef.current);
    } else if (timestamp - lastLightSyncAtRef.current > 500) {
      lastLightSyncAtRef.current = timestamp;
      onNucleoChargeSync(equipmentRef.current);
    }
  }

  // Efeitos de status (v0.6, parte 7) e medidores de elemento (parte 5).
  // Debug: tecla "j" simula USAR uma habilidade de FOGO (+25 no medidor de
  // Fogo e o efeito positivo Ímpeto); com 4 usos seguidos o medidor chega a
  // 100 e entra a Queimadura, que sai sozinha fora de combate quando o
  // medidor baixa de 50.
  if (
    keysRef.current["j"] &&
    timestamp - debugEffectLastAtRef.current > 800
  ) {
    debugEffectLastAtRef.current = timestamp;
    const used = applyElementUse(
      effectsRef.current,
      elementMetersRef.current,
      "fogo",
      25,
    );
    effectsRef.current = used.effects;
    elementMetersRef.current = used.meters;
    const popup = (text: string, color: string, dy: number) =>
      damageNumbersRef.current.push({
        id: nextDamageNumberId(),
        x: posRef.current.x,
        y: posRef.current.y - dy,
        value: 0,
        timer: 60,
        maxTimer: 60,
        isCrit: false,
        taken: true,
        text,
        color,
      });
    if (used.positiveName) popup(`${used.positiveName}!`, "#4ade80", 30);
    if (used.overloadName) popup(`${used.overloadName}!`, "#f87171", 46);
    onEffectsSync(effectsRef.current);
    onMetersSync(elementMetersRef.current);
    lastMetersSyncAtRef.current = timestamp;
  }

  // Medidores de elemento: decaimento só FORA de combate. Quando a
  // sobrecarga acaba (medidor abaixo de 50) o efeito negativo sai da lista;
  // a barra da UI é avisada na hora nessas mudanças e a cada 250 ms no resto.
  const meterTick = tickMeters(elementMetersRef.current, dtMs, inCombat);
  elementMetersRef.current = meterTick.meters;
  if (meterTick.changed) {
    const synced = syncOverloadEffects(effectsRef.current, meterTick.meters);
    if (synced !== effectsRef.current) {
      effectsRef.current = synced;
      onEffectsSync(synced);
    }
    lastMetersSyncAtRef.current = timestamp;
    onMetersSync(meterTick.meters);
  } else if (
    Object.keys(meterTick.meters).length > 0 &&
    timestamp - lastMetersSyncAtRef.current > 250
  ) {
    lastMetersSyncAtRef.current = timestamp;
    onMetersSync(meterTick.meters);
  }

  // ESP (v0.6) reduz o dano contínuo dos efeitos NEGATIVOS.
  const effectTick = tickEffects(
    effectsRef.current,
    dtMs,
    stats.effectMultiplier,
    stats.hpMax,
  );
  if (effectsRef.current.length > 0) {
    effectsRef.current = effectTick.effects;
    // Renovação: cura em % da vida máxima.
    if (effectTick.heal > 0) {
      hudRef.current.hp = Math.min(
        stats.hpMax,
        hudRef.current.hp + effectTick.heal,
      );
    }
    if (effectTick.damage > 0) {
      hudRef.current.hp = Math.max(
        0,
        hudRef.current.hp - effectTick.damage,
      );
    }
    if (
      effectTick.expired ||
      timestamp - lastEffectsSyncAtRef.current > 500
    ) {
      lastEffectsSyncAtRef.current = timestamp;
      onEffectsSync(effectsRef.current);
    }
  }

  return { furia: nucleoTick.furia };
}

export function spawnStaffShot(
  ctx: GameLoopArgs,
  { staffShot, staffAttack, stats, furia }: {
    staffShot: NonNullable<ReturnType<typeof updatePlayerMovement>["staffShot"]>;
    staffAttack: NonNullable<ReturnType<typeof getStaffAttack>>;
    stats: ReturnType<typeof computeBaseStats>;
    furia: ReturnType<typeof tickNucleo>["furia"];
  },
) {
  const {
    posRef,
    projectilesRef,
    effectsRef,
    activeElementRef,
  } = ctx;
  // Elemento escolhido (parte 14): troca só o visual do tiro.
  const look = getStaffShotLook(activeElementRef.current);

  const dirX =
    staffShot === "right" ? 1 : staffShot === "left" ? -1 : 0;
  const dirY = staffShot === "down" ? 1 : staffShot === "up" ? -1 : 0;
  const baseMagicDamage = Math.max(
    1,
    Math.round(
      // dano MÁGICO (INT × 1,5) + dano do cajado; o dano físico (FOR) não entra
      (stats.magicDamage + staffAttack.damage) *
        getDamageMultiplier(effectsRef.current) *
        (furia?.damageMultiplier ?? 1),
    ),
  );
  // O tiro também pode CRITAR (mesmos stats de crítico do player, já
  // com a passiva Crítico).
  const shot = rollCrit(baseMagicDamage, {
    chance: stats.critChance,
    multiplier: stats.critDamageMultiplier,
  });
  projectilesRef.current.push({
    id: nextProjectileId(),
    skillId: "cajado",
    x: posRef.current.x,
    y: posRef.current.y,
    dirX,
    dirY,
    speed: staffAttack.projectileSpeed,
    maxDistance: staffRangePx(staffAttack),
    traveledDistance: 0,
    damage: shot.damage,
    isCrit: shot.isCrit,
    color: look.color,
    spriteKey: look.spriteKey,
    impactSpriteKey: look.impactSpriteKey,
    owner: "player",
  });
        
}

// FLECHA do arco (parte 18): projétil FÍSICO do player. Dano = dano do jogador
// (FOR × 1,5) + dano do arco (18), que já vêm somados em `stats.damage`
// (applyCombatModifiers, com fúria e fraqueza), e pode critar (Precisão). Anda em
// linha reta na direção da mira, para no primeiro inimigo (alvo único, sem
// explosão) e empurra pelo knockback de FOR. Sem elemento: a flecha mágica, com
// elemento e mana, é a parte 19.
export function spawnBowShot(
  ctx: GameLoopArgs,
  {
    bowShot,
    bowAttack,
    stats,
    arrowType = "fisica",
    baseStats,
    furia = null,
  }: {
    bowShot: NonNullable<ReturnType<typeof updatePlayerMovement>["bowShot"]>;
    bowAttack: BowAttackConfig;
    stats: DerivedPlayerStats;
    // Parte 19: tipo de flecha. A MÁGICA usa o dano mágico (INT) dos stats BASE e
    // a fúria do núcleo, como o tiro do cajado (por isso baseStats e furia).
    arrowType?: ArrowType;
    baseStats?: DerivedPlayerStats;
    furia?: { damageMultiplier: number } | null;
  },
) {
  const { posRef, projectilesRef, effectsRef, activeElementRef } = ctx;
  const dirX = bowShot === "right" ? 1 : bowShot === "left" ? -1 : 0;
  const dirY = bowShot === "down" ? 1 : bowShot === "up" ? -1 : 0;

  if (arrowType === "magica") {
    // FLECHA MÁGICA (parte 19): (INT × 1,5 + 18 do arco) × 0,9 × fraqueza × fúria.
    // Sem knockback; só o sprite leva o elemento escolhido (sem efeito, sem
    // medidor — decisão dele para o ataque básico).
    const look = getMagicArrowLook(activeElementRef.current);
    const magicBase = Math.max(
      1,
      Math.round(
        magicArrowBaseDamage((baseStats ?? stats).magicDamage, bowAttack.damage) *
          getDamageMultiplier(effectsRef.current) *
          (furia?.damageMultiplier ?? 1),
      ),
    );
    const magicShot = rollCrit(magicBase, {
      chance: stats.critChance,
      multiplier: stats.critDamageMultiplier,
    });
    projectilesRef.current.push({
      id: nextProjectileId(),
      skillId: "arco",
      x: posRef.current.x,
      y: posRef.current.y,
      dirX,
      dirY,
      speed: bowAttack.projectileSpeed,
      maxDistance: bowRangePx(),
      traveledDistance: 0,
      damage: magicShot.damage,
      isCrit: magicShot.isCrit,
      color: look.color,
      spriteKey: look.spriteKey,
      impactSpriteKey: look.impactSpriteKey,
      owner: "player",
    });
    return;
  }

  const shot = rollCrit(Math.max(1, Math.round(stats.damage)), {
    chance: stats.critChance,
    multiplier: stats.critDamageMultiplier,
  });
  projectilesRef.current.push({
    id: nextProjectileId(),
    skillId: "arco",
    x: posRef.current.x,
    y: posRef.current.y,
    dirX,
    dirY,
    speed: bowAttack.projectileSpeed,
    maxDistance: bowRangePx(),
    traveledDistance: 0,
    damage: shot.damage,
    isCrit: shot.isCrit,
    knockback: stats.knockbackForce,
    color: bowAttack.color,
    spriteKey: bowAttack.spriteKey,
    impactSpriteKey: bowAttack.impactSpriteKey,
    owner: "player",
  });
}

export function reportKills(
  ctx: GameLoopArgs,
  killedRaces: Partial<Record<EnemyRace, number>>,
  killedTiers: Partial<Record<string, number>>,
) {
  const { equipmentRef, onEnemyKilled, onTierKilled } = ctx;
  // Progresso de missão de caça — só chama quando algo realmente morreu
  // (raro), nunca a 60fps à toa.
  for (const race in killedRaces) {
    const count = killedRaces[race as EnemyRace];
    if (count)
      onEnemyKilled(
        race as EnemyRace,
        count,
        getKillWeapon(equipmentRef.current.handRight?.itemId),
      );
  }
  // Livro de conquistas (v0.5) — igual ao loop acima, mas por tier.
  for (const tier in killedTiers) {
    const count = killedTiers[tier];
    if (count) onTierKilled(tier, count);
  }
}

export function trackNearbyThings(
  ctx: GameLoopArgs,
  throttles: LoopThrottles,
) {
  const {
    posRef,
    pickupsRef,
    resourceNodesRef,
    equippedToolIdRef,
    totalPlayedMsRef,
    onNearbyPickupChange,
    onNearNpcChange,
    onNearNodeChange,
    onNearChestChange,
  } = ctx;
  const {
    lastNearbyPickupIdRef,
    lastNearNpcIdRef,
    lastNearNodeIdRef,
    lastNearChestPosRef,
  } = throttles;

  // Item largado mais próximo do player, dentro do alcance de coleta
  // — só avisa o React (pra mostrar/esconder o botão "Coletar")
  // quando o id muda, não a cada frame.
  const nearestPickup = findNearestPickup(
    pickupsRef.current,
    posRef.current,
    getCurrentMap().id,
  );
  const nearestId = nearestPickup?.id ?? null;
  if (nearestId !== lastNearbyPickupIdRef.current) {
    lastNearbyPickupIdRef.current = nearestId;
    onNearbyPickupChange(nearestId);
  }

  // NPC mais próximo do player, dentro do alcance de interação
  // DELE (cada NPC pode ter um raio diferente) — mesmo padrão do
  // pickup: só avisa o React na borda de mudança, e null quando
  // ninguém está por perto (quem ouve decide o que fazer, ex:
  // abrir o CraftPanel sozinho).
  const nearestNpc = findNearestNpc(getCurrentMap().npcs, posRef.current);
  const nearestNpcId = nearestNpc?.id ?? null;
  if (nearestNpcId !== lastNearNpcIdRef.current) {
    lastNearNpcIdRef.current = nearestNpcId;
    onNearNpcChange(nearestNpc);
  }

  // Baú mais próximo do player, dentro do alcance de interação —
  // mesmo padrão do NPC acima (só avisa o React na borda de
  // mudança). Ver entities/items/world/chest.ts.
  const nearestChest = findNearestChest(
    getCurrentMap().chests,
    posRef.current,
  );
  const nearestChestPos = nearestChest
    ? `${nearestChest.tx}:${nearestChest.ty}`
    : null;
  if (nearestChestPos !== lastNearChestPosRef.current) {
    lastNearChestPosRef.current = nearestChestPos;
    onNearChestChange(nearestChest);
  }

  // Nó de recurso (pedra, macieira...) disponível mais próximo —
  // a lista é GLOBAL (todos os mapas, não só o atual — ver
  // resourceNode.ts), por isso passa getCurrentMapId() pra
  // filtrar. "Disponível" já considera ferramenta necessária (um
  // nó de picareta sem o player ter uma não conta).
  const nearestNode = findNearestAvailableNode(
    resourceNodesRef.current,
    getCurrentMap().id,
    posRef.current,
    totalPlayedMsRef.current,
    equippedToolIdRef.current,
  );
  const nearestNodeId = nearestNode?.id ?? null;
  if (nearestNodeId !== lastNearNodeIdRef.current) {
    lastNearNodeIdRef.current = nearestNodeId;
    // Resolve o rótulo do botão AQUI (dentro do loop, onde ler ref
    // é seguro) — não em GamePage/render, que é proibido ler ref
    // durante o render. GamePage só guarda o texto já pronto.
    const activeYield = nearestNode
      ? getActiveYield(
          nearestNode,
          totalPlayedMsRef.current,
          equippedToolIdRef.current,
        )
      : null;
    onNearNodeChange(
      nearestNode,
      activeYield?.yieldConfig.actionLabel ?? null,
    );
  }
}

export function tickChannelsPortalAndDeath(
  ctx: GameLoopArgs,
  throttles: LoopThrottles,
  dt: number,
) {
  const {
    posRef,
    hudRef,
    gameStateRef,
    harvestChannelRef,
    skillCastRef,
    onPortalEnter,
    onPlayerDeath,
    onHarvestChannelChange,
    onHarvestComplete,
    onSkillCastComplete,
  } = ctx;
  const {
    portalCooldownRef,
  } = throttles;

  // Canal de coleta em andamento — exige foco total: sair do lugar
  // (mesmo um pouco) ou tomar dano cancela sem entregar nada. Só
  // avisa o React na BORDA de início/fim (não a cada frame) — a
  // barra de progresso em si é desenhada direto do ref no canvas,
  // sem passar por React state (ver renderHarvestBar.ts).
  if (harvestChannelRef.current) {
    const result = updateHarvestChannel(
      harvestChannelRef.current,
      posRef.current,
      hudRef.current.hp,
      dt,
    );

    if (result === "complete") {
      const finished = harvestChannelRef.current;
      harvestChannelRef.current = null;
      onHarvestChannelChange(false);
      onHarvestComplete(finished);
    } else if (result === "cancelled") {
      harvestChannelRef.current = null;
      onHarvestChannelChange(false);
    }
  }

  // Preparação de habilidade do player em andamento — parado, sem
  // sair do lugar (ver skillCast.ts). Ao completar, GamePage dispara
  // a habilidade (revalidando tudo na hora de sair).
  if (skillCastRef.current) {
    const castResult = updateSkillCast(
      skillCastRef.current,
      posRef.current,
      dt,
    );
    if (castResult === "complete") {
      const finishedCast = skillCastRef.current;
      skillCastRef.current = null;
      onSkillCastComplete(finishedCast);
    } else if (castResult === "cancelled") {
      skillCastRef.current = null;
    }
  }

  if (portalCooldownRef.current > 0) {
    portalCooldownRef.current -= dt;
  } else {
    const playerTx = Math.floor(posRef.current.x / TILE_SIZE);
    const playerTy = Math.floor(posRef.current.y / TILE_SIZE);
    const portal = getCurrentMap().portals.find(
      // disabled = portal decorativo sem destino real (ver
      // data/maps/types.ts) — nunca deve teleportar, mesmo que o
      // player pise exatamente no tile dele.
      (p) => p.tx === playerTx && p.ty === playerTy && !p.disabled,
    );

    if (portal) {
      portalCooldownRef.current = PORTAL_COOLDOWN_FRAMES;
      onPortalEnter(portal);
    }
  }

  // Reconstrução (parte 10): se a passiva está equipada e ainda não foi usada
  // nesta vida, a morte vira uma ESPERA — vida 1, imóvel e invulnerável pelo
  // tempo dela (tickPlayerPassives) — e o player volta com parte da vida.
  const passiveState = throttles.passiveStateRef.current;
  if (passiveState.reconstructingMs > 0) {
    hudRef.current.hp = Math.max(1, hudRef.current.hp); // dano no meio da espera não mata
  } else if (hudRef.current.hp <= 0) {
    const bonus = getPassiveBonuses(ctx.skillsRef.current);
    if (bonus.reviveHpFraction > 0 && !passiveState.reviveUsed) {
      passiveState.reviveUsed = true;
      passiveState.reconstructingMs = bonus.reviveDelayMs || 3000;
      hudRef.current.hp = 1;
      passivePopup(ctx, "Reconstruindo...", "#e2e8f0", 36);
    } else {
      passiveState.reviveUsed = false; // morte de verdade: a próxima vida rearma
      gameStateRef.current = "dead";
      playPlayerDeath();
      onPlayerDeath();
    }
  }
}
