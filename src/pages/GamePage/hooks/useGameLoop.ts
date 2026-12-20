import { getPassiveBonuses } from "../../../entities/skills/passiveBonuses";
import { updateEnemyBleeding } from "../../../entities/combat/enemyBleed";
import { updateSkillZones } from "../../../entities/skills/skillZone";
import { useEffect, useRef } from "react";
import { setFaunaClock } from "../../../entities/fauna/faunaClock";
import { collectSightings, drainFaunaKills, drainFaunaSightings, updateFaunaPopulation } from "../../../entities/fauna/faunaWorld";
import { getCurrentMap } from "../../../data/maps";
import { computeGameTime } from "../../../entities/time/gameTime";
import type { GameLoopArgs } from "./gameLoopTypes";
import {
  reportKills,
  spawnStaffShot,
  spawnBowShot,
  tickChannelsPortalAndDeath,
  tickPlayerStatus,
  tickPlayerPassives,
  createPlayerPassiveState,
  type PlayerPassiveState,
  trackNearbyThings,
  type LoopThrottles,
} from "./gameLoopSteps";
import { updatePlayerMovement } from "../../../entities/player/playerMovement";
import { updateEnemies } from "../../../entities/enemies/enemyAI";
import {
  computeBaseStats,
  applyCombatModifiers,
} from "../../../entities/player/totalStats";
import { getDamageMultiplier } from "../../../entities/effects/activeEffects";
import { getStaffAttack } from "../../../entities/items/staff";
import { METER_COLOR } from "../../../entities/effects/elementMeter";
import { getEquippedArmorDefense } from "../../../entities/items/armor";
import {
  NO_BOW_HUD,
  bowHudKey,
  bowReloadFrames,
  createBowCycle,
  getBowAttack,
  tickBowCycle,
  toBowHudState,
} from "../../../entities/items/bow";
import {
  getWeaponStats,
  weaponReachPx,
} from "../../../entities/items/weaponStats";
import { updateSpawnDens } from "../../../entities/enemies/spawnDen";
import {
  computeCarryCapacity,
  computeKnockbackMultiplier,
} from "../../../entities/items/weight";
import { recordEvent } from "../../../entities/world/worldEvents";
import {
  computeDeltaScale,
  REFERENCE_FRAME_MS,
} from "../../../entities/combat/deltaTime";
import { applyEffect, applyEffectAttributes, getDefenseMultiplier, getLifestealPct, getSpeedMultiplier } from "../../../entities/effects/activeEffects";
import { updateProjectiles } from "../../../entities/skills/updateProjectiles";
import { tickSkillEffects } from "../../../entities/skills/skillEffects";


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
  skillZonesRef,
  onEffectsSync,
  onSkillHits,
  elementMetersRef,
  activeElementRef,
  bowCycleRef,
  onBowCycleSync,
  onMetersSync,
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
  onFaunaEvents,
}: GameLoopArgs) {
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
  const lastMetersSyncAtRef = useRef(0);
  const passiveStateRef = useRef<PlayerPassiveState>(createPlayerPassiveState());

  useEffect(() => {
    const ctx: GameLoopArgs = {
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
      skillZonesRef,
      effectsRef,
      onEffectsSync,
      onSkillHits,
      elementMetersRef,
      activeElementRef,
      bowCycleRef,
      onBowCycleSync,
      onMetersSync,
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
  onFaunaEvents,
    };
    const throttles: LoopThrottles = {
      portalCooldownRef,
      lastNucleoSyncAtRef,
      lastLightSyncAtRef,
      nucleoActiveRef,
      debugEffectLastAtRef,
      lastEffectsSyncAtRef,
      lastMetersSyncAtRef,
      passiveStateRef,
      lastNearbyPickupIdRef,
      lastNearNpcIdRef,
      lastNearNodeIdRef,
      lastNearChestPosRef,
    };

    const loop = (timestamp: number) => {
      const dt = computeDeltaScale(timestamp, lastTimeRef);

      if (gameStateRef.current === "playing" && !pausedRef.current) {
        // Stats derivados dos atributos atuais (FOR/DES/CON/Precisão +
        // Peso, esse último já aplicando a penalidade de carga por dentro
        // de computeDerivedStats — ver playerAttributes.ts). Recalcular
        // por frame é barato e mantém a HUD e o combate sempre em dia com
        // o que estiver em attributesRef.
        // Atributos já com a Exaustão (parte 7): FOR/DES caem enquanto o
        // efeito durar, e dano, intervalo de ataque e velocidade seguem.
        const effAttributes = applyEffectAttributes(
          attributesRef.current,
          effectsRef.current,
        );
        const stats = computeBaseStats(
          attributesRef.current,
          skillsRef.current,
          effectsRef.current,
          // armadura vestida (items/armor.ts): soma na defesa que o dano recebido usa
          getEquippedArmorDefense(equipmentRef.current),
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

        const { furia } = tickPlayerStatus(ctx, throttles, {
          timestamp,
          dtMs,
          stats,
        });

        // Passivas do player vindas dos monstros (parte 10): Regeneração,
        // Divisão e a espera da Reconstrução.
        tickPlayerPassives(ctx, throttles, { timestamp, dtMs, stats });

        // Astúcia do player (parte 10): chance de esquivar golpe físico direto
        // de inimigo; cada esquiva rende XP à passiva.
        const dodgeChance = getPassiveBonuses(skillsRef.current).dodgeChance;
        const playerDodge =
          dodgeChance > 0
            ? { chance: dodgeChance, onDodge: () => onPassiveTrigger("dodge", 1) }
            : undefined;

        // Fúria (núcleo de goblin) só afeta o COMBATE (dano e velocidade
        // de ataque) — hpMax acima já usou `stats` sem o bônus de
        // propósito, currency de vida máxima não devia mudar com um buff
        // temporário.
        //
        // Dano e intervalo do ataque vêm da arma equipada na mão direita
        // (mão vazia = punhos, ver entities/items/weaponStats.ts): dano =
        // dano do jogador (FOR) + dano da arma, entra ANTES da fúria, então
        // a fúria (multiplicador) também potencializa o dano da arma. Contas
        // em entities/player/totalStats.ts (applyCombatModifiers), as MESMAS
        // que a ficha total do painel de status usa.
        const combatStats = applyCombatModifiers(
          stats,
          equipmentRef.current.handRight?.itemId,
          furia,
          effAttributes.primary.des,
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

        // ARCO (parte 18): o ciclo de flechas avança todo frame com o arco na mão
        // (termina a recarga, refaz o ciclo parado há 3 s); sem o arco ele fica
        // cheio e parado. A recarga usa a DES de agora (-2% por ponto).
        const bowAttack = getBowAttack(equipmentRef.current.handRight?.itemId);
        const bowCycle = bowCycleRef.current;
        if (bowAttack) {
          tickBowCycle(bowCycle, dt, bowAttack.arrowsPerCycle, hudRef.current.hp);
        } else if (
          bowCycle.arrowsLeft !== 5 ||
          bowCycle.reloadFrames > 0 ||
          bowCycle.switchFrames > 0
        ) {
          // sem o arco: ciclo cheio e parado (o TIPO de flecha escolhido é mantido)
          Object.assign(bowCycle, createBowCycle(5, bowCycle.arrowType), {
            lastSyncKey: bowCycle.lastSyncKey,
          });
        }

        const { xpGained, killedRaces, killedTiers, critHits, staffShot, bowShot } =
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
            weaponReachPx(
              getWeaponStats(equipmentRef.current.handRight?.itemId),
            ),
            getLifestealPct(effectsRef.current),
            bowAttack,
            bowCycle,
            bowAttack
              ? bowReloadFrames(bowAttack, effAttributes.primary.des)
              : 0,
          );

        // Flecha do ARCO (parte 18): projétil físico — dano = FOR × 1,5 + 18 do
        // arco (já em combatStats, com fúria e fraqueza), com knockback de FOR.
        if (bowShot && bowAttack) {
          spawnBowShot(ctx, {
            bowShot,
            bowAttack,
            stats: combatStats,
            arrowType: bowCycle.arrowType,
            baseStats: stats,
            furia,
          });
        }

        // HUD do ciclo: só reenvia quando muda o que se vê.
        const bowHud = bowAttack
          ? toBowHudState(
              bowCycle,
              bowAttack.arrowsPerCycle,
              METER_COLOR[activeElementRef.current],
            )
          : NO_BOW_HUD;
        const bowKey = bowHudKey(bowHud);
        if (bowKey !== bowCycle.lastSyncKey) {
          bowCycle.lastSyncKey = bowKey;
          onBowCycleSync(bowHud);
        }

        // Ataque básico do CAJADO: solta a bola de energia (projétil mágico,
        // mesmo sistema das habilidades de longo alcance). Dano = (dano do
        // jogador + dano do cajado) × INT (dano mágico) × fraqueza × fúria do
        // núcleo, e o tiro pode critar (ver spawnStaffShot).
        if (staffShot && staffAttack) {
          spawnStaffShot(ctx, { staffShot, staffAttack, stats, furia });
        }

        if (xpGained > 0) onXpGained(xpGained);
        if (critHits > 0) onPassiveTrigger("crit", critHits);

        // Projéteis de habilidade de longo alcance (v0.6, parte 8) — o
        // DISPARO em si acontece fora do loop, direto no clique/toque
        // (ver activateSkill.ts, chamado pelo GamePage); aqui só avança
        // quem já está voando e resolve colisão (parede ou inimigo).
        // Efeito de status que habilidade de MONSTRO aplica no player (sangramento
        // do Combate do Goblin, escuridão do Osso do Esqueleto): a ESP encurta a
        // duração, como nos outros negativos.
        const applyMonsterEffect = (effectId: string) => {
          const applied = applyEffect(
            effectsRef.current,
            effectId,
            stats.effectMultiplier,
          );
          effectsRef.current = applied.effects;
          onEffectsSync(applied.effects);
        };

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
            getLifestealPct(effectsRef.current),
            applyMonsterEffect,
            stats.defense * getDefenseMultiplier(effectsRef.current),
          );
          projectilesRef.current = projResult.projectiles;
          if (projResult.xpGained > 0) onXpGained(projResult.xpGained);
          if (projResult.critHits > 0)
            onPassiveTrigger("crit", projResult.critHits);
          if (Object.keys(projResult.skillHits).length > 0)
            onSkillHits(projResult.skillHits);
          reportKills(ctx, projResult.killedRaces, projResult.killedTiers);
        }

        // Zonas no chão (parte 8, Área de Trevas): dá os ticks de dano em quem
        // está dentro e deixa os inimigos dela cegos (visão reduzida).
        if (skillZonesRef.current.length > 0) {
          const zoneResult = updateSkillZones(
            skillZonesRef.current,
            dtMs,
            enemiesRef.current,
            damageNumbersRef.current,
            hudRef.current,
            pickupsRef.current,
            getLifestealPct(effectsRef.current),
            skillEffectsRef.current,
          );
          skillZonesRef.current = zoneResult.zones;
          if (zoneResult.xpGained > 0) onXpGained(zoneResult.xpGained);
          if (Object.keys(zoneResult.skillHits).length > 0)
            onSkillHits(zoneResult.skillHits);
          reportKills(ctx, zoneResult.killedRaces, zoneResult.killedTiers);
        }

        // Sangramento nos inimigos (Combate do player, parte 10): 1 tick por
        // segundo, ignora defesa, morte pelo caminho de sempre.
        const bleed = updateEnemyBleeding(
          enemiesRef.current,
          dtMs,
          damageNumbersRef.current,
          hudRef.current,
          pickupsRef.current,
          getLifestealPct(effectsRef.current),
        );
        if (bleed.xpGained > 0) onXpGained(bleed.xpGained);
        reportKills(ctx, bleed.killedRaces, bleed.killedTiers);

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
        // (quem morreu por tier também alimenta o livro de conquistas)
        reportKills(ctx, killedRaces, killedTiers);

        // Atualiza todos os inimigos — IA, movimento e dano
        updateEnemies(
          enemiesRef.current,
          posRef.current,
          hudRef.current,
          attackRef,
          stats.defense * getDefenseMultiplier(effectsRef.current),
          weightMultiplier,
          damageNumbersRef.current,
          combatRef.current,
          dt,
          projectilesRef.current,
          skillEffectsRef.current,
          applyMonsterEffect,
          playerDodge,
        );

        if (hudRef.current.hp < hpBeforeCombat)
          onPassiveTrigger("damage_taken", 1);

        // Fauna (v0.7): população por horário (lobo à noite, morcego ao
        // entardecer), avistamentos e abates pro bestiário.
        const gameTime = computeGameTime(totalPlayedMsRef.current);
        setFaunaClock(gameTime.hours, gameTime.minutes);
        updateFaunaPopulation(enemiesRef.current, getCurrentMap(), posRef.current, dt * REFERENCE_FRAME_MS);
        collectSightings(enemiesRef.current, posRef.current);
        const faunaSeen = drainFaunaSightings();
        const faunaKilled = drainFaunaKills();
        if (faunaSeen.length > 0 || faunaKilled.length > 0) onFaunaEvents?.(faunaSeen, faunaKilled);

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

        trackNearbyThings(ctx, throttles);

        tickChannelsPortalAndDeath(ctx, throttles, dt);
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
    skillZonesRef,
    onEffectsSync,
    onSkillHits,
    elementMetersRef,
    activeElementRef,
    bowCycleRef,
    onBowCycleSync,
    onMetersSync,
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
  onFaunaEvents,
  ]);
}
