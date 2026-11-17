// Diálogos: quais NPCs já foram vistos, roteiro tocando agora, entrega de itens
// pelo diálogo (giveItemToPlayer) e os efeitos ao terminar (rank F, missões
// principais).
import { useCallback, useEffect, useRef, useState, type RefObject, type Dispatch, type SetStateAction } from "react";
import type { DamageNumber } from "../../../types/game";
import { type PlayerAttributes } from "../../../entities/player/playerAttributes";
import { bookIdForSkill } from "../../../entities/items/definitions/livros";
import { nextDamageNumberId } from "../../../entities/combat/damageNumberId";
import type { Inventory } from "../../../entities/items/itemTypes";
import { getItemDefinition } from "../../../entities/items/itemRegistry";
import { addItem, computeInventoryWeight } from "../../../entities/items/inventory";
import type { EquipmentState } from "../../../entities/items/equipmentTypes";
import { computeEquipmentWeight } from "../../../entities/items/equipment";
import { computeCarryCapacity } from "../../../entities/items/weight";
import { createItemPickup, type ItemPickup } from "../../../entities/items/world/itemPickup";
import { MAIN_QUEST_2_TARGET_ANDAR, type PlayerIdentity } from "../../../entities/player/playerIdentity";
import { isFloorComplete, LABIRINTO_FLOORS } from "../../../data/maps/labirinto";
import { type LabirintoProgress } from "../../../entities/labirinto/labirintoProgress";
import type { DialogueScript } from "../../../entities/dialogue/dialogueTypes";
import { createEmptyDialoguesSeen, markDialogueSeen, type DialoguesSeen } from "../../../entities/dialogue/dialogueState";
import type { SaveData } from "../../../entities/save/saveGame";

export function useDialogues({
  savedGame,
  inventoryRef,
  equipmentRef,
  attributesRef,
  setInventory,
  setAttributes,
  pickupsRef,
  posRef,
  damageNumbersRef,
  setIdentity,
  setHasAchievementBook,
  labirintoProgress,
}: {
  savedGame: SaveData | null;
  inventoryRef: RefObject<Inventory>;
  equipmentRef: RefObject<EquipmentState>;
  attributesRef: RefObject<PlayerAttributes>;
  setInventory: Dispatch<SetStateAction<Inventory>>;
  setAttributes: Dispatch<SetStateAction<PlayerAttributes>>;
  pickupsRef: RefObject<ItemPickup[]>;
  posRef: RefObject<{ x: number; y: number }>;
  damageNumbersRef: RefObject<DamageNumber[]>;
  setIdentity: Dispatch<SetStateAction<PlayerIdentity>>;
  setHasAchievementBook: Dispatch<SetStateAction<boolean>>;
  labirintoProgress: LabirintoProgress;
}) {
  // Quais NPCs já tiveram o primeiro diálogo visto — sobrevive ao save
  // (ver entities/dialogue/dialogueState.ts). Ref-espelho só pra
  // buildSnapshot ler sem closure velha, mesmo padrão de craftQueue.
  const [dialoguesSeen, setDialoguesSeen] = useState<DialoguesSeen>(
    savedGame?.dialoguesSeen ?? createEmptyDialoguesSeen(),
  );
  const dialoguesSeenRef = useRef<DialoguesSeen>(dialoguesSeen);

  useEffect(() => {
    dialoguesSeenRef.current = dialoguesSeen;
  }, [dialoguesSeen]);

  // Roteiro tocando agora (ou null) — enquanto não for null, nenhum
  // outro painel de NPC pode abrir (ver botão de interação mais abaixo,
  // que só aparece com craftShop === null && activeDialogue === null).
  const [activeDialogue, setActiveDialogue] = useState<DialogueScript | null>(
    null,
  );

  // Entrega um item ao player (v0.6): vai pro inventário; o que não couber
  // (slots cheios ou peso estourado) cai no chão aos pés dele, nunca se
  // perde. Mostra "Recebeu: <item>" na tela. Só refs e setState estáveis,
  // então pode ser chamado de qualquer callback.
  const giveItemToPlayer = useCallback((itemId: string, quantity: number) => {
    const itemDef = getItemDefinition(itemId);
    if (!itemDef) return;
    const weightNow =
      computeInventoryWeight(inventoryRef.current) +
      computeEquipmentWeight(equipmentRef.current);
    const capacity = computeCarryCapacity(attributesRef.current.primary.for);
    const result = addItem(
      inventoryRef.current,
      itemId,
      quantity,
      weightNow,
      capacity,
    );
    if (result.added > 0) {
      inventoryRef.current = result.inventory;
      setInventory(result.inventory);
      setAttributes((prev) => ({
        ...prev,
        secondary: {
          ...prev.secondary,
          peso:
            computeInventoryWeight(inventoryRef.current) +
            computeEquipmentWeight(equipmentRef.current),
        },
      }));
    }
    const leftover = quantity - result.added;
    if (leftover > 0)
      pickupsRef.current.push(
        createItemPickup(itemId, leftover, posRef.current),
      );
    damageNumbersRef.current.push({
      id: nextDamageNumberId(),
      x: posRef.current.x,
      y: posRef.current.y - 30,
      value: 0,
      timer: 120,
      maxTimer: 120,
      isCrit: false,
      taken: true,
      text: `Recebeu: ${itemDef.name}`,
      color: "#4ade80",
    });
  }, [attributesRef, damageNumbersRef, equipmentRef, inventoryRef, pickupsRef, posRef, setAttributes, setInventory]);

  // O rank F só é concedido UMA vez por save, mas o callback abaixo roda
  // dentro de um setState (que o React pode executar 2x em desenvolvimento);
  // a ref evita entregar o livro em dobro.
  const rankFBookGivenRef = useRef(false);

  const handleDialogueFinish = useCallback(() => {
    setActiveDialogue((current) => {
      if (current) {
        setDialoguesSeen((prev) => markDialogueSeen(prev, current.npcId));
        if (current.onCompleteEffect === "grant_rank_f") {
          setIdentity((prev) => ({ ...prev, rank: "F" }));
          setHasAchievementBook(true); // livro entregue pela Hya no mesmo momento (ver conversa)
          // Livro de treinamento do rank F: a passiva Crítico (v0.6).
          if (!rankFBookGivenRef.current) {
            rankFBookGivenRef.current = true;
            giveItemToPlayer(bookIdForSkill("critico"), 1);
          }
        }
        if (current.onCompleteEffect === "mark_pos_rank_f_seen") {
          setDialoguesSeen((prev) =>
            markDialogueSeen(prev, `${current.npcId}_pos_rank_f`),
          );
        }
        if (current.onCompleteEffect === "start_missao_principal_2") {
          // Edge case: o player já pode ter concluído o andar alvo
          // ANTES de ouvir essa missão da Hya (rank F não trava o
          // acesso ao labirinto sozinho) — nesse caso já nasce
          // "ready_to_report" em vez de "active".
          const floor1 = LABIRINTO_FLOORS.find(
            (f) => f.andar === MAIN_QUEST_2_TARGET_ANDAR,
          );
          const alreadyDone = floor1
            ? isFloorComplete(floor1, labirintoProgress.completedRooms)
            : false;
          setIdentity((prev) => ({
            ...prev,
            mainQuest2Status: alreadyDone ? "ready_to_report" : "active",
          }));
        }
        if (current.onCompleteEffect === "complete_missao_principal_2") {
          setIdentity((prev) => ({ ...prev, mainQuest2Status: "completed" }));
        }
      }
      return null;
    });
  }, [labirintoProgress, giveItemToPlayer, setHasAchievementBook, setIdentity]);

  return {
    dialoguesSeen,
    activeDialogue,
    setActiveDialogue,
    dialoguesSeenRef,
    handleDialogueFinish,
  };
}
