import { useEffect, useRef } from "react";
import type {
  AttackState,
  DamageNumber,
  GameKeys,
  GameState,
  HudState,
  Position,
} from "../../../types/game";
import type { Enemy } from "../../../entities/enemies/enemyTypes";
import type { EnemyRace } from "../../../data/maps/types";
import { updatePlayerMovement } from "../../../entities/player/playerMovement";
import { updateEnemies } from "../../../entities/enemies/enemyAI";
import type { PlayerAttributes } from "../../../entities/player/playerAttributes";
import type { PlayerSkills } from "../../../entities/player/playerSkills";
import {
  computeBaseStats,
  applyCombatModifiers,
} from "../../../entities/player/totalStats";
import { getDamageMultiplier } from "../../../entities/effects/activeEffects";
import type { PassiveXpTrigger } from "../../../entities/skills/skillTypes";
import { tickLightItem } from "../../../entities/items/lightStone";
import { rollCrit } from "../../../entities/combat/critRoll";
import {
  getKillWeapon,
  getStaffAttack,
  staffRangePx,
  type KillWeapon,
} from "../../../entities/items/staff";
import { nextProjectileId } from "../../../entities/skills/projectile";
import {
  computeAmbientDarkness,
  computeGameTime,
} from "../../../entities/time/gameTime";
import {
  updateSpawnDens,
  type SpawnDen,
} from "../../../entities/enemies/spawnDen";
import { playPlayerDeath } from "../../../entities/audio/soundEngine";
import { getCurrentMap, type Portal } from "../../../data/maps";
import { TILE_SIZE } from "../../../data/map";
import {
  computeCarryCapacity,
  computeKnockbackMultiplier,
} from "../../../entities/items/weight";
import {
  findNearestPickup,
  tickPickups,
  type ItemPickup,
} from "../../../entities/items/world/itemPickup";
import { findNearestNpc } from "../../../entities/npc/npcInteraction";
import { findNearestChest } from "../../../entities/items/world/chest";
import type { ChestConfig } from "../../../data/maps/types";
import {
  findNearestAvailableNode,
  getActiveYield,
  type ResourceNodeState,
} from "../../../entities/items/world/resourceNode";
import {
  updateHarvestChannel,
  type HarvestChannel,
} from "../../../entities/items/world/harvestChannel";
import {
  updateSkillCast,
  type SkillCast,
} from "../../../entities/skills/skillCast";
import {
  recordEvent,
  type WorldEvents,
} from "../../../entities/world/worldEvents";
import type { NpcConfig } from "../../../data/maps";
import {
  computeDeltaScale,
  REFERENCE_FRAME_MS,
} from "../../../entities/combat/deltaTime";
import {
  isInCombat,
  type CombatState,
} from "../../../entities/combat/combatState";
import { tickNucleo } from "../../../entities/items/nucleo";
import { getNucleoEffect } from "../../../entities/effects/nucleoEffect";
import { getEffectDefinition } from "../../../entities/effects/effectRegistry";
import type { EquipmentState } from "../../../entities/items/equipmentTypes";
import type { PlayerProgress } from "../../../entities/player/playerProgress";
import type { ActiveEffect } from "../../../entities/effects/effectTypes";
import {
  applyEffect,
  tickEffects,
  getSpeedMultiplier,
} from "../../../entities/effects/activeEffects";
import { nextDamageNumberId } from "../../../entities/combat/damageNumberId";
import { updateProjectiles } from "../../../entities/skills/updateProjectiles";
import {
  tickSkillEffects,
  type SkillEffectInstance,
} from "../../../entities/skills/skillEffects";
import type { Projectile } from "../../../entities/skills/projectile";

const PORTAL_COOLDOWN_FRAMES = 30; // ~0.5s — evita re-teleportar no mesmo frame/instante

type Args = {
  posRef: React.RefObject<Position>;
  keysRef: React.RefObject<GameKeys>;
  attackRef: React.RefObject<AttackState>;
  enemiesRef: React.RefObject<Enemy[]>;
  directionRef: React.RefObject<string>;
  hudRef: React.RefObject<HudState>;
  damageNumbersRef: React.RefObject<DamageNumber[]>;
  gameStateRef: React.RefObject<GameState>;
  // true = o aviso "gire o aparelho" está na tela (ver useRotatePause.ts):
  // o loop segue contando o tempo mas NÃO avança nada do jogo.
  pausedRef: React.RefObject<boolean>;
  attributesRef: React.RefObject<PlayerAttributes>;
  // Habilidades equipadas — o loop lê só pra somar o bônus das PASSIVAS
  // nos stats (ver entities/skills/passiveBonuses.ts).
  skillsRef: React.RefObject<PlayerSkills>;
  densRef: React.RefObject<SpawnDen[]>;
  pickupsRef: React.RefObject<ItemPickup[]>;
  resourceNodesRef: React.RefObject<ResourceNodeState[]>;
  harvestChannelRef: React.RefObject<HarvestChannel | null>;
  // Preparação (telegraph) de habilidade do player em andamento — ver
  // entities/skills/skillCast.ts. O loop só avança o relógio e avisa quando
  // chega ao fim (onSkillCastComplete); a barra/anel é desenhada do ref.
  skillCastRef: React.RefObject<SkillCast | null>;
  // Só o itemId da ferramenta EQUIPADA na mão direita (ou null) — desde
  // a v0.5, cortar/minerar depende de estar equipada, não só de possuir
  // no inventário (ver entities/items/equipmentTypes.ts).
  equippedToolIdRef: React.RefObject<string | null>;
  totalPlayedMsRef: React.RefObject<number>;
  worldEventsRef: React.RefObject<WorldEvents>;
  // Sistema de núcleos de chefão (v0.5) — ver entities/items/nucleo.ts.
  // equipmentRef é mutado DIRETO aqui a cada frame (não passa por
  // setEquipment, senão seria um re-render a 60fps) — onNucleoChargeSync
  // sincroniza pro state do React só de vez em quando (throttle), pra UI
  // acompanhar sem virar gargalo. onNucleoBreak dispara só no frame exato
  // em que a carga zera.
  equipmentRef: React.RefObject<EquipmentState>;
  combatRef: React.RefObject<CombatState>;
  progressRef: React.RefObject<PlayerProgress>;
  // Projéteis de habilidade de longo alcance ativos (v0.6, parte 8) —
  // mutados aqui a cada frame (movimento + colisão, ver
  // updateProjectiles.ts). O DISPARO em si (criar um projétil novo)
  // acontece fora do loop, direto no toque (ver activateSkill.ts).
  projectilesRef: React.RefObject<Projectile[]>;
  // Efeitos visuais de habilidade corpo a corpo (v0.6, ver skillEffects.ts):
  // spawnados no disparo (player: activateSkill.ts / monstro:
  // enemySkillAI.ts), aqui só avançam o relógio e somem ao terminar.
  skillEffectsRef: React.RefObject<SkillEffectInstance[]>;
  // Efeitos de status ativos no player (v0.6, parte 7). Mutado direto
  // pelo loop (mesmo padrão do núcleo); a UI (anel) só é avisada via
  // onEffectsSync quando muda (aplicou/expirou) e de vez em quando pra
  // atualizar a duração restante.
  effectsRef: React.RefObject<ActiveEffect[]>;
  onEffectsSync: (effects: ActiveEffect[]) => void;
  onNucleoChargeSync: (equipment: EquipmentState) => void;
  // O núcleo "ligou/desligou" (em combate = ativo). Só chamada quando MUDA
  // — o anel de efeitos usa pra mostrar o efeito do núcleo aceso ou
  // pausado (ver entities/effects/nucleoEffect.ts).
  onNucleoActiveSync: (active: boolean) => void;
  // Evento que dá XP às passivas (crítico acertado / dano recebido) — ver
  // entities/skills/passiveXp.ts. O de abate vem por onEnemyKilled.
  onPassiveTrigger: (trigger: PassiveXpTrigger, count: number) => void;
  // Unidades de item de luz (pedra luminosa) que apagaram neste frame e
  // viraram `itemId` (pedra sem brilho) — ver entities/items/lightStone.ts.
  onLightBurned: (itemId: string, count: number) => void;
  onNucleoBreak: (raceId: string) => void;
  onXpGained: (amount: number) => void;
  // `weapon` = o que estava na mão quando morreu (missões de troca de classe).
  onEnemyKilled: (race: EnemyRace, count: number, weapon: KillWeapon) => void;
  // Igual a onEnemyKilled, mas por TIER — só usado pelo livro de
  // conquistas (v0.5) pra registrar a variante certa (ver
  // entities/discoveries/discoveries.ts).
  onTierKilled: (tier: string, count: number) => void;
  onPortalEnter: (portal: Portal) => void;
  onPlayerDeath: () => void;
  onNearbyPickupChange: (pickupId: number | null) => void;
  onNearNpcChange: (npc: NpcConfig | null) => void;
  onNearNodeChange: (
    node: ResourceNodeState | null,
    actionLabel: string | null,
  ) => void;
  onNearChestChange: (chest: ChestConfig | null) => void;
  onHarvestChannelChange: (active: boolean) => void;
  onHarvestComplete: (channel: HarvestChannel) => void;
  onSkillCastComplete: (cast: SkillCast) => void;
};

// Loop principal de atualização (não é o de desenho, esse fica no
// ScreenGame): movimento do player, IA dos inimigos, limpeza de mortos e
// damage numbers expirados, e checagem de morte do player. Roda em
// requestAnimationFrame próprio, independente do RAF do ScreenGame.
export function useGameLoop({
  posRef,
  keysRef,
  attackRef,
  enemiesRef,
  directionRef,
  hudRef,
  damageNumbersRef,
  gameStateRef,
  pausedRef,
  attributesRef,
  skillsRef,
  densRef,
  pickupsRef,
  resourceNodesRef,
  harvestChannelRef,
  skillCastRef,
  equippedToolIdRef,
  totalPlayedMsRef,
  worldEventsRef,
  equipmentRef,
  combatRef,
  progressRef,
  projectilesRef,
  skillEffectsRef,
  effectsRef,
  onEffectsSync,
  onNucleoChargeSync,
  onNucleoActiveSync,
  onPassiveTrigger,
  onLightBurned,
  onNucleoBreak,
  onXpGained,
  onEnemyKilled,
  onTierKilled,
  onPortalEnter,
  onPlayerDeath,
  onNearbyPickupChange,
  onNearNpcChange,
  onNearNodeChange,
  onNearChestChange,
  onHarvestChannelChange,
  onHarvestComplete,
  onSkillCastComplete,
}: Args) {
  const rafRef = useRef<number>(0);
  const portalCooldownRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  // Guarda o último id avisado pro React, pra só chamar onNearbyPickupChange
  // quando o valor realmente MUDA (não a cada frame) — evita re-render de
  // 60fps só pra mostrar/esconder o botão "Coletar".
  const lastNearbyPickupIdRef = useRef<number | null>(null);
  const lastNearNpcIdRef = useRef<string | null>(null);
  const lastNearNodeIdRef = useRef<string | null>(null);
  // Baú não tem `id` próprio no config (só tx/ty) — usa a posição como
  // chave de comparação, só pra saber quando avisar o React de novo
  // (mesmo padrão dos outros três acima).
  const lastNearChestPosRef = useRef<string | null>(null);
  // Throttle de quando sincroniza a carga do núcleo pro state do React
  // (ver onNucleoChargeSync) — o ref já é atualizado todo frame, isso só
  // controla de quanto em quanto tempo a UI (barra de carga) acompanha.
  const lastNucleoSyncAtRef = useRef(0);
  const lastLightSyncAtRef = useRef(0);
  const nucleoActiveRef = useRef(false);
  // Atalho de debug da parte 7 (tecla "j" aplica queimadura no player) —
  // intervalo mínimo entre aplicações, senão segurar a tecla empilharia
  // o nível a 60 vezes por segundo. Some quando habilidade/backfire de
  // verdade puderem aplicar o efeito.
  const debugEffectLastAtRef = useRef(0);
  const lastEffectsSyncAtRef = useRef(0);

  useEffect(() => {
    const loop = (timestamp: number) => {
      const dt = computeDeltaScale(timestamp, lastTimeRef);

      if (gameStateRef.current === "playing" && !pausedRef.current) {
        // Stats derivados dos atributos atuais (FOR/DES/CON/Precisão +
        // Peso, esse último já aplicando a penalidade de carga por dentro
        // de computeDerivedStats — ver playerAttributes.ts). Recalcular
        // por frame é barato e mantém a HUD e o combate sempre em dia com
        // o que estiver em attributesRef.
        const stats = computeBaseStats(
          attributesRef.current,
          skillsRef.current,
        );
        hudRef.current.hpMax = stats.hpMax;
        hudRef.current.manaMax = stats.manaMax;

        // Núcleo de chefão equipado (v0.5) — avança um frame: só gasta
        // carga/aplica efeito se estiver EM COMBATE (ver
        // entities/combat/combatState.ts). Muta equipmentRef DIRETO (não
        // passa por setEquipment) pra não re-renderizar a 60fps; a UI
        // (barra de carga) só é sincronizada de vez em quando, mais
        // abaixo. Cura e fúria entram no restante do frame como valores
        // simples (hpDelta, multiplicadores), sem a HUD precisar saber
        // que um núcleo existe.
        const dtMs = dt * REFERENCE_FRAME_MS;

        // Mana (v0.6) — regenera sozinha; o Math.min também encolhe a
        // barra na hora se manaMax cair (ex: penalidade de morte no MANA).
        hudRef.current.mana = Math.min(
          stats.manaMax,
          hudRef.current.mana + (stats.manaRegenPerSecond * dtMs) / 1000,
        );

        const inCombat = isInCombat(combatRef.current, timestamp);
        // Drops no chão (todos os mapas) gastam o cronômetro e somem quando
        // acaba (30 min de jogo) — ver entities/items/world/itemPickup.ts.
        pickupsRef.current = tickPickups(pickupsRef.current, dtMs);

        const nucleoTick = tickNucleo(
          equipmentRef.current.nucleo,
          inCombat,
          dtMs,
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

        // Efeitos de status (v0.6, parte 7): dano contínuo (queimadura...)
        // e expiração. Debug: tecla "j" aplica queimadura (reaplicar sobe
        // o nível), com o nome do efeito subindo na tela.
        if (
          keysRef.current["j"] &&
          timestamp - debugEffectLastAtRef.current > 800
        ) {
          debugEffectLastAtRef.current = timestamp;
          const result = applyEffect(
            effectsRef.current,
            "queimadura",
            stats.effectMultiplier,
          );
          effectsRef.current = result.effects;
          if (result.applied) {
            damageNumbersRef.current.push({
              id: nextDamageNumberId(),
              x: posRef.current.x,
              y: posRef.current.y - 30,
              value: 0,
              timer: 60,
              maxTimer: 60,
              isCrit: false,
              taken: true,
              text: `${result.applied.name} ${result.applied.level}!`,
              color: "#fb923c",
            });
          }
          onEffectsSync(effectsRef.current);
        }

        // ESP (v0.6) reduz o dano contínuo dos efeitos NEGATIVOS.
        const effectTick = tickEffects(
          effectsRef.current,
          dtMs,
          stats.effectMultiplier,
        );
        if (effectsRef.current.length > 0) {
          effectsRef.current = effectTick.effects;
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

        // Fúria (núcleo de goblin) só afeta o COMBATE (dano e velocidade
        // de ataque) — hpMax acima já usou `stats` sem o bônus de
        // propósito, currency de vida máxima não devia mudar com um buff
        // temporário.
        //
        // Bônus de dano da ferramenta/arma equipada na mão direita (ver
        // entities/combat/weaponDamageBonus.ts) entra ANTES da fúria —
        // é dano FIXO somado ao dano base, então a fúria (multiplicador)
        // também potencializa esse bônus, não só o dano vindo de FOR.
        // Bônus fixo da arma/ferramenta + fúria: contas em
        // entities/player/totalStats.ts (applyCombatModifiers), as MESMAS que
        // a ficha total do painel de status usa.
        const combatStats = applyCombatModifiers(
          stats,
          equipmentRef.current.handRight?.itemId,
          nucleoTick.furia,
          getDamageMultiplier(effectsRef.current),
        );

        // Multiplicador de peso pro knockback RECEBIDO (o DADO já vem
        // embutido em stats.knockbackForce) — mesma fórmula, reaproveitada
        // na direção contrária: carregado, é mais fácil de ser empurrado.
        const carryCapacity = computeCarryCapacity(
          attributesRef.current.primary.for,
        );
        const weightMultiplier = computeKnockbackMultiplier(
          attributesRef.current.secondary.peso,
          carryCapacity,
        );

        // Movimento do player — lógica isolada em playerMovement.ts
        // HP antes do combate do frame — comparado depois de updateEnemies pra
        // saber se levou dano DE INIMIGO (efeitos como queimadura já foram
        // aplicados mais acima e não entram nessa conta).
        const hpBeforeCombat = hudRef.current.hp;

        const staffAttack = getStaffAttack(
          equipmentRef.current.handRight?.itemId,
        );

        const { xpGained, killedRaces, killedTiers, critHits, staffShot } =
          updatePlayerMovement(
            posRef.current,
            keysRef.current,
            attackRef.current,
            enemiesRef.current,
            directionRef,
            hudRef.current,
            damageNumbersRef.current,
            pickupsRef.current,
            combatStats,
            combatRef.current,
            dt,
            getSpeedMultiplier(effectsRef.current),
            staffAttack,
          );

        // Ataque básico do CAJADO: solta a bola de energia (projétil mágico,
        // mesmo sistema das habilidades de longo alcance). Dano = base do
        // cajado × INT (dano mágico) × fraqueza × fúria do núcleo; não crita
        // e não usa o bônus de arma corpo a corpo.
        if (staffShot && staffAttack) {
          const dirX =
            staffShot === "right" ? 1 : staffShot === "left" ? -1 : 0;
          const dirY = staffShot === "down" ? 1 : staffShot === "up" ? -1 : 0;
          const baseMagicDamage = Math.max(
            1,
            Math.round(
              staffAttack.damage *
                stats.magicDamageMultiplier *
                getDamageMultiplier(effectsRef.current) *
                (nucleoTick.furia?.damageMultiplier ?? 1),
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
            color: staffAttack.color,
            spriteKey: staffAttack.spriteKey,
            impactSpriteKey: staffAttack.impactSpriteKey,
            owner: "player",
          });
        }

        if (xpGained > 0) onXpGained(xpGained);
        if (critHits > 0) onPassiveTrigger("crit", critHits);

        // Projéteis de habilidade de longo alcance (v0.6, parte 8) — o
        // DISPARO em si acontece fora do loop, direto no clique/toque
        // (ver activateSkill.ts, chamado pelo GamePage); aqui só avança
        // quem já está voando e resolve colisão (parede ou inimigo).
        if (projectilesRef.current.length > 0) {
          const projResult = updateProjectiles(
            projectilesRef.current,
            dt,
            enemiesRef.current,
            posRef.current,
            damageNumbersRef.current,
            hudRef.current,
            pickupsRef.current,
            skillEffectsRef.current,
          );
          projectilesRef.current = projResult.projectiles;
          if (projResult.xpGained > 0) onXpGained(projResult.xpGained);
          if (projResult.critHits > 0)
            onPassiveTrigger("crit", projResult.critHits);
          for (const race in projResult.killedRaces) {
            const count = projResult.killedRaces[race as EnemyRace];
            if (count)
              onEnemyKilled(
                race as EnemyRace,
                count,
                getKillWeapon(equipmentRef.current.handRight?.itemId),
              );
          }
          for (const tier in projResult.killedTiers) {
            const count = projResult.killedTiers[tier];
            if (count) onTierKilled(tier, count);
          }
        }

        // Efeitos visuais de habilidade corpo a corpo (v0.6) — só avança o
        // relógio e descarta os que já acabaram.
        if (skillEffectsRef.current.length > 0) {
          skillEffectsRef.current = tickSkillEffects(
            skillEffectsRef.current,
            dtMs,
          );
        }

        // Progresso de missão de caça — só chama quando algo realmente
        // morreu nesse frame (raro), nunca a 60fps à toa
        for (const race in killedRaces) {
          const count = killedRaces[race as EnemyRace];
          if (count)
            onEnemyKilled(
              race as EnemyRace,
              count,
              getKillWeapon(equipmentRef.current.handRight?.itemId),
            );
        }

        // Livro de conquistas (v0.5) — igual ao loop acima, mas por tier
        for (const tier in killedTiers) {
          const count = killedTiers[tier];
          if (count) onTierKilled(tier, count);
        }

        // Atualiza todos os inimigos — IA, movimento e dano
        updateEnemies(
          enemiesRef.current,
          posRef.current,
          hudRef.current,
          attackRef,
          stats.defense,
          weightMultiplier,
          damageNumbersRef.current,
          combatRef.current,
          dt,
          projectilesRef.current,
          skillEffectsRef.current,
        );

        if (hudRef.current.hp < hpBeforeCombat)
          onPassiveTrigger("damage_taken", 1);

        // Covis de spawn — nasce um inimigo novo onde o anterior morreu
        updateSpawnDens(densRef.current, enemiesRef.current, dt);

        // Antes de remover os mortos, grava no registro global QUANDO
        // cada slot de spawn (wander/patrol) morreu — é isso que faz o
        // respawn respeitar o tempo por tier (Parte 3), sobrevivendo a
        // sair/entrar no mapa e a fechar o jogo. Inimigo de covil não tem
        // spawnId (denId cobre esse caso com mecanismo próprio, já
        // existente em spawnDen.ts) — não entra aqui.
        for (const enemy of enemiesRef.current) {
          if (enemy.deathAnimDone && enemy.spawnId) {
            recordEvent(
              worldEventsRef.current,
              enemy.spawnId,
              totalPlayedMsRef.current,
            );
          }
        }

        // Remove inimigos cuja animação de morte já terminou
        enemiesRef.current = enemiesRef.current.filter((e) => !e.deathAnimDone);

        // Remove damage numbers expirados
        damageNumbersRef.current = damageNumbersRef.current.filter(
          (dn) => dn.timer > 0,
        );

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

        // Checa morte do player
        if (hudRef.current.hp <= 0) {
          gameStateRef.current = "dead";
          playPlayerDeath();
          onPlayerDeath();
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [
    posRef,
    keysRef,
    attackRef,
    enemiesRef,
    directionRef,
    hudRef,
    damageNumbersRef,
    gameStateRef,
    pausedRef,
    attributesRef,
    skillsRef,
    densRef,
    pickupsRef,
    resourceNodesRef,
    harvestChannelRef,
    skillCastRef,
    equippedToolIdRef,
    totalPlayedMsRef,
    worldEventsRef,
    equipmentRef,
    combatRef,
    progressRef,
    projectilesRef,
    skillEffectsRef,
    effectsRef,
    onEffectsSync,
    onNucleoChargeSync,
    onNucleoActiveSync,
    onPassiveTrigger,
    onLightBurned,
    onNucleoBreak,
    onXpGained,
    onEnemyKilled,
    onTierKilled,
    onPortalEnter,
    onPlayerDeath,
    onNearbyPickupChange,
    onNearNpcChange,
    onNearNodeChange,
    onNearChestChange,
    onHarvestChannelChange,
    onHarvestComplete,
    onSkillCastComplete,
  ]);
}
