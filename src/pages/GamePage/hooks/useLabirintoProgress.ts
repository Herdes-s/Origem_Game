// Progresso do Labirinto da Origem: salas concluídas, aviso de sala
// concluída e a conclusão da missão principal 2 (relatório pra Hya).
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { getCurrentMapId, MAPS } from "../../../data/maps";
import type { Inventory } from "../../../entities/items/itemTypes";
import { MAIN_QUEST_2_TARGET_ANDAR, type PlayerIdentity } from "../../../entities/player/playerIdentity";
import { getFloorByRoomMapId, getRoomByMapId, isFloorComplete } from "../../../data/maps/labirinto";
import { DEFAULT_LABIRINTO_PROGRESS, markRoomCompleted, type LabirintoProgress } from "../../../entities/labirinto/labirintoProgress";
import type { SaveData } from "../../../entities/save/saveGame";

export function useLabirintoProgress({
  savedGame,
  inventory,
  identity,
  setIdentity,
}: {
  savedGame: SaveData | null;
  inventory: Inventory;
  identity: PlayerIdentity;
  setIdentity: Dispatch<SetStateAction<PlayerIdentity>>;
}) {
  // Progresso do Labirinto da Origem — quais salas já foram concluídas
  // (ver entities/labirinto/labirintoProgress.ts). O `markRoomCompleted`
  // que grava isso só entra em cena quando a 1ª sala de verdade existir
  // e tiver um objetivo pra chamar — até lá, não tem nada que dispare
  // isso, então não faz sentido ter uma função no ar sem quem a chame
  // (o linter reclama, com razão: código morto).
  const [labirintoProgress, setLabirintoProgress] = useState<LabirintoProgress>(
    savedGame?.labirintoProgress ?? DEFAULT_LABIRINTO_PROGRESS,
  );

  // Ref sincronizada com `labirintoProgress.completedRooms` — mesmo
  // motivo de isVerifiedAdventurerRef acima, usada pra desenhar o
  // cadeado nas portas de sala trancadas (ver renderLockedPortals.ts)
  // sem reiniciar o loop de desenho a cada sala concluída.
  const completedRoomsRef = useRef(labirintoProgress.completedRooms);
  useEffect(() => {
    completedRoomsRef.current = labirintoProgress.completedRooms;
  }, [labirintoProgress]);

  // Nome da sala pra mostrar no RoomCompleteToast (null = nada pra
  // mostrar). Ver useEffect de auto-dismiss logo abaixo.
  const [roomCompleteToast, setRoomCompleteToast] = useState<string | null>(
    null,
  );

  // Detecta quando o objetivo de uma sala do labirinto foi cumprido —
  // "cumprido" = ter o item objectiveItemId daquela sala no inventário
  // (ver data/maps/labirinto/index.ts). Ajuste de state durante o render
  // (não useEffect, mesmo padrão do IdentityPanel/tutorial): só reage
  // quando `inventory` de fato muda de referência (pickup/craft/venda),
  // lê o mapa atual imperativamente (getCurrentMapId() não é React
  // state) no momento da mudança.
  const [prevInventoryForLabirinto, setPrevInventoryForLabirinto] =
    useState(inventory);
  if (inventory !== prevInventoryForLabirinto) {
    setPrevInventoryForLabirinto(inventory);
    const room = getRoomByMapId(getCurrentMapId());
    if (room && !labirintoProgress.completedRooms.includes(room.mapId)) {
      const hasObjective = inventory.some(
        (slot) => slot?.itemId === room.objectiveItemId,
      );
      if (hasObjective) {
        setLabirintoProgress((prev) => markRoomCompleted(prev, room.mapId));
        setRoomCompleteToast(MAPS[room.mapId]?.name ?? "Sala do labirinto");

        // Missão principal 2 (ver data/dialogues/hya.ts): quando a
        // ÚLTIMA sala do andar alvo fecha, vira "ready_to_report" — não
        // "completed" direto, porque a Hya pede um relatório (a
        // entrega de verdade só acontece no diálogo dela, que ainda
        // não foi escrito — ver getDialogueScript em data/dialogues/
        // index.ts). completedRooms usa o valor JÁ COM essa sala nova,
        // já que labirintoProgress (fora do setState acima) ainda
        // reflete o estado ANTES dela.
        if (identity.mainQuest2Status === "active") {
          const floor = getFloorByRoomMapId(room.mapId);
          const completedWithThisRoom = [
            ...labirintoProgress.completedRooms,
            room.mapId,
          ];
          if (
            floor &&
            floor.andar === MAIN_QUEST_2_TARGET_ANDAR &&
            isFloorComplete(floor, completedWithThisRoom)
          ) {
            setIdentity((prev) => ({
              ...prev,
              mainQuest2Status: "ready_to_report",
            }));
          }
        }
      }
    }
  }

  // Some sozinho depois de um tempo — combina com a duração da animação
  // no CSS (RoomCompleteToast.module.scss → fade_in_out, 3.5s).
  useEffect(() => {
    if (!roomCompleteToast) return;
    const timeout = setTimeout(() => setRoomCompleteToast(null), 3500);
    return () => clearTimeout(timeout);
  }, [roomCompleteToast]);

  return {
    labirintoProgress,
    roomCompleteToast,
    completedRoomsRef,
  };
}
