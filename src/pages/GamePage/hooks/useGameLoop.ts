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
import { computeDerivedStats } from "../../../entities/player/playerAttributes";
import { updateSpawnDens, type SpawnDen } from "../../../entities/enemies/spawnDen";
import { playPlayerDeath } from "../../../entities/audio/soundEngine";
import { getCurrentMap, type Portal } from "../../../data/maps";
import { TILE_SIZE } from "../../../data/map";
import { computeCarryCapacity, computeKnockbackMultiplier } from "../../../entities/items/weight";
import { findNearestPickup, type ItemPickup } from "../../../entities/items/world/itemPickup";
import { findNearestNpc } from "../../../entities/npc/npcInteraction";
import { findNearestChest } from "../../../entities/items/world/chest";
import type { ChestConfig } from "../../../data/maps/types";
import { findNearestAvailableNode, getActiveYield, type ResourceNodeState } from "../../../entities/items/world/resourceNode";
import { updateHarvestChannel, type HarvestChannel } from "../../../entities/items/world/harvestChannel";
import { recordEvent, type WorldEvents } from "../../../entities/world/worldEvents";
import type { NpcConfig } from "../../../data/maps";
import { computeDeltaScale, REFERENCE_FRAME_MS } from "../../../entities/combat/deltaTime";
import { isInCombat, type CombatState } from "../../../entities/combat/combatState";
import { tickNucleo } from "../../../entities/items/nucleo";
import { getWeaponDamageBonus } from "../../../entities/combat/weaponDamageBonus";
import type { EquipmentState } from "../../../entities/items/equipmentTypes";
import type { PlayerProgress } from "../../../entities/player/playerProgress";
import { isSkillLearned, SKILL_XP_PER_USE, type PlayerSkills } from "../../../entities/player/playerSkills";
import { castSkill } from "../../../entities/skills/castSkill";
import type { ActiveEffect } from "../../../entities/effects/effectTypes";
import { applyEffect, tickEffects } from "../../../entities/effects/activeEffects";
import { nextDamageNumberId } from "../../../entities/combat/damageNumberId";
import { getSkillDefinition } from "../../../entities/skills/skillRegistry";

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
  attributesRef: React.RefObject<PlayerAttributes>;
  densRef: React.RefObject<SpawnDen[]>;
  pickupsRef: React.RefObject<ItemPickup[]>;
  resourceNodesRef: React.RefObject<ResourceNodeState[]>;
  harvestChannelRef: React.RefObject<HarvestChannel | null>;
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
  // Só usado, por enquanto, pro requisito de nível da habilidade de
  // teste do motor (v0.6, parte 4 — ver castSkill.ts). Não precisa de
  // versão "ref-espelho" nova: GamePage já mantém uma sincronizada.
  progressRef: React.RefObject<PlayerProgress>;
  // Habilidades aprendidas/equipadas (v0.6, partes 5-6) — só usado, por
  // enquanto, pra checar se a habilidade de teste foi APRENDIDA antes de
  // deixar o atalho de debug usar ela.
  skillsRef: React.RefObject<PlayerSkills>;
  // Efeitos de status ativos no player (v0.6, parte 7). Mutado direto
  // pelo loop (mesmo padrão do núcleo); a UI (anel) só é avisada via
  // onEffectsSync quando muda (aplicou/expirou) e de vez em quando pra
  // atualizar a duração restante.
  effectsRef: React.RefObject<ActiveEffect[]>;
  onEffectsSync: (effects: ActiveEffect[]) => void;
  onNucleoChargeSync: (equipment: EquipmentState) => void;
  onNucleoBreak: (raceId: string) => void;
  onXpGained: (amount: number) => void;
  // Habilidade de teste ganhando XP própria ao ser usada com sucesso
  // (v0.6, parte 6 — ver playerSkills.ts → gainSkillXp).
  onSkillXpGained: (skillId: string, amount: number) => void;
  onEnemyKilled: (race: EnemyRace, count: number) => void;
  // Igual a onEnemyKilled, mas por TIER — só usado pelo livro de
  // conquistas (v0.5) pra registrar a variante certa (ver
  // entities/discoveries/discoveries.ts).
  onTierKilled: (tier: string, count: number) => void;
  onPortalEnter: (portal: Portal) => void;
  onPlayerDeath: () => void;
  onNearbyPickupChange: (pickupId: number | null) => void;
  onNearNpcChange: (npc: NpcConfig | null) => void;
  onNearNodeChange: (node: ResourceNodeState | null, actionLabel: string | null) => void;
  onNearChestChange: (chest: ChestConfig | null) => void;
  onHarvestChannelChange: (active: boolean) => void;
  onHarvestComplete: (channel: HarvestChannel) => void;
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
  attributesRef,
  densRef,
  pickupsRef,
  resourceNodesRef,
  harvestChannelRef,
  equippedToolIdRef,
  totalPlayedMsRef,
  worldEventsRef,
  equipmentRef,
  combatRef,
  progressRef,
  skillsRef,
  effectsRef,
  onEffectsSync,
  onNucleoChargeSync,
  onNucleoBreak,
  onXpGained,
  onSkillXpGained,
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
  // Timestamp (performance.now(), o mesmo `timestamp` do loop) do último
  // uso da habilidade de teste do motor (v0.6, parte 4) — cooldown
  // próprio, não reaproveita attackRef.cooldown (isso é do ataque normal,
  // sistema separado de propósito).
  const testSkillLastCastAtRef = useRef(0);
  // Atalho de debug da parte 7 (tecla "j" aplica queimadura no player) —
  // intervalo mínimo entre aplicações, senão segurar a tecla empilharia
  // o nível a 60 vezes por segundo. Some quando habilidade/backfire de
  // verdade puderem aplicar o efeito.
  const debugEffectLastAtRef = useRef(0);
  const lastEffectsSyncAtRef = useRef(0);

  useEffect(() => {
    const loop = (timestamp: number) => {
      const dt = computeDeltaScale(timestamp, lastTimeRef);

      if (gameStateRef.current === "playing") {
        // Stats derivados dos atributos atuais (FOR/DES/CON/Precisão +
        // Peso, esse último já aplicando a penalidade de carga por dentro
        // de computeDerivedStats — ver playerAttributes.ts). Recalcular
        // por frame é barato e mantém a HUD e o combate sempre em dia com
        // o que estiver em attributesRef.
        const stats = computeDerivedStats(attributesRef.current);
        hudRef.current.hpMax = stats.hpMax;

        // Núcleo de chefão equipado (v0.5) — avança um frame: só gasta
        // carga/aplica efeito se estiver EM COMBATE (ver
        // entities/combat/combatState.ts). Muta equipmentRef DIRETO (não
        // passa por setEquipment) pra não re-renderizar a 60fps; a UI
        // (barra de carga) só é sincronizada de vez em quando, mais
        // abaixo. Cura e fúria entram no restante do frame como valores
        // simples (hpDelta, multiplicadores), sem a HUD precisar saber
        // que um núcleo existe.
        const dtMs = dt * REFERENCE_FRAME_MS;
        const inCombat = isInCombat(combatRef.current, timestamp);
        const nucleoTick = tickNucleo(equipmentRef.current.nucleo, inCombat, dtMs);
        equipmentRef.current = { ...equipmentRef.current, nucleo: nucleoTick.nextSlot };

        if (nucleoTick.hpDelta > 0) {
          hudRef.current.hp = Math.min(stats.hpMax, hudRef.current.hp + nucleoTick.hpDelta);
        }
        if (nucleoTick.brokeRaceId) {
          onNucleoBreak(nucleoTick.brokeRaceId);
          onNucleoChargeSync(equipmentRef.current); // quebra é rara e importante — sincroniza na hora, sem esperar o throttle
        } else if (timestamp - lastNucleoSyncAtRef.current > 500) {
          lastNucleoSyncAtRef.current = timestamp;
          onNucleoChargeSync(equipmentRef.current);
        }

        // Efeitos de status (v0.6, parte 7): dano contínuo (queimadura...)
        // e expiração. Debug: tecla "j" aplica queimadura (reaplicar sobe
        // o nível), com o nome do efeito subindo na tela.
        if (keysRef.current["j"] && timestamp - debugEffectLastAtRef.current > 800) {
          debugEffectLastAtRef.current = timestamp;
          const result = applyEffect(effectsRef.current, "queimadura");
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

        const effectTick = tickEffects(effectsRef.current, dtMs);
        if (effectsRef.current.length > 0) {
          effectsRef.current = effectTick.effects;
          if (effectTick.damage > 0) {
            hudRef.current.hp = Math.max(0, hudRef.current.hp - effectTick.damage);
          }
          if (effectTick.expired || timestamp - lastEffectsSyncAtRef.current > 500) {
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
        const weaponBonus = getWeaponDamageBonus(equipmentRef.current.handRight?.itemId);
        const statsWithWeapon = weaponBonus > 0 ? { ...stats, damage: stats.damage + weaponBonus } : stats;

        const combatStats = nucleoTick.furia
          ? {
              ...statsWithWeapon,
              damage: statsWithWeapon.damage * nucleoTick.furia.damageMultiplier,
              attackCooldown: statsWithWeapon.attackCooldown / nucleoTick.furia.attackSpeedMultiplier,
            }
          : statsWithWeapon;

        // Multiplicador de peso pro knockback RECEBIDO (o DADO já vem
        // embutido em stats.knockbackForce) — mesma fórmula, reaproveitada
        // na direção contrária: carregado, é mais fácil de ser empurrado.
        const carryCapacity = computeCarryCapacity(attributesRef.current.primary.for);
        const weightMultiplier = computeKnockbackMultiplier(
          attributesRef.current.secondary.peso,
          carryCapacity,
        );

        // Movimento do player — lógica isolada em playerMovement.ts
        const { xpGained, killedRaces, killedTiers } = updatePlayerMovement(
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
        );

        if (xpGained > 0) onXpGained(xpGained);

        // Habilidade de TESTE do motor (v0.6, parte 4-6) — atalho de
        // debug (tecla "k"), sem slot/mira de verdade ainda: precisa
        // estar APRENDIDA (parte 6), cooldown próprio (não usa
        // attack.cooldown) + requisito de nível, checados aqui mesmo,
        // antes de chamar o motor (castSkill.ts só aplica dano). Cada
        // uso com sucesso também dá XP PRÓPRIA da habilidade.
        if (keysRef.current["k"]) {
          const testSkill = getSkillDefinition("golpe_de_teste");
          if (
            testSkill &&
            isSkillLearned(skillsRef.current, testSkill.id) &&
            progressRef.current.level >= testSkill.requiredLevel &&
            timestamp - testSkillLastCastAtRef.current >= testSkill.cooldownMs
          ) {
            const result = castSkill(testSkill, posRef.current, enemiesRef.current, damageNumbersRef.current);
            if (result.used) {
              testSkillLastCastAtRef.current = timestamp;
              if (result.xpGained > 0) onXpGained(result.xpGained);
              onSkillXpGained(testSkill.id, SKILL_XP_PER_USE);
            }
          }
        }

        // Progresso de missão de caça — só chama quando algo realmente
        // morreu nesse frame (raro), nunca a 60fps à toa
        for (const race in killedRaces) {
          const count = killedRaces[race as EnemyRace];
          if (count) onEnemyKilled(race as EnemyRace, count);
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
        );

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
            recordEvent(worldEventsRef.current, enemy.spawnId, totalPlayedMsRef.current);
          }
        }

        // Remove inimigos cuja animação de morte já terminou
        enemiesRef.current = enemiesRef.current.filter(
          (e) => !e.deathAnimDone,
        );

        // Remove damage numbers expirados
        damageNumbersRef.current = damageNumbersRef.current.filter(
          (dn) => dn.timer > 0,
        );

        // Item largado mais próximo do player, dentro do alcance de coleta
        // — só avisa o React (pra mostrar/esconder o botão "Coletar")
        // quando o id muda, não a cada frame.
        const nearestPickup = findNearestPickup(pickupsRef.current, posRef.current);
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
        const nearestChest = findNearestChest(getCurrentMap().chests, posRef.current);
        const nearestChestPos = nearestChest ? `${nearestChest.tx}:${nearestChest.ty}` : null;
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
            ? getActiveYield(nearestNode, totalPlayedMsRef.current, equippedToolIdRef.current)
            : null;
          onNearNodeChange(nearestNode, activeYield?.yieldConfig.actionLabel ?? null);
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
    attributesRef,
    densRef,
    pickupsRef,
    resourceNodesRef,
    harvestChannelRef,
    equippedToolIdRef,
    totalPlayedMsRef,
    worldEventsRef,
    equipmentRef,
    combatRef,
    progressRef,
    skillsRef,
    effectsRef,
    onEffectsSync,
    onNucleoChargeSync,
    onNucleoBreak,
    onXpGained,
    onSkillXpGained,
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
  ]);
}