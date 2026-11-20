// Ciclo de mapa e morte: entrar num portal (com as barreiras do labirinto e dos
// guardas), penalidade de morte e renascer.
import type { SkillZone } from "../../../entities/skills/skillZone";
import { useCallback, type RefObject, type Dispatch, type SetStateAction } from "react";
import type { AttackState, GameState, HudState } from "../../../types/game";
import type { Enemy } from "../../../entities/enemies/enemyTypes";
import type { SpawnDen } from "../../../entities/enemies/spawnDen";
import { computeDerivedStats, type PlayerAttributes } from "../../../entities/player/playerAttributes";
import type { Meters } from "../../../entities/effects/elementMeter";
import type { ActiveEffect } from "../../../entities/effects/effectTypes";
import { applyDeathPenalty, type PlayerProgress } from "../../../entities/player/playerProgress";
import { spawnEnemies, spawnDensFromMap, getMapStartPixel } from "../../../entities/enemies/enemySpawner";
import { TILE_SIZE } from "../../../data/map";
import { setCurrentMapId, getCurrentMapId, type Portal } from "../../../data/maps";
import { saveGame } from "../../../entities/save/saveGame";
import { type ResourceNodeState } from "../../../entities/items/world/resourceNode";
import type { NpcConfig, NpcRole } from "../../../data/maps";
import { type WorldEvents } from "../../../entities/world/worldEvents";
import { isVerifiedAdventurer, type PlayerIdentity } from "../../../entities/player/playerIdentity";
import { getFloorByCorridorMapId, getNextFloorCorridorMapId, isFloorComplete, isRoomLocked } from "../../../data/maps/labirinto";
import { type LabirintoProgress } from "../../../entities/labirinto/labirintoProgress";
import { npcLine } from "../../../entities/dialogue/dialogueTypes";
import type { DialogueScript } from "../../../entities/dialogue/dialogueTypes";
import type { SaveData } from "../../../entities/save/saveGame";

export function usePortalAndRespawn({
  identity,
  labirintoProgress,
  setActiveDialogue,
  setCraftShop,
  setNearbyNpc,
  setNearbyPickupId,
  setNearbyNode,
  setNearbyNodeLabel,
  posRef,
  enemiesRef,
  densRef,
  worldEventsRef,
  totalPlayedMsRef,
  buildSnapshot,
  progressRef,
  attributesRef,
  setProgress,
  setAttributes,
  hudRef,
  attackRef,
  effectsRef,
  skillZonesRef,
  setEffects,
  elementMetersRef,
  setElementMeters,
  gameStateRef,
}: {
  identity: PlayerIdentity;
  labirintoProgress: LabirintoProgress;
  setActiveDialogue: Dispatch<SetStateAction<DialogueScript | null>>;
  setCraftShop: Dispatch<SetStateAction<NpcRole | null>>;
  setNearbyNpc: Dispatch<SetStateAction<NpcConfig | null>>;
  setNearbyPickupId: Dispatch<SetStateAction<number | null>>;
  setNearbyNode: Dispatch<SetStateAction<ResourceNodeState | null>>;
  setNearbyNodeLabel: Dispatch<SetStateAction<string | null>>;
  posRef: RefObject<{ x: number; y: number }>;
  enemiesRef: RefObject<Enemy[]>;
  densRef: RefObject<SpawnDen[]>;
  worldEventsRef: RefObject<WorldEvents>;
  totalPlayedMsRef: RefObject<number>;
  buildSnapshot: () => SaveData;
  progressRef: RefObject<PlayerProgress>;
  attributesRef: RefObject<PlayerAttributes>;
  setProgress: Dispatch<SetStateAction<PlayerProgress>>;
  setAttributes: Dispatch<SetStateAction<PlayerAttributes>>;
  hudRef: RefObject<HudState>;
  attackRef: RefObject<AttackState>;
  effectsRef: RefObject<ActiveEffect[]>;
  skillZonesRef: RefObject<SkillZone[]>; // zonas no chão (parte 8): somem ao trocar de mapa e ao morrer
  setEffects: Dispatch<SetStateAction<ActiveEffect[]>>;
  elementMetersRef: RefObject<Meters>;
  setElementMeters: Dispatch<SetStateAction<Meters>>;
  gameStateRef: RefObject<GameState>;
}) {
  // Player pisou num portal — troca de mapa, reposiciona, e gera os
  // inimigos/covis do mapa novo. Atributos/progresso não mudam (mesmo
  // princípio do respawn: level e atributos são do PLAYER, não do mapa).
  const handlePortalEnter = useCallback(
    (portal: Portal) => {
      // Entrada do labirinto (torre) é guardada por dois guardas — mesmo
      // andando por cima do portal sem falar com eles, o player não passa
      // sem ser aventureiro verificado (rank F). O diálogo dos guardas em
      // si (data/dialogues/guardas.ts, via getDialogueScript) já reflete
      // esse status; aqui é só a barreira física do portal.
      if (portal.targetMapId === "torre" && !isVerifiedAdventurer(identity)) {
        setActiveDialogue({
          npcId: "guarda_labirinto_1",
          npcDisplayName: "Guarda do Labirinto",
          lines: [
            npcLine(
              "Parado. Sem ficha de aventureiro, ninguém entra no labirinto.",
            ),
          ],
        });
        return;
      }

      // Se esse portal É a escada pro próximo andar do labirinto (ver
      // data/maps/labirinto/index.ts), só deixa passar quando todas as
      // salas cadastradas do andar atual já foram concluídas.
      const currentFloor = getFloorByCorridorMapId(getCurrentMapId());
      if (currentFloor) {
        const nextCorridorMapId = getNextFloorCorridorMapId(currentFloor.andar);
        if (
          nextCorridorMapId &&
          portal.targetMapId === nextCorridorMapId &&
          !isFloorComplete(currentFloor, labirintoProgress.completedRooms)
        ) {
          setActiveDialogue({
            npcId: "labirinto",
            npcDisplayName: "Labirinto",
            lines: [
              npcLine(
                "Ainda falta completar as salas deste andar antes de subir.",
              ),
            ],
          });
          return;
        }
      }

      // Sala do labirinto fora de ordem (ver isRoomLocked em data/maps/
      // labirinto/index.ts) — só pode entrar na sala N+1 depois de já ter
      // concluído a sala N. A 1ª sala do andar nunca tranca por essa
      // regra (isRoomLocked já cobre isso).
      if (isRoomLocked(portal.targetMapId, labirintoProgress.completedRooms)) {
        setActiveDialogue({
          npcId: "labirinto",
          npcDisplayName: "Labirinto",
          lines: [
            npcLine(
              "Essa passagem ainda está selada — conclua a sala anterior primeiro.",
            ),
          ],
        });
        return;
      }

      setCurrentMapId(portal.targetMapId);
      // Craft não abre mais sozinho ao entrar na sala — quem abre agora é
      // ficar perto da NPC (handleNearNpcChange). Trocar de mapa sempre
      // fecha (contexto de loja não faz sentido fora dela), e limpa
      // proximidade de pickup/NPC do mapa anterior (não existem mais aqui).
      setCraftShop(null);
      setNearbyNpc(null);
      setNearbyPickupId(null);
      setNearbyNode(null); // só limpa o state de proximidade — resourceNodesRef.current continua intacto (é global, ver comentário na declaração)
      setNearbyNodeLabel(null);
      posRef.current = {
        x: portal.targetTx * TILE_SIZE + TILE_SIZE / 2,
        y: portal.targetTy * TILE_SIZE + TILE_SIZE / 2,
      };
      skillZonesRef.current = [];
      skillZonesRef.current = [];
    enemiesRef.current = spawnEnemies(
        worldEventsRef.current,
        totalPlayedMsRef.current,
      );
      densRef.current = spawnDensFromMap();
      // Os drops do chão NÃO são limpos ao trocar de mapa: ficam na lista
      // global e voltam a aparecer quando o player voltar (até acabar o tempo).
      saveGame(buildSnapshot());
    },
    [buildSnapshot, totalPlayedMsRef, labirintoProgress, identity, setActiveDialogue, densRef, enemiesRef, skillZonesRef, posRef, setCraftShop, setNearbyNode, setNearbyNodeLabel, setNearbyNpc, setNearbyPickupId, worldEventsRef],
  );

  const handlePlayerDeath = useCallback(() => {
    const result = applyDeathPenalty(
      progressRef.current,
      attributesRef.current,
    );
    setProgress(result.progress);
    setAttributes(result.attributes);
  }, [attributesRef, progressRef, setAttributes, setProgress]);

  const handleRespawn = () => {
    // Atributos e progresso não resetam no respawn — só posição (volta
    // pro início do mapa ATUAL, não necessariamente a caverna), vida,
    // inimigos e ataque
    posRef.current = getMapStartPixel();
    const respawnStats = computeDerivedStats(attributesRef.current);
    hudRef.current.hp = respawnStats.hpMax;
    hudRef.current.mana = respawnStats.manaMax;
    enemiesRef.current = spawnEnemies(
      worldEventsRef.current,
      totalPlayedMsRef.current,
    );
    // Morrer também não apaga os drops do chão (só o tempo apaga).
    attackRef.current = {
      active: false,
      cooldown: 0,
      duration: 0,
      direction: "down",
      hitFlash: 0,
      hitEnemyIds: new Set(),
      knockbackX: 0,
      knockbackY: 0,
    };
    // Efeitos de status (v0.6, parte 7) somem no respawn — renasce "limpo",
    // mesmo espírito de vida/inimigos/pickups resetando acima.
    effectsRef.current = [];
    skillZonesRef.current = [];
    setEffects([]);
    elementMetersRef.current = {};
    setElementMeters({});
    gameStateRef.current = "playing";
    saveGame(buildSnapshot());
  };

  return {
    handlePortalEnter,
    handlePlayerDeath,
    handleRespawn,
  };
}
